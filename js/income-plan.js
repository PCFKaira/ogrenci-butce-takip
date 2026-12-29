(function (global) {
  const storage = global.BudgetStorage;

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

  function roundMoney(value) {
    if (!Number.isFinite(value)) {
      return 0;
    }
    return Math.round(value * 100) / 100;
  }

  function todayStamp() {
    return storage && typeof storage.todayStamp === "function" ? storage.todayStamp() : "";
  }

  function depositDateFor(rule, monthPrefix) {
    if (!rule || !storage || typeof storage.stampForMonthDay !== "function") {
      return "";
    }
    return storage.stampForMonthDay(monthPrefix, rule.depositDay, rule.lastDay === true);
  }

  function monthTotals(items, monthPrefix) {
    const list = Array.isArray(items) ? items : [];
    let income = 0;
    let expense = 0;
    for (let i = 0; i < list.length; i += 1) {
      const item = list[i];
      if (!item || typeof item.date !== "string" || item.date.slice(0, 7) !== monthPrefix) {
        continue;
      }
      const amount = Number(item.amount);
      if (!Number.isFinite(amount) || amount <= 0) {
        continue;
      }
      if (item.type === "income") {
        income += amount;
      } else if (item.type === "expense") {
        expense += amount;
      }
    }
    return {
      income: roundMoney(income),
      expense: roundMoney(expense)
    };
  }

  function summarize(rules, items, budget, monthPrefix) {
    const list = Array.isArray(rules) ? rules : [];
    const safeBudget = Number.isFinite(budget) && budget >= 0 ? budget : 0;
    let expected = 0;
    for (let i = 0; i < list.length; i += 1) {
      const amount = Number(list[i] && list[i].amount);
      if (Number.isFinite(amount) && amount > 0) {
        expected += amount;
      }
    }
    expected = roundMoney(expected);
    const totals = monthTotals(items, monthPrefix);
    const remaining = roundMoney(safeBudget + totals.income - totals.expense);
    const pending = roundMoney(expected - totals.income);
    return {
      expected: expected,
      actual: totals.income,
      expense: totals.expense,
      remaining: remaining,
      pending: pending,
      budget: roundMoney(safeBudget),
      monthPrefix: monthPrefix
    };
  }

  function ruleStatus(rule, monthPrefix, today) {
    const date = depositDateFor(rule, monthPrefix);
    const stamp = typeof today === "string" && today ? today : todayStamp();
    if (!date) {
      return { date: date, status: "bekleniyor", label: "Bekleniyor" };
    }
    if (date > stamp) {
      return { date: date, status: "bekleniyor", label: "Bekleniyor" };
    }
    if (date === stamp) {
      return { date: date, status: "bugun", label: "Bugün yatması bekleniyor" };
    }
    return { date: date, status: "geldi", label: "Yatırma günü geldi" };
  }

  function setText(node, value) {
    if (node) {
      node.textContent = value;
    }
  }

  function renderSummary(nodes, summary, monthLabel) {
    const data = summary && typeof summary === "object" ? summary : summarize([], [], 0, "");
    const targets = nodes && typeof nodes === "object" ? nodes : {};
    setText(targets.expected, formatMoney(data.expected));
    setText(targets.actual, formatMoney(data.actual));
    setText(targets.remaining, formatMoney(data.remaining));
    setText(
      targets.detail,
      (monthLabel || data.monthPrefix) +
        " · Beklenen gelir " +
        formatMoney(data.expected) +
        " · Gerçekleşen gelir " +
        formatMoney(data.actual) +
        " · Kalan bakiye " +
        formatMoney(data.remaining) +
        (data.pending > 0 ? " · Henüz yatmayan plan: " + formatMoney(data.pending) : "")
    );
    if (targets.remainingCard) {
      targets.remainingCard.dataset.tone = data.remaining < 0 ? "negative" : "ok";
    }
  }

  function renderList(container, rules, monthPrefix, emptyNode, emptyText) {
    if (!container) {
      return;
    }
    const list = Array.isArray(rules) ? rules.slice() : [];
    const today = todayStamp();
    list.sort(function (a, b) {
      const dateA = depositDateFor(a, monthPrefix);
      const dateB = depositDateFor(b, monthPrefix);
      if (dateA !== dateB) {
        return dateA < dateB ? -1 : 1;
      }
      return a.name < b.name ? -1 : 1;
    });

    container.replaceChildren();
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < list.length; i += 1) {
      const rule = list[i];
      const info = ruleStatus(rule, monthPrefix, today);
      const row = document.createElement("li");
      row.className = "rule-item";
      row.dataset.id = rule.id;

      const main = document.createElement("div");
      main.className = "rule-main";

      const name = document.createElement("strong");
      name.className = "rule-name";
      name.textContent = rule.name;

      const dayLabel = rule.lastDay ? "Ayın son günü" : "Ayın " + String(rule.depositDay) + ". günü";
      const meta = document.createElement("span");
      meta.className = "rule-meta";
      meta.textContent =
        dayLabel +
        " · " +
        formatDate(info.date) +
        " · " +
        rule.category +
        " · " +
        formatMoney(rule.amount);

      const badge = document.createElement("span");
      badge.className = "status-badge";
      badge.dataset.level = info.status === "bekleniyor" ? "ok" : "warn";
      badge.textContent = info.label;

      main.appendChild(name);
      main.appendChild(meta);
      main.appendChild(badge);

      const actions = document.createElement("div");
      actions.className = "rule-actions";

      const edit = document.createElement("button");
      edit.type = "button";
      edit.className = "btn-secondary";
      edit.dataset.action = "edit";
      edit.textContent = "Düzenle";
      edit.setAttribute("aria-label", rule.name + " gelir kuralını düzenle");

      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "btn-danger";
      remove.dataset.action = "delete";
      remove.textContent = "Sil";
      remove.setAttribute("aria-label", rule.name + " gelir kuralını sil");

      actions.appendChild(edit);
      actions.appendChild(remove);
      row.appendChild(main);
      row.appendChild(actions);
      fragment.appendChild(row);
    }
    container.appendChild(fragment);
    container.hidden = list.length === 0;
    if (emptyNode) {
      emptyNode.hidden = list.length !== 0;
    }
    if (emptyText) {
      emptyText.textContent =
        list.length === 0
          ? "Henüz gelir kuralı yok. KYK için ayın 9’u, diğer burs için ay sonu gibi kurallar ekleyebilirsiniz."
          : "";
    }
  }

  global.BudgetIncomePlan = {
    depositDateFor: depositDateFor,
    summarize: summarize,
    renderSummary: renderSummary,
    renderList: renderList
  };
})(window);
