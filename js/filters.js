(function (global) {
  const MAX_QUERY = 80;
  const ALL_VALUE = "";

  function asText(value, maxLen) {
    if (typeof value !== "string") {
      return "";
    }
    const text = value.replace(/\s+/g, " ").trim();
    if (!text) {
      return "";
    }
    const limit = Number.isFinite(maxLen) && maxLen > 0 ? maxLen : MAX_QUERY;
    return text.slice(0, limit);
  }

  function localeKey(value) {
    return String(value || "").toLocaleLowerCase("tr-TR");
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

  function normalizeType(value) {
    return value === "income" || value === "expense" ? value : ALL_VALUE;
  }

  function normalizeCategory(value, categories) {
    const name = asText(value, 40);
    if (!name) {
      return ALL_VALUE;
    }
    const list = Array.isArray(categories) ? categories : [];
    const key = localeKey(name);
    for (let i = 0; i < list.length; i += 1) {
      if (typeof list[i] === "string" && localeKey(list[i]) === key) {
        return list[i];
      }
    }
    return ALL_VALUE;
  }

  function normalizeDateBound(value) {
    if (value == null || value === "") {
      return "";
    }
    return isValidDateString(value) ? value : "";
  }

  function defaultFilters() {
    return {
      query: "",
      type: ALL_VALUE,
      category: ALL_VALUE,
      dateFrom: "",
      dateTo: ""
    };
  }

  function normalizeFilters(raw, categories) {
    const source = raw && typeof raw === "object" ? raw : {};
    const dateFrom = normalizeDateBound(source.dateFrom);
    const dateTo = normalizeDateBound(source.dateTo);
    return {
      query: asText(source.query, MAX_QUERY),
      type: normalizeType(source.type),
      category: normalizeCategory(source.category, categories),
      dateFrom: dateFrom,
      dateTo: dateTo
    };
  }

  function dateRangeError(filters) {
    const current = filters && typeof filters === "object" ? filters : defaultFilters();
    if (current.dateFrom && current.dateTo && current.dateFrom > current.dateTo) {
      return "Başlangıç tarihi bitiş tarihinden sonra olamaz.";
    }
    return "";
  }

  function hasActiveFilters(filters) {
    const current = filters && typeof filters === "object" ? filters : defaultFilters();
    return Boolean(
      current.query ||
        current.type ||
        current.category ||
        current.dateFrom ||
        current.dateTo
    );
  }

  function itemSearchText(item) {
    if (!item || typeof item !== "object") {
      return "";
    }
    const note = typeof item.note === "string" ? item.note : "";
    const category = typeof item.category === "string" ? item.category : "";
    const typeLabel = item.type === "income" ? "gelir" : item.type === "expense" ? "gider" : "";
    const amount = Number.isFinite(item.amount) ? String(item.amount) : "";
    const date = typeof item.date === "string" ? item.date : "";
    return localeKey([note, category, typeLabel, amount, date].join(" "));
  }

  function matchesQuery(item, query) {
    if (!query) {
      return true;
    }
    return itemSearchText(item).indexOf(localeKey(query)) !== -1;
  }

  function matchesType(item, type) {
    if (!type) {
      return true;
    }
    return item && item.type === type;
  }

  function matchesCategory(item, category) {
    if (!category) {
      return true;
    }
    const name = item && typeof item.category === "string" ? item.category : "";
    return localeKey(name) === localeKey(category);
  }

  function matchesDateRange(item, dateFrom, dateTo) {
    if (!dateFrom && !dateTo) {
      return true;
    }
    const date = item && typeof item.date === "string" ? item.date : "";
    if (!isValidDateString(date)) {
      return false;
    }
    if (dateFrom && date < dateFrom) {
      return false;
    }
    if (dateTo && date > dateTo) {
      return false;
    }
    return true;
  }

  function applyFilters(items, rawFilters, categories) {
    const list = Array.isArray(items) ? items : [];
    const filters = normalizeFilters(rawFilters, categories);
    const rangeError = dateRangeError(filters);
    const matched = [];

    if (!rangeError) {
      for (let i = 0; i < list.length; i += 1) {
        const item = list[i];
        if (!item || typeof item !== "object") {
          continue;
        }
        if (!matchesQuery(item, filters.query)) {
          continue;
        }
        if (!matchesType(item, filters.type)) {
          continue;
        }
        if (!matchesCategory(item, filters.category)) {
          continue;
        }
        if (!matchesDateRange(item, filters.dateFrom, filters.dateTo)) {
          continue;
        }
        matched.push(item);
      }
    }

    return {
      items: matched,
      filters: filters,
      total: list.length,
      shown: matched.length,
      active: hasActiveFilters(filters),
      rangeError: rangeError
    };
  }

  function readFilters(nodes, categories) {
    const targets = nodes && typeof nodes === "object" ? nodes : {};
    return normalizeFilters(
      {
        query: targets.query && typeof targets.query.value === "string" ? targets.query.value : "",
        type: targets.type && typeof targets.type.value === "string" ? targets.type.value : "",
        category: targets.category && typeof targets.category.value === "string" ? targets.category.value : "",
        dateFrom: targets.dateFrom && typeof targets.dateFrom.value === "string" ? targets.dateFrom.value : "",
        dateTo: targets.dateTo && typeof targets.dateTo.value === "string" ? targets.dateTo.value : ""
      },
      categories
    );
  }

  function writeFilters(nodes, filters) {
    const targets = nodes && typeof nodes === "object" ? nodes : {};
    const current = filters && typeof filters === "object" ? filters : defaultFilters();
    if (targets.query) {
      targets.query.value = current.query || "";
    }
    if (targets.type) {
      targets.type.value = current.type || ALL_VALUE;
    }
    if (targets.category) {
      targets.category.value = current.category || ALL_VALUE;
    }
    if (targets.dateFrom) {
      targets.dateFrom.value = current.dateFrom || "";
    }
    if (targets.dateTo) {
      targets.dateTo.value = current.dateTo || "";
    }
  }

  function renderCategoryOptions(select, categories, selected) {
    if (!select) {
      return ALL_VALUE;
    }

    const list = Array.isArray(categories) ? categories : [];
    const keep = normalizeCategory(selected, list);
    select.replaceChildren();
    const fragment = document.createDocumentFragment();

    const allOption = document.createElement("option");
    allOption.value = ALL_VALUE;
    allOption.textContent = "Tüm kategoriler";
    fragment.appendChild(allOption);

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
    select.value = keep;
    if (select.value !== keep) {
      select.value = ALL_VALUE;
    }
    return select.value || ALL_VALUE;
  }

  function describeResult(result) {
    const data = result && typeof result === "object" ? result : applyFilters([]);
    if (data.rangeError) {
      return data.rangeError;
    }
    if (data.total === 0) {
      return "Henüz işlem yok.";
    }
    if (!data.active) {
      return data.total + " işlemin tümü gösteriliyor.";
    }
    if (data.shown === 0) {
      return "Filtrelere uyan işlem yok.";
    }
    return data.total + " işlemden " + data.shown + " tanesi gösteriliyor.";
  }

  global.BudgetFilters = {
    MAX_QUERY: MAX_QUERY,
    defaultFilters: defaultFilters,
    normalizeFilters: normalizeFilters,
    dateRangeError: dateRangeError,
    hasActiveFilters: hasActiveFilters,
    applyFilters: applyFilters,
    readFilters: readFilters,
    writeFilters: writeFilters,
    renderCategoryOptions: renderCategoryOptions,
    describeResult: describeResult,
    isValidDateString: isValidDateString
  };
})(window);
