(function (global) {
  const SAMPLE_PREFIX = "sample-";
  const MONTH_SPAN = 6;
  const SAMPLE_BUDGET = 7500;
  const storage = global.BudgetStorage;

  const TEMPLATES = [
    { slug: "burs", type: "income", category: "Burs", note: "KYK bursu", amount: 3000, day: 1 },
    { slug: "harclik", type: "income", category: "Diğer", note: "Aile harçlığı", amount: 3500, day: 3 },
    { slug: "yurt", type: "expense", category: "Barınma", note: "Yurt ücreti", amount: 1850, day: 2 },
    { slug: "yemekhane", type: "expense", category: "Yemek", note: "Kampüs yemekhane kartı", amount: 920, day: 4 },
    { slug: "ring", type: "expense", category: "Ulaşım", note: "Kampüs ring ve otobüs", amount: 180, day: 5 },
    { slug: "internet", type: "expense", category: "Abonelik", note: "Öğrenci internet paketi", amount: 149.9, day: 6 },
    { slug: "fotokopi", type: "expense", category: "Eğitim", note: "Fotokopi ve ders notu", amount: 95, day: 7 },
    { slug: "market", type: "expense", category: "Yemek", note: "Yurt market alışverişi", amount: 465.5, day: 8 },
    { slug: "muzik", type: "expense", category: "Abonelik", note: "Müzik aboneliği", amount: 59.99, day: 9 },
    { slug: "kantin", type: "expense", category: "Yemek", note: "Kampüs kantin", amount: 145, day: 11 },
    { slug: "kitap", type: "expense", category: "Eğitim", note: "Ders kitabı", amount: 280, day: 12 },
    { slug: "ortak", type: "expense", category: "Diğer", note: "Yurt ortak gideri", amount: 80, day: 14 }
  ];

  function pad2(value) {
    return String(value).padStart(2, "0");
  }

  function daysInMonth(year, monthIndex) {
    return new Date(year, monthIndex + 1, 0).getDate();
  }

  function isSampleId(id) {
    return typeof id === "string" && id.indexOf(SAMPLE_PREFIX) === 0;
  }

  function isSampleItem(item) {
    return Boolean(item && isSampleId(item.id));
  }

  function countSampleItems(items) {
    const list = Array.isArray(items) ? items : [];
    let count = 0;
    for (let i = 0; i < list.length; i += 1) {
      if (isSampleItem(list[i])) {
        count += 1;
      }
    }
    return count;
  }

  function hasSampleItems(items) {
    return countSampleItems(items) > 0;
  }

  function stripSampleItems(items) {
    const list = Array.isArray(items) ? items : [];
    const next = [];
    for (let i = 0; i < list.length; i += 1) {
      if (!isSampleItem(list[i])) {
        next.push(list[i]);
      }
    }
    return next;
  }

  function varyAmount(base, monthOffset) {
    const amount = Number(base);
    if (!Number.isFinite(amount) || amount <= 0) {
      return null;
    }
    const step = Math.abs(monthOffset) % 3;
    const factor = 1 + step * 0.03;
    return Math.round(amount * factor * 100) / 100;
  }

  function stampFor(year, monthIndex, day) {
    const lastDay = daysInMonth(year, monthIndex);
    const safeDay = Math.max(1, Math.min(day, lastDay));
    return year + "-" + pad2(monthIndex + 1) + "-" + pad2(safeDay);
  }

  function sampleId(year, monthIndex, slug) {
    return (SAMPLE_PREFIX + year + "-" + pad2(monthIndex + 1) + "-" + slug).slice(0, 64);
  }

  function existingIdMap(items) {
    const map = Object.create(null);
    const list = Array.isArray(items) ? items : [];
    for (let i = 0; i < list.length; i += 1) {
      const item = list[i];
      if (item && typeof item.id === "string" && item.id) {
        map[item.id] = true;
      }
    }
    return map;
  }

  function buildRawItems(now) {
    const date = now instanceof Date ? now : new Date();
    const today = date.getDate();
    const items = [];

    for (let offset = 0; offset < MONTH_SPAN; offset += 1) {
      const cursor = new Date(date.getFullYear(), date.getMonth() - offset, 1);
      const year = cursor.getFullYear();
      const monthIndex = cursor.getMonth();
      const lastAllowedDay = offset === 0 ? today : daysInMonth(year, monthIndex);

      for (let t = 0; t < TEMPLATES.length; t += 1) {
        const template = TEMPLATES[t];
        if (template.day > lastAllowedDay) {
          continue;
        }
        const amount = varyAmount(template.amount, -offset);
        if (amount === null) {
          continue;
        }
        items.push({
          id: sampleId(year, monthIndex, template.slug),
          type: template.type,
          category: template.category,
          note: template.note,
          amount: amount,
          date: stampFor(year, monthIndex, template.day)
        });
      }
    }

    return items;
  }

  function validateSampleItems(rawItems, categories) {
    if (!storage || typeof storage.validateItemInput !== "function") {
      return [];
    }
    const allowed = Array.isArray(categories) && categories.length ? categories : storage.CATEGORIES;
    const items = [];
    const list = Array.isArray(rawItems) ? rawItems : [];

    for (let i = 0; i < list.length; i += 1) {
      const raw = list[i];
      if (!raw || typeof raw !== "object") {
        continue;
      }
      const result = storage.validateItemInput(
        {
          type: raw.type,
          amount: raw.amount,
          category: raw.category,
          note: raw.note,
          date: raw.date
        },
        raw.id,
        allowed
      );
      if (result.ok && result.item && isSampleId(result.item.id)) {
        items.push(result.item);
      }
    }

    return items;
  }

  function buildSampleItems(categories, now) {
    return validateSampleItems(buildRawItems(now), categories);
  }

  function mergeSampleItems(currentItems, categories, now) {
    const current = Array.isArray(currentItems) ? currentItems.slice() : [];
    const sampleItems = buildSampleItems(categories, now);
    const seen = existingIdMap(current);
    const added = [];

    for (let i = 0; i < sampleItems.length; i += 1) {
      const item = sampleItems[i];
      if (seen[item.id]) {
        continue;
      }
      if (current.length + added.length >= (storage && storage.MAX_ITEMS ? storage.MAX_ITEMS : 500)) {
        break;
      }
      seen[item.id] = true;
      added.push(item);
    }

    return {
      items: current.concat(added),
      addedCount: added.length,
      sampleCount: sampleItems.length,
      alreadyComplete: added.length === 0 && sampleItems.length > 0 && countSampleItems(current) >= sampleItems.length
    };
  }

  function sampleSubscriptions() {
    return [
      {
        id: "sample-sub-cursor",
        name: "Cursor aylık",
        amount: 640,
        category: "Abonelik",
        payDay: 12,
        active: true
      },
      {
        id: "sample-sub-internet",
        name: "Öğrenci internet paketi",
        amount: 149.9,
        category: "Abonelik",
        payDay: 6,
        active: true
      }
    ];
  }

  function sampleIncomeRules() {
    return [
      {
        id: "sample-inc-kyk",
        name: "KYK bursu",
        amount: 3000,
        category: "Burs",
        depositDay: 9,
        lastDay: false
      },
      {
        id: "sample-inc-diger",
        name: "Diğer burs",
        amount: 1500,
        category: "Burs",
        depositDay: 31,
        lastDay: true
      },
      {
        id: "sample-inc-harclik",
        name: "Aile harçlığı",
        amount: 3500,
        category: "Diğer",
        depositDay: 3,
        lastDay: false
      }
    ];
  }

  function sampleCreditCard() {
    return {
      name: "Bankkart Genç",
      limit: 5000,
      statementDay: 15,
      dueDay: 25
    };
  }

  function sampleCardItems(now) {
    const date = now instanceof Date ? now : new Date();
    const year = date.getFullYear();
    const monthIndex = date.getMonth();
    const today = date.getDate();
    const templates = [
      { slug: "acil-market", category: "Yemek", note: "Acil market alışverişi", amount: 186.5, day: 10 },
      { slug: "ulasim", category: "Ulaşım", note: "Şehirlerarası otobüs", amount: 420, day: 13 }
    ];
    const items = [];
    for (let i = 0; i < templates.length; i += 1) {
      const template = templates[i];
      if (template.day > today) {
        continue;
      }
      items.push({
        id: sampleId(year, monthIndex, template.slug),
        category: template.category,
        note: template.note,
        amount: template.amount,
        date: stampFor(year, monthIndex, template.day)
      });
    }
    return items;
  }

  function mergeSampleCard(currentCard, currentCardItems, categories, now) {
    const allowed = Array.isArray(categories) && categories.length ? categories : storage.CATEGORIES;
    const card = currentCard && typeof currentCard === "object" ? currentCard : null;
    const items = Array.isArray(currentCardItems) ? currentCardItems.slice() : [];
    let addedCardItems = 0;
    let cardUpdated = false;
    let nextCard = card;

    const limitUnset = !card || !Number.isFinite(card.limit) || card.limit <= 0;
    if (limitUnset && storage && typeof storage.validateCreditCardInput === "function") {
      const result = storage.validateCreditCardInput(sampleCreditCard());
      if (result.ok && result.card) {
        nextCard = result.card;
        cardUpdated = true;
      }
    }

    if (storage && typeof storage.validateCardItemInput === "function") {
      const seen = existingIdMap(items);
      const samples = sampleCardItems(now);
      for (let i = 0; i < samples.length; i += 1) {
        const raw = samples[i];
        if (seen[raw.id]) {
          continue;
        }
        if (items.length >= (storage.MAX_CARD_ITEMS || 300)) {
          break;
        }
        const result = storage.validateCardItemInput(
          {
            amount: raw.amount,
            category: raw.category,
            note: raw.note,
            date: raw.date
          },
          raw.id,
          allowed
        );
        if (result.ok && result.item) {
          items.push(result.item);
          seen[result.item.id] = true;
          addedCardItems += 1;
        }
      }
    }

    return {
      creditCard: nextCard,
      cardItems: items,
      addedCardItems: addedCardItems,
      cardUpdated: cardUpdated
    };
  }

  function mergeSampleRules(currentSubscriptions, currentIncomeRules, categories) {
    const allowed = Array.isArray(categories) && categories.length ? categories : storage.CATEGORIES;
    const subscriptions = Array.isArray(currentSubscriptions) ? currentSubscriptions.slice() : [];
    const incomeRules = Array.isArray(currentIncomeRules) ? currentIncomeRules.slice() : [];
    let addedSubscriptions = 0;
    let addedIncomeRules = 0;

    if (subscriptions.length === 0 && storage && typeof storage.validateSubscriptionInput === "function") {
      const samples = sampleSubscriptions();
      for (let i = 0; i < samples.length; i += 1) {
        const raw = samples[i];
        const result = storage.validateSubscriptionInput(raw, raw.id, allowed);
        if (result.ok && result.subscription) {
          subscriptions.push(result.subscription);
          addedSubscriptions += 1;
        }
      }
    }

    if (incomeRules.length === 0 && storage && typeof storage.validateIncomeRuleInput === "function") {
      const samples = sampleIncomeRules();
      for (let i = 0; i < samples.length; i += 1) {
        const raw = samples[i];
        const payload = {
          name: raw.name,
          amount: raw.amount,
          category: raw.category,
          depositDay: raw.lastDay ? "last" : raw.depositDay
        };
        const result = storage.validateIncomeRuleInput(payload, raw.id, allowed);
        if (result.ok && result.rule) {
          incomeRules.push(result.rule);
          addedIncomeRules += 1;
        }
      }
    }

    return {
      subscriptions: subscriptions,
      incomeRules: incomeRules,
      addedSubscriptions: addedSubscriptions,
      addedIncomeRules: addedIncomeRules
    };
  }

  function describeStatus(items) {
    const sampleCount = countSampleItems(items);
    const total = Array.isArray(items) ? items.length : 0;
    if (sampleCount === 0 && total === 0) {
      return "Liste boş. Yurt ve kampüs örnek verisini tek tıkla yükleyebilirsiniz.";
    }
    if (sampleCount === 0) {
      return "Örnek veri yüklü değil. Yüklediğinizde yurt, yemekhane, burs ve kampüs kayıtları eklenir.";
    }
    return sampleCount + " yurt/kampüs örnek kaydı yüklü. Temizleme yalnızca örnek kayıtları kaldırır.";
  }

  global.BudgetSample = {
    SAMPLE_PREFIX: SAMPLE_PREFIX,
    SAMPLE_BUDGET: SAMPLE_BUDGET,
    isSampleId: isSampleId,
    isSampleItem: isSampleItem,
    countSampleItems: countSampleItems,
    hasSampleItems: hasSampleItems,
    stripSampleItems: stripSampleItems,
    buildSampleItems: buildSampleItems,
    mergeSampleItems: mergeSampleItems,
    mergeSampleRules: mergeSampleRules,
    mergeSampleCard: mergeSampleCard,
    describeStatus: describeStatus
  };
})(window);
