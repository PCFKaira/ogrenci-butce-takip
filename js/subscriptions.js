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

  function todayStamp() {
    return storage && typeof storage.todayStamp === "function" ? storage.todayStamp() : "";
  }

  function dueDateFor(subscription, monthPrefix) {
    if (!subscription || !storage || typeof storage.stampForMonthDay !== "function") {
      return "";
    }
    return storage.stampForMonthDay(monthPrefix, subscription.payDay, false);
  }

  function paymentMethodOf(subscription) {
    if (storage && typeof storage.parsePaymentMethod === "function") {
      return storage.parsePaymentMethod(subscription && subscription.paymentMethod);
    }
    return subscription && subscription.paymentMethod === "card" ? "card" : "cash";
  }

  function paymentMethodLabel(subscription) {
    return paymentMethodOf(subscription) === "card" ? "Kredi Kartı" : "Nakit/Banka";
  }

  function postedPool(items, cardItems) {
    const cash = Array.isArray(items) ? items : [];
    const card = Array.isArray(cardItems) ? cardItems : [];
    return cash.concat(card);
  }

  function findPostedItem(items, ruleId, monthPrefix, cardItems) {
    const list = postedPool(items, cardItems);
    const postedId =
      storage && typeof storage.postedSubscriptionId === "function"
        ? storage.postedSubscriptionId(ruleId, monthPrefix)
        : "";
    for (let i = 0; i < list.length; i += 1) {
      const item = list[i];
      if (!item) {
        continue;
      }
      if (postedId && item.id === postedId) {
        return item;
      }
      if (
        item.source === "subscription" &&
        item.ruleId === ruleId &&
        typeof item.date === "string" &&
        item.date.slice(0, 7) === monthPrefix
      ) {
        return item;
      }
    }
    return null;
  }

  function isDue(dueDate, today) {
    return typeof dueDate === "string" && typeof today === "string" && dueDate !== "" && dueDate <= today;
  }

  function describeUpcoming(subscription, items, monthPrefix, today, cardItems) {
    const dueDate = dueDateFor(subscription, monthPrefix);
    const posted = findPostedItem(items, subscription.id, monthPrefix, cardItems);
    let status = "yaklasan";
    let statusLabel = "Yaklaşıyor";
    if (!subscription.active) {
      status = "pasif";
      statusLabel = "Pasif";
    } else if (posted) {
      status = "islendi";
      statusLabel = "İşlendi";
    } else if (isDue(dueDate, today)) {
      status = dueDate < today ? "gecikti" : "vadesi";
      statusLabel = dueDate < today ? "Vadesi geçti" : "Vadesi geldi";
    }
    return {
      subscription: subscription,
      dueDate: dueDate,
      posted: posted,
      status: status,
      statusLabel: statusLabel
    };
  }

  function listUpcoming(subscriptions, items, monthPrefix, today, cardItems) {
    const list = Array.isArray(subscriptions) ? subscriptions : [];
    const stamp = typeof today === "string" && today ? today : todayStamp();
    const rows = [];
    for (let i = 0; i < list.length; i += 1) {
      const subscription = list[i];
      if (!subscription || subscription.active === false) {
        continue;
      }
      const info = describeUpcoming(subscription, items, monthPrefix, stamp, cardItems);
      if (info.status === "islendi") {
        continue;
      }
      rows.push(info);
    }
    rows.sort(function (a, b) {
      if (a.dueDate === b.dueDate) {
        return a.subscription.name < b.subscription.name ? -1 : 1;
      }
      return a.dueDate < b.dueDate ? -1 : 1;
    });
    return rows;
  }

  function collectDue(subscriptions, items, monthPrefix, today, cardItems) {
    const list = Array.isArray(subscriptions) ? subscriptions : [];
    const stamp = typeof today === "string" && today ? today : todayStamp();
    const due = [];
    const skippedPosted = [];
    const skippedFuture = [];
    const skippedPassive = [];
    for (let i = 0; i < list.length; i += 1) {
      const subscription = list[i];
      if (!subscription) {
        continue;
      }
      if (subscription.active === false) {
        skippedPassive.push(subscription);
        continue;
      }
      const dueDate = dueDateFor(subscription, monthPrefix);
      if (findPostedItem(items, subscription.id, monthPrefix, cardItems)) {
        skippedPosted.push(subscription);
        continue;
      }
      if (!isDue(dueDate, stamp)) {
        skippedFuture.push(subscription);
        continue;
      }
      due.push({
        subscription: subscription,
        dueDate: dueDate
      });
    }
    return {
      due: due,
      skippedPosted: skippedPosted,
      skippedFuture: skippedFuture,
      skippedPassive: skippedPassive
    };
  }

  function buildExpenseItem(entry, categories) {
    if (!storage || typeof storage.validateItemInput !== "function" || !entry || !entry.subscription) {
      return null;
    }
    const subscription = entry.subscription;
    const result = storage.validateItemInput(
      {
        type: "expense",
        amount: subscription.amount,
        category: subscription.category,
        note: subscription.name,
        date: entry.dueDate
      },
      storage.postedSubscriptionId(subscription.id, entry.dueDate.slice(0, 7)),
      categories
    );
    if (!result.ok || !result.item) {
      return null;
    }
    result.item.source = "subscription";
    result.item.ruleId = subscription.id;
    return result.item;
  }

  function buildCardItem(entry, categories) {
    if (!storage || typeof storage.validateCardItemInput !== "function" || !entry || !entry.subscription) {
      return null;
    }
    const subscription = entry.subscription;
    const result = storage.validateCardItemInput(
      {
        amount: subscription.amount,
        category: subscription.category,
        note: subscription.name,
        date: entry.dueDate,
        installments: 1
      },
      storage.postedSubscriptionId(subscription.id, entry.dueDate.slice(0, 7)),
      categories
    );
    if (!result.ok || !result.item) {
      return null;
    }
    result.item.source = "subscription";
    result.item.ruleId = subscription.id;
    return result.item;
  }

  function buildPostedItem(entry, categories) {
    if (!entry || !entry.subscription) {
      return null;
    }
    if (paymentMethodOf(entry.subscription) === "card") {
      return buildCardItem(entry, categories);
    }
    return buildExpenseItem(entry, categories);
  }

  function fillDaySelect(select, includeLast) {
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
    if (includeLast) {
      const last = document.createElement("option");
      last.value = "last";
      last.textContent = "Ayın son günü";
      fragment.appendChild(last);
    }
    select.appendChild(fragment);
    if (previous) {
      select.value = previous;
    }
    if (!select.value) {
      select.value = "1";
    }
  }

  function createActionButton(action, label, className) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className || "btn-secondary";
    button.dataset.action = action;
    button.textContent = label;
    return button;
  }

  function renderUpcoming(nodes, subscriptions, items, monthPrefix, monthLabel, cardItems) {
    const targets = nodes && typeof nodes === "object" ? nodes : {};
    const rows = listUpcoming(subscriptions, items, monthPrefix, todayStamp(), cardItems);
    const hasRules = Array.isArray(subscriptions) && subscriptions.length > 0;

    if (targets.caption) {
      targets.caption.textContent =
        (monthLabel || monthPrefix) + " için yaklaşan veya işlenmemiş üyelikler.";
    }

    if (targets.empty) {
      targets.empty.hidden = rows.length !== 0;
    }
    if (targets.emptyText) {
      targets.emptyText.textContent = !hasRules
        ? "Henüz üyelik yok. Üyelik ekleyince yaklaşan ödemeler burada görünür."
        : "Bu ay için yaklaşan veya işlenmemiş üyelik yok.";
    }

    if (!targets.list) {
      return rows;
    }

    targets.list.replaceChildren();
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < rows.length; i += 1) {
      const info = rows[i];
      const row = document.createElement("li");
      row.className = "rule-item";
      row.dataset.id = info.subscription.id;
      row.dataset.status = info.status;

      const main = document.createElement("div");
      main.className = "rule-main";

      const name = document.createElement("strong");
      name.className = "rule-name";
      name.textContent = info.subscription.name;

      const meta = document.createElement("span");
      meta.className = "rule-meta";
      meta.textContent =
        formatDate(info.dueDate) +
        " · " +
        info.subscription.category +
        " · " +
        formatMoney(info.subscription.amount) +
        " · " +
        paymentMethodLabel(info.subscription);

      const badge = document.createElement("span");
      badge.className = "status-badge";
      badge.dataset.level = info.status === "gecikti" || info.status === "vadesi" ? "warn" : "ok";
      badge.textContent = info.statusLabel;

      main.appendChild(name);
      main.appendChild(meta);
      main.appendChild(badge);
      row.appendChild(main);
      fragment.appendChild(row);
    }
    targets.list.appendChild(fragment);
    targets.list.hidden = rows.length === 0;
    return rows;
  }

  function renderList(container, subscriptions, emptyNode, emptyText) {
    if (!container) {
      return;
    }
    const list = Array.isArray(subscriptions) ? subscriptions.slice() : [];
    list.sort(function (a, b) {
      if (a.payDay !== b.payDay) {
        return a.payDay - b.payDay;
      }
      return a.name < b.name ? -1 : 1;
    });

    container.replaceChildren();
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < list.length; i += 1) {
      const subscription = list[i];
      const row = document.createElement("li");
      row.className = "rule-item";
      row.dataset.id = subscription.id;
      row.dataset.active = subscription.active ? "true" : "false";

      const main = document.createElement("div");
      main.className = "rule-main";

      const name = document.createElement("strong");
      name.className = "rule-name";
      name.textContent = subscription.name;

      const meta = document.createElement("span");
      meta.className = "rule-meta";
      meta.textContent =
        "Ayın " +
        String(subscription.payDay) +
        ". günü · " +
        subscription.category +
        " · " +
        formatMoney(subscription.amount) +
        " · " +
        paymentMethodLabel(subscription);

      const badge = document.createElement("span");
      badge.className = "status-badge";
      badge.dataset.level = subscription.active ? "ok" : "unset";
      badge.textContent = subscription.active ? "Aktif" : "Pasif";

      main.appendChild(name);
      main.appendChild(meta);
      main.appendChild(badge);

      const actions = document.createElement("div");
      actions.className = "rule-actions";
      const toggle = createActionButton(
        "toggle",
        subscription.active ? "Pasif yap" : "Aktif yap",
        "btn-secondary"
      );
      toggle.setAttribute("aria-label", subscription.name + " üyeliğini " + (subscription.active ? "pasif" : "aktif") + " yap");
      const edit = createActionButton("edit", "Düzenle", "btn-secondary");
      edit.setAttribute("aria-label", subscription.name + " üyeliğini düzenle");
      const remove = createActionButton("delete", "Sil", "btn-danger");
      remove.setAttribute("aria-label", subscription.name + " üyeliğini sil");
      actions.appendChild(toggle);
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
          ? "Henüz üyelik yok. Cursor gibi aylık ücretleri ekleyebilir veya örnek veri yükleyebilirsiniz."
          : "";
    }
  }

  global.BudgetSubscriptions = {
    dueDateFor: dueDateFor,
    paymentMethodOf: paymentMethodOf,
    paymentMethodLabel: paymentMethodLabel,
    findPostedItem: findPostedItem,
    listUpcoming: listUpcoming,
    collectDue: collectDue,
    buildExpenseItem: buildExpenseItem,
    buildCardItem: buildCardItem,
    buildPostedItem: buildPostedItem,
    fillDaySelect: fillDaySelect,
    renderUpcoming: renderUpcoming,
    renderList: renderList
  };
})(window);
