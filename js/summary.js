(function (global) {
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

  function pad2(value) {
    return String(value).padStart(2, "0");
  }

  function monthPrefix(date) {
    const now = date instanceof Date ? date : new Date();
    return now.getFullYear() + "-" + pad2(now.getMonth() + 1);
  }

  function monthLabel(date) {
    const now = date instanceof Date ? date : new Date();
    const name = MONTHS[now.getMonth()] || "";
    return name + " " + now.getFullYear();
  }

  function isValidMonthPrefix(value) {
    return typeof value === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
  }

  function daysInMonthPrefix(prefix) {
    if (!isValidMonthPrefix(prefix)) {
      return 31;
    }
    const year = Number(prefix.slice(0, 4));
    const month = Number(prefix.slice(5, 7));
    return new Date(year, month, 0).getDate();
  }

  function monthLabelFromPrefix(prefix) {
    if (!isValidMonthPrefix(prefix)) {
      return monthLabel();
    }
    const monthIndex = Number(prefix.slice(5, 7)) - 1;
    return (MONTHS[monthIndex] || "") + " " + prefix.slice(0, 4);
  }

  function daysLeftInMonth(date) {
    const now = date instanceof Date ? date : new Date();
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    return Math.max(1, lastDay - now.getDate() + 1);
  }

  function daysLeftForMonth(prefix, date) {
    const now = date instanceof Date ? date : new Date();
    const current = monthPrefix(now);
    const selected = isValidMonthPrefix(prefix) ? prefix : current;
    if (selected === current) {
      return daysLeftInMonth(now);
    }
    if (selected > current) {
      return daysInMonthPrefix(selected);
    }
    return 0;
  }

  function isInCurrentMonth(item, prefix) {
    if (!item || typeof item !== "object") {
      return false;
    }
    if (typeof item.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(item.date)) {
      return true;
    }
    return item.date.slice(0, 7) === prefix;
  }

  function roundMoney(value) {
    if (!Number.isFinite(value)) {
      return 0;
    }
    return Math.round(value * 100) / 100;
  }

  function summarizeMonth(items, budget, date, selectedPrefix) {
    const now = date instanceof Date ? date : new Date();
    const prefix = isValidMonthPrefix(selectedPrefix) ? selectedPrefix : monthPrefix(now);
    const list = Array.isArray(items) ? items : [];
    const safeBudget = Number.isFinite(budget) && budget >= 0 ? budget : 0;
    let income = 0;
    let expense = 0;
    let counted = 0;

    for (let i = 0; i < list.length; i += 1) {
      const item = list[i];
      if (!isInCurrentMonth(item, prefix)) {
        continue;
      }
      const amount = Number(item.amount);
      if (!Number.isFinite(amount) || amount <= 0) {
        continue;
      }
      counted += 1;
      if (item.type === "income") {
        income += amount;
      } else if (item.type === "expense") {
        expense += amount;
      }
    }

    income = roundMoney(income);
    expense = roundMoney(expense);
    const remaining = roundMoney(safeBudget + income - expense);
    const daysLeft = daysLeftForMonth(prefix, now);
    const cashEmpty = remaining <= 0;
    const daily = !cashEmpty && daysLeft > 0 ? Math.round(remaining / daysLeft) : 0;
    const threshold = thresholdStatus(expense, safeBudget);
    const cardHint = cashEmpty
      ? "Nakit bakiye 0 veya altında. Harcamayı kredi kartı olarak işleyin ve Kredi Kartı ve Ekstre bölümünden takip edin."
      : "";

    return {
      budget: roundMoney(safeBudget),
      income: income,
      expense: expense,
      remaining: remaining,
      daily: daily,
      daysLeft: daysLeft,
      counted: counted,
      monthLabel: monthLabelFromPrefix(prefix),
      prefix: prefix,
      cashEmpty: cashEmpty,
      cardHint: cardHint,
      usageRatio: threshold.ratio,
      usagePercent: threshold.percent,
      thresholdLevel: threshold.level
    };
  }

  function thresholdStatus(expense, budget) {
    const safeExpense = Number.isFinite(expense) && expense > 0 ? roundMoney(expense) : 0;
    const safeBudget = Number.isFinite(budget) && budget > 0 ? roundMoney(budget) : 0;
    let ratio = 0;
    let level = "ok";

    if (safeBudget <= 0) {
      if (safeExpense > 0) {
        ratio = 1;
        level = "over";
      } else {
        level = "unset";
      }
    } else {
      ratio = safeExpense / safeBudget;
      if (!Number.isFinite(ratio) || ratio < 0) {
        ratio = 0;
      }
    }

    const percent = Math.round(ratio * 1000) / 10;
    const safePercent = Number.isFinite(percent) ? percent : 0;
    if (safeBudget > 0) {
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
    const data = summary && typeof summary === "object" ? summary : summarizeMonth([], 0);
    const level = data.thresholdLevel || "ok";
    const percentText = formatPercent(data.usagePercent);

    if (level === "unset") {
      return {
        badge: "Bütçe yok",
        usage: "Kullanım: —",
        alert: "Aylık bütçe 0. Gider eklenince aşım sayılır."
      };
    }
    if (level === "over") {
      return {
        badge: "Aşım %100",
        usage: "Kullanım: " + percentText,
        alert: "Aşım: Bu ay giderler aylık bütçeyi aştı (" + percentText + ")."
      };
    }
    if (level === "warn") {
      return {
        badge: "Uyarı %80",
        usage: "Kullanım: " + percentText,
        alert: "Uyarı: Bu ay bütçenin " + percentText + " kadarı kullanıldı. %80 eşiği aşıldı."
      };
    }
    return {
      badge: "Normal",
      usage: "Kullanım: " + percentText,
      alert: "Bütçe kullanımı normal aralıkta (" + percentText + ")."
    };
  }

  function setText(node, value) {
    if (node) {
      node.textContent = value;
    }
  }

  function renderKpis(nodes, summary, formatMoney) {
    const money = typeof formatMoney === "function" ? formatMoney : String;
    const data = summary && typeof summary === "object" ? summary : summarizeMonth([], 0);
    const targets = nodes && typeof nodes === "object" ? nodes : {};

    setText(targets.budget, money(data.budget));
    setText(targets.expense, money(data.expense));
    setText(targets.balance, money(data.remaining));
    setText(targets.daily, money(data.daily));
    setText(targets.month, data.monthLabel + " özeti");
    setText(
      targets.detail,
      data.monthLabel +
        " gelir: " +
        money(data.income) +
        " · Kalan gün: " +
        String(data.daysLeft) +
        " · Bugün önerilen harcama, kalan bakiyenin kalan günlere bölünmesidir."
    );
    if (targets.cardHint) {
      const hint = typeof data.cardHint === "string" ? data.cardHint : "";
      targets.cardHint.hidden = hint === "";
      targets.cardHint.textContent = hint;
    }

    if (targets.balanceCard) {
      targets.balanceCard.dataset.tone = data.remaining < 0 ? "negative" : "ok";
    }
    if (targets.dailyCard) {
      targets.dailyCard.dataset.tone = data.remaining <= 0 ? "empty" : "ok";
    }
    if (targets.expenseCard) {
      const level = data.thresholdLevel || "ok";
      targets.expenseCard.dataset.tone = level === "over" ? "negative" : level === "warn" ? "warn" : "ok";
    }
  }

  function renderThreshold(nodes, summary) {
    const data = summary && typeof summary === "object" ? summary : summarizeMonth([], 0);
    const targets = nodes && typeof nodes === "object" ? nodes : {};
    const copy = thresholdCopy(data);
    const level = data.thresholdLevel || "ok";
    const percent = Number.isFinite(data.usagePercent) ? data.usagePercent : 0;
    const fillWidth = Math.max(0, Math.min(100, percent));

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
    if (targets.meter) {
      const meterNow = Math.max(0, Math.min(100, Math.round(percent)));
      targets.meter.setAttribute("aria-valuenow", String(meterNow));
      targets.meter.setAttribute("aria-valuetext", copy.usage + " · " + copy.badge);
    }
    if (targets.fill) {
      targets.fill.style.width = String(fillWidth) + "%";
    }
  }

  global.BudgetSummary = {
    monthPrefix: monthPrefix,
    monthLabel: monthLabel,
    daysLeftInMonth: daysLeftInMonth,
    daysLeftForMonth: daysLeftForMonth,
    summarizeMonth: summarizeMonth,
    thresholdStatus: thresholdStatus,
    renderKpis: renderKpis,
    renderThreshold: renderThreshold
  };
})(window);
