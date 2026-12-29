(function (global) {
  const storage = global.BudgetStorage;
  const CSV_HEADERS = ["id", "tur", "kategori", "aciklama", "tutar", "tarih", "odeme"];
  const FORMULA_PREFIX = /^[\t\r\n ]*[=+\-@]/;

  function maxRawLength() {
    return storage && Number.isFinite(storage.MAX_RAW_LENGTH) ? storage.MAX_RAW_LENGTH : 768000;
  }

  function todayStamp() {
    if (storage && typeof storage.todayStamp === "function") {
      return storage.todayStamp();
    }
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return now.getFullYear() + "-" + month + "-" + day;
  }

  function isPlainObject(value) {
    if (value === null || typeof value !== "object" || Array.isArray(value)) {
      return false;
    }
    const proto = Object.getPrototypeOf(value);
    return proto === Object.prototype || proto === null;
  }

  function stripBom(text) {
    if (typeof text !== "string") {
      return "";
    }
    return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  }

  function snapshotForExport(state) {
    if (!storage || typeof storage.normalizeState !== "function") {
      return null;
    }
    return storage.normalizeState(state).state;
  }

  function buildJsonExport(state) {
    const snapshot = snapshotForExport(state);
    if (!snapshot) {
      return { ok: false, text: "", error: "JSON yedek hazırlanamadı." };
    }
    try {
      return {
        ok: true,
        text: JSON.stringify(snapshot, null, 2) + "\n",
        filename: "ogrenci-butce-" + todayStamp() + ".json",
        error: null
      };
    } catch (err) {
      return { ok: false, text: "", error: "JSON yedek hazırlanamadı." };
    }
  }

  function csvCell(value) {
    let text = value == null ? "" : String(value);
    const formula = FORMULA_PREFIX.test(text);
    if (formula) {
      text = "'" + text;
    }
    const mustQuote = formula || /[",\r\n]/.test(text);
    if (mustQuote) {
      text = '"' + text.replace(/"/g, '""') + '"';
    }
    return text;
  }

  function typeLabel(type) {
    return type === "income" ? "gelir" : "gider";
  }

  function buildCsvExport(state) {
    const snapshot = snapshotForExport(state);
    if (!snapshot) {
      return { ok: false, text: "", error: "CSV dışa aktarma hazırlanamadı." };
    }

    const lines = [CSV_HEADERS.join(",")];
    const items = Array.isArray(snapshot.items) ? snapshot.items : [];
    for (let i = 0; i < items.length; i += 1) {
      const item = items[i] || {};
      lines.push(
        [
          csvCell(item.id),
          csvCell(typeLabel(item.type)),
          csvCell(item.category),
          csvCell(item.note),
          csvCell(item.amount),
          csvCell(item.date || ""),
          csvCell(item.source === "card-payment" ? "kart-odeme" : "nakit")
        ].join(",")
      );
    }

    const cardItems = Array.isArray(snapshot.cardItems) ? snapshot.cardItems : [];
    for (let i = 0; i < cardItems.length; i += 1) {
      const item = cardItems[i] || {};
      lines.push(
        [
          csvCell(item.id),
          csvCell("gider"),
          csvCell(item.category),
          csvCell(item.note),
          csvCell(item.amount),
          csvCell(item.date || ""),
          csvCell("kredi-karti")
        ].join(",")
      );
    }

    return {
      ok: true,
      text: "\uFEFF" + lines.join("\r\n") + "\r\n",
      filename: "ogrenci-butce-" + todayStamp() + ".csv",
      error: null
    };
  }

  function looksLikeBackup(value) {
    if (!isPlainObject(value)) {
      return false;
    }
    return (
      Object.prototype.hasOwnProperty.call(value, "items") ||
      Object.prototype.hasOwnProperty.call(value, "budget") ||
      Object.prototype.hasOwnProperty.call(value, "categories") ||
      Object.prototype.hasOwnProperty.call(value, "subscriptions") ||
      Object.prototype.hasOwnProperty.call(value, "incomeRules") ||
      Object.prototype.hasOwnProperty.call(value, "creditCard") ||
      Object.prototype.hasOwnProperty.call(value, "cardItems") ||
      Object.prototype.hasOwnProperty.call(value, "cardPayments") ||
      Object.prototype.hasOwnProperty.call(value, "version")
    );
  }

  function parseImportText(raw) {
    if (!storage || typeof storage.safeParseJson !== "function" || typeof storage.normalizeState !== "function") {
      return { ok: false, state: null, droppedItems: 0, recovered: false, error: "İçe aktarma katmanı hazır değil." };
    }

    const text = stripBom(typeof raw === "string" ? raw : "");
    const parsed = storage.safeParseJson(text);
    if (!parsed.ok) {
      if (parsed.error === "empty") {
        return { ok: false, state: null, droppedItems: 0, recovered: false, error: "JSON dosyası boş." };
      }
      if (parsed.error === "too-large") {
        return { ok: false, state: null, droppedItems: 0, recovered: false, error: "JSON dosyası çok büyük." };
      }
      return { ok: false, state: null, droppedItems: 0, recovered: false, error: "JSON dosyası okunamadı veya bozuk." };
    }

    if (!looksLikeBackup(parsed.value)) {
      return {
        ok: false,
        state: null,
        droppedItems: 0,
        recovered: false,
        error: "Dosya bütçe yedeği şemasına uymuyor."
      };
    }

    if (parsed.value.items != null && !Array.isArray(parsed.value.items)) {
      return {
        ok: false,
        state: null,
        droppedItems: 0,
        recovered: false,
        error: "Yedekteki işlem listesi geçersiz."
      };
    }

    if (parsed.value.subscriptions != null && !Array.isArray(parsed.value.subscriptions)) {
      return {
        ok: false,
        state: null,
        droppedItems: 0,
        recovered: false,
        error: "Yedekteki üyelik listesi geçersiz."
      };
    }

    if (parsed.value.incomeRules != null && !Array.isArray(parsed.value.incomeRules)) {
      return {
        ok: false,
        state: null,
        droppedItems: 0,
        recovered: false,
        error: "Yedekteki gelir kuralı listesi geçersiz."
      };
    }

    if (parsed.value.cardItems != null && !Array.isArray(parsed.value.cardItems)) {
      return {
        ok: false,
        state: null,
        droppedItems: 0,
        recovered: false,
        error: "Yedekteki kart harcama listesi geçersiz."
      };
    }

    if (parsed.value.cardPayments != null && !Array.isArray(parsed.value.cardPayments)) {
      return {
        ok: false,
        state: null,
        droppedItems: 0,
        recovered: false,
        error: "Yedekteki kart ödeme listesi geçersiz."
      };
    }

    const normalized = storage.normalizeState(parsed.value);
    return {
      ok: true,
      state: normalized.state,
      droppedItems: normalized.droppedItems,
      recovered: normalized.recovered,
      error: null
    };
  }

  function validateImportFile(file) {
    if (!file || typeof file !== "object") {
      return { ok: false, error: "İçe aktarılacak JSON dosyası seçin." };
    }
    const name = typeof file.name === "string" ? file.name.toLocaleLowerCase("tr-TR") : "";
    const type = typeof file.type === "string" ? file.type.toLocaleLowerCase("tr-TR") : "";
    const jsonName = name.endsWith(".json");
    const jsonType =
      type === "" ||
      type === "application/json" ||
      type === "text/json" ||
      type === "application/octet-stream";
    if (!jsonName || !jsonType) {
      return { ok: false, error: "Yalnızca .json yedek dosyası içe aktarılabilir." };
    }
    if (typeof file.size === "number" && file.size > maxRawLength()) {
      return { ok: false, error: "JSON dosyası çok büyük." };
    }
    if (typeof file.size === "number" && file.size <= 0) {
      return { ok: false, error: "JSON dosyası boş." };
    }
    return { ok: true, error: null };
  }

  function readFileAsText(file) {
    return new Promise(function (resolve) {
      const check = validateImportFile(file);
      if (!check.ok) {
        resolve({ ok: false, text: "", error: check.error });
        return;
      }
      if (typeof FileReader !== "function") {
        resolve({ ok: false, text: "", error: "Bu tarayıcı dosya okumayı desteklemiyor." });
        return;
      }
      const reader = new FileReader();
      reader.onload = function () {
        const text = typeof reader.result === "string" ? reader.result : "";
        resolve({ ok: true, text: text, error: null });
      };
      reader.onerror = function () {
        resolve({ ok: false, text: "", error: "JSON dosyası okunamadı." });
      };
      try {
        reader.readAsText(file, "UTF-8");
      } catch (err) {
        resolve({ ok: false, text: "", error: "JSON dosyası okunamadı." });
      }
    });
  }

  function downloadText(filename, mime, text) {
    if (typeof filename !== "string" || !filename || typeof text !== "string") {
      return false;
    }
    try {
      const blob = new Blob([text], { type: mime || "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.rel = "noopener";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 1000);
      return true;
    } catch (err) {
      return false;
    }
  }

  function buildResetState(currentTheme) {
    if (!storage || typeof storage.defaultState !== "function") {
      return null;
    }
    const next = storage.defaultState();
    next.theme = currentTheme === "light" ? "light" : "dark";
    return next;
  }

  function importCounts(state) {
    const data = state && typeof state === "object" ? state : {};
    return {
      items: Array.isArray(data.items) ? data.items.length : 0,
      subscriptions: Array.isArray(data.subscriptions) ? data.subscriptions.length : 0,
      cardItems: Array.isArray(data.cardItems) ? data.cardItems.length : 0,
      incomeRules: Array.isArray(data.incomeRules) ? data.incomeRules.length : 0,
      cardPayments: Array.isArray(data.cardPayments) ? data.cardPayments.length : 0
    };
  }

  function describeImportPreview(result) {
    if (!result || !result.ok || !result.state) {
      return "JSON önizlemesi hazırlanamadı.";
    }
    const counts = importCounts(result.state);
    let text =
      "Önizleme: " +
      counts.items +
      " kayıt, " +
      counts.subscriptions +
      " abonelik, " +
      counts.cardItems +
      " kart harcaması. Onaylamadan mevcut veri değişmez.";
    if (result.droppedItems > 0) {
      text += " " + result.droppedItems + " geçersiz kayıt ayıklanacak.";
    } else if (result.recovered) {
      text += " Bozuk alanlar güvenle düzeltilecek.";
    }
    return text;
  }

  function describeImport(result) {
    if (!result || !result.ok || !result.state) {
      return "JSON içe aktarılamadı.";
    }
    const counts = importCounts(result.state);
    const summary =
      counts.items +
      " kayıt, " +
      counts.subscriptions +
      " abonelik, " +
      counts.cardItems +
      " kart harcaması";
    if (result.droppedItems > 0) {
      return summary + " içe aktarıldı; " + result.droppedItems + " geçersiz kayıt ayıklandı.";
    }
    if (result.recovered) {
      return summary + " içe aktarıldı; bozuk alanlar güvenle düzeltildi.";
    }
    return summary + " JSON yedekten yüklendi.";
  }

  global.BudgetTransfer = {
    buildJsonExport: buildJsonExport,
    buildCsvExport: buildCsvExport,
    parseImportText: parseImportText,
    validateImportFile: validateImportFile,
    readFileAsText: readFileAsText,
    downloadText: downloadText,
    buildResetState: buildResetState,
    describeImport: describeImport,
    describeImportPreview: describeImportPreview,
    importCounts: importCounts,
    csvCell: csvCell
  };
})(window);
