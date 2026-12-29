(function (global) {
  const SVG_NS = "http://www.w3.org/2000/svg";
  const SIZE = 220;
  const CX = 110;
  const CY = 110;
  const R_OUTER = 86;
  const R_INNER = 54;
  const TONE_COUNT = 8;

  function pad2(value) {
    return String(value).padStart(2, "0");
  }

  function monthPrefix(date) {
    const now = date instanceof Date ? date : new Date();
    return now.getFullYear() + "-" + pad2(now.getMonth() + 1);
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

  function formatMoney(value) {
    const amount = Number.isFinite(value) ? value : 0;
    return amount.toLocaleString("tr-TR") + " ₺";
  }

  function formatPercent(value) {
    const amount = Number.isFinite(value) ? value : 0;
    return "%" + amount.toLocaleString("tr-TR", { maximumFractionDigits: 1 });
  }

  function categoryName(item) {
    if (item && typeof item.category === "string" && item.category) {
      return item.category;
    }
    return "Diğer";
  }

  function summarizeCategories(items, date) {
    const prefix = monthPrefix(date);
    const list = Array.isArray(items) ? items : [];
    const totals = Object.create(null);
    const order = [];
    let total = 0;
    let counted = 0;

    for (let i = 0; i < list.length; i += 1) {
      const item = list[i];
      if (!item || item.type !== "expense") {
        continue;
      }
      if (!isInCurrentMonth(item, prefix)) {
        continue;
      }
      const amount = Number(item.amount);
      if (!Number.isFinite(amount) || amount <= 0) {
        continue;
      }
      const name = categoryName(item);
      if (!Object.prototype.hasOwnProperty.call(totals, name)) {
        totals[name] = 0;
        order.push(name);
      }
      totals[name] += amount;
      total += amount;
      counted += 1;
    }

    total = roundMoney(total);
    const slices = [];
    for (let i = 0; i < order.length; i += 1) {
      const name = order[i];
      const amount = roundMoney(totals[name]);
      if (amount <= 0) {
        continue;
      }
      const ratio = total > 0 ? amount / total : 0;
      const percent = Math.round(ratio * 1000) / 10;
      slices.push({
        name: name,
        amount: amount,
        ratio: Number.isFinite(ratio) ? ratio : 0,
        percent: Number.isFinite(percent) ? percent : 0
      });
    }

    slices.sort(function (a, b) {
      if (b.amount !== a.amount) {
        return b.amount - a.amount;
      }
      return a.name.localeCompare(b.name, "tr-TR");
    });

    return {
      prefix: prefix,
      total: total,
      counted: counted,
      slices: slices
    };
  }

  function polar(cx, cy, radius, angleDeg) {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: cx + radius * Math.cos(rad),
      y: cy + radius * Math.sin(rad)
    };
  }

  function roundCoord(value) {
    return Math.round(value * 100) / 100;
  }

  function donutSlicePath(startAngle, endAngle) {
    const sweep = endAngle - startAngle;
    if (!(sweep > 0)) {
      return "";
    }

    if (sweep >= 359.99) {
      return [
        "M",
        CX,
        CY - R_OUTER,
        "A",
        R_OUTER,
        R_OUTER,
        0,
        1,
        1,
        CX,
        CY + R_OUTER,
        "A",
        R_OUTER,
        R_OUTER,
        0,
        1,
        1,
        CX,
        CY - R_OUTER,
        "M",
        CX,
        CY - R_INNER,
        "A",
        R_INNER,
        R_INNER,
        0,
        1,
        0,
        CX,
        CY + R_INNER,
        "A",
        R_INNER,
        R_INNER,
        0,
        1,
        0,
        CX,
        CY - R_INNER,
        "Z"
      ].join(" ");
    }

    const large = sweep > 180 ? 1 : 0;
    const outerStart = polar(CX, CY, R_OUTER, startAngle);
    const outerEnd = polar(CX, CY, R_OUTER, endAngle);
    const innerEnd = polar(CX, CY, R_INNER, endAngle);
    const innerStart = polar(CX, CY, R_INNER, startAngle);

    return [
      "M",
      roundCoord(outerStart.x),
      roundCoord(outerStart.y),
      "A",
      R_OUTER,
      R_OUTER,
      0,
      large,
      1,
      roundCoord(outerEnd.x),
      roundCoord(outerEnd.y),
      "L",
      roundCoord(innerEnd.x),
      roundCoord(innerEnd.y),
      "A",
      R_INNER,
      R_INNER,
      0,
      large,
      0,
      roundCoord(innerStart.x),
      roundCoord(innerStart.y),
      "Z"
    ].join(" ");
  }

  function svgEl(name) {
    return document.createElementNS(SVG_NS, name);
  }

  function setSvgText(node, value) {
    if (node) {
      node.textContent = value;
    }
  }

  function toneIndex(index) {
    const safe = Number.isFinite(index) ? Math.abs(Math.floor(index)) : 0;
    return safe % TONE_COUNT;
  }

  function describeChart(summary) {
    const data = summary && typeof summary === "object" ? summary : summarizeCategories([]);
    if (!data.slices.length || data.total <= 0) {
      return "Bu ay henüz gider yok. Kategori dağılım grafiği gider eklenince görünür.";
    }
    const parts = [];
    for (let i = 0; i < data.slices.length; i += 1) {
      const slice = data.slices[i];
      parts.push(slice.name + " " + formatMoney(slice.amount) + " (" + formatPercent(slice.percent) + ")");
    }
    return (
      "Bu ay gider dağılımı, toplam " +
      formatMoney(data.total) +
      ". " +
      parts.join(", ") +
      "."
    );
  }

  function renderLegend(container, slices) {
    if (!container) {
      return;
    }
    container.replaceChildren();
    const fragment = document.createDocumentFragment();
    const list = Array.isArray(slices) ? slices : [];

    for (let i = 0; i < list.length; i += 1) {
      const slice = list[i];
      const row = document.createElement("li");
      row.className = "chart-legend-item";

      const swatch = document.createElement("span");
      swatch.className = "chart-swatch";
      swatch.dataset.tone = String(toneIndex(i));
      swatch.setAttribute("aria-hidden", "true");

      const name = document.createElement("span");
      name.className = "chart-legend-name";
      name.textContent = slice.name;

      const meta = document.createElement("span");
      meta.className = "chart-legend-meta";
      meta.textContent = formatMoney(slice.amount) + " · " + formatPercent(slice.percent);

      row.appendChild(swatch);
      row.appendChild(name);
      row.appendChild(meta);
      fragment.appendChild(row);
    }

    container.appendChild(fragment);
  }

  function renderSvg(svg, summary) {
    if (!svg) {
      return;
    }

    svg.replaceChildren();
    const data = summary && typeof summary === "object" ? summary : summarizeCategories([]);
    const title = svgEl("title");
    title.setAttribute("id", "chart-svg-title");
    setSvgText(title, "Kategori dağılım grafiği");
    svg.appendChild(title);

    const desc = svgEl("desc");
    desc.setAttribute("id", "chart-svg-desc");
    setSvgText(desc, describeChart(data));
    svg.appendChild(desc);

    const track = svgEl("circle");
    track.setAttribute("cx", String(CX));
    track.setAttribute("cy", String(CY));
    track.setAttribute("r", String((R_OUTER + R_INNER) / 2));
    track.setAttribute("class", "chart-track");
    track.setAttribute("fill", "none");
    track.setAttribute("stroke-width", String(R_OUTER - R_INNER));
    svg.appendChild(track);

    let angle = 0;
    for (let i = 0; i < data.slices.length; i += 1) {
      const slice = data.slices[i];
      const isLast = i === data.slices.length - 1;
      const sweep = isLast ? Math.max(0, 360 - angle) : Math.max(0, slice.ratio) * 360;
      const pathData = donutSlicePath(angle, angle + sweep);
      angle += sweep;
      if (!pathData) {
        continue;
      }
      const path = svgEl("path");
      path.setAttribute("d", pathData);
      path.setAttribute("class", "chart-slice");
      path.setAttribute("data-tone", String(toneIndex(i)));
      path.setAttribute("fill-rule", "evenodd");
      svg.appendChild(path);
    }

    const label = svgEl("text");
    label.setAttribute("x", String(CX));
    label.setAttribute("y", String(CY - 8));
    label.setAttribute("text-anchor", "middle");
    label.setAttribute("class", "chart-center-label");
    setSvgText(label, "Bu ay gider");
    svg.appendChild(label);

    const value = svgEl("text");
    value.setAttribute("x", String(CX));
    value.setAttribute("y", String(CY + 14));
    value.setAttribute("text-anchor", "middle");
    value.setAttribute("class", "chart-center-value");
    const moneyText = formatMoney(data.total);
    if (moneyText.length > 12) {
      value.setAttribute("font-size", "11");
    }
    setSvgText(value, moneyText);
    svg.appendChild(value);

    svg.setAttribute("role", "img");
    svg.setAttribute("aria-labelledby", "chart-svg-title chart-svg-desc");
    svg.setAttribute("viewBox", "0 0 " + SIZE + " " + SIZE);
  }

  function renderCategoryChart(nodes, items, date) {
    const targets = nodes && typeof nodes === "object" ? nodes : {};
    const summary = summarizeCategories(items, date);
    const hasData = summary.slices.length > 0 && summary.total > 0;
    const caption = hasData
      ? "Bu ay " +
        String(summary.slices.length) +
        " kategoride " +
        formatMoney(summary.total) +
        " gider."
      : "Bu ay giderlerin kategori payı.";

    if (targets.caption) {
      targets.caption.textContent = caption;
    }
    if (targets.empty) {
      targets.empty.hidden = hasData;
    }
    if (targets.emptyText) {
      targets.emptyText.textContent = hasData
        ? ""
        : "Bu ay henüz gider yok. Gider eklediğinizde kategori dağılımı burada görünür.";
    } else if (targets.empty) {
      targets.empty.textContent = hasData
        ? ""
        : "Bu ay henüz gider yok. Gider eklediğinizde kategori dağılımı burada görünür.";
    }
    if (targets.panel) {
      targets.panel.hidden = !hasData;
    }
    if (targets.desc) {
      targets.desc.textContent = describeChart(summary);
    }

    if (!hasData) {
      if (targets.svg) {
        targets.svg.replaceChildren();
      }
      if (targets.legend) {
        targets.legend.replaceChildren();
      }
      return summary;
    }

    renderSvg(targets.svg, summary);
    renderLegend(targets.legend, summary.slices);
    return summary;
  }

  global.BudgetChart = {
    summarizeCategories: summarizeCategories,
    renderCategoryChart: renderCategoryChart,
    describeChart: describeChart
  };
})(window);
