(function (global) {
  const STORAGE_KEY = "ogrenci_butce_v1";
  const DATA_PREFIX = "data:";
  const USER_ID_PATTERN = /^user-[a-z0-9-]{4,56}$/;
  let activeUserId = null;
  const MAX_RAW_LENGTH = 768000;
  const MAX_ITEMS = 500;
  const DEFAULT_BUDGET = 12000;
  const MAX_BUDGET = 100000000;
  const MAX_AMOUNT = 10000000;
  const MAX_NOTE = 80;
  const MAX_CATEGORY = 40;
  const MAX_CATEGORIES = 24;
  const MAX_ID = 64;
  const MAX_SUBSCRIPTIONS = 40;
  const MAX_INCOME_RULES = 40;
  const MAX_RULE_NAME = 80;
  const MAX_CARD_ITEMS = 300;
  const MAX_CARD_PAYMENTS = 200;
  const MAX_CARD_NAME = 80;
  const MAX_CARD_LIMIT = 100000000;
  const DEFAULT_CARD_NAME = "Kredi Kartı";
  const ALLOWED_INSTALLMENTS = [1, 3, 6, 9, 12];
  const CATEGORIES = ["Yemek", "Ulaşım", "Barınma", "Eğitim", "Abonelik", "Burs", "Diğer"];

  function defaultCreditCard() {
    return {
      name: DEFAULT_CARD_NAME,
      limit: 0,
      statementDay: 15,
      dueDay: 25
    };
  }

  function defaultState() {
    return {
      version: 1,
      budget: DEFAULT_BUDGET,
      theme: "dark",
      categories: CATEGORIES.slice(),
      items: [],
      subscriptions: [],
      incomeRules: [],
      creditCard: defaultCreditCard(),
      cardItems: [],
      cardPayments: []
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

  function categoryKey(value) {
    return String(value || "").toLocaleLowerCase("tr-TR");
  }

  function isDefaultCategory(value) {
    const key = categoryKey(value);
    for (let i = 0; i < CATEGORIES.length; i += 1) {
      if (categoryKey(CATEGORIES[i]) === key) {
        return true;
      }
    }
    return false;
  }

  function findCategoryName(list, value) {
    if (!Array.isArray(list) || typeof value !== "string") {
      return null;
    }
    const key = categoryKey(value);
    for (let i = 0; i < list.length; i += 1) {
      if (typeof list[i] === "string" && categoryKey(list[i]) === key) {
        return list[i];
      }
    }
    return null;
  }

  function parseCategoryInput(raw) {
    if (typeof raw !== "string") {
      return null;
    }
    const text = raw.replace(/\s+/g, " ").trim();
    if (!text || text.length > MAX_CATEGORY) {
      return null;
    }
    if (/[\u0000-\u001F\u007F<>]/.test(text)) {
      return null;
    }
    return text;
  }

  function validateCategoryName(raw, existing) {
    const list = Array.isArray(existing) ? existing : CATEGORIES;
    if (typeof raw !== "string") {
      return { ok: false, name: null, error: "Kategori adı metin olmalı." };
    }
    const trimmed = raw.replace(/\s+/g, " ").trim();
    if (!trimmed) {
      return { ok: false, name: null, error: "Kategori adı boş olamaz." };
    }
    if (trimmed.length > MAX_CATEGORY) {
      return { ok: false, name: null, error: "Kategori adı en fazla 40 karakter olabilir." };
    }
    const name = parseCategoryInput(raw);
    if (!name) {
      return { ok: false, name: null, error: "Kategori adında geçersiz karakter var." };
    }
    if (list.length >= MAX_CATEGORIES) {
      return { ok: false, name: null, error: "Kategori sınırına ulaşıldı." };
    }
    if (findCategoryName(list, name)) {
      return { ok: false, name: null, error: "Bu kategori zaten var." };
    }
    return { ok: true, name: name, error: null };
  }

  function collectRuleCategories(list, tryAdd, seen) {
    let recovered = false;
    if (!Array.isArray(list)) {
      return recovered;
    }
    for (let i = 0; i < list.length; i += 1) {
      const entry = list[i];
      if (!entry || typeof entry.category !== "string") {
        continue;
      }
      if (seen[categoryKey(entry.category)]) {
        continue;
      }
      if (!tryAdd(entry.category)) {
        entry.category = "Diğer";
        recovered = true;
      }
    }
    return recovered;
  }

  function normalizeCategories(raw, items, subscriptions, incomeRules) {
    const categories = CATEGORIES.slice();
    const seen = Object.create(null);
    let recovered = false;

    for (let i = 0; i < categories.length; i += 1) {
      seen[categoryKey(categories[i])] = true;
    }

    function tryAdd(name) {
      const clean = parseCategoryInput(name);
      if (!clean) {
        return false;
      }
      const key = categoryKey(clean);
      if (seen[key]) {
        return true;
      }
      if (categories.length >= MAX_CATEGORIES) {
        return false;
      }
      seen[key] = true;
      categories.push(clean);
      return true;
    }

    if (Array.isArray(raw)) {
      if (raw.length > MAX_CATEGORIES) {
        recovered = true;
      }
      const limit = Math.min(raw.length, MAX_CATEGORIES * 2);
      for (let i = 0; i < limit; i += 1) {
        if (typeof raw[i] !== "string") {
          recovered = true;
          continue;
        }
        const clean = parseCategoryInput(raw[i]);
        if (!clean) {
          recovered = true;
          continue;
        }
        if (seen[categoryKey(clean)]) {
          continue;
        }
        if (!tryAdd(clean)) {
          recovered = true;
        }
      }
    } else if (raw != null) {
      recovered = true;
    }

    if (Array.isArray(items)) {
      for (let i = 0; i < items.length; i += 1) {
        const item = items[i];
        if (!item || typeof item.category !== "string") {
          continue;
        }
        if (seen[categoryKey(item.category)]) {
          continue;
        }
        if (!tryAdd(item.category)) {
          item.category = "Diğer";
          recovered = true;
        }
      }
    }

    if (collectRuleCategories(subscriptions, tryAdd, seen)) {
      recovered = true;
    }
    if (collectRuleCategories(incomeRules, tryAdd, seen)) {
      recovered = true;
    }

    return { categories: categories, recovered: recovered };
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

  function parseBudgetInput(raw) {
    if (typeof raw === "number") {
      if (!Number.isFinite(raw) || raw < 0 || raw > MAX_BUDGET) {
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
    if (!Number.isFinite(amount) || amount < 0 || amount > MAX_BUDGET) {
      return null;
    }
    return Math.round(amount * 100) / 100;
  }

  function validateBudgetInput(raw) {
    if (typeof raw !== "string" && typeof raw !== "number") {
      return { ok: false, budget: null, error: "Bütçe tutarı sayı olmalı." };
    }
    if (typeof raw === "string" && raw.replace(/\s+/g, "").trim() === "") {
      return { ok: false, budget: null, error: "Aylık bütçe boş olamaz." };
    }
    const budget = parseBudgetInput(raw);
    if (budget === null) {
      return {
        ok: false,
        budget: null,
        error: "Bütçe 0 veya daha büyük olmalı, en fazla iki ondalık içermelidir."
      };
    }
    return { ok: true, budget: budget, error: null };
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

  function createRuleId(prefix) {
    const rand = Math.random().toString(36).slice(2, 8);
    const head = typeof prefix === "string" && prefix ? prefix : "rule-";
    return (head + Date.now().toString(36) + "-" + rand).slice(0, MAX_ID);
  }

  function pad2(value) {
    return String(value).padStart(2, "0");
  }

  function daysInMonthPrefix(prefix) {
    if (typeof prefix !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(prefix)) {
      return 31;
    }
    const year = Number(prefix.slice(0, 4));
    const month = Number(prefix.slice(5, 7));
    return new Date(year, month, 0).getDate();
  }

  function clampDayToMonth(day, prefix) {
    const lastDay = daysInMonthPrefix(prefix);
    const safeDay = Number.isFinite(day) ? Math.trunc(day) : 1;
    return Math.max(1, Math.min(safeDay, lastDay));
  }

  function stampForMonthDay(prefix, day, lastDay) {
    if (typeof prefix !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(prefix)) {
      return todayStamp();
    }
    const resolved = lastDay ? daysInMonthPrefix(prefix) : clampDayToMonth(day, prefix);
    return prefix + "-" + pad2(resolved);
  }

  function parseDayOfMonth(raw, allowLast) {
    if (allowLast && (raw === "last" || raw === "son" || raw === 0 || raw === "0")) {
      return { day: 31, lastDay: true };
    }
    const value = typeof raw === "number" ? raw : typeof raw === "string" ? Number(String(raw).trim()) : NaN;
    if (!Number.isInteger(value) || value < 1 || value > 31) {
      return null;
    }
    return { day: value, lastDay: false };
  }

  function parseRuleName(raw) {
    if (typeof raw !== "string") {
      return null;
    }
    const text = raw.replace(/\s+/g, " ").trim();
    if (!text || text.length > MAX_RULE_NAME) {
      return null;
    }
    if (/[\u0000-\u001F\u007F<>]/.test(text)) {
      return null;
    }
    return text;
  }

  function postedSubscriptionId(ruleId, monthPrefix) {
    const safeRule = asSafeString(typeof ruleId === "string" ? ruleId : "", MAX_ID) || "sub";
    const safeMonth = typeof monthPrefix === "string" ? monthPrefix.replace(/[^0-9-]/g, "") : "";
    return ("subpost-" + safeRule + "-" + safeMonth).slice(0, MAX_ID);
  }

  function validateItemInput(raw, existingId, allowedCategories) {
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

    const allowed = Array.isArray(allowedCategories) && allowedCategories.length
      ? allowedCategories
      : CATEGORIES;
    const parsedCategory = parseCategoryInput(raw.category);
    const category = parsedCategory ? findCategoryName(allowed, parsedCategory) : null;
    if (!category) {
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

    const category = parseCategoryInput(raw.category) || asSafeString(raw.category, MAX_CATEGORY) || "Diğer";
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

    if (typeof raw.date === "string" && isValidDateString(raw.date)) {
      item.date = raw.date;
    }

    applySubscriptionSource(item, raw);
    if (raw.source === "card-payment") {
      item.source = "card-payment";
      const paymentId = asSafeString(
        typeof raw.paymentId === "string" || typeof raw.paymentId === "number" ? String(raw.paymentId) : "",
        MAX_ID
      );
      if (paymentId) {
        item.paymentId = paymentId;
      }
    }

    return item;
  }

  function applySubscriptionSource(item, raw) {
    if (!item || !isPlainObject(raw) || raw.source !== "subscription") {
      return item;
    }
    item.source = "subscription";
    const ruleId = asSafeString(
      typeof raw.ruleId === "string" || typeof raw.ruleId === "number" ? String(raw.ruleId) : "",
      MAX_ID
    );
    if (ruleId) {
      item.ruleId = ruleId;
    }
    return item;
  }

  function parsePaymentMethod(raw) {
    return raw === "card" ? "card" : "cash";
  }

  function parseCardName(raw) {
    if (typeof raw !== "string") {
      return null;
    }
    const text = raw.replace(/\s+/g, " ").trim();
    if (!text || text.length > MAX_CARD_NAME) {
      return null;
    }
    if (/[\u0000-\u001F\u007F<>]/.test(text)) {
      return null;
    }
    return text;
  }

  function parseInstallments(raw) {
    if (raw == null || raw === "") {
      return 1;
    }
    const value = typeof raw === "number" ? raw : typeof raw === "string" ? Number(String(raw).trim()) : NaN;
    if (!Number.isInteger(value)) {
      return null;
    }
    for (let i = 0; i < ALLOWED_INSTALLMENTS.length; i += 1) {
      if (ALLOWED_INSTALLMENTS[i] === value) {
        return value;
      }
    }
    return null;
  }

  function parseCardLimit(raw) {
    if (typeof raw === "number") {
      if (!Number.isFinite(raw) || raw < 0 || raw > MAX_CARD_LIMIT) {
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
    if (!Number.isFinite(amount) || amount < 0 || amount > MAX_CARD_LIMIT) {
      return null;
    }
    return Math.round(amount * 100) / 100;
  }

  function normalizeCreditCard(raw) {
    const fallback = defaultCreditCard();
    if (raw == null) {
      return { card: fallback, recovered: false };
    }
    if (!isPlainObject(raw)) {
      return { card: fallback, recovered: true };
    }

    let recovered = false;
    const name = parseCardName(raw.name) || asSafeString(raw.name, MAX_CARD_NAME);
    const card = {
      name: name || fallback.name,
      limit: fallback.limit,
      statementDay: fallback.statementDay,
      dueDay: fallback.dueDay
    };
    if (!name) {
      recovered = raw.name != null && raw.name !== "";
    }

    const limit = asFiniteNumber(raw.limit);
    if (limit === null || limit < 0 || limit > MAX_CARD_LIMIT) {
      recovered = raw.limit != null;
    } else {
      card.limit = Math.round(limit * 100) / 100;
    }

    const statementDay = parseDayOfMonth(raw.statementDay, false);
    if (!statementDay) {
      recovered = raw.statementDay != null;
    } else {
      card.statementDay = statementDay.day;
    }

    const dueDay = parseDayOfMonth(raw.dueDay, false);
    if (!dueDay) {
      recovered = raw.dueDay != null;
    } else {
      card.dueDay = dueDay.day;
    }

    return { card: card, recovered: recovered };
  }

  function normalizeCardItem(raw, index) {
    if (!isPlainObject(raw)) {
      return null;
    }
    const amount = asFiniteNumber(raw.amount);
    if (amount === null || amount <= 0 || amount > MAX_AMOUNT) {
      return null;
    }
    const category = parseCategoryInput(raw.category) || asSafeString(raw.category, MAX_CATEGORY) || "Diğer";
    const note = asSafeString(raw.note, MAX_NOTE) || "Kart harcaması";
    const rawId = typeof raw.id === "string" || typeof raw.id === "number" ? String(raw.id) : "";
    const id = asSafeString(rawId, MAX_ID) || "card-" + String(index);
    const item = {
      id: id,
      category: category,
      note: note,
      amount: Math.round(amount * 100) / 100,
      installments: 1
    };
    if (typeof raw.date === "string" && isValidDateString(raw.date)) {
      item.date = raw.date;
    }
    const installments = parseInstallments(raw.installments);
    if (installments !== null) {
      item.installments = installments;
    }
    applySubscriptionSource(item, raw);
    return item;
  }

  function normalizeCardPayment(raw, index) {
    if (!isPlainObject(raw)) {
      return null;
    }
    const amount = asFiniteNumber(raw.amount);
    if (amount === null || amount <= 0 || amount > MAX_AMOUNT) {
      return null;
    }
    const rawId = typeof raw.id === "string" || typeof raw.id === "number" ? String(raw.id) : "";
    const id = asSafeString(rawId, MAX_ID) || "cpay-" + String(index);
    const payment = {
      id: id,
      amount: Math.round(amount * 100) / 100,
      postedToBudget: raw.postedToBudget === true
    };
    if (typeof raw.date === "string" && isValidDateString(raw.date)) {
      payment.date = raw.date;
    }
    const budgetItemId = asSafeString(
      typeof raw.budgetItemId === "string" || typeof raw.budgetItemId === "number" ? String(raw.budgetItemId) : "",
      MAX_ID
    );
    if (budgetItemId) {
      payment.budgetItemId = budgetItemId;
    }
    return payment;
  }

  function validateCreditCardInput(raw) {
    const errors = {};
    if (!isPlainObject(raw)) {
      return { ok: false, card: null, errors: { form: "Geçersiz form verisi." } };
    }

    const name = parseCardName(raw.name);
    if (!name) {
      if (typeof raw.name !== "string" || !raw.name.replace(/\s+/g, " ").trim()) {
        errors.name = "Kart adı boş olamaz.";
      } else if (raw.name.replace(/\s+/g, " ").trim().length > MAX_CARD_NAME) {
        errors.name = "Kart adı en fazla 80 karakter olabilir.";
      } else {
        errors.name = "Kart adında geçersiz karakter var.";
      }
    }

    const limit = parseCardLimit(raw.limit);
    if (limit === null) {
      errors.limit = "Limit 0 veya daha büyük olmalı, en fazla iki ondalık içermelidir.";
    }

    const statementDay = parseDayOfMonth(raw.statementDay, false);
    if (!statementDay) {
      errors.statementDay = "Hesap kesim günü 1 ile 31 arasında olmalı.";
    }

    const dueDay = parseDayOfMonth(raw.dueDay, false);
    if (!dueDay) {
      errors.dueDay = "Son ödeme günü 1 ile 31 arasında olmalı.";
    }

    if (Object.keys(errors).length > 0) {
      return { ok: false, card: null, errors: errors };
    }

    return {
      ok: true,
      card: {
        name: name,
        limit: limit,
        statementDay: statementDay.day,
        dueDay: dueDay.day
      },
      errors: {}
    };
  }

  function validateCardItemInput(raw, existingId, allowedCategories) {
    const errors = {};
    if (!isPlainObject(raw)) {
      return { ok: false, item: null, errors: { form: "Geçersiz form verisi." } };
    }

    const amount = parseAmountInput(raw.amount);
    if (amount === null) {
      errors.amount = "Tutar 0'dan büyük olmalı ve en fazla iki ondalık içermelidir.";
    }

    const allowed = Array.isArray(allowedCategories) && allowedCategories.length
      ? allowedCategories
      : CATEGORIES;
    const parsedCategory = parseCategoryInput(raw.category);
    const category = parsedCategory ? findCategoryName(allowed, parsedCategory) : null;
    if (!category) {
      errors.category = "Listeden bir kategori seçin.";
    }

    let note = "Kart harcaması";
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

    const installments = parseInstallments(raw.installments);
    if (installments === null) {
      errors.installments = "Taksit sayısı 1, 3, 6, 9 veya 12 olmalı.";
    }

    if (Object.keys(errors).length > 0) {
      return { ok: false, item: null, errors: errors };
    }

    const keptId = asSafeString(typeof existingId === "string" ? existingId : "", MAX_ID);
    return {
      ok: true,
      item: {
        id: keptId || createRuleId("card-"),
        category: category,
        note: note,
        amount: amount,
        date: date,
        installments: installments
      },
      errors: {}
    };
  }

  function validateCardPaymentInput(raw, outstanding) {
    const errors = {};
    if (!isPlainObject(raw)) {
      return { ok: false, payment: null, errors: { form: "Geçersiz form verisi." } };
    }

    const amount = parseAmountInput(raw.amount);
    if (amount === null) {
      errors.amount = "Ödeme tutarı 0'dan büyük olmalı ve en fazla iki ondalık içermelidir.";
    }

    const debt = Number.isFinite(outstanding) && outstanding > 0 ? Math.round(outstanding * 100) / 100 : 0;
    if (amount !== null && debt <= 0) {
      errors.amount = "Ödenecek kart borcu yok.";
    } else if (amount !== null && amount - debt > 0.001) {
      errors.amount = "Ödeme, güncel kart borcunu aşamaz.";
    }

    let date = raw.date;
    if (date == null || date === "") {
      date = todayStamp();
    } else if (!isValidDateString(date)) {
      errors.date = "Geçerli bir tarih girin.";
    }

    if (Object.keys(errors).length > 0) {
      return { ok: false, payment: null, errors: errors };
    }

    return {
      ok: true,
      payment: {
        id: createRuleId("cpay-"),
        amount: amount,
        date: date,
        postedToBudget: raw.postedToBudget === true || raw.postedToBudget === "true" || raw.postedToBudget === "on"
      },
      errors: {}
    };
  }

  function normalizeSubscription(raw, index) {
    if (!isPlainObject(raw)) {
      return null;
    }
    const name = parseRuleName(raw.name) || asSafeString(raw.name, MAX_RULE_NAME);
    if (!name) {
      return null;
    }
    const amount = asFiniteNumber(raw.amount);
    if (amount === null || amount <= 0 || amount > MAX_AMOUNT) {
      return null;
    }
    const dayInfo = parseDayOfMonth(raw.payDay, false);
    if (!dayInfo) {
      return null;
    }
    const category = parseCategoryInput(raw.category) || asSafeString(raw.category, MAX_CATEGORY) || "Abonelik";
    const rawId = typeof raw.id === "string" || typeof raw.id === "number" ? String(raw.id) : "";
    const id = asSafeString(rawId, MAX_ID) || "sub-" + String(index);
    return {
      id: id,
      name: name,
      amount: Math.round(amount * 100) / 100,
      category: category,
      payDay: dayInfo.day,
      active: raw.active !== false,
      paymentMethod: parsePaymentMethod(raw.paymentMethod)
    };
  }

  function normalizeIncomeRule(raw, index) {
    if (!isPlainObject(raw)) {
      return null;
    }
    const name = parseRuleName(raw.name) || asSafeString(raw.name, MAX_RULE_NAME);
    if (!name) {
      return null;
    }
    const amount = asFiniteNumber(raw.amount);
    if (amount === null || amount <= 0 || amount > MAX_AMOUNT) {
      return null;
    }
    const lastDay = raw.lastDay === true || raw.depositDay === "last" || raw.depositDay === 0 || raw.depositDay === "0";
    const dayInfo = lastDay ? { day: 31, lastDay: true } : parseDayOfMonth(raw.depositDay, true);
    if (!dayInfo) {
      return null;
    }
    const category = parseCategoryInput(raw.category) || asSafeString(raw.category, MAX_CATEGORY) || "Burs";
    const rawId = typeof raw.id === "string" || typeof raw.id === "number" ? String(raw.id) : "";
    const id = asSafeString(rawId, MAX_ID) || "inc-" + String(index);
    return {
      id: id,
      name: name,
      amount: Math.round(amount * 100) / 100,
      category: category,
      depositDay: dayInfo.lastDay ? 31 : dayInfo.day,
      lastDay: dayInfo.lastDay === true
    };
  }

  function normalizeRuleList(raw, maxCount, normalizeFn) {
    const list = [];
    const seenIds = Object.create(null);
    let recovered = false;
    let dropped = 0;

    if (raw == null) {
      return { list: list, recovered: false, dropped: 0 };
    }
    if (!Array.isArray(raw)) {
      return { list: list, recovered: true, dropped: 0 };
    }
    if (raw.length > maxCount) {
      dropped += raw.length - maxCount;
      recovered = true;
    }
    const limit = Math.min(raw.length, maxCount);
    for (let i = 0; i < limit; i += 1) {
      const entry = normalizeFn(raw[i], i);
      if (!entry) {
        dropped += 1;
        recovered = true;
        continue;
      }
      if (seenIds[entry.id]) {
        let suffix = 1;
        let nextId = (entry.id + "-" + String(suffix)).slice(0, MAX_ID);
        while (seenIds[nextId]) {
          suffix += 1;
          nextId = (entry.id + "-" + String(suffix)).slice(0, MAX_ID);
        }
        entry.id = nextId;
        recovered = true;
      }
      seenIds[entry.id] = true;
      list.push(entry);
    }
    return { list: list, recovered: recovered, dropped: dropped };
  }

  function validateRuleBase(raw, allowedCategories, dayKey, allowLast) {
    const errors = {};
    if (!isPlainObject(raw)) {
      return { ok: false, errors: { form: "Geçersiz form verisi." } };
    }

    const name = parseRuleName(raw.name);
    if (!name) {
      if (typeof raw.name !== "string" || !raw.name.replace(/\s+/g, " ").trim()) {
        errors.name = "Ad boş olamaz.";
      } else if (raw.name.replace(/\s+/g, " ").trim().length > MAX_RULE_NAME) {
        errors.name = "Ad en fazla 80 karakter olabilir.";
      } else {
        errors.name = "Adda geçersiz karakter var.";
      }
    }

    const amount = parseAmountInput(raw.amount);
    if (amount === null) {
      errors.amount = "Tutar 0'dan büyük olmalı ve en fazla iki ondalık içermelidir.";
    }

    const allowed = Array.isArray(allowedCategories) && allowedCategories.length
      ? allowedCategories
      : CATEGORIES;
    const parsedCategory = parseCategoryInput(raw.category);
    const category = parsedCategory ? findCategoryName(allowed, parsedCategory) : null;
    if (!category) {
      errors.category = "Listeden bir kategori seçin.";
    }

    const dayInfo = parseDayOfMonth(raw[dayKey], allowLast);
    if (!dayInfo) {
      errors[dayKey] = allowLast
        ? "Yatırma günü 1-31 veya ayın son günü olmalı."
        : "Ödeme günü 1 ile 31 arasında olmalı.";
    }

    return {
      ok: Object.keys(errors).length === 0,
      errors: errors,
      name: name,
      amount: amount,
      category: category,
      dayInfo: dayInfo
    };
  }

  function validateSubscriptionInput(raw, existingId, allowedCategories) {
    const base = validateRuleBase(raw, allowedCategories, "payDay", false);
    if (!base.ok) {
      return { ok: false, subscription: null, errors: base.errors };
    }
    const keptId = asSafeString(typeof existingId === "string" ? existingId : "", MAX_ID);
    return {
      ok: true,
      subscription: {
        id: keptId || createRuleId("sub-"),
        name: base.name,
        amount: base.amount,
        category: base.category,
        payDay: base.dayInfo.day,
        active: raw.active !== false && raw.active !== "false" && raw.active !== 0,
        paymentMethod: parsePaymentMethod(raw.paymentMethod)
      },
      errors: {}
    };
  }

  function validateIncomeRuleInput(raw, existingId, allowedCategories) {
    const base = validateRuleBase(raw, allowedCategories, "depositDay", true);
    if (!base.ok) {
      return { ok: false, rule: null, errors: base.errors };
    }
    const keptId = asSafeString(typeof existingId === "string" ? existingId : "", MAX_ID);
    return {
      ok: true,
      rule: {
        id: keptId || createRuleId("inc-"),
        name: base.name,
        amount: base.amount,
        category: base.category,
        depositDay: base.dayInfo.lastDay ? 31 : base.dayInfo.day,
        lastDay: base.dayInfo.lastDay === true
      },
      errors: {}
    };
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
    const seenIds = Object.create(null);
    if (Array.isArray(input.items)) {
      if (input.items.length > MAX_ITEMS) {
        droppedItems += input.items.length - MAX_ITEMS;
        recovered = true;
      }
      const limit = Math.min(input.items.length, MAX_ITEMS);
      for (let i = 0; i < limit; i += 1) {
        const rawItem = input.items[i];
        const item = normalizeItem(rawItem, i);
        if (item) {
          if (isPlainObject(rawItem) && rawItem.date != null && rawItem.date !== "" && item.date !== rawItem.date) {
            recovered = true;
          }
          if (seenIds[item.id]) {
            let suffix = 1;
            let nextId = (item.id + "-" + String(suffix)).slice(0, MAX_ID);
            while (seenIds[nextId]) {
              suffix += 1;
              nextId = (item.id + "-" + String(suffix)).slice(0, MAX_ID);
            }
            item.id = nextId;
            recovered = true;
          }
          seenIds[item.id] = true;
          items.push(item);
        } else {
          droppedItems += 1;
          recovered = true;
        }
      }
    } else if (input.items != null) {
      recovered = true;
    }

    const subscriptionResult = normalizeRuleList(input.subscriptions, MAX_SUBSCRIPTIONS, normalizeSubscription);
    if (subscriptionResult.recovered) {
      recovered = true;
    }
    const incomeRuleResult = normalizeRuleList(input.incomeRules, MAX_INCOME_RULES, normalizeIncomeRule);
    if (incomeRuleResult.recovered) {
      recovered = true;
    }

    const cardResult = normalizeCreditCard(input.creditCard);
    if (cardResult.recovered) {
      recovered = true;
    }

    const cardItemResult = normalizeRuleList(input.cardItems, MAX_CARD_ITEMS, normalizeCardItem);
    if (cardItemResult.recovered) {
      recovered = true;
      droppedItems += cardItemResult.dropped;
    }

    const cardPaymentResult = normalizeRuleList(input.cardPayments, MAX_CARD_PAYMENTS, normalizeCardPayment);
    if (cardPaymentResult.recovered) {
      recovered = true;
    }

    const categoryResult = normalizeCategories(
      input.categories,
      items.concat(cardItemResult.list),
      subscriptionResult.list,
      incomeRuleResult.list
    );
    if (categoryResult.recovered) {
      recovered = true;
    }

    for (let i = 0; i < items.length; i += 1) {
      const canonical = findCategoryName(categoryResult.categories, items[i].category);
      if (canonical) {
        items[i].category = canonical;
      } else {
        items[i].category = "Diğer";
        recovered = true;
      }
    }

    for (let i = 0; i < subscriptionResult.list.length; i += 1) {
      const canonical = findCategoryName(categoryResult.categories, subscriptionResult.list[i].category);
      if (canonical) {
        subscriptionResult.list[i].category = canonical;
      } else {
        subscriptionResult.list[i].category = "Diğer";
        recovered = true;
      }
    }

    for (let i = 0; i < incomeRuleResult.list.length; i += 1) {
      const canonical = findCategoryName(categoryResult.categories, incomeRuleResult.list[i].category);
      if (canonical) {
        incomeRuleResult.list[i].category = canonical;
      } else {
        incomeRuleResult.list[i].category = "Diğer";
        recovered = true;
      }
    }

    for (let i = 0; i < cardItemResult.list.length; i += 1) {
      const canonical = findCategoryName(categoryResult.categories, cardItemResult.list[i].category);
      if (canonical) {
        cardItemResult.list[i].category = canonical;
      } else {
        cardItemResult.list[i].category = "Diğer";
        recovered = true;
      }
    }

    return {
      state: {
        version: 1,
        budget: budget,
        theme: theme,
        categories: categoryResult.categories,
        items: items,
        subscriptions: subscriptionResult.list,
        incomeRules: incomeRuleResult.list,
        creditCard: cardResult.card,
        cardItems: cardItemResult.list,
        cardPayments: cardPaymentResult.list
      },
      droppedItems: droppedItems,
      recovered: recovered
    };
  }

  function isSafeUserId(value) {
    return typeof value === "string" && USER_ID_PATTERN.test(value);
  }

  function dataKeyFor(userId) {
    if (!isSafeUserId(userId)) {
      return null;
    }
    return DATA_PREFIX + userId;
  }

  function getActiveUserId() {
    return activeUserId;
  }

  function setActiveUserId(userId) {
    if (userId == null || userId === "") {
      activeUserId = null;
      return true;
    }
    if (!isSafeUserId(userId)) {
      return false;
    }
    activeUserId = userId;
    return true;
  }

  function readLegacyRaw() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (err) {
      return null;
    }
  }

  function readRawForUser(userId) {
    const key = dataKeyFor(userId);
    if (!key) {
      return null;
    }
    try {
      return localStorage.getItem(key);
    } catch (err) {
      return null;
    }
  }

  function writeRawForUser(userId, raw) {
    const key = dataKeyFor(userId);
    if (!key || typeof raw !== "string") {
      return false;
    }
    try {
      localStorage.setItem(key, raw);
      return true;
    } catch (err) {
      return false;
    }
  }

  function readRaw() {
    if (!activeUserId) {
      return null;
    }
    return readRawForUser(activeUserId);
  }

  function saveState(state) {
    if (!activeUserId) {
      return false;
    }
    const normalized = normalizeState(state).state;
    try {
      return writeRawForUser(activeUserId, JSON.stringify(normalized));
    } catch (err) {
      return false;
    }
  }

  function loadState() {
    if (!activeUserId) {
      const state = defaultState();
      return {
        state: state,
        meta: { source: "empty", droppedItems: 0, recovered: false }
      };
    }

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

  function migrateLegacyToUser(userId) {
    if (!isSafeUserId(userId)) {
      return { ok: false, migrated: false, reason: "user" };
    }
    const existing = readRawForUser(userId);
    if (existing != null && existing !== "") {
      return { ok: true, migrated: false, reason: "occupied" };
    }
    const legacyRaw = readLegacyRaw();
    if (legacyRaw == null || legacyRaw === "") {
      return { ok: true, migrated: false, reason: "empty" };
    }
    const parsed = safeParseJson(legacyRaw);
    if (!parsed.ok) {
      return { ok: true, migrated: false, reason: "legacy-invalid" };
    }
    const normalized = normalizeState(parsed.value).state;
    const written = writeRawForUser(userId, JSON.stringify(normalized));
    return { ok: written, migrated: written, reason: written ? "copied" : "write" };
  }

  global.BudgetStorage = {
    STORAGE_KEY: STORAGE_KEY,
    DATA_PREFIX: DATA_PREFIX,
    isSafeUserId: isSafeUserId,
    dataKeyFor: dataKeyFor,
    getActiveUserId: getActiveUserId,
    setActiveUserId: setActiveUserId,
    readLegacyRaw: readLegacyRaw,
    readRawForUser: readRawForUser,
    migrateLegacyToUser: migrateLegacyToUser,
    MAX_RAW_LENGTH: MAX_RAW_LENGTH,
    MAX_ITEMS: MAX_ITEMS,
    MAX_NOTE: MAX_NOTE,
    MAX_CATEGORY: MAX_CATEGORY,
    MAX_CATEGORIES: MAX_CATEGORIES,
    MAX_BUDGET: MAX_BUDGET,
    MAX_SUBSCRIPTIONS: MAX_SUBSCRIPTIONS,
    MAX_INCOME_RULES: MAX_INCOME_RULES,
    MAX_RULE_NAME: MAX_RULE_NAME,
    MAX_CARD_ITEMS: MAX_CARD_ITEMS,
    MAX_CARD_PAYMENTS: MAX_CARD_PAYMENTS,
    MAX_CARD_NAME: MAX_CARD_NAME,
    MAX_CARD_LIMIT: MAX_CARD_LIMIT,
    DEFAULT_BUDGET: DEFAULT_BUDGET,
    DEFAULT_CARD_NAME: DEFAULT_CARD_NAME,
    ALLOWED_INSTALLMENTS: ALLOWED_INSTALLMENTS.slice(),
    parseInstallments: parseInstallments,
    CATEGORIES: CATEGORIES.slice(),
    defaultState: defaultState,
    defaultCreditCard: defaultCreditCard,
    safeParseJson: safeParseJson,
    normalizeState: normalizeState,
    validateItemInput: validateItemInput,
    validateCategoryName: validateCategoryName,
    validateBudgetInput: validateBudgetInput,
    validateSubscriptionInput: validateSubscriptionInput,
    validateIncomeRuleInput: validateIncomeRuleInput,
    validateCreditCardInput: validateCreditCardInput,
    validateCardItemInput: validateCardItemInput,
    validateCardPaymentInput: validateCardPaymentInput,
    parseBudgetInput: parseBudgetInput,
    parsePaymentMethod: parsePaymentMethod,
    isDefaultCategory: isDefaultCategory,
    todayStamp: todayStamp,
    daysInMonthPrefix: daysInMonthPrefix,
    stampForMonthDay: stampForMonthDay,
    postedSubscriptionId: postedSubscriptionId,
    loadState: loadState,
    saveState: saveState
  };
})(window);
