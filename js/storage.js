const STORAGE_KEY = "ogrenci_butce_v1";
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { budget: 12000, items: [] };
    const parsed = JSON.parse(raw);
    return {
      budget: Number.isFinite(Number(parsed.budget)) ? Number(parsed.budget) : 12000,
      items: Array.isArray(parsed.items) ? parsed.items : []
    };
  } catch { return { budget: 12000, items: [] }; }
}
function saveState(state) { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
