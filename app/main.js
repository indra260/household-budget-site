// Pengendali Serambi: router hash dan penghubung antara tampilan (views.js) dan data
// (store.js). Setiap tombol dan form di halaman bermuara ke satu aksi nyata di sini —
// tambah/ubah/hapus transaksi, filter, ganti bulan, atur batas kategori, target tabungan,
// kalkulator, dan simulasi. window.__shotReady memberi tahu pengambil screenshot kapan
// halaman selesai digambar.

import { budgetView, dashboardView, plannerView, transactionsView } from './views.js';
import {
  addGoal, addToGoal, addTransaction, deleteGoal, deleteTransaction, getCategories,
  getTransactions, latestMonth, loadStore, setCategoryLimit, updateTransaction,
} from './store.js';

const app = document.getElementById('app');
const navLinks = document.querySelectorAll('nav a[data-route]');

let currentMonth = latestMonth();
const txUi = { showForm: false, editingId: null, filters: { cat: 'all', type: 'all', q: '' } };
// Kalkulator menampilkan contoh jawaban yang sudah dihitung sejak halaman dibuka
// (angka bawaan form), bukan kotak kosong — pengguna tinggal mengubah angkanya.
const plannerUi = { calc: { target: 10000000, monthly: 750000, deadlineMonths: 12 }, sim: null };

function route() {
  const hash = location.hash || '#/';
  const path = hash.split('?')[0];
  if (path.startsWith('#/transaksi')) return 'transaksi';
  if (path.startsWith('#/anggaran')) return 'anggaran';
  if (path.startsWith('#/perencana')) return 'perencana';
  return 'dashboard';
}

function render() {
  window.__shotReady = false;
  loadStore();
  const page = route();
  const editing = txUi.editingId ? getTransactions().find((t) => t.id === txUi.editingId) ?? null : null;
  if (page === 'transaksi') {
    document.title = 'Transaksi | Serambi — Anggaran Keluarga';
    app.innerHTML = transactionsView({ month: currentMonth, ...txUi.filters, editing, showForm: txUi.showForm });
  } else if (page === 'anggaran') {
    document.title = 'Anggaran per Kategori | Serambi — Anggaran Keluarga';
    app.innerHTML = budgetView(currentMonth);
  } else if (page === 'perencana') {
    document.title = 'Perencana Keuangan | Serambi — Anggaran Keluarga';
    app.innerHTML = plannerView({ month: currentMonth, calc: plannerUi.calc, sim: plannerUi.sim });
  } else {
    document.title = 'Serambi — Anggaran Rumah Tangga Keluarga';
    app.innerHTML = dashboardView(currentMonth);
  }
  navLinks.forEach((a) => a.classList.toggle('active', a.dataset.route === page));
  wire();
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

// Pasang pendengar acara untuk elemen-elemen yang baru digambar.
function wire() {
  const monthSelect = document.getElementById('month-select');
  if (monthSelect) {
    monthSelect.addEventListener('change', () => {
      currentMonth = monthSelect.value;
      render();
    });
  }

  const txForm = document.getElementById('tx-form');
  if (txForm) {
    const typeSelect = document.getElementById('tx-type');
    const catSelect = document.getElementById('tx-cat');
    typeSelect.addEventListener('change', () => {
      const kind = typeSelect.value;
      catSelect.innerHTML = getCategories()
        .filter((c) => c.kind === kind)
        .map((c) => `<option value="${c.id}">${c.name}</option>`)
        .join('');
    });
    txForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const fd = new FormData(txForm);
      const payload = {
        date: String(fd.get('date')),
        type: String(fd.get('type')),
        cat: String(fd.get('cat')),
        note: String(fd.get('note')).trim(),
        amount: Math.max(1, Math.round(Number(fd.get('amount')) || 0)),
      };
      const id = String(fd.get('id') || '');
      if (id) updateTransaction(id, payload);
      else addTransaction(payload);
      txUi.editingId = null;
      txUi.showForm = false;
      currentMonth = payload.date.slice(0, 7);
      render();
    });
  }

  const filterForm = document.getElementById('filter-form');
  if (filterForm) {
    filterForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const fd = new FormData(filterForm);
      txUi.filters = { cat: String(fd.get('cat')), type: String(fd.get('type')), q: String(fd.get('q') || '') };
      render();
    });
  }

  document.querySelectorAll('form[data-action-form="set-limit"]').forEach((form) => {
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const fd = new FormData(form);
      setCategoryLimit(form.dataset.id, Math.max(0, Math.round(Number(fd.get('limit')) || 0)));
      render();
    });
  });

  document.querySelectorAll('form[data-action-form="add-goal-fund"]').forEach((form) => {
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const fd = new FormData(form);
      addToGoal(form.dataset.id, Math.max(0, Math.round(Number(fd.get('amount')) || 0)));
      render();
    });
  });

  const goalForm = document.getElementById('goal-form');
  if (goalForm) {
    goalForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const fd = new FormData(goalForm);
      addGoal({
        name: String(fd.get('name')).trim(),
        icon: String(fd.get('icon') || '🎯').trim() || '🎯',
        target: Math.max(1, Math.round(Number(fd.get('target')) || 0)),
        saved: Math.max(0, Math.round(Number(fd.get('saved')) || 0)),
        monthly: Math.max(0, Math.round(Number(fd.get('monthly')) || 0)),
        deadline: String(fd.get('deadline')),
      });
      render();
    });
  }

  const calcForm = document.getElementById('calc-form');
  if (calcForm) {
    calcForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const fd = new FormData(calcForm);
      plannerUi.calc = {
        target: Math.max(1, Math.round(Number(fd.get('target')) || 0)),
        monthly: Math.max(0, Math.round(Number(fd.get('monthly')) || 0)),
        deadlineMonths: Math.max(1, Math.round(Number(fd.get('deadlineMonths')) || 1)),
      };
      render();
    });
  }

  const simForm = document.getElementById('sim-form');
  if (simForm) {
    const range = simForm.querySelector('input[type="range"]');
    const label = simForm.querySelector('label strong');
    if (range && label) {
      range.addEventListener('input', () => { label.textContent = `${range.value}%`; });
    }
    simForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const fd = new FormData(simForm);
      plannerUi.sim = { cat: String(fd.get('cat')), pct: Number(fd.get('pct')) || 20 };
      render();
    });
  }
}

// Aksi tombol yang sama di semua halaman (ubah/hapus transaksi, dsb.) — delegasi di <main>.
app.addEventListener('click', (ev) => {
  const btn = ev.target.closest('[data-action]');
  if (!btn) return;
  const { action, id } = btn.dataset;
  if (action === 'show-form') {
    txUi.showForm = true;
    txUi.editingId = null;
    render();
  } else if (action === 'edit-tx') {
    txUi.editingId = id;
    txUi.showForm = false;
    if (route() !== 'transaksi') location.hash = '#/transaksi';
    else render();
    document.getElementById('tx-form')?.scrollIntoView({ behavior: 'smooth' });
  } else if (action === 'delete-tx') {
    const tx = getTransactions().find((t) => t.id === id);
    if (tx && confirm(`Hapus transaksi "${tx.note}"?`)) {
      deleteTransaction(id);
      if (txUi.editingId === id) txUi.editingId = null;
      render();
    }
  } else if (action === 'delete-goal') {
    if (confirm('Hapus target tabungan ini?')) {
      deleteGoal(id);
      render();
    }
  }
});

window.addEventListener('hashchange', render);
render();
