(function (global) {
  const SVG_NS = "http://www.w3.org/2000/svg";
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
  const MONTH_SHORT = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
  const MONTHLY_SPAN = 6;
  const DAILY_W = 640;
  const DAILY_H = 220;
  const MONTHLY_W = 640;
  const MONTHLY_H = 220;
  const PAD_L = 78;
  const PAD_R = 14;
  const PAD_T = 18;
  const PAD_B = 42;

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

  function formatAxisMoney(value) {
    const amount = Number.isFinite(value) ? value : 0;
    if (amount >= 1000) {
      return Math.round(amount).toLocaleString("tr-TR");
    }
    return amount.toLocaleString("tr-TR", { maximumFractionDigits: 0 });
  }

  function currentMonthPrefix(date) {
    const now = date instanceof Date ? date : new Date();
    return now.getFullYear() + "-" + pad2(now.getMonth() + 1);
  }

  function isValidMonthPrefix(value) {
    return typeof value === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
  }

  function normalizeMonthPrefix(value, fallbackDate) {
    if (isValidMonthPrefix(value)) {
      return value;
    }
    return currentMonthPrefix(fallbackDate);
  }

  function monthLabelFromPrefix(prefix) {
    const safe = normalizeMonthPrefix(prefix);
    const year = Number(safe.slice(0, 4));
    const month = Number(safe.slice(5, 7));
    const name = MONTHS[month - 1] || "";
    return name + " " + year;
  }

  function monthShortFromPrefix(prefix) {
    const safe = normalizeMonthPrefix(prefix);
    const month = Number(safe.slice(5, 7));
    return MONTH_SHORT[month - 1] || safe;
  }

  function shiftMonthPrefix(prefix, delta) {
    const safe = normalizeMonthPrefix(prefix);
    const year = Number(safe.slice(0, 4));
    const month = Number(safe.slice(5, 7));
    const step = Number.isFinite(delta) ? Math.trunc(delta) : 0;
    const date = new Date(year, month - 1 + step, 1);
    return date.getFullYear() + "-" + pad2(date.getMonth() + 1);
  }

  function daysInMonth(prefix) {
    const safe = normalizeMonthPrefix(prefix);
    const year = Number(safe.slice(0, 4));
    const month = Number(safe.slice(5, 7));
    return new Date(year, month, 0).getDate();
  }

  function itemMonthPrefix(item, fallbackPrefix) {
    if (item && typeof item.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(item.date)) {
      return item.date.slice(0, 7);
    }
    return fallbackPrefix;
  }

  function itemDay(item, selectedPrefix, todayPrefix) {
    if (item && typeof item.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(item.date)) {
      if (item.date.slice(0, 7) !== selectedPrefix) {
        return null;
      }
      const day = Number(item.date.slice(8, 10));
      return Number.isFinite(day) && day >= 1 && day <= 31 ? day : null;
    }
    if (selectedPrefix === todayPrefix) {
      return new Date().getDate();
    }
    return null;
  }

  function safeAmount(item) {
    const amount = Number(item && item.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      return 0;
    }
    return amount;
  }

  function summarizeDaily(items, monthPrefix, todayDate) {
    const todayPrefix = currentMonthPrefix(todayDate);
    const prefix = normalizeMonthPrefix(monthPrefix, todayDate);
    const dayCount = daysInMonth(prefix);
    const list = Array.isArray(items) ? items : [];
    const days = [];
    let totalIncome = 0;
    let totalExpense = 0;
    let maxExpense = 0;

    for (let d = 1; d <= dayCount; d += 1) {
      days.push({ day: d, income: 0, expense: 0 });
    }

    for (let i = 0; i < list.length; i += 1) {
      const item = list[i];
      if (!item || (item.type !== "income" && item.type !== "expense")) {
        continue;
      }
      const amount = safeAmount(item);
      if (amount <= 0) {
        continue;
      }
      const day = itemDay(item, prefix, todayPrefix);
      if (day == null || day < 1 || day > dayCount) {
        continue;
      }
      const bucket = days[day - 1];
      if (item.type === "income") {
        bucket.income += amount;
        totalIncome += amount;
      } else {
        bucket.expense += amount;
        totalExpense += amount;
      }
    }

    for (let i = 0; i < days.length; i += 1) {
      days[i].income = roundMoney(days[i].income);
      days[i].expense = roundMoney(days[i].expense);
      if (days[i].expense > maxExpense) {
        maxExpense = days[i].expense;
      }
    }

    return {
      prefix: prefix,
      label: monthLabelFromPrefix(prefix),
      dayCount: dayCount,
      days: days,
      totalIncome: roundMoney(totalIncome),
      totalExpense: roundMoney(totalExpense),
      maxExpense: roundMoney(maxExpense)
    };
  }

  function summarizeMonthly(items, endPrefix, span, todayDate) {
    const todayPrefix = currentMonthPrefix(todayDate);
    const end = normalizeMonthPrefix(endPrefix, todayDate);
    const count = Number.isFinite(span) && span > 0 ? Math.min(12, Math.floor(span)) : MONTHLY_SPAN;
    const list = Array.isArray(items) ? items : [];
    const months = [];
    const indexByPrefix = Object.create(null);
    let maxValue = 0;
    let totalIncome = 0;
    let totalExpense = 0;

    for (let i = count - 1; i >= 0; i -= 1) {
      const prefix = shiftMonthPrefix(end, -i);
      const row = {
        prefix: prefix,
        label: monthLabelFromPrefix(prefix),
        shortLabel: monthShortFromPrefix(prefix),
        income: 0,
        expense: 0
      };
      indexByPrefix[prefix] = months.length;
      months.push(row);
    }

    for (let i = 0; i < list.length; i += 1) {
      const item = list[i];
      if (!item || (item.type !== "income" && item.type !== "expense")) {
        continue;
      }
      const amount = safeAmount(item);
      if (amount <= 0) {
        continue;
      }
      const prefix = itemMonthPrefix(item, todayPrefix);
      if (!Object.prototype.hasOwnProperty.call(indexByPrefix, prefix)) {
        continue;
      }
      const row = months[indexByPrefix[prefix]];
      if (item.type === "income") {
        row.income += amount;
      } else {
        row.expense += amount;
      }
    }

    for (let i = 0; i < months.length; i += 1) {
      months[i].income = roundMoney(months[i].income);
      months[i].expense = roundMoney(months[i].expense);
      totalIncome += months[i].income;
      totalExpense += months[i].expense;
      if (months[i].income > maxValue) {
        maxValue = months[i].income;
      }
      if (months[i].expense > maxValue) {
        maxValue = months[i].expense;
      }
    }

    return {
      endPrefix: end,
      months: months,
      maxValue: roundMoney(maxValue),
      totalIncome: roundMoney(totalIncome),
      totalExpense: roundMoney(totalExpense)
    };
  }

  function svgEl(name) {
    return document.createElementNS(SVG_NS, name);
  }

  function setSvgText(node, value) {
    if (node) {
      node.textContent = value;
    }
  }

  function niceMax(value) {
    const amount = Number.isFinite(value) && value > 0 ? value : 0;
    if (amount <= 0) {
      return 1;
    }
    const exp = Math.pow(10, Math.floor(Math.log10(amount)));
    const n = amount / exp;
    let nice = 10;
    if (n <= 1) {
      nice = 1;
    } else if (n <= 2) {
      nice = 2;
    } else if (n <= 5) {
      nice = 5;
    }
    return nice * exp;
  }

  function plotBox(width, height) {
    return {
      x: PAD_L,
      y: PAD_T,
      w: width - PAD_L - PAD_R,
      h: height - PAD_T - PAD_B
    };
  }

  function appendTitleDesc(svg, titleId, descId, titleText, descText) {
    const title = svgEl("title");
    title.setAttribute("id", titleId);
    setSvgText(title, titleText);
    svg.appendChild(title);

    const desc = svgEl("desc");
    desc.setAttribute("id", descId);
    setSvgText(desc, descText);
    svg.appendChild(desc);
  }

  function appendAxes(svg, box, maxValue, yTicks) {
    const axis = svgEl("line");
    axis.setAttribute("x1", String(box.x));
    axis.setAttribute("y1", String(box.y + box.h));
    axis.setAttribute("x2", String(box.x + box.w));
    axis.setAttribute("y2", String(box.y + box.h));
    axis.setAttribute("class", "trend-axis");
    svg.appendChild(axis);

    const ticks = Number.isFinite(yTicks) && yTicks > 0 ? yTicks : 4;
    for (let i = 0; i <= ticks; i += 1) {
      const ratio = i / ticks;
      const y = box.y + box.h - ratio * box.h;
      const grid = svgEl("line");
      grid.setAttribute("x1", String(box.x));
      grid.setAttribute("y1", String(roundCoord(y)));
      grid.setAttribute("x2", String(box.x + box.w));
      grid.setAttribute("y2", String(roundCoord(y)));
      grid.setAttribute("class", "trend-grid");
      svg.appendChild(grid);

      const label = svgEl("text");
      label.setAttribute("x", String(box.x - 10));
      label.setAttribute("y", String(roundCoord(y + 4)));
      label.setAttribute("text-anchor", "end");
      label.setAttribute("class", "trend-axis-label");
      setSvgText(label, formatAxisMoney(maxValue * ratio));
      svg.appendChild(label);
    }
  }

  function roundCoord(value) {
    return Math.round(value * 100) / 100;
  }

  function barHeight(value, maxValue, plotH) {
    if (!(maxValue > 0) || !(value > 0) || !(plotH > 0)) {
      return 0;
    }
    const height = (value / maxValue) * plotH;
    if (!Number.isFinite(height) || height <= 0) {
      return 0;
    }
    return Math.max(1, height);
  }

  function describeDaily(summary) {
    const data = summary && typeof summary === "object" ? summary : summarizeDaily([]);
    if (data.totalExpense <= 0 && data.totalIncome <= 0) {
      return data.label + " için günlük gelir veya gider yok.";
    }
    return (
      data.label +
      " günlük harcama: gider " +
      formatMoney(data.totalExpense) +
      ", gelir " +
      formatMoney(data.totalIncome) +
      "."
    );
  }

  function describeMonthly(summary) {
    const data = summary && typeof summary === "object" ? summary : summarizeMonthly([]);
    if (data.totalExpense <= 0 && data.totalIncome <= 0) {
      return "Son aylarda gelir veya gider yok.";
    }
    const parts = [];
    for (let i = 0; i < data.months.length; i += 1) {
      const row = data.months[i];
      parts.push(
        row.label + " gelir " + formatMoney(row.income) + ", gider " + formatMoney(row.expense)
      );
    }
    return "Aylık gelir-gider trendi. " + parts.join("; ") + ".";
  }

  function renderDailySvg(svg, summary) {
    if (!svg) {
      return;
    }
    const data = summary && typeof summary === "object" ? summary : summarizeDaily([]);
    svg.replaceChildren();
    appendTitleDesc(
      svg,
      "daily-trend-title",
      "daily-trend-desc",
      "Günlük harcama trendi",
      describeDaily(data)
    );

    const box = plotBox(DAILY_W, DAILY_H);
    const maxValue = niceMax(data.maxExpense);
    appendAxes(svg, box, maxValue, 4);

    const count = data.days.length || 1;
    const slot = box.w / count;
    const barW = Math.max(2, Math.min(14, slot * 0.62));

    for (let i = 0; i < data.days.length; i += 1) {
      const row = data.days[i];
      const height = barHeight(row.expense, maxValue, box.h);
      const x = box.x + i * slot + (slot - barW) / 2;
      const y = box.y + box.h - height;
      if (height > 0) {
        const bar = svgEl("rect");
        bar.setAttribute("x", String(roundCoord(x)));
        bar.setAttribute("y", String(roundCoord(y)));
        bar.setAttribute("width", String(roundCoord(barW)));
        bar.setAttribute("height", String(roundCoord(height)));
        bar.setAttribute("rx", "2");
        bar.setAttribute("class", "trend-bar trend-bar-expense");
        svg.appendChild(bar);
      }

      const nearEnd = data.dayCount - row.day > 0 && data.dayCount - row.day < 3;
      const showLabel = row.day === 1 || row.day === data.dayCount || (row.day % 5 === 0 && !nearEnd);
      if (showLabel) {
        const label = svgEl("text");
        label.setAttribute("x", String(roundCoord(box.x + i * slot + slot / 2)));
        label.setAttribute("y", String(DAILY_H - 12));
        label.setAttribute("text-anchor", "middle");
        label.setAttribute("class", "trend-axis-label");
        setSvgText(label, String(row.day));
        svg.appendChild(label);
      }
    }

    svg.setAttribute("role", "img");
    svg.setAttribute("aria-labelledby", "daily-trend-title daily-trend-desc");
    svg.setAttribute("viewBox", "0 0 " + DAILY_W + " " + DAILY_H);
  }

  function renderMonthlySvg(svg, summary) {
    if (!svg) {
      return;
    }
    const data = summary && typeof summary === "object" ? summary : summarizeMonthly([]);
    svg.replaceChildren();
    appendTitleDesc(
      svg,
      "monthly-trend-title",
      "monthly-trend-desc",
      "Aylık gelir-gider trendi",
      describeMonthly(data)
    );

    const box = plotBox(MONTHLY_W, MONTHLY_H);
    const maxValue = niceMax(data.maxValue);
    appendAxes(svg, box, maxValue, 4);

    const count = data.months.length || 1;
    const slot = box.w / count;
    const groupW = Math.min(56, slot * 0.7);
    const barW = Math.max(6, groupW / 2 - 3);

    for (let i = 0; i < data.months.length; i += 1) {
      const row = data.months[i];
      const groupX = box.x + i * slot + (slot - groupW) / 2;
      const incomeH = barHeight(row.income, maxValue, box.h);
      const expenseH = barHeight(row.expense, maxValue, box.h);

      if (incomeH > 0) {
        const incomeBar = svgEl("rect");
        incomeBar.setAttribute("x", String(roundCoord(groupX)));
        incomeBar.setAttribute("y", String(roundCoord(box.y + box.h - incomeH)));
        incomeBar.setAttribute("width", String(roundCoord(barW)));
        incomeBar.setAttribute("height", String(roundCoord(incomeH)));
        incomeBar.setAttribute("rx", "3");
        incomeBar.setAttribute("class", "trend-bar trend-bar-income");
        svg.appendChild(incomeBar);
      }

      if (expenseH > 0) {
        const expenseBar = svgEl("rect");
        expenseBar.setAttribute("x", String(roundCoord(groupX + barW + 4)));
        expenseBar.setAttribute("y", String(roundCoord(box.y + box.h - expenseH)));
        expenseBar.setAttribute("width", String(roundCoord(barW)));
        expenseBar.setAttribute("height", String(roundCoord(expenseH)));
        expenseBar.setAttribute("rx", "3");
        expenseBar.setAttribute("class", "trend-bar trend-bar-expense");
        svg.appendChild(expenseBar);
      }

      const label = svgEl("text");
      label.setAttribute("x", String(roundCoord(box.x + i * slot + slot / 2)));
      label.setAttribute("y", String(MONTHLY_H - 12));
      label.setAttribute("text-anchor", "middle");
      label.setAttribute("class", "trend-axis-label");
      setSvgText(label, row.shortLabel);
      svg.appendChild(label);
    }

    svg.setAttribute("role", "img");
    svg.setAttribute("aria-labelledby", "monthly-trend-title monthly-trend-desc");
    svg.setAttribute("viewBox", "0 0 " + MONTHLY_W + " " + MONTHLY_H);
  }

  function renderLegend(container) {
    if (!container) {
      return;
    }
    container.replaceChildren();
    const fragment = document.createDocumentFragment();
    const rows = [
      { tone: "income", label: "Gelir" },
      { tone: "expense", label: "Gider" }
    ];

    for (let i = 0; i < rows.length; i += 1) {
      const item = document.createElement("li");
      item.className = "trend-legend-item";

      const swatch = document.createElement("span");
      swatch.className = "trend-swatch";
      swatch.dataset.tone = rows[i].tone;
      swatch.setAttribute("aria-hidden", "true");

      const name = document.createElement("span");
      name.className = "trend-legend-name";
      name.textContent = rows[i].label;

      item.appendChild(swatch);
      item.appendChild(name);
      fragment.appendChild(item);
    }

    container.appendChild(fragment);
  }

  function renderMonthOptions(select, items, selectedPrefix, todayDate) {
    if (!select) {
      return normalizeMonthPrefix(selectedPrefix, todayDate);
    }

    const todayPrefix = currentMonthPrefix(todayDate);
    const selected = normalizeMonthPrefix(selectedPrefix, todayDate);
    const seen = Object.create(null);
    const prefixes = [];

    function addPrefix(prefix) {
      if (!isValidMonthPrefix(prefix) || seen[prefix]) {
        return;
      }
      seen[prefix] = true;
      prefixes.push(prefix);
    }

    addPrefix(todayPrefix);
    addPrefix(selected);
    for (let i = 1; i <= 11; i += 1) {
      addPrefix(shiftMonthPrefix(todayPrefix, -i));
    }

    const list = Array.isArray(items) ? items : [];
    for (let i = 0; i < list.length; i += 1) {
      addPrefix(itemMonthPrefix(list[i], todayPrefix));
    }

    prefixes.sort(function (a, b) {
      if (a === b) {
        return 0;
      }
      return a < b ? 1 : -1;
    });

    select.replaceChildren();
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < prefixes.length; i += 1) {
      const option = document.createElement("option");
      option.value = prefixes[i];
      option.textContent = monthLabelFromPrefix(prefixes[i]);
      fragment.appendChild(option);
    }
    select.appendChild(fragment);
    select.value = selected;
    if (select.value !== selected && select.options.length > 0) {
      select.selectedIndex = 0;
    }
    return select.value || selected;
  }

  function renderTrend(nodes, items, monthPrefix, todayDate) {
    const targets = nodes && typeof nodes === "object" ? nodes : {};
    const selected = renderMonthOptions(targets.monthSelect, items, monthPrefix, todayDate);
    const daily = summarizeDaily(items, selected, todayDate);
    const monthly = summarizeMonthly(items, currentMonthPrefix(todayDate), MONTHLY_SPAN, todayDate);
    const hasDaily = daily.totalExpense > 0 || daily.totalIncome > 0;
    const hasMonthly = monthly.totalExpense > 0 || monthly.totalIncome > 0;
    const hasData = hasDaily || hasMonthly;

    if (targets.caption) {
      targets.caption.textContent = hasData
        ? daily.label +
          " günlük gider " +
          formatMoney(daily.totalExpense) +
          " · Son 6 ay gelir " +
          formatMoney(monthly.totalIncome) +
          ", gider " +
          formatMoney(monthly.totalExpense) +
          "."
        : "Seçilen ayın günlük giderleri ve güncel aya kadar son 6 ayın gelir-gider karşılaştırması.";
    }

    if (targets.empty) {
      targets.empty.hidden = hasData;
    }
    if (targets.emptyText) {
      targets.emptyText.textContent = hasData
        ? ""
        : "Henüz gelir veya gider yok. Kayıt eklediğinizde günlük ve aylık trend burada görünür.";
    } else if (targets.empty) {
      targets.empty.textContent = hasData
        ? ""
        : "Henüz gelir veya gider yok. Kayıt eklediğinizde günlük ve aylık trend burada görünür.";
    }

    if (targets.panel) {
      targets.panel.hidden = !hasData;
    }

    if (targets.dailyEmpty) {
      targets.dailyEmpty.hidden = !hasData || hasDaily;
      targets.dailyEmpty.textContent =
        !hasData || hasDaily ? "" : daily.label + " için günlük kayıt yok. Başka bir ay seçebilirsiniz.";
    }

    if (targets.dailyWrap) {
      targets.dailyWrap.hidden = !hasDaily;
    }

    if (targets.desc) {
      targets.desc.textContent = describeDaily(daily) + " " + describeMonthly(monthly);
    }

    if (!hasData) {
      if (targets.dailySvg) {
        targets.dailySvg.replaceChildren();
      }
      if (targets.monthlySvg) {
        targets.monthlySvg.replaceChildren();
      }
      if (targets.legend) {
        targets.legend.replaceChildren();
      }
      return { month: selected, daily: daily, monthly: monthly };
    }

    if (hasDaily) {
      renderDailySvg(targets.dailySvg, daily);
    } else if (targets.dailySvg) {
      targets.dailySvg.replaceChildren();
    }
    renderMonthlySvg(targets.monthlySvg, monthly);
    renderLegend(targets.legend);
    return { month: selected, daily: daily, monthly: monthly };
  }

  global.BudgetTrend = {
    currentMonthPrefix: currentMonthPrefix,
    isValidMonthPrefix: isValidMonthPrefix,
    normalizeMonthPrefix: normalizeMonthPrefix,
    monthLabelFromPrefix: monthLabelFromPrefix,
    shiftMonthPrefix: shiftMonthPrefix,
    summarizeDaily: summarizeDaily,
    summarizeMonthly: summarizeMonthly,
    renderMonthOptions: renderMonthOptions,
    renderTrend: renderTrend,
    describeDaily: describeDaily,
    describeMonthly: describeMonthly
  };
})(window);
