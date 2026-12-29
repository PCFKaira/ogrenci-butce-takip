(function () {
  const root = document.documentElement;
  const themeButton = document.getElementById("btn-theme");
  const statusBanner = document.getElementById("status-banner");
  const emptyState = document.getElementById("empty-state");
  const kpiBudget = document.getElementById("kpi-budget");
  const kpiExpense = document.getElementById("kpi-expense");
  const kpiBalance = document.getElementById("kpi-balance");
  const kpiDaily = document.getElementById("kpi-daily");
  const storage = window.BudgetStorage;

  if (!themeButton || !statusBanner || !emptyState || !storage) {
    return;
  }

  const loaded = storage.loadState();
  let state = loaded.state;
  let themeNote = "";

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

  function renderStoredSummary() {
    const totals = summarize(state.items);
    const balance = state.budget + totals.income - totals.expense;
    const daily = Math.max(0, Math.round(balance / daysLeftInMonth()));

    if (kpiBudget) kpiBudget.textContent = formatMoney(state.budget);
    if (kpiExpense) kpiExpense.textContent = formatMoney(totals.expense);
    if (kpiBalance) kpiBalance.textContent = formatMoney(balance);
    if (kpiDaily) kpiDaily.textContent = formatMoney(daily);

    if (state.items.length === 0) {
      emptyState.textContent = "Henüz işlem yok. Kayıtlar bu tarayıcıda yerel depoda tutulur.";
    } else {
      emptyState.textContent = state.items.length + " kayıt yerel depodan yüklendi.";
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

  renderStoredSummary();
  applyTheme(state.theme || root.dataset.theme || "dark", false);

  themeButton.addEventListener("click", function () {
    applyTheme(root.dataset.theme === "dark" ? "light" : "dark", true);
  });
})();
