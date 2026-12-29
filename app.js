(function () {
  const root = document.documentElement;
  const themeButton = document.getElementById("btn-theme");
  const printButton = document.getElementById("btn-print");
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  const shortcutsButton = document.getElementById("btn-shortcuts");
  const shortcutHelp = document.getElementById("shortcut-help");
  const shortcutList = document.getElementById("shortcut-list");
  const closeShortcutsButton = document.getElementById("btn-close-shortcuts");
  const statusBanner = document.getElementById("status-banner");
  const emptyState = document.getElementById("empty-state");
  const emptyStateText = document.getElementById("empty-state-text");
  const emptyAddButton = document.getElementById("btn-empty-add");
  const sampleStatus = document.getElementById("sample-status");
  const loadSampleButton = document.getElementById("btn-load-sample");
  const loadSampleEmptyButton = document.getElementById("btn-load-sample-empty");
  const clearSampleButton = document.getElementById("btn-clear-sample");
  const kpiBudget = document.getElementById("kpi-budget");
  const kpiExpense = document.getElementById("kpi-expense");
  const kpiBalance = document.getElementById("kpi-balance");
  const kpiDaily = document.getElementById("kpi-daily");
  const kpiMonth = document.getElementById("kpi-month");
  const kpiDetail = document.getElementById("kpi-detail");
  const kpiExpenseCard = document.getElementById("kpi-expense-card");
  const kpiBalanceCard = document.getElementById("kpi-balance-card");
  const kpiDailyCard = document.getElementById("kpi-daily-card");
  const budgetThreshold = document.getElementById("budget-threshold");
  const budgetBadge = document.getElementById("budget-badge");
  const budgetUsage = document.getElementById("budget-usage");
  const budgetMeter = document.getElementById("budget-meter");
  const budgetMeterFill = document.getElementById("budget-meter-fill");
  const budgetAlert = document.getElementById("budget-alert");
  const budgetForm = document.getElementById("budget-form");
  const budgetInput = document.getElementById("budget-amount");
  const budgetError = document.getElementById("err-budget");
  const budgetStatus = document.getElementById("budget-status");
  const form = document.getElementById("tx-form");
  const amountInput = document.getElementById("tx-amount");
  const categoryInput = document.getElementById("tx-category");
  const noteInput = document.getElementById("tx-note");
  const dateInput = document.getElementById("tx-date");
  const formStatus = document.getElementById("form-status");
  const saveButton = document.getElementById("btn-save");
  const cancelEditButton = document.getElementById("btn-cancel-edit");
  const txList = document.getElementById("tx-list");
  const undoBar = document.getElementById("undo-bar");
  const undoText = document.getElementById("undo-text");
  const undoButton = document.getElementById("btn-undo");
  const formTitle = document.getElementById("form-title");
  const categoryForm = document.getElementById("category-form");
  const customCategoryInput = document.getElementById("custom-category");
  const customCategoryError = document.getElementById("err-custom-category");
  const categoryStatus = document.getElementById("category-status");
  const categoryTags = document.getElementById("category-tags");
  const categoryEmpty = document.getElementById("category-empty");
  const chartCaption = document.getElementById("chart-caption");
  const chartEmpty = document.getElementById("chart-empty");
  const chartEmptyText = document.getElementById("chart-empty-text");
  const chartAddButton = document.getElementById("btn-chart-add");
  const chartPanel = document.getElementById("chart-panel");
  const chartSvg = document.getElementById("category-chart");
  const chartLegend = document.getElementById("chart-legend");
  const chartDesc = document.getElementById("chart-desc");
  const trendCaption = document.getElementById("trend-caption");
  const trendEmpty = document.getElementById("trend-empty");
  const trendEmptyText = document.getElementById("trend-empty-text");
  const trendAddButton = document.getElementById("btn-trend-add");
  const trendPanel = document.getElementById("trend-panel");
  const dailyTrendEmpty = document.getElementById("daily-trend-empty");
  const dailyTrendWrap = document.getElementById("daily-trend-wrap");
  const dailyTrendSvg = document.getElementById("daily-trend-chart");
  const monthlyTrendSvg = document.getElementById("monthly-trend-chart");
  const trendLegend = document.getElementById("trend-legend");
  const trendDesc = document.getElementById("trend-desc");
  const monthSelect = document.getElementById("month-select");
  const monthPrevButton = document.getElementById("btn-month-prev");
  const monthNextButton = document.getElementById("btn-month-next");
  const filterForm = document.getElementById("filter-form");
  const filterQuery = document.getElementById("filter-query");
  const filterType = document.getElementById("filter-type");
  const filterCategory = document.getElementById("filter-category");
  const filterDateFrom = document.getElementById("filter-date-from");
  const filterDateTo = document.getElementById("filter-date-to");
  const filterStatus = document.getElementById("filter-status");
  const filterDateError = document.getElementById("err-filter-date");
  const filterEmpty = document.getElementById("filter-empty");
  const filterEmptyText = document.getElementById("filter-empty-text");
  const clearFiltersButton = document.getElementById("btn-clear-filters");
  const clearFiltersEmptyButton = document.getElementById("btn-clear-filters-empty");
  const transferStatus = document.getElementById("transfer-status");
  const exportJsonButton = document.getElementById("btn-export-json");
  const exportCsvButton = document.getElementById("btn-export-csv");
  const importJsonInput = document.getElementById("import-json");
  const importError = document.getElementById("err-import");
  const resetDataButton = document.getElementById("btn-reset-data");
  const planMonthSelect = document.getElementById("plan-month-select");
  const planMonthPrevButton = document.getElementById("btn-plan-month-prev");
  const planMonthNextButton = document.getElementById("btn-plan-month-next");
  const incomePlanCaption = document.getElementById("income-plan-caption");
  const incomePlanDetail = document.getElementById("income-plan-detail");
  const kpiExpectedIncome = document.getElementById("kpi-expected-income");
  const kpiActualIncome = document.getElementById("kpi-actual-income");
  const kpiPlanBalance = document.getElementById("kpi-plan-balance");
  const kpiPlanBalanceCard = document.getElementById("kpi-plan-balance-card");
  const incomeRuleList = document.getElementById("income-rule-list");
  const incomeRuleEmpty = document.getElementById("income-rule-empty");
  const incomeRuleEmptyText = document.getElementById("income-rule-empty-text");
  const incomeRuleForm = document.getElementById("income-rule-form");
  const incomeRuleFormTitle = document.getElementById("income-rule-form-title");
  const incomeRuleName = document.getElementById("income-rule-name");
  const incomeRuleAmount = document.getElementById("income-rule-amount");
  const incomeRuleCategory = document.getElementById("income-rule-category");
  const incomeRuleDay = document.getElementById("income-rule-day");
  const incomeRuleStatus = document.getElementById("income-rule-status");
  const saveIncomeRuleButton = document.getElementById("btn-save-income-rule");
  const cancelIncomeRuleButton = document.getElementById("btn-cancel-income-rule");
  const loadSampleIncomeButton = document.getElementById("btn-load-sample-income");
  const upcomingCaption = document.getElementById("upcoming-caption");
  const upcomingEmpty = document.getElementById("upcoming-empty");
  const upcomingEmptyText = document.getElementById("upcoming-empty-text");
  const upcomingList = document.getElementById("upcoming-list");
  const postSubscriptionsButton = document.getElementById("btn-post-subscriptions");
  const subscriptionPostStatus = document.getElementById("subscription-post-status");
  const subscriptionList = document.getElementById("subscription-list");
  const subscriptionEmpty = document.getElementById("subscription-empty");
  const subscriptionEmptyText = document.getElementById("subscription-empty-text");
  const subscriptionForm = document.getElementById("subscription-form");
  const subscriptionFormTitle = document.getElementById("subscription-form-title");
  const subscriptionName = document.getElementById("subscription-name");
  const subscriptionAmount = document.getElementById("subscription-amount");
  const subscriptionCategory = document.getElementById("subscription-category");
  const subscriptionDay = document.getElementById("subscription-day");
  const subscriptionActive = document.getElementById("subscription-active");
  const subscriptionStatus = document.getElementById("subscription-status");
  const saveSubscriptionButton = document.getElementById("btn-save-subscription");
  const cancelSubscriptionButton = document.getElementById("btn-cancel-subscription");
  const loadSampleSubscriptionButton = document.getElementById("btn-load-sample-subscription");
  const storage = window.BudgetStorage;
  const listApi = window.BudgetList;
  const categoryApi = window.BudgetCategories;
  const summaryApi = window.BudgetSummary;
  const chartApi = window.BudgetChart;
  const trendApi = window.BudgetTrend;
  const filterApi = window.BudgetFilters;
  const sampleApi = window.BudgetSample;
  const subscriptionApi = window.BudgetSubscriptions;
  const incomePlanApi = window.BudgetIncomePlan;
  const transferApi = window.BudgetTransfer;
  const shortcutsApi = window.BudgetShortcuts;

  if (!themeButton || !statusBanner || !emptyState || !storage || !listApi || !categoryApi || !summaryApi || !chartApi || !trendApi || !filterApi || !sampleApi || !subscriptionApi || !incomePlanApi || !transferApi || !shortcutsApi) {
    return;
  }

  const loaded = storage.loadState();
  let state = loaded.state;
  if (!Array.isArray(state.categories) || state.categories.length === 0) {
    state.categories = storage.CATEGORIES.slice();
  }
  if (!Array.isArray(state.subscriptions)) {
    state.subscriptions = [];
  }
  if (!Array.isArray(state.incomeRules)) {
    state.incomeRules = [];
  }
  let themeNote = "";
  let editingId = null;
  let editingSubscriptionId = null;
  let editingIncomeRuleId = null;
  let pendingUndo = null;
  let undoTimer = 0;
  let selectedMonth = trendApi.currentMonthPrefix();
  let listFilters = filterApi.defaultFilters();
  let helpOpen = false;
  let lastFocusedBeforeHelp = null;
  let filterTimer = 0;
  const UNDO_MS = 8000;
  const FILTER_DEBOUNCE_MS = 120;
  const filterNodes = {
    query: filterQuery,
    type: filterType,
    category: filterCategory,
    dateFrom: filterDateFrom,
    dateTo: filterDateTo
  };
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

  function setBanner(message, tone) {
    statusBanner.textContent = message;
    statusBanner.dataset.tone = tone || "info";
  }

  function setFormStatus(message) {
    if (formStatus) {
      formStatus.textContent = message || "";
    }
  }

  function focusNode(node, scroll) {
    return shortcutsApi.focusElement(node, { scroll: scroll === true });
  }

  function setPageInert(inert) {
    const regions = [
      document.querySelector(".skip-link"),
      document.querySelector(".topbar"),
      document.getElementById("icerik")
    ];
    for (let i = 0; i < regions.length; i += 1) {
      const region = regions[i];
      if (!region) {
        continue;
      }
      if (inert) {
        region.setAttribute("inert", "");
        region.setAttribute("aria-hidden", "true");
      } else {
        region.removeAttribute("inert");
        region.removeAttribute("aria-hidden");
      }
    }
  }

  function findItemActionButton(id, action) {
    if (!txList || typeof id !== "string" || !id) {
      return null;
    }
    const rows = txList.querySelectorAll(".tx-item");
    for (let i = 0; i < rows.length; i += 1) {
      if (rows[i].dataset.id === id) {
        return rows[i].querySelector('button[data-action="' + action + '"]');
      }
    }
    return null;
  }

  function restoreSafeFocus() {
    if (pendingUndo && undoButton && !undoBar.hidden) {
      focusNode(undoButton);
      return;
    }
    if (state.items.length === 0 && loadSampleEmptyButton && !emptyState.hidden) {
      focusNode(loadSampleEmptyButton);
      return;
    }
    if (filterEmpty && !filterEmpty.hidden && clearFiltersEmptyButton) {
      focusNode(clearFiltersEmptyButton);
      return;
    }
    const firstEdit = txList ? txList.querySelector('button[data-action="edit"]') : null;
    if (firstEdit) {
      focusNode(firstEdit);
      return;
    }
    if (amountInput) {
      focusNode(amountInput);
    }
  }

  function focusTransactionForm() {
    if (editingId) {
      setBanner("Durum: Düzenleme sürüyor. Formdaki tutar alanına geçildi.", "info");
    } else {
      setBanner("Durum: Yeni işlem formu hazır. " + dataStatusText(), "info");
    }
    focusNode(amountInput, true);
  }

  function openShortcutHelp() {
    if (!shortcutHelp || helpOpen) {
      return;
    }
    lastFocusedBeforeHelp = document.activeElement;
    helpOpen = true;
    shortcutHelp.hidden = false;
    document.body.classList.add("help-open");
    if (shortcutsButton) {
      shortcutsButton.setAttribute("aria-expanded", "true");
    }
    shortcutsApi.renderShortcutList(shortcutList);
    setBanner("Durum: Klavye kısayolları açık. Kapatmak için Esc kullanın.", "info");
    setPageInert(true);
    const panel = shortcutHelp.querySelector(".shortcut-help-panel");
    if (panel) {
      panel.scrollTop = 0;
    }
    focusNode(closeShortcutsButton || shortcutHelp, false);
  }

  function closeShortcutHelp() {
    if (!shortcutHelp || !helpOpen) {
      return false;
    }
    helpOpen = false;
    shortcutHelp.hidden = true;
    document.body.classList.remove("help-open");
    if (shortcutsButton) {
      shortcutsButton.setAttribute("aria-expanded", "false");
    }
    setPageInert(false);
    const restore = lastFocusedBeforeHelp;
    lastFocusedBeforeHelp = null;
    if (restore && typeof restore.focus === "function" && document.contains(restore)) {
      focusNode(restore);
    } else if (shortcutsButton) {
      focusNode(shortcutsButton);
    }
    setBanner("Durum: Kısayol yardımı kapatıldı. " + dataStatusText(), "info");
    return true;
  }

  function toggleShortcutHelp() {
    if (helpOpen) {
      closeShortcutHelp();
      return;
    }
    openShortcutHelp();
  }

  function snapshotState(overrides) {
    const next = {
      version: 1,
      budget: state.budget,
      theme: state.theme,
      categories: state.categories,
      items: state.items,
      subscriptions: state.subscriptions,
      incomeRules: state.incomeRules
    };
    if (overrides && typeof overrides === "object") {
      if (Object.prototype.hasOwnProperty.call(overrides, "budget")) {
        next.budget = overrides.budget;
      }
      if (Object.prototype.hasOwnProperty.call(overrides, "theme")) {
        next.theme = overrides.theme;
      }
      if (Object.prototype.hasOwnProperty.call(overrides, "categories")) {
        next.categories = overrides.categories;
      }
      if (Object.prototype.hasOwnProperty.call(overrides, "items")) {
        next.items = overrides.items;
      }
      if (Object.prototype.hasOwnProperty.call(overrides, "subscriptions")) {
        next.subscriptions = overrides.subscriptions;
      }
      if (Object.prototype.hasOwnProperty.call(overrides, "incomeRules")) {
        next.incomeRules = overrides.incomeRules;
      }
    }
    return next;
  }

  function currentCategoryValue() {
    return categoryInput ? categoryInput.value : "Yemek";
  }

  function renderCategories(selected) {
    const selectedName = typeof selected === "string" && selected ? selected : currentCategoryValue();
    categoryApi.renderSelect(categoryInput, state.categories, selectedName);
    categoryApi.renderSelect(
      subscriptionCategory,
      state.categories,
      subscriptionCategory && subscriptionCategory.value ? subscriptionCategory.value : "Abonelik"
    );
    categoryApi.renderSelect(
      incomeRuleCategory,
      state.categories,
      incomeRuleCategory && incomeRuleCategory.value ? incomeRuleCategory.value : "Burs"
    );
    categoryApi.renderTags(categoryTags, state.categories, categoryEmpty);
    const nextCategory = filterApi.renderCategoryOptions(
      filterCategory,
      state.categories,
      listFilters.category
    );
    listFilters.category = nextCategory;
  }

  function setCategoryStatus(message) {
    if (categoryStatus) {
      categoryStatus.textContent = message || "";
    }
  }

  function clearCustomCategoryError() {
    if (customCategoryError) {
      customCategoryError.hidden = true;
      customCategoryError.textContent = "";
    }
    if (customCategoryInput) {
      customCategoryInput.removeAttribute("aria-invalid");
    }
  }

  function showCustomCategoryError(message) {
    if (customCategoryError) {
      customCategoryError.hidden = false;
      customCategoryError.textContent = message;
    }
    if (customCategoryInput) {
      customCategoryInput.setAttribute("aria-invalid", "true");
      customCategoryInput.focus();
    }
  }

  function formatBudgetInput(value) {
    const amount = Number.isFinite(value) ? value : 0;
    return String(amount).replace(".", ",");
  }

  function setBudgetStatus(message) {
    if (budgetStatus) {
      budgetStatus.textContent = message || "";
    }
  }

  function clearBudgetError() {
    if (budgetError) {
      budgetError.hidden = true;
      budgetError.textContent = "";
    }
    if (budgetInput) {
      budgetInput.removeAttribute("aria-invalid");
    }
  }

  function showBudgetError(message) {
    if (budgetError) {
      budgetError.hidden = false;
      budgetError.textContent = message;
    }
    if (budgetInput) {
      budgetInput.setAttribute("aria-invalid", "true");
      budgetInput.focus();
    }
  }

  function syncBudgetInput() {
    if (!budgetInput) {
      return;
    }
    if (document.activeElement === budgetInput) {
      return;
    }
    if (budgetInput.getAttribute("aria-invalid") === "true") {
      return;
    }
    budgetInput.value = formatBudgetInput(state.budget);
  }

  function renderStoredSummary() {
    const summary = summaryApi.summarizeMonth(state.items, state.budget);
    summaryApi.renderKpis(
      {
        budget: kpiBudget,
        expense: kpiExpense,
        balance: kpiBalance,
        daily: kpiDaily,
        month: kpiMonth,
        detail: kpiDetail,
        expenseCard: kpiExpenseCard,
        balanceCard: kpiBalanceCard,
        dailyCard: kpiDailyCard
      },
      summary,
      formatMoney
    );
    summaryApi.renderThreshold(
      {
        wrap: budgetThreshold,
        badge: budgetBadge,
        usage: budgetUsage,
        meter: budgetMeter,
        fill: budgetMeterFill,
        alert: budgetAlert
      },
      summary
    );
    syncBudgetInput();

    renderCategories();
    renderTransactionList();
    renderCategoryChart();
    renderSpendingTrend();
    renderPlanPanels();
  }

  function renderCategoryChart() {
    chartApi.renderCategoryChart(
      {
        caption: chartCaption,
        empty: chartEmpty,
        emptyText: chartEmptyText,
        panel: chartPanel,
        svg: chartSvg,
        legend: chartLegend,
        desc: chartDesc
      },
      state.items
    );
  }

  function renderSpendingTrend() {
    const result = trendApi.renderTrend(
      {
        caption: trendCaption,
        empty: trendEmpty,
        emptyText: trendEmptyText,
        panel: trendPanel,
        dailyEmpty: dailyTrendEmpty,
        dailyWrap: dailyTrendWrap,
        dailySvg: dailyTrendSvg,
        monthlySvg: monthlyTrendSvg,
        legend: trendLegend,
        desc: trendDesc,
        monthSelect: monthSelect
      },
      state.items,
      selectedMonth
    );
    if (result && trendApi.isValidMonthPrefix(result.month)) {
      selectedMonth = result.month;
    }
    syncPlanMonthSelect();
  }

  function syncPlanMonthSelect() {
    if (!planMonthSelect || !monthSelect) {
      return;
    }
    planMonthSelect.replaceChildren();
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < monthSelect.options.length; i += 1) {
      const option = document.createElement("option");
      option.value = monthSelect.options[i].value;
      option.textContent = monthSelect.options[i].textContent;
      fragment.appendChild(option);
    }
    planMonthSelect.appendChild(fragment);
    planMonthSelect.value = selectedMonth;
  }

  function renderPlanPanels() {
    const monthLabel = trendApi.monthLabelFromPrefix(selectedMonth);
    const summary = incomePlanApi.summarize(state.incomeRules, state.items, state.budget, selectedMonth);
    incomePlanApi.renderSummary(
      {
        expected: kpiExpectedIncome,
        actual: kpiActualIncome,
        remaining: kpiPlanBalance,
        remainingCard: kpiPlanBalanceCard,
        detail: incomePlanDetail
      },
      summary,
      monthLabel
    );
    if (incomePlanCaption) {
      incomePlanCaption.textContent =
        monthLabel + " için yatırma gününe göre beklenen gelir, gerçekleşen gelir ve kalan bakiye.";
    }
    incomePlanApi.renderList(
      incomeRuleList,
      state.incomeRules,
      selectedMonth,
      incomeRuleEmpty,
      incomeRuleEmptyText
    );
    subscriptionApi.renderUpcoming(
      {
        caption: upcomingCaption,
        empty: upcomingEmpty,
        emptyText: upcomingEmptyText,
        list: upcomingList
      },
      state.subscriptions,
      state.items,
      selectedMonth,
      monthLabel
    );
    subscriptionApi.renderList(
      subscriptionList,
      state.subscriptions,
      subscriptionEmpty,
      subscriptionEmptyText
    );
  }

  function applySelectedMonth(nextMonth, announce) {
    const normalized = trendApi.normalizeMonthPrefix(nextMonth);
    selectedMonth = normalized;
    renderSpendingTrend();
    renderPlanPanels();
    setNodeStatus(subscriptionPostStatus, "");
    if (announce) {
      setBanner("Durum: " + trendApi.monthLabelFromPrefix(selectedMonth) + " özeti gösteriliyor. " + dataStatusText(), "info");
    }
  }

  function setFilterDateError(message) {
    const hasError = typeof message === "string" && message !== "";
    if (filterDateError) {
      filterDateError.hidden = !hasError;
      filterDateError.textContent = hasError ? message : "";
    }
    if (filterDateFrom) {
      if (hasError) {
        filterDateFrom.setAttribute("aria-invalid", "true");
      } else {
        filterDateFrom.removeAttribute("aria-invalid");
      }
    }
    if (filterDateTo) {
      if (hasError) {
        filterDateTo.setAttribute("aria-invalid", "true");
      } else {
        filterDateTo.removeAttribute("aria-invalid");
      }
    }
  }

  function readListFilters() {
    listFilters = filterApi.readFilters(filterNodes, state.categories);
    return listFilters;
  }

  function renderTransactionList() {
    const result = filterApi.applyFilters(state.items, listFilters, state.categories);
    listFilters = result.filters;
    listApi.renderList(txList, result.items);

    if (filterStatus) {
      filterStatus.textContent = filterApi.describeResult(result);
    }
    setFilterDateError(result.rangeError);

    renderSampleControls();

    if (state.items.length === 0) {
      emptyState.hidden = false;
      if (emptyStateText) {
        emptyStateText.textContent = "Henüz işlem yok. Yurt ve kampüs örnek verisini tek tıkla yükleyebilir veya formu kullanabilirsiniz.";
      }
      if (filterEmpty) {
        filterEmpty.hidden = true;
      }
      if (filterEmptyText) {
        filterEmptyText.textContent = "";
      }
      return;
    }

    emptyState.hidden = true;
    if (emptyStateText) {
      emptyStateText.textContent = "";
    }

    if (filterEmpty) {
      const noMatch = result.shown === 0;
      filterEmpty.hidden = !noMatch;
      if (filterEmptyText) {
        filterEmptyText.textContent = noMatch
          ? result.rangeError
            ? "Tarih aralığını düzeltin. Başlangıç, bitişten sonra olamaz."
            : "Filtrelere uyan işlem yok. Filtreleri temizleyerek tüm kayıtları görebilirsiniz."
          : "";
      }
    }
  }

  function clearFilterTimer() {
    if (filterTimer) {
      window.clearTimeout(filterTimer);
      filterTimer = 0;
    }
  }

  function applyListFilters(announce) {
    clearFilterTimer();
    readListFilters();
    renderTransactionList();
    if (!announce) {
      return;
    }
    const result = filterApi.applyFilters(state.items, listFilters, state.categories);
    if (result.rangeError) {
      setBanner("Durum: Tarih aralığı geçersiz. " + dataStatusText(), "warn");
      return;
    }
    setBanner("Durum: " + filterApi.describeResult(result) + " " + dataStatusText(), "info");
  }

  function clearListFilters() {
    clearFilterTimer();
    listFilters = filterApi.defaultFilters();
    filterApi.writeFilters(filterNodes, listFilters);
    if (filterCategory) {
      filterApi.renderCategoryOptions(filterCategory, state.categories, "");
    }
    renderTransactionList();
    setBanner("Durum: Filtreler temizlendi. " + dataStatusText(), "info");
    if (filterQuery && typeof filterQuery.focus === "function") {
      filterQuery.focus();
    }
  }

  function findItemIndex(id) {
    if (typeof id !== "string" || !id) {
      return -1;
    }
    for (let i = 0; i < state.items.length; i += 1) {
      if (state.items[i].id === id) {
        return i;
      }
    }
    return -1;
  }

  function cancelEditMode(announce) {
    const previousId = editingId;
    setEditMode(null);
    if (announce) {
      setFormStatus("Düzenleme iptal edildi.");
      setBanner("Durum: Düzenleme iptal edildi. " + dataStatusText(), "info");
    }
    const editBtn = findItemActionButton(previousId, "edit");
    if (editBtn) {
      focusNode(editBtn);
      return;
    }
    if (amountInput) {
      focusNode(amountInput);
    }
  }

  function setEditMode(item) {
    editingId = item ? item.id : null;
    if (formTitle) {
      formTitle.textContent = item ? "İşlemi Düzenle" : "İşlem Ekle";
    }
    if (saveButton) {
      saveButton.textContent = item ? "Güncelle" : "Kaydet";
    }
    if (cancelEditButton) {
      cancelEditButton.hidden = !item;
    }
    if (!form) {
      return;
    }
    if (!item) {
      resetFormKeepType();
      return;
    }
    const typeRadio = form.querySelector('input[name="type"][value="' + item.type + '"]');
    if (typeRadio) {
      typeRadio.checked = true;
    }
    if (amountInput) {
      amountInput.value = String(item.amount).replace(".", ",");
    }
    renderCategories(item.category);
    if (categoryInput) {
      categoryInput.value = item.category;
    }
    if (noteInput) {
      noteInput.value = item.note === "Kayıt" ? "" : item.note;
    }
    if (dateInput) {
      dateInput.value = item.date || storage.todayStamp();
    }
    clearFieldErrors();
    setFormStatus("Kayıt düzenleniyor. Değişiklikleri kaydedin veya vazgeçin.");
    if (amountInput) {
      amountInput.focus();
    }
  }

  function clearUndoTimer() {
    if (undoTimer) {
      window.clearTimeout(undoTimer);
      undoTimer = 0;
    }
  }

  function hideUndoBar() {
    const hadFocus = Boolean(undoBar && undoBar.contains(document.activeElement));
    clearUndoTimer();
    pendingUndo = null;
    if (undoBar) {
      undoBar.hidden = true;
    }
    if (undoText) {
      undoText.textContent = "";
    }
    if (hadFocus) {
      restoreSafeFocus();
    }
  }

  function showUndoBar(item) {
    pendingUndo = item;
    if (undoText) {
      undoText.textContent = "Kayıt silindi. Kısa süre içinde geri alabilirsiniz.";
    }
    if (undoBar) {
      undoBar.hidden = false;
    }
    clearUndoTimer();
    undoTimer = window.setTimeout(function () {
      hideUndoBar();
    }, UNDO_MS);
    if (undoButton && typeof undoButton.focus === "function") {
      undoButton.focus();
    }
  }

  function persistItems(nextItems) {
    const previousItems = state.items;
    state.items = nextItems;
    const saved = persistState();
    if (!saved) {
      state.items = previousItems;
      return false;
    }
    if (loaded.meta.source === "empty") {
      loaded.meta.source = "ok";
    }
    loaded.meta.recovered = false;
    return true;
  }

  function persistState() {
    return storage.saveState(state);
  }

  function persistSnapshot(nextState) {
    const previous = snapshotState();
    state.budget = nextState.budget;
    state.theme = nextState.theme;
    state.categories = nextState.categories;
    state.items = nextState.items;
    state.subscriptions = Array.isArray(nextState.subscriptions) ? nextState.subscriptions : [];
    state.incomeRules = Array.isArray(nextState.incomeRules) ? nextState.incomeRules : [];
    const saved = persistState();
    if (!saved) {
      state.budget = previous.budget;
      state.theme = previous.theme;
      state.categories = previous.categories;
      state.items = previous.items;
      state.subscriptions = previous.subscriptions;
      state.incomeRules = previous.incomeRules;
      return false;
    }
    if (loaded.meta.source === "empty") {
      loaded.meta.source = "ok";
    }
    loaded.meta.recovered = false;
    return true;
  }

  function renderSampleControls() {
    const sampleCount = sampleApi.countSampleItems(state.items);
    if (sampleStatus) {
      sampleStatus.textContent = sampleApi.describeStatus(state.items);
    }
    if (clearSampleButton) {
      clearSampleButton.disabled = sampleCount === 0;
    }
    if (loadSampleButton) {
      loadSampleButton.disabled = false;
    }
    if (loadSampleEmptyButton) {
      loadSampleEmptyButton.disabled = false;
    }
  }

  function setTransferStatus(message) {
    if (transferStatus) {
      transferStatus.textContent = message || "";
    }
  }

  function clearImportError() {
    if (importError) {
      importError.hidden = true;
      importError.textContent = "";
    }
    if (importJsonInput) {
      importJsonInput.removeAttribute("aria-invalid");
    }
  }

  function showImportError(message) {
    if (importError) {
      importError.hidden = false;
      importError.textContent = message;
    }
    if (importJsonInput) {
      importJsonInput.setAttribute("aria-invalid", "true");
    }
    setTransferStatus(message);
  }

  function resetImportInput() {
    if (importJsonInput) {
      importJsonInput.value = "";
    }
  }

  function cloneSnapshot(source) {
    const base = source && typeof source === "object" ? source : snapshotState();
    return {
      version: 1,
      budget: base.budget,
      theme: base.theme,
      categories: Array.isArray(base.categories) ? base.categories.slice() : storage.CATEGORIES.slice(),
      items: Array.isArray(base.items) ? base.items.slice() : [],
      subscriptions: Array.isArray(base.subscriptions) ? base.subscriptions.slice() : [],
      incomeRules: Array.isArray(base.incomeRules) ? base.incomeRules.slice() : []
    };
  }

  function showStateUndo(previousState, message) {
    pendingUndo = {
      mode: "restore-state",
      state: cloneSnapshot(previousState)
    };
    if (undoText) {
      undoText.textContent = message;
    }
    if (undoBar) {
      undoBar.hidden = false;
    }
    clearUndoTimer();
    undoTimer = window.setTimeout(function () {
      hideUndoBar();
    }, UNDO_MS);
    if (undoButton && typeof undoButton.focus === "function") {
      undoButton.focus();
    }
  }

  function applyImportedOrResetState(nextState) {
    const normalized = storage.normalizeState(nextState);
    if (!persistSnapshot(normalized.state)) {
      return false;
    }
    hideUndoBar();
    if (editingId) {
      setEditMode(null);
    }
    listFilters = filterApi.defaultFilters();
    filterApi.writeFilters(filterNodes, listFilters);
    selectedMonth = trendApi.currentMonthPrefix();
    applyTheme(normalized.state.theme, false);
    renderStoredSummary();
    return true;
  }

  function exportJsonBackup() {
    const built = transferApi.buildJsonExport(snapshotState());
    if (!built.ok) {
      setTransferStatus(built.error || "JSON yedek hazırlanamadı.");
      setBanner("Durum: JSON dışa aktarılamadı.", "warn");
      return;
    }
    if (!transferApi.downloadText(built.filename, "application/json;charset=utf-8", built.text)) {
      setTransferStatus("JSON dosyası indirilemedi.");
      setBanner("Durum: JSON dışa aktarılamadı.", "warn");
      return;
    }
    setTransferStatus("JSON yedek indirildi: " + built.filename);
    setBanner("Durum: JSON yedek dışa aktarıldı. " + dataStatusText(), "info");
  }

  function exportCsvBackup() {
    const built = transferApi.buildCsvExport(snapshotState());
    if (!built.ok) {
      setTransferStatus(built.error || "CSV dışa aktarma hazırlanamadı.");
      setBanner("Durum: CSV dışa aktarılamadı.", "warn");
      return;
    }
    if (!transferApi.downloadText(built.filename, "text/csv;charset=utf-8", built.text)) {
      setTransferStatus("CSV dosyası indirilemedi.");
      setBanner("Durum: CSV dışa aktarılamadı.", "warn");
      return;
    }
    setTransferStatus("CSV dosyası indirildi: " + built.filename);
    setBanner("Durum: CSV dışa aktarıldı. " + dataStatusText(), "info");
  }

  function handleJsonImport() {
    clearImportError();
    const file = importJsonInput && importJsonInput.files ? importJsonInput.files[0] : null;
    if (!file) {
      return;
    }

    const check = transferApi.validateImportFile(file);
    if (!check.ok) {
      showImportError(check.error || "JSON dosyası geçersiz.");
      setBanner("Durum: JSON içe aktarılamadı.", "warn");
      resetImportInput();
      return;
    }

    transferApi.readFileAsText(file).then(function (readResult) {
      resetImportInput();
      if (!readResult || !readResult.ok) {
        showImportError((readResult && readResult.error) || "JSON dosyası okunamadı.");
        setBanner("Durum: JSON içe aktarılamadı.", "warn");
        return;
      }

      const parsed = transferApi.parseImportText(readResult.text);
      if (!parsed.ok || !parsed.state) {
        showImportError(parsed.error || "JSON yedek doğrulanamadı.");
        setBanner("Durum: JSON içe aktarılamadı; mevcut veri korundu.", "warn");
        return;
      }

      const confirmed = window.confirm(
        "Mevcut kayıtlar seçilen JSON yedekle değiştirilsin mi? Bu işlem geri alınabilir."
      );
      if (!confirmed) {
        setTransferStatus("JSON içe aktarma iptal edildi.");
        setBanner("Durum: JSON içe aktarma iptal edildi. " + dataStatusText(), "info");
        return;
      }

      const previous = cloneSnapshot(state);
      if (!applyImportedOrResetState(parsed.state)) {
        setTransferStatus("JSON yedek kaydedilemedi.");
        setBanner("Durum: JSON içe aktarılamadı.", "warn");
        return;
      }

      const message = transferApi.describeImport(parsed);
      showStateUndo(previous, "JSON içe aktarma uygulandı. Kısa süre içinde geri alabilirsiniz.");
      setTransferStatus(message);
      setBanner("Durum: " + message + " Geri almak için Geri al düğmesini kullanın.", parsed.recovered ? "warn" : "info");
    });
  }

  function resetAllData() {
    const confirmed = window.confirm(
      "Tüm işlemler, özel kategoriler, üyelikler, gelir kuralları ve aylık bütçe sıfırlansın mı? Tema tercihi korunur. Bu işlem geri alınabilir."
    );
    if (!confirmed) {
      setTransferStatus("Sıfırlama iptal edildi.");
      setBanner("Durum: Sıfırlama iptal edildi. " + dataStatusText(), "info");
      return;
    }

    const nextState = transferApi.buildResetState(state.theme);
    if (!nextState) {
      setTransferStatus("Sıfırlama hazırlanamadı.");
      setBanner("Durum: Veri sıfırlanamadı.", "warn");
      return;
    }

    const previous = cloneSnapshot(state);
    if (!applyImportedOrResetState(nextState)) {
      setTransferStatus("Sıfırlama kaydedilemedi.");
      setBanner("Durum: Veri sıfırlanamadı.", "warn");
      return;
    }

    showStateUndo(previous, "Tüm veri sıfırlandı. Kısa süre içinde geri alabilirsiniz.");
    setTransferStatus("Tüm veri güvenle sıfırlandı. Tema tercihi korundu.");
    setBanner("Durum: Tüm veri sıfırlandı. Geri almak için Geri al düğmesini kullanın.", "warn");
  }

  function showBulkUndo(previousItems, message) {
    pendingUndo = {
      mode: "restore-list",
      items: previousItems
    };
    if (undoText) {
      undoText.textContent = message;
    }
    if (undoBar) {
      undoBar.hidden = false;
    }
    clearUndoTimer();
    undoTimer = window.setTimeout(function () {
      hideUndoBar();
    }, UNDO_MS);
    if (undoButton && typeof undoButton.focus === "function") {
      undoButton.focus();
    }
  }

  function loadSampleData() {
    const merged = sampleApi.mergeSampleItems(state.items, state.categories);
    if (!merged || !Array.isArray(merged.items)) {
      setBanner("Durum: Örnek veri hazırlanamadı.", "warn");
      return;
    }

    const mergedRulesPreview = sampleApi.mergeSampleRules(state.subscriptions, state.incomeRules, state.categories);
    if (merged.alreadyComplete && mergedRulesPreview.addedSubscriptions === 0 && mergedRulesPreview.addedIncomeRules === 0) {
      renderSampleControls();
      setBanner("Durum: Yurt/kampüs örnek verisi zaten yüklü. " + dataStatusText(), "info");
      return;
    }

    if (merged.addedCount === 0 && mergedRulesPreview.addedSubscriptions === 0 && mergedRulesPreview.addedIncomeRules === 0) {
      renderSampleControls();
      setBanner("Durum: Örnek veri eklenemedi. Kayıt sınırını kontrol edin.", "warn");
      return;
    }

    const nextBudget =
      state.items.length === 0 && state.budget === storage.DEFAULT_BUDGET
        ? sampleApi.SAMPLE_BUDGET
        : state.budget;
    const mergedRules = sampleApi.mergeSampleRules(state.subscriptions, state.incomeRules, state.categories);
    const normalized = storage.normalizeState(
      snapshotState({
        items: merged.items,
        budget: nextBudget,
        subscriptions: mergedRules.subscriptions,
        incomeRules: mergedRules.incomeRules
      })
    );

    if (normalized.state.items.length < state.items.length + merged.addedCount) {
      setBanner("Durum: Örnek veri şema doğrulamasından geçmedi.", "warn");
      return;
    }

    if (!persistSnapshot(normalized.state)) {
      setBanner("Durum: Örnek veri kaydedilemedi.", "warn");
      return;
    }

    hideUndoBar();
    if (editingId) {
      setEditMode(null);
    }
    listFilters = filterApi.defaultFilters();
    filterApi.writeFilters(filterNodes, listFilters);
    selectedMonth = trendApi.currentMonthPrefix();
    renderStoredSummary();
    setBanner(
      "Durum: " +
        merged.addedCount +
        " yurt/kampüs örnek kaydı yüklendi" +
        (mergedRules.addedSubscriptions || mergedRules.addedIncomeRules
          ? "; örnek üyelik ve gelir kuralları eklendi"
          : "") +
        ". " +
        dataStatusText(),
      "info"
    );
    if (loadSampleButton && typeof loadSampleButton.focus === "function") {
      loadSampleButton.focus();
    }
  }

  function clearSampleData() {
    if (!sampleApi.hasSampleItems(state.items)) {
      renderSampleControls();
      setBanner("Durum: Temizlenecek örnek kayıt yok. " + dataStatusText(), "info");
      return;
    }

    const confirmed = window.confirm(
      "Yurt/kampüs örnek kayıtları silinsin mi? Kendi eklediğiniz kayıtlar kalır."
    );
    if (!confirmed) {
      setBanner("Durum: Örnek veri temizleme iptal edildi. " + dataStatusText(), "info");
      return;
    }

    const previousItems = state.items.slice();
    const nextItems = sampleApi.stripSampleItems(state.items);
    const normalized = storage.normalizeState(snapshotState({ items: nextItems }));
    if (!persistItems(normalized.state.items)) {
      setBanner("Durum: Örnek veri temizlenemedi.", "warn");
      return;
    }

    if (editingId && sampleApi.isSampleId(editingId)) {
      setEditMode(null);
    }
    renderStoredSummary();
    showBulkUndo(previousItems, "Örnek kayıtlar silindi. Kısa süre içinde geri alabilirsiniz.");
    setBanner("Durum: Yurt/kampüs örnek kayıtları temizlendi. Geri almak için Geri al düğmesini kullanın.", "warn");
  }

  function applyTheme(theme, persist) {
    const next = theme === "light" ? "light" : "dark";
    root.dataset.theme = next;
    state.theme = next;
    themeButton.textContent = next === "dark" ? "Açık tema" : "Koyu tema";
    themeButton.setAttribute("aria-pressed", next === "light" ? "true" : "false");
    if (themeColorMeta) {
      themeColorMeta.setAttribute("content", next === "light" ? "#f4f7fb" : "#0f141c");
    }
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
    renderCategories("Yemek");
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

    const isEdit = typeof editingId === "string" && editingId !== "";
    if (!isEdit && state.items.length >= storage.MAX_ITEMS) {
      setFormStatus("Kayıt sınırına ulaşıldı. Yeni işlem eklenemedi.");
      setBanner("Durum: Kayıt sınırına ulaşıldı.", "warn");
      return;
    }

    if (isEdit && findItemIndex(editingId) === -1) {
      setEditMode(null);
      setFormStatus("Düzenlenen kayıt bulunamadı.");
      setBanner("Durum: Düzenleme iptal edildi.", "warn");
      return;
    }

    const result = storage.validateItemInput(
      {
        type: selectedType(),
        amount: amountInput ? amountInput.value : "",
        category: categoryInput ? categoryInput.value : "",
        note: noteInput ? noteInput.value : "",
        date: dateInput ? dateInput.value : ""
      },
      isEdit ? editingId : null,
      state.categories
    );

    if (!result.ok) {
      showFieldErrors(result.errors);
      setFormStatus("Formdaki hataları düzeltin.");
      setBanner(
        isEdit
          ? "Durum: Kayıt güncellenemedi; girdi doğrulaması başarısız."
          : "Durum: Kayıt eklenemedi; girdi doğrulaması başarısız.",
        "warn"
      );
      return;
    }

    if (isEdit) {
      const originalIndex = findItemIndex(editingId);
      const original = originalIndex === -1 ? null : state.items[originalIndex];
      if (original && original.source === "subscription") {
        result.item.source = "subscription";
        if (original.ruleId) {
          result.item.ruleId = original.ruleId;
        }
      }
    }

    let nextItems;
    if (isEdit) {
      nextItems = state.items.map(function (item) {
        return item.id === editingId ? result.item : item;
      });
    } else {
      nextItems = state.items.concat([result.item]);
    }

    const normalized = storage.normalizeState(snapshotState({ items: nextItems }));

    const expectedCount = isEdit ? state.items.length : state.items.length + 1;
    if (normalized.state.items.length !== expectedCount) {
      setFormStatus("Kayıt şema doğrulamasından geçmedi.");
      setBanner(isEdit ? "Durum: Kayıt güncellenemedi." : "Durum: Kayıt eklenemedi.", "warn");
      return;
    }

    if (!persistItems(normalized.state.items)) {
      setFormStatus("Kayıt yerel depoya yazılamadı.");
      setBanner("Durum: Kayıt kaydedilemedi.", "warn");
      return;
    }

    renderStoredSummary();
    const kind = result.item.type === "income" ? "Gelir" : "Gider";
    if (isEdit) {
      setEditMode(null);
      setFormStatus(kind + " kaydı güncellendi.");
      setBanner("Durum: " + kind + " kaydı güncellendi. " + dataStatusText(), "info");
    } else {
      resetFormKeepType();
      setFormStatus(kind + " kaydı eklendi.");
      setBanner("Durum: " + kind + " kaydı eklendi. " + dataStatusText(), "info");
    }
    if (amountInput) {
      amountInput.focus();
    }
  }

  function handleListClick(event) {
    const button = event.target.closest("button[data-action]");
    if (!button || !txList || !txList.contains(button)) {
      return;
    }
    const row = button.closest(".tx-item");
    const id = row ? row.dataset.id : "";
    const index = findItemIndex(id);
    if (index === -1) {
      return;
    }
    const item = state.items[index];
    if (button.dataset.action === "edit") {
      hideUndoBar();
      setEditMode(item);
      setBanner("Durum: Kayıt düzenleme modunda.", "info");
      return;
    }
    if (button.dataset.action === "delete") {
      const snapshot = {
        mode: "item",
        item: item,
        index: index
      };
      const nextItems = state.items.filter(function (entry) {
        return entry.id !== item.id;
      });
      if (!persistItems(nextItems)) {
        setBanner("Durum: Kayıt silinemedi.", "warn");
        return;
      }
      if (editingId === item.id) {
        setEditMode(null);
      }
      renderStoredSummary();
      showUndoBar(snapshot);
      setFormStatus("Kayıt silindi.");
      setBanner("Durum: Kayıt silindi. Geri almak için Geri al düğmesini kullanın.", "warn");
    }
  }

  function handleUndo() {
    if (!pendingUndo) {
      hideUndoBar();
      return;
    }

    if (pendingUndo.mode === "restore-state" && pendingUndo.state) {
      const restored = cloneSnapshot(pendingUndo.state);
      const normalized = storage.normalizeState(restored);
      if (!persistSnapshot(normalized.state)) {
        setBanner("Durum: Geri alma kaydedilemedi.", "warn");
        return;
      }
      hideUndoBar();
      if (editingId) {
        setEditMode(null);
      }
      listFilters = filterApi.defaultFilters();
      filterApi.writeFilters(filterNodes, listFilters);
      selectedMonth = trendApi.currentMonthPrefix();
      applyTheme(normalized.state.theme, false);
      renderStoredSummary();
      setTransferStatus("Önceki veri geri alındı.");
      setFormStatus("Önceki veri geri alındı.");
      setBanner("Durum: Önceki veri geri alındı. " + dataStatusText(), "info");
      if (resetDataButton && typeof resetDataButton.focus === "function") {
        resetDataButton.focus();
      }
      return;
    }

    if (pendingUndo.mode === "restore-list" && Array.isArray(pendingUndo.items)) {
      const restoredItems = pendingUndo.items.slice();
      const normalized = storage.normalizeState(snapshotState({ items: restoredItems }));
      if (normalized.state.items.length !== restoredItems.length) {
        setBanner("Durum: Örnek kayıtlar geri alınamadı.", "warn");
        return;
      }
      if (!persistItems(normalized.state.items)) {
        setBanner("Durum: Geri alma kaydedilemedi.", "warn");
        return;
      }
      hideUndoBar();
      renderStoredSummary();
      setFormStatus("Örnek kayıtlar geri alındı.");
      setBanner("Durum: Yurt/kampüs örnek kayıtları geri alındı. " + dataStatusText(), "info");
      if (clearSampleButton && typeof clearSampleButton.focus === "function") {
        clearSampleButton.focus();
      }
      return;
    }

    if (pendingUndo.mode === "subscription" && pendingUndo.subscription) {
      if (state.subscriptions.length >= storage.MAX_SUBSCRIPTIONS) {
        setBanner("Durum: Üyelik sınırına ulaşıldığı için geri alınamadı.", "warn");
        return;
      }
      const restoredSub = pendingUndo.subscription;
      const insertAt = Math.max(0, Math.min(pendingUndo.index, state.subscriptions.length));
      const nextSubscriptions = state.subscriptions.slice();
      nextSubscriptions.splice(insertAt, 0, restoredSub);
      const normalized = storage.normalizeState(snapshotState({ subscriptions: nextSubscriptions }));
      if (!persistSnapshot(normalized.state)) {
        setBanner("Durum: Geri alma kaydedilemedi.", "warn");
        return;
      }
      hideUndoBar();
      renderStoredSummary();
      setBanner("Durum: Silinen üyelik geri alındı. " + dataStatusText(), "info");
      return;
    }

    if (pendingUndo.mode === "income-rule" && pendingUndo.rule) {
      if (state.incomeRules.length >= storage.MAX_INCOME_RULES) {
        setBanner("Durum: Gelir kuralı sınırına ulaşıldığı için geri alınamadı.", "warn");
        return;
      }
      const restoredRule = pendingUndo.rule;
      const insertAt = Math.max(0, Math.min(pendingUndo.index, state.incomeRules.length));
      const nextRules = state.incomeRules.slice();
      nextRules.splice(insertAt, 0, restoredRule);
      const normalized = storage.normalizeState(snapshotState({ incomeRules: nextRules }));
      if (!persistSnapshot(normalized.state)) {
        setBanner("Durum: Geri alma kaydedilemedi.", "warn");
        return;
      }
      hideUndoBar();
      renderStoredSummary();
      setBanner("Durum: Silinen gelir kuralı geri alındı. " + dataStatusText(), "info");
      return;
    }

    if (!pendingUndo.item) {
      hideUndoBar();
      return;
    }
    if (state.items.length >= storage.MAX_ITEMS) {
      setBanner("Durum: Kayıt sınırına ulaşıldığı için geri alınamadı.", "warn");
      return;
    }
    const restored = pendingUndo.item;
    const insertAt = Math.max(0, Math.min(pendingUndo.index, state.items.length));
    const nextItems = state.items.slice();
    nextItems.splice(insertAt, 0, restored);
    const normalized = storage.normalizeState(snapshotState({ items: nextItems }));
    if (normalized.state.items.length !== state.items.length + 1) {
      setBanner("Durum: Kayıt geri alınamadı.", "warn");
      return;
    }
    if (!persistItems(normalized.state.items)) {
      setBanner("Durum: Geri alma kaydedilemedi.", "warn");
      return;
    }
    hideUndoBar();
    renderStoredSummary();
    setFormStatus("Silinen kayıt geri alındı.");
    setBanner("Durum: Silinen kayıt geri alındı. " + dataStatusText(), "info");
    if (txList) {
      const rows = txList.querySelectorAll(".tx-item");
      let restoredRow = null;
      for (let i = 0; i < rows.length; i += 1) {
        if (rows[i].dataset.id === restored.id) {
          restoredRow = rows[i];
          break;
        }
      }
      const editBtn = restoredRow ? restoredRow.querySelector('button[data-action="edit"]') : null;
      if (editBtn) {
        focusNode(editBtn);
      }
    }
  }

  function handleBudgetSubmit(event) {
    event.preventDefault();
    clearBudgetError();
    setBudgetStatus("");

    const result = storage.validateBudgetInput(budgetInput ? budgetInput.value : "");
    if (!result.ok) {
      showBudgetError(result.error || "Bütçe kaydedilemedi.");
      setBanner("Durum: Aylık bütçe kaydedilemedi.", "warn");
      return;
    }

    const previousBudget = state.budget;
    const normalized = storage.normalizeState(snapshotState({ budget: result.budget }));
    if (normalized.state.budget !== result.budget) {
      showBudgetError("Bütçe şema doğrulamasından geçmedi.");
      setBanner("Durum: Aylık bütçe kaydedilemedi.", "warn");
      return;
    }

    state.budget = normalized.state.budget;
    if (!persistState()) {
      state.budget = previousBudget;
      showBudgetError("Bütçe yerel depoya yazılamadı.");
      setBanner("Durum: Aylık bütçe kaydedilemedi.", "warn");
      return;
    }

    if (loaded.meta.source === "empty") {
      loaded.meta.source = "ok";
    }
    loaded.meta.recovered = false;

    renderStoredSummary();
    setBudgetStatus("Aylık bütçe kaydedildi.");
    setBanner("Durum: Aylık bütçe güncellendi. " + dataStatusText(), "info");
    if (budgetInput) {
      budgetInput.focus();
    }
  }

  function handleCategorySubmit(event) {
    event.preventDefault();
    clearCustomCategoryError();
    setCategoryStatus("");

    const result = storage.validateCategoryName(
      customCategoryInput ? customCategoryInput.value : "",
      state.categories
    );
    if (!result.ok) {
      showCustomCategoryError(result.error || "Kategori eklenemedi.");
      setBanner("Durum: Özel kategori eklenemedi.", "warn");
      return;
    }

    const previousCategories = state.categories;
    const nextCategories = state.categories.concat([result.name]);
    const normalized = storage.normalizeState(snapshotState({ categories: nextCategories }));
    if (normalized.state.categories.indexOf(result.name) === -1) {
      showCustomCategoryError("Kategori şema doğrulamasından geçmedi.");
      setBanner("Durum: Özel kategori eklenemedi.", "warn");
      return;
    }

    state.categories = normalized.state.categories;
    if (!persistState()) {
      state.categories = previousCategories;
      showCustomCategoryError("Kategori yerel depoya yazılamadı.");
      setBanner("Durum: Özel kategori kaydedilemedi.", "warn");
      return;
    }

    if (loaded.meta.source === "empty") {
      loaded.meta.source = "ok";
    }
    loaded.meta.recovered = false;

    if (customCategoryInput) {
      customCategoryInput.value = "";
    }
    renderCategories(result.name);
    setCategoryStatus(result.name + " kategorisi eklendi.");
    setBanner("Durum: " + result.name + " kategorisi eklendi. " + dataStatusText(), "info");
    if (customCategoryInput) {
      customCategoryInput.focus();
    }
  }

  function setNodeStatus(node, message) {
    if (node) {
      node.textContent = message || "";
    }
  }

  function clearRuleErrors(errorMap, inputMap) {
    const keys = Object.keys(errorMap);
    for (let i = 0; i < keys.length; i += 1) {
      const key = keys[i];
      if (errorMap[key]) {
        errorMap[key].hidden = true;
        errorMap[key].textContent = "";
      }
      if (inputMap[key]) {
        inputMap[key].removeAttribute("aria-invalid");
      }
    }
  }

  function showRuleErrors(errors, errorMap, inputMap) {
    clearRuleErrors(errorMap, inputMap);
    const keys = Object.keys(errors || {});
    let firstFocus = null;
    for (let i = 0; i < keys.length; i += 1) {
      const key = keys[i];
      const message = errors[key];
      if (errorMap[key] && typeof message === "string") {
        errorMap[key].hidden = false;
        errorMap[key].textContent = message;
      }
      if (inputMap[key]) {
        inputMap[key].setAttribute("aria-invalid", "true");
        if (!firstFocus) {
          firstFocus = inputMap[key];
        }
      }
    }
    if (firstFocus && typeof firstFocus.focus === "function") {
      firstFocus.focus();
    }
  }

  const subscriptionErrors = {
    name: document.getElementById("err-subscription-name"),
    amount: document.getElementById("err-subscription-amount"),
    category: document.getElementById("err-subscription-category"),
    payDay: document.getElementById("err-subscription-day")
  };
  const subscriptionInputs = {
    name: subscriptionName,
    amount: subscriptionAmount,
    category: subscriptionCategory,
    payDay: subscriptionDay
  };
  const incomeRuleErrors = {
    name: document.getElementById("err-income-rule-name"),
    amount: document.getElementById("err-income-rule-amount"),
    category: document.getElementById("err-income-rule-category"),
    depositDay: document.getElementById("err-income-rule-day")
  };
  const incomeRuleInputs = {
    name: incomeRuleName,
    amount: incomeRuleAmount,
    category: incomeRuleCategory,
    depositDay: incomeRuleDay
  };

  function findSubscriptionIndex(id) {
    if (typeof id !== "string" || !id) {
      return -1;
    }
    for (let i = 0; i < state.subscriptions.length; i += 1) {
      if (state.subscriptions[i].id === id) {
        return i;
      }
    }
    return -1;
  }

  function findIncomeRuleIndex(id) {
    if (typeof id !== "string" || !id) {
      return -1;
    }
    for (let i = 0; i < state.incomeRules.length; i += 1) {
      if (state.incomeRules[i].id === id) {
        return i;
      }
    }
    return -1;
  }

  function resetSubscriptionForm() {
    editingSubscriptionId = null;
    if (subscriptionFormTitle) {
      subscriptionFormTitle.textContent = "Üyelik ekle";
    }
    if (saveSubscriptionButton) {
      saveSubscriptionButton.textContent = "Kaydet";
    }
    if (cancelSubscriptionButton) {
      cancelSubscriptionButton.hidden = true;
    }
    if (subscriptionForm) {
      subscriptionForm.reset();
    }
    if (subscriptionActive) {
      subscriptionActive.checked = true;
    }
    if (subscriptionDay) {
      subscriptionDay.value = "1";
    }
    renderCategories();
    if (subscriptionCategory) {
      subscriptionCategory.value = "Abonelik";
    }
    clearRuleErrors(subscriptionErrors, subscriptionInputs);
  }

  function resetIncomeRuleForm() {
    editingIncomeRuleId = null;
    if (incomeRuleFormTitle) {
      incomeRuleFormTitle.textContent = "Gelir kuralı ekle";
    }
    if (saveIncomeRuleButton) {
      saveIncomeRuleButton.textContent = "Kaydet";
    }
    if (cancelIncomeRuleButton) {
      cancelIncomeRuleButton.hidden = true;
    }
    if (incomeRuleForm) {
      incomeRuleForm.reset();
    }
    if (incomeRuleDay) {
      incomeRuleDay.value = "1";
    }
    renderCategories();
    if (incomeRuleCategory) {
      incomeRuleCategory.value = "Burs";
    }
    clearRuleErrors(incomeRuleErrors, incomeRuleInputs);
  }

  function setSubscriptionEditMode(subscription) {
    editingSubscriptionId = subscription ? subscription.id : null;
    if (!subscription) {
      resetSubscriptionForm();
      return;
    }
    if (subscriptionFormTitle) {
      subscriptionFormTitle.textContent = "Üyeliği düzenle";
    }
    if (saveSubscriptionButton) {
      saveSubscriptionButton.textContent = "Güncelle";
    }
    if (cancelSubscriptionButton) {
      cancelSubscriptionButton.hidden = false;
    }
    if (subscriptionName) {
      subscriptionName.value = subscription.name;
    }
    if (subscriptionAmount) {
      subscriptionAmount.value = String(subscription.amount).replace(".", ",");
    }
    renderCategories();
    if (subscriptionCategory) {
      subscriptionCategory.value = subscription.category;
    }
    if (subscriptionDay) {
      subscriptionDay.value = String(subscription.payDay);
    }
    if (subscriptionActive) {
      subscriptionActive.checked = subscription.active !== false;
    }
    clearRuleErrors(subscriptionErrors, subscriptionInputs);
    setNodeStatus(subscriptionStatus, "Üyelik düzenleniyor. Değişiklikleri kaydedin veya vazgeçin.");
    if (subscriptionName) {
      subscriptionName.focus();
    }
  }

  function setIncomeRuleEditMode(rule) {
    editingIncomeRuleId = rule ? rule.id : null;
    if (!rule) {
      resetIncomeRuleForm();
      return;
    }
    if (incomeRuleFormTitle) {
      incomeRuleFormTitle.textContent = "Gelir kuralını düzenle";
    }
    if (saveIncomeRuleButton) {
      saveIncomeRuleButton.textContent = "Güncelle";
    }
    if (cancelIncomeRuleButton) {
      cancelIncomeRuleButton.hidden = false;
    }
    if (incomeRuleName) {
      incomeRuleName.value = rule.name;
    }
    if (incomeRuleAmount) {
      incomeRuleAmount.value = String(rule.amount).replace(".", ",");
    }
    renderCategories();
    if (incomeRuleCategory) {
      incomeRuleCategory.value = rule.category;
    }
    if (incomeRuleDay) {
      incomeRuleDay.value = rule.lastDay ? "last" : String(rule.depositDay);
    }
    clearRuleErrors(incomeRuleErrors, incomeRuleInputs);
    setNodeStatus(incomeRuleStatus, "Gelir kuralı düzenleniyor. Değişiklikleri kaydedin veya vazgeçin.");
    if (incomeRuleName) {
      incomeRuleName.focus();
    }
  }

  function handleSubscriptionSubmit(event) {
    event.preventDefault();
    clearRuleErrors(subscriptionErrors, subscriptionInputs);
    setNodeStatus(subscriptionStatus, "");

    const isEdit = typeof editingSubscriptionId === "string" && editingSubscriptionId !== "";
    if (!isEdit && state.subscriptions.length >= storage.MAX_SUBSCRIPTIONS) {
      setNodeStatus(subscriptionStatus, "Üyelik sınırına ulaşıldı.");
      setBanner("Durum: Üyelik sınırına ulaşıldı.", "warn");
      return;
    }

    const result = storage.validateSubscriptionInput(
      {
        name: subscriptionName ? subscriptionName.value : "",
        amount: subscriptionAmount ? subscriptionAmount.value : "",
        category: subscriptionCategory ? subscriptionCategory.value : "",
        payDay: subscriptionDay ? subscriptionDay.value : "",
        active: subscriptionActive ? subscriptionActive.checked : true
      },
      isEdit ? editingSubscriptionId : null,
      state.categories
    );

    if (!result.ok) {
      showRuleErrors(result.errors, subscriptionErrors, subscriptionInputs);
      setNodeStatus(subscriptionStatus, "Formdaki hataları düzeltin.");
      setBanner("Durum: Üyelik kaydedilemedi; girdi doğrulaması başarısız.", "warn");
      return;
    }

    let nextSubscriptions;
    if (isEdit) {
      nextSubscriptions = state.subscriptions.map(function (entry) {
        return entry.id === editingSubscriptionId ? result.subscription : entry;
      });
    } else {
      nextSubscriptions = state.subscriptions.concat([result.subscription]);
    }

    const normalized = storage.normalizeState(snapshotState({ subscriptions: nextSubscriptions }));
    const expectedCount = isEdit ? state.subscriptions.length : state.subscriptions.length + 1;
    if (normalized.state.subscriptions.length !== expectedCount) {
      setNodeStatus(subscriptionStatus, "Üyelik şema doğrulamasından geçmedi.");
      setBanner("Durum: Üyelik kaydedilemedi.", "warn");
      return;
    }

    if (!persistSnapshot(normalized.state)) {
      setNodeStatus(subscriptionStatus, "Üyelik yerel depoya yazılamadı.");
      setBanner("Durum: Üyelik kaydedilemedi.", "warn");
      return;
    }

    resetSubscriptionForm();
    renderStoredSummary();
    setNodeStatus(subscriptionStatus, isEdit ? "Üyelik güncellendi." : "Üyelik eklendi.");
    setBanner("Durum: Üyelik " + (isEdit ? "güncellendi. " : "eklendi. ") + dataStatusText(), "info");
  }

  function handleIncomeRuleSubmit(event) {
    event.preventDefault();
    clearRuleErrors(incomeRuleErrors, incomeRuleInputs);
    setNodeStatus(incomeRuleStatus, "");

    const isEdit = typeof editingIncomeRuleId === "string" && editingIncomeRuleId !== "";
    if (!isEdit && state.incomeRules.length >= storage.MAX_INCOME_RULES) {
      setNodeStatus(incomeRuleStatus, "Gelir kuralı sınırına ulaşıldı.");
      setBanner("Durum: Gelir kuralı sınırına ulaşıldı.", "warn");
      return;
    }

    const result = storage.validateIncomeRuleInput(
      {
        name: incomeRuleName ? incomeRuleName.value : "",
        amount: incomeRuleAmount ? incomeRuleAmount.value : "",
        category: incomeRuleCategory ? incomeRuleCategory.value : "",
        depositDay: incomeRuleDay ? incomeRuleDay.value : ""
      },
      isEdit ? editingIncomeRuleId : null,
      state.categories
    );

    if (!result.ok) {
      showRuleErrors(result.errors, incomeRuleErrors, incomeRuleInputs);
      setNodeStatus(incomeRuleStatus, "Formdaki hataları düzeltin.");
      setBanner("Durum: Gelir kuralı kaydedilemedi; girdi doğrulaması başarısız.", "warn");
      return;
    }

    let nextRules;
    if (isEdit) {
      nextRules = state.incomeRules.map(function (entry) {
        return entry.id === editingIncomeRuleId ? result.rule : entry;
      });
    } else {
      nextRules = state.incomeRules.concat([result.rule]);
    }

    const normalized = storage.normalizeState(snapshotState({ incomeRules: nextRules }));
    const expectedCount = isEdit ? state.incomeRules.length : state.incomeRules.length + 1;
    if (normalized.state.incomeRules.length !== expectedCount) {
      setNodeStatus(incomeRuleStatus, "Gelir kuralı şema doğrulamasından geçmedi.");
      setBanner("Durum: Gelir kuralı kaydedilemedi.", "warn");
      return;
    }

    if (!persistSnapshot(normalized.state)) {
      setNodeStatus(incomeRuleStatus, "Gelir kuralı yerel depoya yazılamadı.");
      setBanner("Durum: Gelir kuralı kaydedilemedi.", "warn");
      return;
    }

    resetIncomeRuleForm();
    renderStoredSummary();
    setNodeStatus(incomeRuleStatus, isEdit ? "Gelir kuralı güncellendi." : "Gelir kuralı eklendi.");
    setBanner("Durum: Gelir kuralı " + (isEdit ? "güncellendi. " : "eklendi. ") + dataStatusText(), "info");
  }

  function handleSubscriptionListClick(event) {
    const button = event.target.closest("button[data-action]");
    if (!button || !subscriptionList || !subscriptionList.contains(button)) {
      return;
    }
    const row = button.closest(".rule-item");
    const id = row ? row.dataset.id : "";
    const index = findSubscriptionIndex(id);
    if (index === -1) {
      return;
    }
    const subscription = state.subscriptions[index];
    if (button.dataset.action === "edit") {
      hideUndoBar();
      setSubscriptionEditMode(subscription);
      setBanner("Durum: Üyelik düzenleme modunda.", "info");
      return;
    }
    if (button.dataset.action === "toggle") {
      const nextSubscriptions = state.subscriptions.map(function (entry) {
        if (entry.id !== subscription.id) {
          return entry;
        }
        return {
          id: entry.id,
          name: entry.name,
          amount: entry.amount,
          category: entry.category,
          payDay: entry.payDay,
          active: !entry.active
        };
      });
      const normalized = storage.normalizeState(snapshotState({ subscriptions: nextSubscriptions }));
      if (!persistSnapshot(normalized.state)) {
        setBanner("Durum: Üyelik durumu değiştirilemedi.", "warn");
        return;
      }
      renderStoredSummary();
      setBanner(
        "Durum: " + subscription.name + (subscription.active ? " pasif yapıldı. " : " aktif yapıldı. ") + dataStatusText(),
        "info"
      );
      return;
    }
    if (button.dataset.action === "delete") {
      const snapshot = {
        mode: "subscription",
        subscription: subscription,
        index: index
      };
      const nextSubscriptions = state.subscriptions.filter(function (entry) {
        return entry.id !== subscription.id;
      });
      const normalized = storage.normalizeState(snapshotState({ subscriptions: nextSubscriptions }));
      if (!persistSnapshot(normalized.state)) {
        setBanner("Durum: Üyelik silinemedi.", "warn");
        return;
      }
      if (editingSubscriptionId === subscription.id) {
        resetSubscriptionForm();
      }
      renderStoredSummary();
      pendingUndo = snapshot;
      if (undoText) {
        undoText.textContent = "Üyelik silindi. Kısa süre içinde geri alabilirsiniz.";
      }
      if (undoBar) {
        undoBar.hidden = false;
      }
      clearUndoTimer();
      undoTimer = window.setTimeout(function () {
        hideUndoBar();
      }, UNDO_MS);
      if (undoButton && typeof undoButton.focus === "function") {
        undoButton.focus();
      }
      setBanner("Durum: Üyelik silindi. Geri almak için Geri al düğmesini kullanın.", "warn");
    }
  }

  function handleIncomeRuleListClick(event) {
    const button = event.target.closest("button[data-action]");
    if (!button || !incomeRuleList || !incomeRuleList.contains(button)) {
      return;
    }
    const row = button.closest(".rule-item");
    const id = row ? row.dataset.id : "";
    const index = findIncomeRuleIndex(id);
    if (index === -1) {
      return;
    }
    const rule = state.incomeRules[index];
    if (button.dataset.action === "edit") {
      hideUndoBar();
      setIncomeRuleEditMode(rule);
      setBanner("Durum: Gelir kuralı düzenleme modunda.", "info");
      return;
    }
    if (button.dataset.action === "delete") {
      const snapshot = {
        mode: "income-rule",
        rule: rule,
        index: index
      };
      const nextRules = state.incomeRules.filter(function (entry) {
        return entry.id !== rule.id;
      });
      const normalized = storage.normalizeState(snapshotState({ incomeRules: nextRules }));
      if (!persistSnapshot(normalized.state)) {
        setBanner("Durum: Gelir kuralı silinemedi.", "warn");
        return;
      }
      if (editingIncomeRuleId === rule.id) {
        resetIncomeRuleForm();
      }
      renderStoredSummary();
      pendingUndo = snapshot;
      if (undoText) {
        undoText.textContent = "Gelir kuralı silindi. Kısa süre içinde geri alabilirsiniz.";
      }
      if (undoBar) {
        undoBar.hidden = false;
      }
      clearUndoTimer();
      undoTimer = window.setTimeout(function () {
        hideUndoBar();
      }, UNDO_MS);
      if (undoButton && typeof undoButton.focus === "function") {
        undoButton.focus();
      }
      setBanner("Durum: Gelir kuralı silindi. Geri almak için Geri al düğmesini kullanın.", "warn");
    }
  }

  function handlePostSubscriptions() {
    const collected = subscriptionApi.collectDue(
      state.subscriptions,
      state.items,
      selectedMonth,
      storage.todayStamp()
    );
    if (collected.due.length === 0) {
      let message = "Seçili ay için işlenecek vadesi gelmiş üyelik yok.";
      if (collected.skippedPosted.length > 0) {
        message = "Vadesi gelen üyelikler bu ay zaten işlenmiş.";
      } else if (collected.skippedFuture.length > 0) {
        message = "Seçili ayda henüz vadesi gelmemiş üyelikler var.";
      }
      setNodeStatus(subscriptionPostStatus, message);
      setBanner("Durum: " + message + " " + dataStatusText(), "info");
      return;
    }

    if (state.items.length + collected.due.length > storage.MAX_ITEMS) {
      setNodeStatus(subscriptionPostStatus, "Kayıt sınırına ulaşıldığı için üyelikler işlenemedi.");
      setBanner("Durum: Kayıt sınırına ulaşıldı.", "warn");
      return;
    }

    const nextItems = state.items.slice();
    let added = 0;
    for (let i = 0; i < collected.due.length; i += 1) {
      const item = subscriptionApi.buildExpenseItem(collected.due[i], state.categories);
      if (!item) {
        continue;
      }
      if (subscriptionApi.findPostedItem(nextItems, item.ruleId, selectedMonth)) {
        continue;
      }
      nextItems.push(item);
      added += 1;
    }

    if (added === 0) {
      setNodeStatus(subscriptionPostStatus, "Üyelik giderleri oluşturulamadı.");
      setBanner("Durum: Üyelikler işlenemedi.", "warn");
      return;
    }

    const normalized = storage.normalizeState(snapshotState({ items: nextItems }));
    if (normalized.state.items.length !== state.items.length + added) {
      setNodeStatus(subscriptionPostStatus, "Üyelik giderleri şema doğrulamasından geçmedi.");
      setBanner("Durum: Üyelikler işlenemedi.", "warn");
      return;
    }

    if (!persistSnapshot(normalized.state)) {
      setNodeStatus(subscriptionPostStatus, "Üyelik giderleri kaydedilemedi.");
      setBanner("Durum: Üyelikler işlenemedi.", "warn");
      return;
    }

    renderStoredSummary();
    const extra = collected.skippedPosted.length
      ? " " + collected.skippedPosted.length + " üyelik bu ay zaten kayıtlıydı."
      : "";
    setNodeStatus(subscriptionPostStatus, added + " üyelik gider olarak işlendi." + extra);
    setBanner("Durum: " + added + " üyelik gider olarak işlendi." + extra + " " + dataStatusText(), "info");
  }

  if (form && dateInput) {
    dateInput.value = storage.todayStamp();
    form.addEventListener("submit", handleSubmit);
  }

  if (budgetForm) {
    budgetForm.addEventListener("submit", handleBudgetSubmit);
  }

  if (categoryForm) {
    categoryForm.addEventListener("submit", handleCategorySubmit);
  }

  if (cancelEditButton) {
    cancelEditButton.addEventListener("click", function () {
      cancelEditMode(true);
    });
  }

  if (txList) {
    txList.addEventListener("click", handleListClick);
  }

  if (undoButton) {
    undoButton.addEventListener("click", handleUndo);
  }

  if (monthSelect) {
    monthSelect.addEventListener("change", function () {
      applySelectedMonth(monthSelect.value, true);
    });
  }

  if (monthPrevButton) {
    monthPrevButton.addEventListener("click", function () {
      applySelectedMonth(trendApi.shiftMonthPrefix(selectedMonth, -1), true);
    });
  }

  if (monthNextButton) {
    monthNextButton.addEventListener("click", function () {
      applySelectedMonth(trendApi.shiftMonthPrefix(selectedMonth, 1), true);
    });
  }

  if (planMonthSelect) {
    planMonthSelect.addEventListener("change", function () {
      applySelectedMonth(planMonthSelect.value, true);
    });
  }

  if (planMonthPrevButton) {
    planMonthPrevButton.addEventListener("click", function () {
      applySelectedMonth(trendApi.shiftMonthPrefix(selectedMonth, -1), true);
    });
  }

  if (planMonthNextButton) {
    planMonthNextButton.addEventListener("click", function () {
      applySelectedMonth(trendApi.shiftMonthPrefix(selectedMonth, 1), true);
    });
  }

  if (subscriptionForm) {
    subscriptionForm.addEventListener("submit", handleSubscriptionSubmit);
  }

  if (incomeRuleForm) {
    incomeRuleForm.addEventListener("submit", handleIncomeRuleSubmit);
  }

  if (cancelSubscriptionButton) {
    cancelSubscriptionButton.addEventListener("click", function () {
      resetSubscriptionForm();
      setNodeStatus(subscriptionStatus, "Üyelik düzenlemesi iptal edildi.");
      setBanner("Durum: Üyelik düzenlemesi iptal edildi. " + dataStatusText(), "info");
    });
  }

  if (cancelIncomeRuleButton) {
    cancelIncomeRuleButton.addEventListener("click", function () {
      resetIncomeRuleForm();
      setNodeStatus(incomeRuleStatus, "Gelir kuralı düzenlemesi iptal edildi.");
      setBanner("Durum: Gelir kuralı düzenlemesi iptal edildi. " + dataStatusText(), "info");
    });
  }

  if (subscriptionList) {
    subscriptionList.addEventListener("click", handleSubscriptionListClick);
  }

  if (incomeRuleList) {
    incomeRuleList.addEventListener("click", handleIncomeRuleListClick);
  }

  if (postSubscriptionsButton) {
    postSubscriptionsButton.addEventListener("click", handlePostSubscriptions);
  }

  if (loadSampleIncomeButton) {
    loadSampleIncomeButton.addEventListener("click", loadSampleData);
  }

  if (loadSampleSubscriptionButton) {
    loadSampleSubscriptionButton.addEventListener("click", loadSampleData);
  }

  if (filterForm) {
    filterForm.addEventListener("submit", function (event) {
      event.preventDefault();
      applyListFilters(true);
    });
  }

  if (filterQuery) {
    filterQuery.addEventListener("input", function () {
      clearFilterTimer();
      filterTimer = window.setTimeout(function () {
        filterTimer = 0;
        applyListFilters(false);
      }, FILTER_DEBOUNCE_MS);
    });
  }

  if (filterType) {
    filterType.addEventListener("change", function () {
      applyListFilters(true);
    });
  }

  if (filterCategory) {
    filterCategory.addEventListener("change", function () {
      applyListFilters(true);
    });
  }

  if (filterDateFrom) {
    filterDateFrom.addEventListener("change", function () {
      applyListFilters(true);
    });
  }

  if (filterDateTo) {
    filterDateTo.addEventListener("change", function () {
      applyListFilters(true);
    });
  }

  if (clearFiltersButton) {
    clearFiltersButton.addEventListener("click", clearListFilters);
  }

  if (clearFiltersEmptyButton) {
    clearFiltersEmptyButton.addEventListener("click", clearListFilters);
  }

  if (emptyAddButton) {
    emptyAddButton.addEventListener("click", focusTransactionForm);
  }

  if (chartAddButton) {
    chartAddButton.addEventListener("click", focusTransactionForm);
  }

  if (trendAddButton) {
    trendAddButton.addEventListener("click", focusTransactionForm);
  }

  if (shortcutsButton) {
    shortcutsButton.addEventListener("click", toggleShortcutHelp);
  }

  if (closeShortcutsButton) {
    closeShortcutsButton.addEventListener("click", function () {
      closeShortcutHelp();
    });
  }

  if (shortcutHelp) {
    shortcutHelp.addEventListener("click", function (event) {
      if (event.target === shortcutHelp) {
        closeShortcutHelp();
      }
    });
  }

  shortcutsApi.renderShortcutList(shortcutList);
  shortcutsApi.bind({
    isHelpOpen: function () {
      return helpOpen;
    },
    getHelpRoot: function () {
      return shortcutHelp;
    },
    onShortcut: function (action) {
      if (action === "help") {
        toggleShortcutHelp();
        return true;
      }
      if (action === "escape") {
        if (helpOpen) {
          closeShortcutHelp();
          return true;
        }
        if (editingId) {
          cancelEditMode(true);
          return true;
        }
        return false;
      }
      if (action === "new") {
        focusTransactionForm();
        return true;
      }
      if (action === "search") {
        setBanner("Durum: Arama kutusuna geçildi. " + dataStatusText(), "info");
        focusNode(filterQuery, true);
        return true;
      }
      if (action === "budget") {
        setBanner("Durum: Aylık bütçe alanına geçildi. " + dataStatusText(), "info");
        focusNode(budgetInput, true);
        return true;
      }
      if (action === "filters") {
        setBanner("Durum: İşlem filtrelerine geçildi. " + dataStatusText(), "info");
        focusNode(filterQuery, true);
        return true;
      }
      if (action === "theme") {
        applyTheme(root.dataset.theme === "dark" ? "light" : "dark", true);
        return true;
      }
      if (action === "undo") {
        if (!pendingUndo) {
          setBanner("Durum: Geri alınacak işlem yok. " + dataStatusText(), "info");
          return true;
        }
        handleUndo();
        return true;
      }
      return false;
    }
  });

  if (loadSampleButton) {
    loadSampleButton.addEventListener("click", loadSampleData);
  }

  if (loadSampleEmptyButton) {
    loadSampleEmptyButton.addEventListener("click", loadSampleData);
  }

  if (clearSampleButton) {
    clearSampleButton.addEventListener("click", clearSampleData);
  }

  if (exportJsonButton) {
    exportJsonButton.addEventListener("click", exportJsonBackup);
  }

  if (exportCsvButton) {
    exportCsvButton.addEventListener("click", exportCsvBackup);
  }

  if (importJsonInput) {
    importJsonInput.addEventListener("change", handleJsonImport);
  }

  if (resetDataButton) {
    resetDataButton.addEventListener("click", resetAllData);
  }

  subscriptionApi.fillDaySelect(subscriptionDay, false);
  subscriptionApi.fillDaySelect(incomeRuleDay, true);
  if (subscriptionCategory) {
    subscriptionCategory.value = "Abonelik";
  }
  if (incomeRuleCategory) {
    incomeRuleCategory.value = "Burs";
  }

  renderStoredSummary();
  applyTheme(state.theme || root.dataset.theme || "dark", false);

  themeButton.addEventListener("click", function () {
    applyTheme(root.dataset.theme === "dark" ? "light" : "dark", true);
  });

  if (printButton) {
    printButton.addEventListener("click", function () {
      setBanner("Durum: Yazdırma penceresi açıldı. " + dataStatusText(), "info");
      window.print();
    });
  }
})();
