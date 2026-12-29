(function (global) {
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

  function compareItems(a, b) {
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

  function createRow(item) {
    const row = document.createElement("li");
    row.className = "tx-item";
    row.dataset.id = item.id;
    row.dataset.type = item.type === "income" ? "income" : "expense";

    const main = document.createElement("div");
    main.className = "tx-main";

    const note = document.createElement("strong");
    note.className = "tx-note";
    note.textContent = item.note;

    const tags = document.createElement("div");
    tags.className = "tx-tags";

    const kindTag = document.createElement("span");
    kindTag.className = "tx-tag";
    kindTag.dataset.kind = item.type === "income" ? "income" : "expense";
    kindTag.textContent = item.type === "income" ? "Gelir" : "Gider";

    const categoryTag = document.createElement("span");
    categoryTag.className = "tx-tag tx-tag-category";
    categoryTag.textContent = typeof item.category === "string" && item.category ? item.category : "Diğer";

    tags.appendChild(kindTag);
    tags.appendChild(categoryTag);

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
    const sign = item.type === "income" ? "+" : "−";
    amount.textContent = sign + formatMoney(item.amount);

    const actions = document.createElement("div");
    actions.className = "tx-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn-secondary";
    editBtn.dataset.action = "edit";
    editBtn.textContent = "Düzenle";
    editBtn.setAttribute("aria-label", item.note + " kaydını düzenle");

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn-danger";
    deleteBtn.dataset.action = "delete";
    deleteBtn.textContent = "Sil";
    deleteBtn.setAttribute("aria-label", item.note + " kaydını sil");

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);
    side.appendChild(amount);
    side.appendChild(actions);
    row.appendChild(main);
    row.appendChild(side);
    return row;
  }

  function renderList(container, items) {
    if (!container) {
      return;
    }

    container.replaceChildren();
    const fragment = document.createDocumentFragment();
    const sorted = items.slice().sort(compareItems);

    for (let i = 0; i < sorted.length; i += 1) {
      fragment.appendChild(createRow(sorted[i]));
    }

    container.appendChild(fragment);
    container.hidden = sorted.length === 0;
  }

  global.BudgetList = {
    renderList: renderList,
    formatMoney: formatMoney
  };
})(window);
