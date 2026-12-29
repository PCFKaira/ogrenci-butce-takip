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
    defaultState: defaultState,
    safeParseJson: safeParseJson,
    normalizeState: normalizeState,
    loadState: loadState,
    saveState: saveState
  };
})(window);
