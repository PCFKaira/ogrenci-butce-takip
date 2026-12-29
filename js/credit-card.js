(function (global) {
  const storage = global.BudgetStorage;
  const MONTHS = [
    "Ocak",
    "Şubat",
    "Mart",
    "Nisan",
    "Mayıs",
    "Haziran",
    "Temmuz",
    "Ağustos",
    "Eylül",
    "Ekim",
    "Kasım",
    "Aralık"
  ];
  const PERIOD_SPAN = 12;
  const FUTURE_SPAN = 11;
  const ALLOWED_INSTALLMENTS = [1, 3, 6, 9, 12];

  function pad2(value) {
    return String(value).padStart(2, "0");
  }

  function roundMoney(value) {
    if (!Number.isFinite(value)) {
      return 0;
    }
    return Math.round(value * 100) / 100;
  }

  function formatMoney(value) {
    const amount = Number.isFinite(value) ? value : 0;
    return amount.toLocaleString("tr-TR") + " ₺";
  }

  function formatDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return "Tarih yok";
    }
    const parts = value.split("-");
    return parts[2] + "." + parts[1] + "." + parts[0];
  }

  function todayStamp() {
    return storage && typeof storage.todayStamp === "function" ? storage.todayStamp() : "";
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

  function isValidMonthPrefix(value) {
    return typeof value === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
  }

  function monthPrefixFromStamp(stamp) {
    if (isValidDateString(stamp)) {
      return stamp.slice(0, 7);
    }
    const today = todayStamp();
    return isValidDateString(today) ? today.slice(0, 7) : "2026-01";
  }

  function shiftMonthPrefix(prefix, delta) {
    if (!isValidMonthPrefix(prefix)) {
      return monthPrefixFromStamp(todayStamp());
    }
    const year = Number(prefix.slice(0, 4));
    const month = Number(prefix.slice(5, 7));
    const date = new Date(year, month - 1 + (Number.isFinite(delta) ? delta : 0), 1);
    return date.getFullYear() + "-" + pad2(date.getMonth() + 1);
  }

  function monthLabelFromPrefix(prefix) {
    if (!isValidMonthPrefix(prefix)) {
      return "";
    }
    const monthIndex = Number(prefix.slice(5, 7)) - 1;
    return (MONTHS[monthIndex] || "") + " " + prefix.slice(0, 4);
  }

  function stampForMonthDay(prefix, day) {
    if (storage && typeof storage.stampForMonthDay === "function") {
      return storage.stampForMonthDay(prefix, day, false);
    }
    return prefix + "-" + pad2(Math.max(1, Math.min(Number(day) || 1, 28)));
  }

  function addDays(stamp, days) {
    if (!isValidDateString(stamp)) {
      return todayStamp();
    }
    const parts = stamp.split("-");
    const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]) + days);
    return date.getFullYear() + "-" + pad2(date.getMonth() + 1) + "-" + pad2(date.getDate());
  }

  function safeCard(card) {
    const fallback = storage && typeof storage.defaultCreditCard === "function"
      ? storage.defaultCreditCard()
      : { name: "Kredi Kartı", limit: 0, statementDay: 15, dueDay: 25 };
    if (!card || typeof card !== "object") {
      return fallback;
    }
    return {
      name: typeof card.name === "string" && card.name ? card.name : fallback.name,
      limit: Number.isFinite(card.limit) && card.limit >= 0 ? card.limit : 0,
      statementDay: Number.isInteger(card.statementDay) ? card.statementDay : fallback.statementDay,
      dueDay: Number.isInteger(card.dueDay) ? card.dueDay : fallback.dueDay
    };
  }

  function periodBounds(endPrefix, statementDay) {
    const prefix = isValidMonthPrefix(endPrefix) ? endPrefix : monthPrefixFromStamp(todayStamp());
    const end = stampForMonthDay(prefix, statementDay);
    const prevPrefix = shiftMonthPrefix(prefix, -1);
    const prevClose = stampForMonthDay(prevPrefix, statementDay);
    return {
      endPrefix: prefix,
      start: addDays(prevClose, 1),
      end: end,
      label: formatDate(addDays(prevClose, 1)) + " – " + formatDate(end)
    };
  }

  function currentPeriodPrefix(card, today) {
    const safe = safeCard(card);
    const stamp = isValidDateString(today) ? today : todayStamp();
    const prefix = monthPrefixFromStamp(stamp);
    const close = stampForMonthDay(prefix, safe.statementDay);
    if (stamp <= close) {
      return prefix;
    }
    return shiftMonthPrefix(prefix, 1);
  }

  function itemInPeriod(item, bounds) {
    if (!item || !bounds) {
      return false;
    }
    const date = typeof item.date === "string" && isValidDateString(item.date) ? item.date : bounds.end;
    return date >= bounds.start && date <= bounds.end;
  }

  function installmentCount(item) {
    const value = Number(item && item.installments);
    for (let i = 0; i < ALLOWED_INSTALLMENTS.length; i += 1) {
      if (ALLOWED_INSTALLMENTS[i] === value) {
        return value;
      }
    }
    return 1;
  }

  function installmentAmounts(amount, count) {
    const total = Number.isFinite(amount) && amount > 0 ? roundMoney(amount) : 0;
    const n = Number.isInteger(count) && count > 0 ? count : 1;
    const cents = Math.round(total * 100);
    const base = Math.floor(cents / n);
    const slices = [];
    let used = 0;
    for (let i = 0; i < n - 1; i += 1) {
      slices.push(base / 100);
      used += base;
    }
    slices.push((cents - used) / 100);
    return slices;
  }

  function monthDiff(fromPrefix, toPrefix) {
    if (!isValidMonthPrefix(fromPrefix) || !isValidMonthPrefix(toPrefix)) {
      return 0;
    }
    const from = Number(fromPrefix.slice(0, 4)) * 12 + Number(fromPrefix.slice(5, 7));
    const to = Number(toPrefix.slice(0, 4)) * 12 + Number(toPrefix.slice(5, 7));
    return to - from;
  }

  function purchasePeriodPrefix(item, card) {
    const stamp = item && typeof item.date === "string" && isValidDateString(item.date)
      ? item.date
      : todayStamp();
    return currentPeriodPrefix(card, stamp);
  }

  function installmentInPeriod(item, card, periodPrefix) {
    if (!item) {
      return null;
    }
    const count = installmentCount(item);
    const start = purchasePeriodPrefix(item, card);
    const offset = monthDiff(start, periodPrefix);
    if (offset < 0 || offset >= count) {
      return null;
    }
    const slices = installmentAmounts(item.amount, count);
    return {
      index: offset + 1,
      count: count,
      amount: slices[offset]
    };
  }

  function collectPeriodInstallments(cardItems, card, periodPrefix) {
    const list = Array.isArray(cardItems) ? cardItems : [];
    const items = [];
    let spend = 0;
    let expected = 0;
    for (let i = 0; i < list.length; i += 1) {
      const slice = installmentInPeriod(list[i], card, periodPrefix);
      if (!slice) {
        continue;
      }
      const view = {
        id: list[i].id,
        category: list[i].category,
        note: list[i].note,
        date: list[i].date,
        amount: slice.amount,
        fullAmount: list[i].amount,
        installments: slice.count,
        installmentIndex: slice.index,
        source: list[i].source === "subscription" ? "subscription" : ""
      };
      items.push(view);
      spend += slice.amount;
      if (slice.count > 1) {
        expected += slice.amount;
      }
    }
    return {
      items: items,
      spend: roundMoney(spend),
      expectedInstallment: roundMoney(expected)
    };
  }

  function sumAmounts(list) {
    const items = Array.isArray(list) ? list : [];
    let total = 0;
    for (let i = 0; i < items.length; i += 1) {
      const amount = Number(items[i] && items[i].amount);
      if (Number.isFinite(amount) && amount > 0) {
        total += amount;
      }
    }
    return roundMoney(total);
  }

  function thresholdStatus(used, limit) {
    const safeUsed = Number.isFinite(used) && used > 0 ? roundMoney(used) : 0;
    const safeLimit = Number.isFinite(limit) && limit > 0 ? roundMoney(limit) : 0;
    let ratio = 0;
    let level = "ok";

    if (safeLimit <= 0) {
      if (safeUsed > 0) {
        ratio = 1;
        level = "over";
      } else {
        level = "unset";
      }
    } else {
      ratio = safeUsed / safeLimit;
      if (!Number.isFinite(ratio) || ratio < 0) {
        ratio = 0;
      }
    }

    const percent = Math.round(ratio * 1000) / 10;
    const safePercent = Number.isFinite(percent) ? percent : 0;
    if (safeLimit > 0) {
      if (ratio >= 1 || safePercent >= 100) {
        level = "over";
      } else if (ratio >= 0.8 || safePercent >= 80) {
        level = "warn";
      }
    }

    return {
      ratio: ratio,
      percent: safePercent,
      level: level
    };
  }

  function formatPercent(value) {
    const amount = Number.isFinite(value) ? value : 0;
    return "%" + amount.toLocaleString("tr-TR", { maximumFractionDigits: 1 });
  }

  function thresholdCopy(summary) {
    const data = summary && typeof summary === "object" ? summary : {};
    const level = data.thresholdLevel || "ok";
    const percentText = formatPercent(data.usagePercent);

    if (level === "unset") {
      return {
        badge: "Limit yok",
        usage: "Doluluk: —",
        alert: "Kart limiti girilmedi. Limit kaydedince doluluk burada görünür."
      };
    }
    if (level === "over") {
      return {
        badge: "Aşım %100",
        usage: "Doluluk: " + percentText,
        alert: "Aşım: Kullanılan limit kart limitini doldurdu veya aştı (" + percentText + ")."
      };
    }
    if (level === "warn") {
      return {
        badge: "Uyarı %80",
        usage: "Doluluk: " + percentText,
        alert: "Uyarı: Kart limitinin " + percentText + " kadarı kullanıldı. %80 eşiği aşıldı."
      };
    }
    return {
      badge: "Normal",
      usage: "Doluluk: " + percentText,
      alert: "Kart limiti kullanımı normal aralıkta (" + percentText + ")."
    };
  }

  function summarize(card, cardItems, cardPayments, periodPrefix, today) {
    const safe = safeCard(card);
    const stamp = isValidDateString(today) ? today : todayStamp();
    const currentPrefix = currentPeriodPrefix(safe, stamp);
    const selectedPrefix = isValidMonthPrefix(periodPrefix) ? periodPrefix : currentPrefix;
    const currentBounds = periodBounds(currentPrefix, safe.statementDay);
    const selectedBounds = periodBounds(selectedPrefix, safe.statementDay);
    const charges = sumAmounts(cardItems);
    const payments = sumAmounts(cardPayments);
    const used = roundMoney(Math.max(0, charges - payments));
    const available = roundMoney(Math.max(0, safe.limit - used));
    const threshold = thresholdStatus(used, safe.limit);
    const list = Array.isArray(cardItems) ? cardItems : [];
    const selectedInstallments = collectPeriodInstallments(list, safe, selectedPrefix);
    const currentInstallments = collectPeriodInstallments(list, safe, currentPrefix);
    const periodItems = selectedInstallments.items;
    const statementDebt = used;
    const duePrefix = selectedPrefix;
    const dueDate = stampForMonthDay(
      safe.dueDay > safe.statementDay ? duePrefix : shiftMonthPrefix(duePrefix, 1),
      safe.dueDay
    );

    return {
      card: safe,
      used: used,
      available: available,
      charges: charges,
      payments: payments,
      statementDebt: statementDebt,
      periodSpend: selectedInstallments.spend,
      currentPeriodSpend: currentInstallments.spend,
      expectedInstallment: selectedInstallments.expectedInstallment,
      periodItems: periodItems,
      periodPrefix: selectedPrefix,
      currentPrefix: currentPrefix,
      bounds: selectedBounds,
      currentBounds: currentBounds,
      dueDate: dueDate,
      usageRatio: threshold.ratio,
      usagePercent: threshold.percent,
      thresholdLevel: threshold.level
    };
  }

  function listPeriodOptions(card, today) {
    const current = currentPeriodPrefix(card, today);
    const options = [];
    for (let offset = FUTURE_SPAN; offset >= 1; offset -= 1) {
      const prefix = shiftMonthPrefix(current, offset);
      const bounds = periodBounds(prefix, safeCard(card).statementDay);
      options.push({
        value: prefix,
        label: monthLabelFromPrefix(prefix) + " · " + bounds.label
      });
    }
    for (let offset = 0; offset < PERIOD_SPAN; offset += 1) {
      const prefix = shiftMonthPrefix(current, -offset);
      const bounds = periodBounds(prefix, safeCard(card).statementDay);
      options.push({
        value: prefix,
        label: monthLabelFromPrefix(prefix) + " · " + bounds.label
      });
    }
    return options;
  }

  function setText(node, value) {
    if (node) {
      node.textContent = value;
    }
  }

  function renderPeriodSelect(select, card, selected, today) {
    if (!select) {
      return currentPeriodPrefix(card, today);
    }
    const options = listPeriodOptions(card, today);
    const keep = isValidMonthPrefix(selected) ? selected : currentPeriodPrefix(card, today);
    select.replaceChildren();
    const fragment = document.createDocumentFragment();
    let found = false;
    for (let i = 0; i < options.length; i += 1) {
      const option = document.createElement("option");
      option.value = options[i].value;
      option.textContent = options[i].label;
      fragment.appendChild(option);
      if (options[i].value === keep) {
        found = true;
      }
    }
    if (!found && isValidMonthPrefix(keep)) {
      const extra = document.createElement("option");
      extra.value = keep;
      extra.textContent = monthLabelFromPrefix(keep);
      fragment.appendChild(extra);
    }
    select.appendChild(fragment);
    select.value = keep;
    if (select.value !== keep && options[0]) {
      select.value = options[0].value;
    }
    return select.value || currentPeriodPrefix(card, today);
  }

  function renderSummary(nodes, summary, formatMoneyFn) {
    const money = typeof formatMoneyFn === "function" ? formatMoneyFn : formatMoney;
    const data = summary && typeof summary === "object" ? summary : summarize(null, [], [], "", todayStamp());
    const targets = nodes && typeof nodes === "object" ? nodes : {};
    const copy = thresholdCopy(data);
    const level = data.thresholdLevel || "ok";
    const percent = Number.isFinite(data.usagePercent) ? data.usagePercent : 0;
    const fillWidth = Math.max(0, Math.min(100, percent));

    setText(targets.name, data.card.name);
    setText(targets.limit, money(data.card.limit));
    setText(targets.used, money(data.used));
    setText(targets.available, money(data.available));
    setText(targets.debt, money(data.statementDebt));
    setText(
      targets.detail,
      "Hesap kesim: ayın " +
        String(data.card.statementDay) +
        ". günü · Son ödeme: " +
        formatDate(data.dueDate) +
        " · Bu bölüm nakit kalan bakiyeden ayrı hesaplanır."
    );
    setText(targets.badge, copy.badge);
    setText(targets.usage, copy.usage);
    setText(targets.alert, copy.alert);

    if (targets.badge) {
      targets.badge.dataset.level = level;
    }
    if (targets.wrap) {
      targets.wrap.dataset.level = level;
    }
    if (targets.alert) {
      targets.alert.dataset.level = level;
    }
    if (targets.availableCard) {
      targets.availableCard.dataset.tone = data.available <= 0 && data.card.limit > 0 ? "negative" : "ok";
    }
    if (targets.usedCard) {
      targets.usedCard.dataset.tone = level === "over" ? "negative" : level === "warn" ? "warn" : "ok";
    }
    if (targets.debtCard) {
      targets.debtCard.dataset.tone = data.statementDebt > 0 ? "warn" : "ok";
    }
    if (targets.meter) {
      const meterNow = Math.max(0, Math.min(100, Math.round(percent)));
      targets.meter.setAttribute("aria-valuenow", String(meterNow));
      targets.meter.setAttribute("aria-valuetext", copy.usage + " · " + copy.badge);
    }
    if (targets.fill) {
      targets.fill.style.width = String(fillWidth) + "%";
    }
  }

  function compareCardItems(a, b) {
    const dateA = typeof a.date === "string" ? a.date : "";
    const dateB = typeof b.date === "string" ? b.date : "";
    if (dateA !== dateB) {
      return dateA < dateB ? 1 : -1;
    }
    const idA = typeof a.id === "string" ? a.id : "";
    const idB = typeof b.id === "string" ? b.id : "";
    if (idA === idB) {
      return 0;
    }
    return idA < idB ? 1 : -1;
  }

  function renderStatementList(nodes, summary) {
    const targets = nodes && typeof nodes === "object" ? nodes : {};
    const data = summary && typeof summary === "object" ? summary : summarize(null, [], [], "", todayStamp());
    const items = Array.isArray(data.periodItems) ? data.periodItems.slice().sort(compareCardItems) : [];

    const expected = Number.isFinite(data.expectedInstallment) ? data.expectedInstallment : 0;
    if (targets.caption) {
      targets.caption.textContent =
        data.bounds.label +
        " dönemi · " +
        items.length +
        " harcama · Dönem toplamı " +
        formatMoney(data.periodSpend) +
        " · Beklenen taksit tutarı " +
        formatMoney(expected);
    }

    if (targets.empty) {
      targets.empty.hidden = items.length !== 0;
    }
    if (targets.emptyText) {
      targets.emptyText.textContent =
        items.length === 0
          ? "Bu ekstre döneminde kart harcaması veya beklenen taksit yok. Nakit yetmediğinde gideri kredi kartı olarak işleyebilirsiniz."
          : "";
    }

    if (!targets.list) {
      return items;
    }

    targets.list.replaceChildren();
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < items.length; i += 1) {
      const item = items[i];
      const row = document.createElement("li");
      row.className = "tx-item";
      row.dataset.id = item.id;
      row.dataset.type = "expense";

      const main = document.createElement("div");
      main.className = "tx-main";

      const note = document.createElement("strong");
      note.className = "tx-note";
      note.textContent = item.note;

      const tags = document.createElement("div");
      tags.className = "tx-tags";

      const kindTag = document.createElement("span");
      kindTag.className = "tx-tag";
      kindTag.dataset.kind = "card";
      kindTag.textContent = "Kredi kartı";

      const categoryTag = document.createElement("span");
      categoryTag.className = "tx-tag tx-tag-category";
      categoryTag.textContent = typeof item.category === "string" && item.category ? item.category : "Diğer";

      tags.appendChild(kindTag);
      tags.appendChild(categoryTag);

      if (item.source === "subscription") {
        const subscriptionTag = document.createElement("span");
        subscriptionTag.className = "tx-tag";
        subscriptionTag.dataset.kind = "card";
        subscriptionTag.textContent = "Üyelik";
        tags.appendChild(subscriptionTag);
      }

      const installmentCountValue = installmentCount(item);
      if (installmentCountValue > 1) {
        const installmentTag = document.createElement("span");
        installmentTag.className = "tx-tag";
        installmentTag.dataset.kind = "card";
        const index = Number.isInteger(item.installmentIndex) ? item.installmentIndex : 1;
        installmentTag.textContent = String(index) + "/" + String(installmentCountValue) + " taksit";
        tags.appendChild(installmentTag);
      }

      const meta = document.createElement("span");
      meta.className = "tx-meta";
      meta.textContent = formatDate(item.date);

      main.appendChild(note);
      main.appendChild(tags);
      main.appendChild(meta);

      const side = document.createElement("div");
      side.className = "tx-side";

      const amount = document.createElement("span");
      amount.className = "tx-amount";
      amount.textContent = "−" + formatMoney(item.amount);

      const actions = document.createElement("div");
      actions.className = "tx-actions";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn-secondary";
      editBtn.dataset.action = "edit";
      editBtn.textContent = "Düzenle";
      editBtn.setAttribute("aria-label", item.note + " kart harcamasını düzenle");

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "btn-danger";
      deleteBtn.dataset.action = "delete";
      deleteBtn.textContent = "Sil";
      deleteBtn.setAttribute("aria-label", item.note + " kart harcamasını sil");

      actions.appendChild(editBtn);
      actions.appendChild(deleteBtn);
      side.appendChild(amount);
      side.appendChild(actions);
      row.appendChild(main);
      row.appendChild(side);
      fragment.appendChild(row);
    }
    targets.list.appendChild(fragment);
    targets.list.hidden = items.length === 0;
    return items;
  }

  function fillDaySelect(select) {
    if (!select) {
      return;
    }
    const previous = select.value;
    select.replaceChildren();
    const fragment = document.createDocumentFragment();
    for (let day = 1; day <= 31; day += 1) {
      const option = document.createElement("option");
      option.value = String(day);
      option.textContent = String(day);
      fragment.appendChild(option);
    }
    select.appendChild(fragment);
    if (previous) {
      select.value = previous;
    }
    if (!select.value) {
      select.value = "1";
    }
  }

  global.BudgetCreditCard = {
    summarize: summarize,
    currentPeriodPrefix: currentPeriodPrefix,
    periodBounds: periodBounds,
    listPeriodOptions: listPeriodOptions,
    renderPeriodSelect: renderPeriodSelect,
    renderSummary: renderSummary,
    renderStatementList: renderStatementList,
    fillDaySelect: fillDaySelect,
    formatMoney: formatMoney,
    thresholdStatus: thresholdStatus,
    installmentCount: installmentCount,
    installmentInPeriod: installmentInPeriod
  };
})(window);
