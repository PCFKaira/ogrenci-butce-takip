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

  function daysLeftInMonth(date) {
    const now = date instanceof Date ? date : new Date();
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    return Math.max(1, lastDay - now.getDate() + 1);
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

  function summarizeMonth(items, budget, date) {
    const now = date instanceof Date ? date : new Date();
    const prefix = monthPrefix(now);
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
    const daysLeft = daysLeftInMonth(now);
    const daily = remaining > 0 ? Math.round(remaining / daysLeft) : 0;

    return {
      budget: roundMoney(safeBudget),
      income: income,
      expense: expense,
      remaining: remaining,
      daily: daily,
      daysLeft: daysLeft,
      counted: counted,
      monthLabel: monthLabel(now),
      prefix: prefix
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
      "Bu ay gelir: " +
        money(data.income) +
        " · Ay sonuna " +
        String(data.daysLeft) +
        " gün · Günlük limit kalan bakiyenin günlere bölünmesidir."
    );

    if (targets.balanceCard) {
      targets.balanceCard.dataset.tone = data.remaining < 0 ? "negative" : "ok";
    }
    if (targets.dailyCard) {
      targets.dailyCard.dataset.tone = data.remaining <= 0 ? "empty" : "ok";
    }
  }

  global.BudgetSummary = {
    monthPrefix: monthPrefix,
    monthLabel: monthLabel,
    daysLeftInMonth: daysLeftInMonth,
    summarizeMonth: summarizeMonth,
    renderKpis: renderKpis
  };
})(window);
