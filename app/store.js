// Store Serambi: satu-satunya tempat state keuangan hidup. Memuat data awal dari data.js pada
// kunjungan pertama, lalu menyimpan setiap perubahan ke localStorage agar anggaran pengguna
// tidak hilang saat halaman ditutup. Semua halaman membaca lewat fungsi-fungsi hitung di sini,
// jadi angka di dashboard, daftar transaksi, dan perencana selalu sama.

import { bills as seedBills, categories as seedCategories, goals as seedGoals, household, transactions as seedTransactions } from './data.js';
import { monthKeyOf, shiftMonth } from './format.js';

const STORAGE_KEY = 'serambi-budget-v1';

let state = null;

function seedState() {
  return {
    categories: structuredClone(seedCategories),
    transactions: structuredClone(seedTransactions),
    goals: structuredClone(seedGoals),
    bills: structuredClone(seedBills),
    nextId: 1000,
  };
}

export function loadStore() {
  if (state) return state;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && Array.isArray(parsed.categories)) {
        state = parsed;
        return state;
      }
    }
  } catch {
    // localStorage tidak tersedia (mode privat dsb.) — pakai data awal di memori saja.
  }
  state = seedState();
  return state;
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Gagal menyimpan tidak boleh menghentikan situs; state tetap hidup di memori.
  }
}

export function resetToSeed() {
  state = seedState();
  save();
  return state;
}

export function getHousehold() {
  return household;
}

export function getCategories() {
  return loadStore().categories;
}

export function categoryById(id) {
  return loadStore().categories.find((c) => c.id === id) ?? { id, name: id, kind: 'out', limit: 0, color: '#888', icon: '•' };
}

export function getTransactions() {
  return loadStore().transactions;
}

export function getGoals() {
  return loadStore().goals;
}

export function getBills() {
  return loadStore().bills;
}

// ——— Mutasi ———

export function addTransaction({ date, type, cat, note, amount }) {
  const s = loadStore();
  const tx = { id: `u${s.nextId++}`, date, type, cat, note, amount };
  s.transactions.push(tx);
  save();
  return tx;
}

export function updateTransaction(id, patch) {
  const s = loadStore();
  const tx = s.transactions.find((t) => t.id === id);
  if (!tx) return null;
  Object.assign(tx, patch);
  save();
  return tx;
}

export function deleteTransaction(id) {
  const s = loadStore();
  s.transactions = s.transactions.filter((t) => t.id !== id);
  save();
}

export function setCategoryLimit(id, limit) {
  const s = loadStore();
  const cat = s.categories.find((c) => c.id === id);
  if (cat) {
    cat.limit = limit;
    save();
  }
}

export function addGoal({ name, target, saved, monthly, deadline, icon }) {
  const s = loadStore();
  const goal = { id: `g${s.nextId++}`, name, target, saved, monthly, deadline, icon: icon || '🎯' };
  s.goals.push(goal);
  save();
  return goal;
}

export function addToGoal(id, amount) {
  const s = loadStore();
  const goal = s.goals.find((g) => g.id === id);
  if (goal) {
    goal.saved = Math.min(goal.target, goal.saved + amount);
    save();
  }
  return goal;
}

export function deleteGoal(id) {
  const s = loadStore();
  s.goals = s.goals.filter((g) => g.id !== id);
  save();
}

// ——— Hitungan ———

// Bulan terbaru yang punya data (default tampilan), atau bulan dari transaksi terakhir.
export function latestMonth() {
  const txs = getTransactions();
  if (!txs.length) return household.openingDate.slice(0, 7);
  return txs.map((t) => monthKeyOf(t.date)).sort().at(-1);
}

export function monthsWithData() {
  const keys = new Set(getTransactions().map((t) => monthKeyOf(t.date)));
  return [...keys].sort();
}

