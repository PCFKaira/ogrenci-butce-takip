(function (global) {
  const storage = global.BudgetStorage;
  const APPROACH_DAYS = 3;

  function pad2(value) {
    return String(value).padStart(2, "0");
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

  function monthPrefixFromStamp(stamp) {
    return isValidDateString(stamp) ? stamp.slice(0, 7) : "";
  }

  function shiftMonthPrefix(prefix, delta) {
    if (typeof prefix !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(prefix)) {
      return "";
    }
    const year = Number(prefix.slice(0, 4));
    const month = Number(prefix.slice(5, 7));
    const date = new Date(year, month - 1 + (Number.isFinite(delta) ? delta : 0), 1);
    return date.getFullYear() + "-" + pad2(date.getMonth() + 1);
  }

  function stampFor(prefix, day, lastDay) {
    if (storage && typeof storage.stampForMonthDay === "function") {
      return storage.stampForMonthDay(prefix, day, lastDay === true);
    }
    return "";
  }

  function daysBetween(fromStamp, toStamp) {
    if (!isValidDateString(fromStamp) || !isValidDateString(toStamp)) {
      return null;
    }
    const fromParts = fromStamp.split("-");
    const toParts = toStamp.split("-");
    const fromUtc = Date.UTC(Number(fromParts[0]), Number(fromParts[1]) - 1, Number(fromParts[2]));
    const toUtc = Date.UTC(Number(toParts[0]), Number(toParts[1]) - 1, Number(toParts[2]));
    return Math.round((toUtc - fromUtc) / 86400000);
  }

  function nextOccurrence(day, lastDay, today) {
    const stamp = isValidDateString(today) ? today : todayStamp();
    const prefix = monthPrefixFromStamp(stamp);
    if (!prefix) {
      return "";
    }
    const thisDate = stampFor(prefix, day, lastDay);
    if (thisDate && thisDate >= stamp) {
      return thisDate;
    }
    const nextPrefix = shiftMonthPrefix(prefix, 1);
    return stampFor(nextPrefix, day, lastDay);
  }

  function formatMoney(value) {
    const amount = Number.isFinite(value) ? value : 0;
    return amount.toLocaleString("tr-TR") + " ₺";
  }

  function formatDate(value) {
    if (!isValidDateString(value)) {
      return "Tarih yok";
    }
    const parts = value.split("-");
    return parts[2] + "." + parts[1] + "." + parts[0];
  }

  function remainingLabel(days) {
    if (days === 0) {
      return "Bugün";
    }
    if (days === 1) {
      return "1 gün kaldı";
    }
    return String(days) + " gün kaldı";
  }

  function statusFor(days) {
    if (days === 0) {
      return { status: "geldi", label: "Geldi", level: "over" };
    }
    return { status: "yaklasiyor", label: "Yaklaşıyor", level: "warn" };
  }

  function pushAlert(list, entry) {
    if (!entry || !isValidDateString(entry.date)) {
      return;
    }
    const days = daysBetween(entry.today, entry.date);
    if (days === null || days < 0 || days > APPROACH_DAYS) {
      return;
    }
    const status = statusFor(days);
    list.push({
      id: entry.id,
      kind: entry.kind,
      title: entry.title,
      detail: entry.detail,
      date: entry.date,
      days: days,
      remainingLabel: remainingLabel(days),
      status: status.status,
      statusLabel: status.label,
      level: status.level
    });
  }

  function cardLooksConfigured(card, cardItems, cardPayments) {
    if (!card || typeof card !== "object") {
      return false;
    }
    if (Number.isFinite(card.limit) && card.limit > 0) {
      return true;
    }
    if (Array.isArray(cardItems) && cardItems.length > 0) {
      return true;
    }
    if (Array.isArray(cardPayments) && cardPayments.length > 0) {
      return true;
    }
    const name = typeof card.name === "string" ? card.name.trim() : "";
    const defaultName =
      storage && typeof storage.DEFAULT_CARD_NAME === "string" ? storage.DEFAULT_CARD_NAME : "Kredi Kartı";
    return Boolean(name && name !== defaultName);
  }

  function collectAlerts(state, today) {
    const data = state && typeof state === "object" ? state : {};
    const stamp = isValidDateString(today) ? today : todayStamp();
    const alerts = [];

    const subscriptions = Array.isArray(data.subscriptions) ? data.subscriptions : [];
    for (let i = 0; i < subscriptions.length; i += 1) {
      const subscription = subscriptions[i];
      if (!subscription || subscription.active === false) {
        continue;
      }
      const date = nextOccurrence(subscription.payDay, false, stamp);
      pushAlert(alerts, {
        id: "sub-" + String(subscription.id || i),
        kind: "uyelik",
        title: subscription.name || "Üyelik",
        detail: "Aylık üyelik · " + formatMoney(subscription.amount),
        date: date,
        today: stamp
      });
    }

    const incomeRules = Array.isArray(data.incomeRules) ? data.incomeRules : [];
    for (let i = 0; i < incomeRules.length; i += 1) {
      const rule = incomeRules[i];
      if (!rule) {
        continue;
      }
      const date = nextOccurrence(rule.depositDay, rule.lastDay === true, stamp);
      pushAlert(alerts, {
        id: "inc-" + String(rule.id || i),
        kind: "gelir",
        title: rule.name || "Gelir",
        detail: "Gelir yatırma · " + formatMoney(rule.amount),
        date: date,
        today: stamp
      });
    }

    if (cardLooksConfigured(data.creditCard, data.cardItems, data.cardPayments)) {
      const card = data.creditCard;
      const cardName = typeof card.name === "string" && card.name ? card.name : "Kredi Kartı";
      pushAlert(alerts, {
        id: "card-statement",
        kind: "kart-kesim",
        title: cardName + " hesap kesimi",
        detail: "Kredi kartı kesim tarihi",
        date: nextOccurrence(card.statementDay, false, stamp),
        today: stamp
      });
      pushAlert(alerts, {
        id: "card-due",
        kind: "kart-odeme",
        title: cardName + " son ödeme",
        detail: "Kredi kartı son ödeme tarihi",
        date: nextOccurrence(card.dueDay, false, stamp),
        today: stamp
      });
    }

    alerts.sort(function (a, b) {
      if (a.days !== b.days) {
        return a.days - b.days;
      }
      if (a.date === b.date) {
        return a.title < b.title ? -1 : 1;
      }
      return a.date < b.date ? -1 : 1;
    });
    return alerts;
  }

  function renderAlerts(nodes, state, today) {
    const targets = nodes && typeof nodes === "object" ? nodes : {};
    const alerts = collectAlerts(state, today);
    const arrived = [];
    const approaching = [];
    for (let i = 0; i < alerts.length; i += 1) {
      if (alerts[i].status === "geldi") {
        arrived.push(alerts[i]);
      } else {
        approaching.push(alerts[i]);
      }
    }

    if (targets.caption) {
      targets.caption.textContent =
        "Üyelik, gelir yatırma ve kart kesim/son ödeme için bugün gelenler ve 3 gün içinde yaklaşanlar.";
    }

    if (targets.badge) {
      if (arrived.length > 0) {
        targets.badge.dataset.level = "over";
        targets.badge.textContent = arrived.length + " geldi · " + approaching.length + " yaklaşıyor";
      } else if (approaching.length > 0) {
        targets.badge.dataset.level = "warn";
        targets.badge.textContent = approaching.length + " yaklaşıyor";
      } else {
        targets.badge.dataset.level = "ok";
        targets.badge.textContent = "Uyarı yok";
      }
    }

    if (targets.empty) {
      targets.empty.hidden = alerts.length !== 0;
    }
    if (targets.emptyText) {
      targets.emptyText.textContent =
        "Bugün gelen veya 3 gün içinde yaklaşan üyelik, gelir ya da kart tarihi yok.";
    }

    if (!targets.list) {
      return alerts;
    }

    targets.list.replaceChildren();
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < alerts.length; i += 1) {
      const alert = alerts[i];
      const row = document.createElement("li");
      row.className = "rule-item";
      row.dataset.status = alert.status;
      row.dataset.kind = alert.kind;

      const main = document.createElement("div");
      main.className = "rule-main";

      const name = document.createElement("strong");
      name.className = "rule-name";
      name.textContent = alert.title;

      const meta = document.createElement("span");
      meta.className = "rule-meta";
      meta.textContent =
        formatDate(alert.date) + " · " + alert.remainingLabel + " · " + alert.detail;

      const badge = document.createElement("span");
      badge.className = "status-badge";
      badge.dataset.level = alert.level;
      badge.textContent = alert.statusLabel;

      main.appendChild(name);
      main.appendChild(meta);
      main.appendChild(badge);
      row.appendChild(main);
      fragment.appendChild(row);
    }
    targets.list.appendChild(fragment);
    targets.list.hidden = alerts.length === 0;
    return alerts;
  }

  global.BudgetAlerts = {
    APPROACH_DAYS: APPROACH_DAYS,
    daysBetween: daysBetween,
    nextOccurrence: nextOccurrence,
    collectAlerts: collectAlerts,
    renderAlerts: renderAlerts
  };
})(window);
