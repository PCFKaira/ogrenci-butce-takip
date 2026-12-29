(function (global) {
  const STORAGE_KEY = "ogrenci_butce_v1";
  const MAX_RAW_LENGTH = 512000;
  const MAX_ITEMS = 500;
  const DEFAULT_BUDGET = 12000;
  const MAX_BUDGET = 100000000;
  const MAX_AMOUNT = 10000000;
  const MAX_NOTE = 80;
  const MAX_CATEGORY = 40;
  const MAX_ID = 64;
  const CATEGORIES = ["Yemek", "Ulaşım", "Barınma", "Eğitim", "Abonelik", "Burs", "Diğer"];

  function defaultState() {
    return {
      version: 1,
      budget: DEFAULT_BUDGET,
      theme: "dark",
      items: []
    };
  }

  function isPlainObject(value) {
    if (value === null || typeof value !== "object" || Array.isArray(value)) {
      return false;
    }
    const proto = Object.getPrototypeOf(value);
    return proto === Object.prototype || proto === null;
  }

  function safeParseJson(raw) {
    if (typeof raw !== "string") {
      return { ok: false, value: null, error: "type" };
    }

    const trimmed = raw.trim();
    if (!trimmed) {
      return { ok: false, value: null, error: "empty" };
    }
    if (trimmed.length > MAX_RAW_LENGTH) {
      return { ok: false, value: null, error: "too-large" };
    }

    try {
      return { ok: true, value: JSON.parse(trimmed), error: null };
    } catch (err) {
      return { ok: false, value: null, error: "parse" };
    }
  }

  function asFiniteNumber(value) {
    if (typeof value === "number") {
      return Number.isFinite(value) ? value : null;
    }
    if (typeof value === "string" && value.trim() !== "") {
      const parsed = Number(value);
      return Number.isFinite(parsed) ? parsed : null;
    }
    return null;
  }

  function asSafeString(value, maxLen) {
    if (typeof value !== "string") {
      return null;
    }
    const text = value.replace(/\s+/g, " ").trim();
    if (!text) {
      return null;
    }
    return text.slice(0, maxLen);
  }

  function normalizeTheme(value) {
    return value === "light" ? "light" : "dark";
  }

  function isAllowedCategory(value) {
    return CATEGORIES.indexOf(value) !== -1;
  }

  function parseAmountInput(raw) {
    if (typeof raw === "number") {
      if (!Number.isFinite(raw) || raw <= 0 || raw > MAX_AMOUNT) {
        return null;
      }
      return Math.round(raw * 100) / 100;
    }
    if (typeof raw !== "string") {
      return null;
    }
    const text = raw.trim().replace(/\s+/g, "").replace(",", ".");
    if (!/^\d+(\.\d{1,2})?$/.test(text)) {
      return null;
    }
    const amount = Number(text);
    if (!Number.isFinite(amount) || amount <= 0 || amount > MAX_AMOUNT) {
      return null;
    }
    return Math.round(amount * 100) / 100;
  }

  function isValidDateString(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return false;
    }
    const parts = value.split("-");
    const year = Number(parts[0]);
    const month = Number(parts[1]);
    const day = Number(parts[2]);
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  }

  function todayStamp() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return now.getFullYear() + "-" + month + "-" + day;
  }

  function createItemId() {
    const rand = Math.random().toString(36).slice(2, 8);
    return ("item-" + Date.now().toString(36) + "-" + rand).slice(0, MAX_ID);
  }

  function validateItemInput(raw, existingId) {
    const errors = {};
    if (!isPlainObject(raw)) {
      return { ok: false, item: null, errors: { form: "Geçersiz form verisi." } };
    }

    const type = raw.type === "income" || raw.type === "expense" ? raw.type : null;
    if (!type) {
      errors.type = "Gelir veya gider seçin.";
    }

    const amount = parseAmountInput(raw.amount);
    if (amount === null) {
      errors.amount = "Tutar 0'dan büyük olmalı ve en fazla iki ondalık içermelidir.";
    }

    const category = asSafeString(raw.category, MAX_CATEGORY);
    if (!category || !isAllowedCategory(category)) {
      errors.category = "Listeden bir kategori seçin.";
    }

    let note = "Kayıt";
    if (raw.note != null && raw.note !== "") {
      if (typeof raw.note !== "string") {
        errors.note = "Açıklama metin olmalı.";
      } else {
        const trimmed = raw.note.replace(/\s+/g, " ").trim();
        if (trimmed.length > MAX_NOTE) {
          errors.note = "Açıklama en fazla 80 karakter olabilir.";
        } else if (trimmed) {
          note = trimmed;
        }
      }
    }

    let date = raw.date;
    if (date == null || date === "") {
      date = todayStamp();
    } else if (!isValidDateString(date)) {
      errors.date = "Geçerli bir tarih girin.";
    }

    if (Object.keys(errors).length > 0) {
      return { ok: false, item: null, errors: errors };
    }

    const keptId = asSafeString(typeof existingId === "string" ? existingId : "", MAX_ID);

    return {
      ok: true,
      item: {
        id: keptId || createItemId(),
        type: type,
        category: category,
        note: note,
        amount: amount,
        date: date
      },
      errors: {}
    };
  }

  function normalizeItem(raw, index) {
    if (!isPlainObject(raw)) {
      return null;
    }

    const type = raw.type === "income" || raw.type === "expense" ? raw.type : null;
    if (!type) {
      return null;
    }

    const amount = asFiniteNumber(raw.amount);
    if (amount === null || amount <= 0 || amount > MAX_AMOUNT) {
      return null;
    }

    const category = asSafeString(raw.category, MAX_CATEGORY) || "Diğer";
    const note = asSafeString(raw.note, MAX_NOTE) || "Kayıt";
    const rawId =
      typeof raw.id === "string" || typeof raw.id === "number" ? String(raw.id) : "";
    const id = asSafeString(rawId, MAX_ID) || "item-" + String(index);

    const item = {
      id: id,
      type: type,
      category: category,
      note: note,
      amount: Math.round(amount * 100) / 100
    };

    if (typeof raw.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.date)) {
      item.date = raw.date;
    }

    return item;
  }

  function normalizeState(input) {
    const fallback = defaultState();
    if (!isPlainObject(input)) {
      return { state: fallback, droppedItems: 0, recovered: true };
    }

    let recovered = false;
    let droppedItems = 0;

    let budget = asFiniteNumber(input.budget);
    if (budget === null || budget < 0 || budget > MAX_BUDGET) {
      budget = fallback.budget;
      recovered = true;
    }

    const theme = normalizeTheme(input.theme);
    if (input.theme != null && input.theme !== "light" && input.theme !== "dark") {
      recovered = true;
    }

    const items = [];
    if (Array.isArray(input.items)) {
      if (input.items.length > MAX_ITEMS) {
        droppedItems += input.items.length - MAX_ITEMS;
        recovered = true;
      }
      const limit = Math.min(input.items.length, MAX_ITEMS);
      for (let i = 0; i < limit; i += 1) {
        const item = normalizeItem(input.items[i], i);
        if (item) {
          items.push(item);
        } else {
          droppedItems += 1;
          recovered = true;
        }
      }
    } else if (input.items != null) {
      recovered = true;
    }

    return {
      state: {
        version: 1,
        budget: budget,
        theme: theme,
        items: items
      },
      droppedItems: droppedItems,
      recovered: recovered
    };
  }

  function readRaw() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (err) {
      return null;
    }
  }

  function saveState(state) {
    const normalized = normalizeState(state).state;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
      return true;
    } catch (err) {
      return false;
    }
  }

  function loadState() {
    const raw = readRaw();
    if (raw == null || raw === "") {
      const state = defaultState();
      return {
        state: state,
        meta: { source: "empty", droppedItems: 0, recovered: false }
      };
    }

    const parsed = safeParseJson(raw);
    if (!parsed.ok) {
      const state = defaultState();
      saveState(state);
      return {
        state: state,
        meta: { source: "recovered", droppedItems: 0, recovered: true }
      };
    }

    const normalized = normalizeState(parsed.value);
    if (normalized.recovered) {
      saveState(normalized.state);
    }

    return {
      state: normalized.state,
      meta: {
        source: normalized.recovered ? "recovered" : "ok",
        droppedItems: normalized.droppedItems,
        recovered: normalized.recovered
      }
    };
  }

  global.BudgetStorage = {
    STORAGE_KEY: STORAGE_KEY,
    MAX_ITEMS: MAX_ITEMS,
    MAX_NOTE: MAX_NOTE,
    CATEGORIES: CATEGORIES.slice(),
    defaultState: defaultState,
    safeParseJson: safeParseJson,
    normalizeState: normalizeState,
    validateItemInput: validateItemInput,
    todayStamp: todayStamp,
    loadState: loadState,
    saveState: saveState
  };
})(window);
