let state = loadState();
const el = (id) => document.getElementById(id);

function render() {
  const income = state.items.filter(i => i.type === "income").reduce((a, b) => a + b.amount, 0);
  const expense = state.items.filter(i => i.type === "expense").reduce((a, b) => a + b.amount, 0);
  const balance = state.budget + income - expense;
  const daysLeft = Math.max(1, new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate() - new Date().getDate() + 1);
  el("budget-input").value = state.budget;
  el("kpi-budget").textContent = `${state.budget.toLocaleString("tr-TR")} ₺`;
  el("kpi-expense").textContent = `${expense.toLocaleString("tr-TR")} ₺`;
  el("kpi-balance").textContent = `${balance.toLocaleString("tr-TR")} ₺`;
  el("kpi-daily").textContent = `${Math.max(0, Math.round(balance / daysLeft)).toLocaleString("tr-TR")} ₺`;

  const ratio = state.budget > 0 ? expense / state.budget : 0;
  el("status-banner").textContent = ratio >= 1 ? "Uyarı: Aylık bütçe aşıldı!" : ratio >= 0.8 ? "Dikkat: Bütçenin %80'ine ulaşıldı." : "Durum: Bütçe güvenli aralıkta.";

  const frag = document.createDocumentFragment();
  state.items.forEach((item, idx) => {
    const li = document.createElement("li");
    li.className = "tx-item";
    const span = document.createElement("span");
    span.textContent = `[${item.category}] ${item.note} — ${item.type === "income" ? "+" : "-"}${item.amount} ₺`;
    const btn = document.createElement("button");
    btn.type = "button"; btn.textContent = "Sil";
    btn.onclick = () => { state.items.splice(idx, 1); saveState(state); render(); };
    li.append(span, btn); frag.appendChild(li);
  });
  el("tx-list").replaceChildren(frag);

  const cats = ["Yemek", "Yurt", "Ulaşım", "Abonelik", "Ders"];
  const svg = el("chart-svg");
  svg.replaceChildren();
  cats.forEach((c, i) => {
    const sum = state.items.filter(x => x.type === "expense" && x.category === c).reduce((a, b) => a + b.amount, 0);
    const h = Math.min(130, sum / 20);
    const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    rect.setAttribute("x", 18 + i * 66); rect.setAttribute("y", 150 - h);
    rect.setAttribute("width", 42); rect.setAttribute("height", h); rect.setAttribute("fill", "#4ea8de");
    const txt = document.createElementNS("http://www.w3.org/2000/svg", "text");
    txt.setAttribute("x", 18 + i * 66); txt.setAttribute("y", 170); txt.setAttribute("fill", "#9fb0c7"); txt.setAttribute("font-size", "11");
    txt.textContent = c; svg.append(rect, txt);
  });
}

el("budget-input").addEventListener("change", (e) => { state.budget = Math.max(0, Number(e.target.value) || 0); saveState(state); render(); });
el("tx-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const amount = Number(el("tx-amount").value), note = el("tx-note").value.trim();
  if (!note || !(amount > 0)) return;
  state.items.unshift({ type: el("tx-type").value, category: el("tx-cat").value, note, amount });
  saveState(state); el("tx-note").value = ""; el("tx-amount").value = ""; render();
});
el("btn-sample").addEventListener("click", () => {
  state.items = [
    { type: "expense", category: "Yurt", note: "Aylık yurt aidatı", amount: 3500 },
    { type: "expense", category: "Yemek", note: "Yemekhane + menü", amount: 1850 },
    { type: "expense", category: "Abonelik", note: "Müzik/Bulut", amount: 250 },
    { type: "income", category: "Ders", note: "Ek burs", amount: 1500 }
  ];
  saveState(state); render();
});
el("btn-export-csv").addEventListener("click", () => {
  const safe = (v) => { const s = String(v).replaceAll('"', '""'); return `"${/^[=+\-@]/.test(s) ? "'" + s : s}"`; };
  const csv = ["Tur,Kategori,Aciklama,Tutar", ...state.items.map(i => [safe(i.type), safe(i.category), safe(i.note), i.amount].join(","))].join("
");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  a.download = "butce-raporu.csv"; a.click();
});
el("btn-theme").addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
});
render();
