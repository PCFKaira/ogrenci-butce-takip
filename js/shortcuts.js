(function (global) {
  const SHORTCUTS = [
    { id: "help", keys: "?", combo: "?", label: "Kısayol yardımını aç veya kapat" },
    { id: "new", keys: "n", combo: "n", label: "Yeni işlem formuna git" },
    { id: "search", keys: "/", combo: "/", label: "Arama kutusuna git" },
    { id: "budget", keys: "b", combo: "b", label: "Aylık bütçe alanına git" },
    { id: "filters", keys: "f", combo: "f", label: "İşlem filtrelerine git" },
    { id: "theme", keys: "t", combo: "t", label: "Temayı değiştir" },
    { id: "undo", keys: "u", combo: "u", label: "Son silme veya sıfırlamayı geri al" },
    { id: "escape", keys: "Escape", combo: "Esc", label: "Yardımı kapat veya düzenlemeyi iptal et" }
  ];

  function isElement(node) {
    return Boolean(node && node.nodeType === 1);
  }

  function isTypingTarget(node) {
    if (!isElement(node)) {
      return false;
    }
    if (node.isContentEditable) {
      return true;
    }
    const tag = node.tagName;
    if (tag === "TEXTAREA" || tag === "SELECT") {
      return true;
    }
    if (tag !== "INPUT") {
      return false;
    }
    const type = String(node.type || "text").toLowerCase();
    return (
      type !== "button" &&
      type !== "submit" &&
      type !== "reset" &&
      type !== "checkbox" &&
      type !== "radio" &&
      type !== "file" &&
      type !== "hidden"
    );
  }

  function isVisible(node) {
    if (!isElement(node) || node.hidden) {
      return false;
    }
    if (node.getAttribute("aria-hidden") === "true") {
      return false;
    }
    const style = global.getComputedStyle ? global.getComputedStyle(node) : null;
    if (style && (style.display === "none" || style.visibility === "hidden")) {
      return false;
    }
    return true;
  }

  function focusableSelector() {
    return [
      "a[href]",
      "button:not([disabled])",
      "input:not([disabled]):not([type='hidden'])",
      "select:not([disabled])",
      "textarea:not([disabled])",
      "[tabindex]:not([tabindex='-1'])"
    ].join(",");
  }

  function getFocusable(container) {
    if (!isElement(container)) {
      return [];
    }
    const nodes = container.querySelectorAll(focusableSelector());
    const list = [];
    for (let i = 0; i < nodes.length; i += 1) {
      const node = nodes[i];
      if (!isVisible(node)) {
        continue;
      }
      if (node.closest("[hidden]")) {
        continue;
      }
      list.push(node);
    }
    return list;
  }

  function focusElement(node, options) {
    if (!isElement(node) || typeof node.focus !== "function") {
      return false;
    }
    const opts = options && typeof options === "object" ? options : {};
    try {
      node.focus({ preventScroll: opts.scroll !== true });
    } catch (err) {
      try {
        node.focus();
      } catch (focusErr) {
        return false;
      }
    }
    if (opts.scroll === true && typeof node.scrollIntoView === "function") {
      node.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
    return document.activeElement === node;
  }

  function trapTab(container, event) {
    if (!event || event.key !== "Tab" || !isElement(container)) {
      return false;
    }
    const items = getFocusable(container);
    if (items.length === 0) {
      event.preventDefault();
      focusElement(container);
      return true;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (event.shiftKey) {
      if (active === first || !container.contains(active)) {
        event.preventDefault();
        focusElement(last);
        return true;
      }
      return false;
    }
    if (active === last || !container.contains(active)) {
      event.preventDefault();
      focusElement(first);
      return true;
    }
    return false;
  }

  function matchShortcut(event) {
    if (!event || event.defaultPrevented || event.repeat) {
      return "";
    }
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return "";
    }
    const key = typeof event.key === "string" ? event.key : "";
    if (key === "Escape") {
      return "escape";
    }
    if (key === "?" || (event.shiftKey && (key === "/" || event.code === "Slash"))) {
      return "help";
    }
    if (event.shiftKey) {
      return "";
    }
    const lower = key.length === 1 ? key.toLocaleLowerCase("tr-TR") : key;
    if (lower === "n") {
      return "new";
    }
    if (key === "/" || event.code === "Slash") {
      return "search";
    }
    if (lower === "b") {
      return "budget";
    }
    if (lower === "f") {
      return "filters";
    }
    if (lower === "t") {
      return "theme";
    }
    if (lower === "u") {
      return "undo";
    }
    return "";
  }

  function renderShortcutList(container) {
    if (!container) {
      return;
    }
    container.replaceChildren();
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < SHORTCUTS.length; i += 1) {
      const item = SHORTCUTS[i];
      const row = document.createElement("li");
      row.className = "shortcut-item";

      const combo = document.createElement("kbd");
      combo.className = "shortcut-key";
      combo.textContent = item.combo;

      const label = document.createElement("span");
      label.className = "shortcut-label";
      label.textContent = item.label;

      row.appendChild(combo);
      row.appendChild(label);
      fragment.appendChild(row);
    }
    container.appendChild(fragment);
  }

  function bind(options) {
    const config = options && typeof options === "object" ? options : {};
    const onShortcut = typeof config.onShortcut === "function" ? config.onShortcut : null;
    const isHelpOpen = typeof config.isHelpOpen === "function" ? config.isHelpOpen : function () {
      return false;
    };
    const getHelpRoot = typeof config.getHelpRoot === "function" ? config.getHelpRoot : function () {
      return null;
    };

    function handleKeydown(event) {
      const helpOpen = Boolean(isHelpOpen());
      if (helpOpen && event.key === "Tab") {
        trapTab(getHelpRoot(), event);
        return;
      }

      const action = matchShortcut(event);
      if (!action) {
        return;
      }

      if (action === "escape") {
        if (onShortcut) {
          const handled = onShortcut(action, event);
          if (handled) {
            event.preventDefault();
          }
        }
        return;
      }

      if (action === "help") {
        if (!helpOpen && (isTypingTarget(event.target) || isTypingTarget(document.activeElement))) {
          return;
        }
        event.preventDefault();
        if (onShortcut) {
          onShortcut(action, event);
        }
        return;
      }

      if (helpOpen) {
        return;
      }

      if (isTypingTarget(event.target) || isTypingTarget(document.activeElement)) {
        return;
      }

      event.preventDefault();
      if (onShortcut) {
        onShortcut(action, event);
      }
    }

    document.addEventListener("keydown", handleKeydown);
    return function unbind() {
      document.removeEventListener("keydown", handleKeydown);
    };
  }

  global.BudgetShortcuts = {
    SHORTCUTS: SHORTCUTS,
    isTypingTarget: isTypingTarget,
    getFocusable: getFocusable,
    focusElement: focusElement,
    trapTab: trapTab,
    matchShortcut: matchShortcut,
    renderShortcutList: renderShortcutList,
    bind: bind
  };
})(window);
