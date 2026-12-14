const STORAGE_KEY = "fintrack-transactions-v1";
const categories = {
  expense: ["Makanan", "Barang keperluan", "Pengangkutan", "Bil & utiliti", "Pendidikan", "Kesihatan", "Hiburan", "Self reward", "Lain-lain"],
  income: ["Gaji", "Elaun", "Biasiswa", "Perniagaan", "Hadiah", "Pulangan", "Lain-lain"]
};
const $ = (id) => document.getElementById(id);
let transactions = loadTransactions();
let selectedType = "expense";
let deferredInstallPrompt = null;

function loadTransactions() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch { return []; }
}
function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}
function money(value) {
  return new Intl.NumberFormat("ms-MY", { style: "currency", currency: "MYR" }).format(value);
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[ch]));
}
function localDateString(date = new Date()) {
  const y = date.getFullYear(), m = String(date.getMonth()+1).padStart(2,"0"), d = String(date.getDate()).padStart(2,"0");
  return `${y}-${m}-${d}`;
}
function setCategories() {
  $("category").innerHTML = categories[selectedType].map(c => `<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`).join("");
}
function setType(type) {
  selectedType = type;
  $("type").value = type;
  document.querySelectorAll(".type-btn").forEach(btn => btn.classList.toggle("active", btn.dataset.type === type));
  setCategories();
}
function selectedTransactions() {
  const month = $("monthFilter").value;
  const kind = $("typeFilter").value;
  const query = $("searchInput").value.trim().toLowerCase();
  return transactions
    .filter(t => !month || t.date.startsWith(month))
    .filter(t => kind === "all" || t.type === kind)
    .filter(t => !query || `${t.description} ${t.category}`.toLowerCase().includes(query))
    .sort((a,b) => b.date.localeCompare(a.date) || b.createdAt-a.createdAt);
}
function render() {
  const month = $("monthFilter").value;
  const monthItems = transactions.filter(t => !month || t.date.startsWith(month));
  const totalIncome = monthItems.filter(t => t.type === "income").reduce((s,t)=>s+t.amount,0);
  const totalExpense = monthItems.filter(t => t.type === "expense").reduce((s,t)=>s+t.amount,0);
  $("balance").textContent = money(totalIncome-totalExpense);
  $("income").textContent = money(totalIncome);
  $("expense").textContent = money(totalExpense);
  $("incomeCount").textContent = `${monthItems.filter(t=>t.type==="income").length} rekod`;
  $("expenseCount").textContent = `${monthItems.filter(t=>t.type==="expense").length} rekod`;

  const list = selectedTransactions();
  $("transactionList").innerHTML = list.map(t => `
    <article class="transaction">
      <div class="tx-icon ${t.type}">${t.type === "income" ? "↙" : "↗"}</div>
      <div class="tx-main"><strong>${escapeHTML(t.description)}</strong><small>${escapeHTML(t.category)} · ${new Date(t.date+"T00:00:00").toLocaleDateString("ms-MY",{day:"numeric",month:"short",year:"numeric"})}</small></div>
      <div class="tx-right"><div class="tx-amount ${t.type}">${t.type==="income"?"+":"−"}${money(t.amount)}</div><button class="delete-btn" data-delete="${t.id}" type="button">Padam</button></div>
    </article>`).join("");
  $("emptyState").classList.toggle("hidden", list.length !== 0);
  renderCategories(monthItems);
}
function renderCategories(items) {
  const totals = {};
  items.filter(t=>t.type==="expense").forEach(t => totals[t.category]=(totals[t.category]||0)+t.amount);
  const entries = Object.entries(totals).sort((a,b)=>b[1]-a[1]);
  const total = entries.reduce((s,e)=>s+e[1],0);
  $("categoryBreakdown").innerHTML = entries.length ? entries.map(([name,amount])=>`
    <div class="category-row"><div class="category-label"><span>${escapeHTML(name)}</span><strong>${money(amount)}</strong></div>
    <div class="bar"><span style="width:${total ? amount/total*100 : 0}%"></span></div></div>`).join("") : `<p class="muted">Belum ada data perbelanjaan untuk bulan ini.</p>`;
}
$("transactionForm").addEventListener("submit", event => {
  event.preventDefault();
  const amount = Number($("amount").value);
  const description = $("description").value.trim();
  const date = $("date").value;
  if (!Number.isFinite(amount) || amount <= 0 || !description || !date) {
    $("formMessage").textContent = "Sila isi semua maklumat dengan betul.";
    return;
  }
  transactions.push({
    id: (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`),
    type: selectedType, amount: Math.round(amount*100)/100,
    description, category: $("category").value, date, createdAt: Date.now()
  });
  saveTransactions();
  $("transactionForm").reset();
  $("date").value = localDateString();
  $("formMessage").textContent = "Transaksi berjaya disimpan.";
  render();
});
document.querySelectorAll(".type-btn").forEach(btn => btn.addEventListener("click",()=>setType(btn.dataset.type)));
["monthFilter","typeFilter","searchInput"].forEach(id => $(id).addEventListener(id==="searchInput"?"input":"change",render));
$("transactionList").addEventListener("click", event => {
  const button = event.target.closest("[data-delete]");
  if (!button) return;
  const item = transactions.find(t=>t.id===button.dataset.delete);
  if (item && confirm(`Padam rekod "${item.description}"?`)) {
    transactions = transactions.filter(t=>t.id!==item.id);
    saveTransactions(); render();
  }
});
$("exportBtn").addEventListener("click",()=>{
  const rows = [["Tarikh","Jenis","Keterangan","Kategori","Jumlah (RM)"], ...selectedTransactions().map(t=>[t.date,t.type==="income"?"Pendapatan":"Perbelanjaan",t.description,t.category,t.amount.toFixed(2)])];
  const csv = "\uFEFF" + rows.map(row=>row.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
  const a = document.createElement("a"); a.href=url; a.download="fintrack-transaksi.csv"; a.click(); URL.revokeObjectURL(url);
});
window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault(); deferredInstallPrompt=event; $("installBtn").classList.remove("hidden");
});
$("installBtn").addEventListener("click",async()=>{
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt(); await deferredInstallPrompt.userChoice;
  deferredInstallPrompt=null; $("installBtn").classList.add("hidden");
});
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(err=>console.warn("Service worker gagal didaftarkan:",err)));
}
$("monthFilter").value = localDateString().slice(0,7);
$("date").value = localDateString();
setCategories();
render();
