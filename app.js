(function () {
  const root = document.documentElement;
  const themeButton = document.getElementById("btn-theme");
  const statusBanner = document.getElementById("status-banner");
  const emptyState = document.getElementById("empty-state");
  const kpiBudget = document.getElementById("kpi-budget");
  const kpiExpense = document.getElementById("kpi-expense");
  const kpiBalance = document.getElementById("kpi-balance");
  const kpiDaily = document.getElementById("kpi-daily");
  const form = document.getElementById("tx-form");
  const amountInput = document.getElementById("tx-amount");
  const categoryInput = document.getElementById("tx-category");
  const noteInput = document.getElementById("tx-note");
  const dateInput = document.getElementById("tx-date");
  const formStatus = document.getElementById("form-status");
  const storage = window.BudgetStorage;

  if (!themeButton || !statusBanner || !emptyState || !storage) {
    return;
  }

  const loaded = storage.loadState();
  let state = loaded.state;
  let themeNote = "";
  const fieldErrors = {
    type: document.getElementById("err-type"),
    amount: document.getElementById("err-amount"),
    category: document.getElementById("err-category"),
    note: document.getElementById("err-note"),
    date: document.getElementById("err-date")
  };
  const fieldInputs = {
    amount: amountInput,
    category: categoryInput,
    note: noteInput,
    date: dateInput
  };

  function formatMoney(value) {
    const amount = Number.isFinite(value) ? value : 0;
    return amount.toLocaleString("tr-TR") + " ₺";
  }

  function daysLeftInMonth() {
    const now = new Date();
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    return Math.max(1, lastDay - now.getDate() + 1);
  }

  function summarize(items) {
    let income = 0;
    let expense = 0;
    for (let i = 0; i < items.length; i += 1) {
      const item = items[i];
      if (item.type === "income") {
        income += item.amount;
      } else if (item.type === "expense") {
        expense += item.amount;
      }
    }
    return { income: income, expense: expense };
  }

  function setBanner(message, tone) {
    statusBanner.textContent = message;
    statusBanner.dataset.tone = tone || "info";
  }

  function setFormStatus(message) {
    if (formStatus) {
      formStatus.textContent = message || "";
    }
  }

  function renderStoredSummary() {
    const totals = summarize(state.items);
    const balance = state.budget + totals.income - totals.expense;
    const daily = Math.max(0, Math.round(balance / daysLeftInMonth()));

    if (kpiBudget) kpiBudget.textContent = formatMoney(state.budget);
    if (kpiExpense) kpiExpense.textContent = formatMoney(totals.expense);
    if (kpiBalance) kpiBalance.textContent = formatMoney(balance);
    if (kpiDaily) kpiDaily.textContent = formatMoney(daily);

    if (state.items.length === 0) {
      emptyState.textContent = "Henüz işlem yok. Gelir veya gider eklemek için formu kullanın.";
    } else {
      emptyState.textContent = state.items.length + " kayıt yerel depoda tutuluyor.";
    }
  }

  function persistState() {
    return storage.saveState(state);
  }

  function applyTheme(theme, persist) {
    const next = theme === "light" ? "light" : "dark";
    root.dataset.theme = next;
    state.theme = next;
    themeButton.textContent = next === "dark" ? "Açık tema" : "Koyu tema";
    themeButton.setAttribute("aria-pressed", next === "light" ? "true" : "false");
    themeNote = next === "dark" ? "Koyu tema etkin." : "Açık tema etkin.";

    if (persist) {
      const saved = persistState();
      if (!saved) {
        setBanner("Durum: " + themeNote + " Tema kaydedilemedi.", "warn");
        return;
      }
      if (loaded.meta.source === "empty") {
        loaded.meta.source = "ok";
      }
    }

    setBanner("Durum: " + themeNote + " " + dataStatusText(), loaded.meta.recovered ? "warn" : "info");
  }

  function dataStatusText() {
    if (loaded.meta.source === "empty") {
      return "Yerel depo boş; varsayılan kayıt hazır.";
    }
    if (loaded.meta.recovered) {
      if (loaded.meta.droppedItems > 0) {
        return "Bozuk veya geçersiz kayıtlar güvenle ayıklandı.";
      }
      return "Bozuk yerel veri güvenle sıfırlandı.";
    }
    return "Yerel veri yüklendi.";
  }

  function selectedType() {
    if (!form) {
      return "";
    }
    const checked = form.querySelector('input[name="type"]:checked');
    return checked ? checked.value : "";
  }

  function clearFieldErrors() {
    const keys = Object.keys(fieldErrors);
    for (let i = 0; i < keys.length; i += 1) {
      const key = keys[i];
      const errorNode = fieldErrors[key];
      const inputNode = fieldInputs[key];
      if (errorNode) {
        errorNode.hidden = true;
        errorNode.textContent = "";
      }
      if (inputNode) {
        inputNode.removeAttribute("aria-invalid");
      }
    }
    const radios = form ? form.querySelectorAll('input[name="type"]') : [];
    for (let i = 0; i < radios.length; i += 1) {
      radios[i].removeAttribute("aria-invalid");
    }
  }

  function showFieldErrors(errors) {
    clearFieldErrors();
    const keys = Object.keys(errors);
    let firstFocus = null;
    for (let i = 0; i < keys.length; i += 1) {
      const key = keys[i];
      const message = errors[key];
      const errorNode = fieldErrors[key];
      if (errorNode && typeof message === "string") {
        errorNode.hidden = false;
        errorNode.textContent = message;
      }
      if (key === "type" && form) {
        const radios = form.querySelectorAll('input[name="type"]');
        for (let r = 0; r < radios.length; r += 1) {
          radios[r].setAttribute("aria-invalid", "true");
        }
        if (!firstFocus && radios[0]) {
          firstFocus = radios[0];
        }
      } else if (fieldInputs[key]) {
        fieldInputs[key].setAttribute("aria-invalid", "true");
        if (!firstFocus) {
          firstFocus = fieldInputs[key];
        }
      }
    }
    if (firstFocus && typeof firstFocus.focus === "function") {
      firstFocus.focus();
    }
  }

  function resetFormKeepType() {
    if (!form) {
      return;
    }
    const type = selectedType() || "expense";
    form.reset();
    const radio = form.querySelector('input[name="type"][value="' + type + '"]');
    if (radio) {
      radio.checked = true;
    }
    if (dateInput) {
      dateInput.value = storage.todayStamp();
    }
    if (categoryInput) {
      categoryInput.value = "Yemek";
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!form) {
      return;
    }

    clearFieldErrors();
    setFormStatus("");

    if (state.items.length >= storage.MAX_ITEMS) {
      setFormStatus("Kayıt sınırına ulaşıldı. Yeni işlem eklenemedi.");
      setBanner("Durum: Kayıt sınırına ulaşıldı.", "warn");
      return;
    }

    const result = storage.validateItemInput({
      type: selectedType(),
      amount: amountInput ? amountInput.value : "",
      category: categoryInput ? categoryInput.value : "",
      note: noteInput ? noteInput.value : "",
      date: dateInput ? dateInput.value : ""
    });

    if (!result.ok) {
      showFieldErrors(result.errors);
      setFormStatus("Formdaki hataları düzeltin.");
      setBanner("Durum: Kayıt eklenemedi; girdi doğrulaması başarısız.", "warn");
      return;
    }

    const normalized = storage.normalizeState({
      version: 1,
      budget: state.budget,
      theme: state.theme,
      items: state.items.concat([result.item])
    });

    if (normalized.state.items.length !== state.items.length + 1) {
      setFormStatus("Kayıt şema doğrulamasından geçmedi.");
      setBanner("Durum: Kayıt eklenemedi.", "warn");
      return;
    }

    const previousItems = state.items;
    state.items = normalized.state.items;
    const saved = persistState();
    if (!saved) {
      state.items = previousItems;
      setFormStatus("Kayıt yerel depoya yazılamadı.");
      setBanner("Durum: Kayıt kaydedilemedi.", "warn");
      return;
    }

    if (loaded.meta.source === "empty") {
      loaded.meta.source = "ok";
    }
    loaded.meta.recovered = false;

    renderStoredSummary();
    resetFormKeepType();
    const kind = result.item.type === "income" ? "Gelir" : "Gider";
    setFormStatus(kind + " kaydı eklendi.");
    setBanner("Durum: " + kind + " kaydı eklendi. " + dataStatusText(), "info");
    if (amountInput) {
      amountInput.focus();
    }
  }

  if (form && dateInput) {
    dateInput.value = storage.todayStamp();
    form.addEventListener("submit", handleSubmit);
  }

  renderStoredSummary();
  applyTheme(state.theme || root.dataset.theme || "dark", false);

  themeButton.addEventListener("click", function () {
    applyTheme(root.dataset.theme === "dark" ? "light" : "dark", true);
  });
})();