export function transactionsInMonth(monthKey) {
  return getTransactions()
    .filter((t) => monthKeyOf(t.date) === monthKey)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function sum(transactions, type) {
  return transactions.filter((t) => t.type === type).reduce((acc, t) => acc + t.amount, 0);
}

export function monthTotals(monthKey) {
  const txs = transactionsInMonth(monthKey);
  const income = sum(txs, 'in');
  const expense = sum(txs, 'out');
  const budgetTotal = getCategories().filter((c) => c.kind === 'out').reduce((acc, c) => acc + c.limit, 0);
  return { income, expense, net: income - expense, budgetTotal, remaining: budgetTotal - expense, count: txs.length };
}

// Saldo semua rekening saat ini: saldo awal + seluruh pemasukan - seluruh pengeluaran.
export function currentBalance() {
  const txs = getTransactions();
  return household.openingBalance + sum(txs, 'in') - sum(txs, 'out');
}

// Laju target tabungan dihitung dari bulan yang sedang dilihat: berapa bulan lagi dengan
// setoran saat ini, kapan bulan tercapainya, dan berapa setoran yang dibutuhkan agar
// proyeksi itu tidak melewati tenggat target.
export function goalPace(goal, monthKey) {
  const remaining = Math.max(0, goal.target - goal.saved);
  const [goalYear, goalMonth] = goal.deadline.split('-').map(Number);
  const [viewYear, viewMonth] = monthKey.split('-').map(Number);
  const deadlineMonths = Math.max(0, (goalYear - viewYear) * 12 + (goalMonth - viewMonth));
  const monthsNeeded = remaining === 0
    ? 0
    : goal.monthly > 0
      ? Math.ceil(remaining / goal.monthly)
      : Number.POSITIVE_INFINITY;
  const requiredMonthly = remaining === 0
    ? 0
    : deadlineMonths > 0
      ? Math.ceil(remaining / deadlineMonths)
      : remaining;
  return {
    remaining,
    deadlineMonths,
    monthsNeeded,
    projectedMonth: Number.isFinite(monthsNeeded) ? shiftMonth(monthKey, monthsNeeded) : null,
    requiredMonthly,
    status: remaining === 0 ? 'achieved' : monthsNeeded <= deadlineMonths ? 'on-track' : 'behind',
  };
}

// Pemakaian per kategori pengeluaran pada satu bulan, terurut dari yang terbesar.
export function categoryUsage(monthKey) {
  const txs = transactionsInMonth(monthKey);
  return getCategories()
    .filter((c) => c.kind === 'out')
    .map((c) => {
      const spent = txs.filter((t) => t.cat === c.id).reduce((acc, t) => acc + t.amount, 0);
      return { category: c, spent, ratio: c.limit > 0 ? spent / c.limit : 0 };
    })
    .sort((a, b) => b.spent - a.spent);
}

// Porsi pengeluaran yang diserap kategori-kategori terbesar pada satu bulan. Dashboard
// memakainya untuk menunjukkan konsentrasi belanja tanpa mengulang hitungan di views.js.
export function topSpendingShare(monthKey, count = 3) {
  const totals = monthTotals(monthKey);
  if (totals.expense <= 0) return 0;
  return categoryUsage(monthKey)
    .slice(0, count)
    .reduce((acc, usage) => acc + usage.spent, 0) / totals.expense;
}

// Tren n bulan terakhir yang berakhir di monthKey: [{ month, income, expense }].
export function trend(monthKey, n = 6) {
  const rows = [];
  for (let i = n - 1; i >= 0; i--) {
    const key = shiftMonth(monthKey, -i);
    const txs = transactionsInMonth(key);
    rows.push({ month: key, income: sum(txs, 'in'), expense: sum(txs, 'out') });
  }
  return rows;
}

// Aturan 50/30/20 atas pengeluaran satu bulan: kebutuhan (dapur, utilitas, transportasi,
// sekolah, kesehatan, rumah, komunikasi), keinginan (hiburan, lainnya), tabungan (sisa gaji).
export function rule503020(monthKey) {
  const needsIds = ['dapur', 'utilitas', 'transportasi', 'sekolah', 'kesehatan', 'rumah', 'komunikasi'];
  const txs = transactionsInMonth(monthKey);
  const income = sum(txs, 'in');
  const needs = txs.filter((t) => t.type === 'out' && needsIds.includes(t.cat)).reduce((a, t) => a + t.amount, 0);
  const wants = txs.filter((t) => t.type === 'out' && !needsIds.includes(t.cat)).reduce((a, t) => a + t.amount, 0);
  const saved = Math.max(0, income - needs - wants);
  return { income, needs, wants, saved };
}
