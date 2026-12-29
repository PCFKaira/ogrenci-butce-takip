(function (global) {
  const storage = global.BudgetStorage;

  function isDefault(name) {
    return storage && typeof storage.isDefaultCategory === "function"
      ? storage.isDefaultCategory(name)
      : false;
  }

  function renderSelect(select, categories, selected) {
    if (!select) {
      return;
    }

    const list = Array.isArray(categories) ? categories : [];
    select.replaceChildren();
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < list.length; i += 1) {
      const name = typeof list[i] === "string" ? list[i] : "";
      if (!name) {
        continue;
      }
      const option = document.createElement("option");
      option.value = name;
      option.textContent = name;
      fragment.appendChild(option);
    }

    select.appendChild(fragment);

    if (typeof selected === "string" && selected) {
      select.value = selected;
      if (select.value !== selected && select.options.length > 0) {
        select.selectedIndex = 0;
      }
    }
  }

  function renderTags(container, categories, emptyNode) {
    if (!container) {
      return;
    }

    const list = Array.isArray(categories) ? categories : [];
    container.replaceChildren();
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < list.length; i += 1) {
      const name = typeof list[i] === "string" ? list[i] : "";
      if (!name) {
        continue;
      }
      const chip = document.createElement("li");
      chip.className = "category-chip";
      chip.dataset.kind = isDefault(name) ? "default" : "custom";

      const label = document.createElement("span");
      label.className = "category-chip-name";
      label.textContent = name;

      chip.appendChild(label);

      if (!isDefault(name)) {
        const mark = document.createElement("span");
        mark.className = "category-chip-mark";
        mark.textContent = "özel";
        chip.appendChild(mark);
      }

      fragment.appendChild(chip);
    }

    container.appendChild(fragment);
    container.hidden = list.length === 0;
    if (emptyNode) {
      emptyNode.hidden = list.length !== 0;
      emptyNode.textContent = list.length === 0
        ? "Henüz kategori yok. Varsayılan etiketler yüklenince burada görünür."
        : "";
    }
  }

  global.BudgetCategories = {
    renderSelect: renderSelect,
    renderTags: renderTags
  };
})(window);
