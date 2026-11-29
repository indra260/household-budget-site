// Semua halaman Serambi sebagai fungsi penghasil HTML dari state store. Tidak ada halaman
// kosong: setiap tampilan diisi angka asli dari data, dan setiap tombol/form dihubungkan ke
// aksi nyata di main.js. Rute hash: #/ (dashboard), #/transaksi, #/anggaran, #/perencana.

import { categoryBars, trendChart, usageBarColor } from './charts.js';
import { dateLabel, esc, monthLabel, percent, rupiah, shiftMonth } from './format.js';
import {
  categoryById, categoryUsage, currentBalance, getBills, getCategories, getGoals, getHousehold,
  goalPace, monthTotals, monthsWithData, rule503020, topSpendingShare, transactionsInMonth, trend,
} from './store.js';

export function monthOptions(selected) {
  return monthsWithData()
    .map((m) => `<option value="${m}"${m === selected ? ' selected' : ''}>${monthLabel(m)}</option>`)
    .join('');
}

function monthPicker(month, route) {
  return `<label class="month-picker">Bulan
    <select id="month-select" data-route="${route}">${monthOptions(month)}</select>
  </label>`;
}

function usageBar(usage) {
  const pct = Math.min(100, Math.round(usage.ratio * 100));
  return `<div class="bar" role="img" aria-label="${esc(usage.category.name)} terpakai ${percent(usage.ratio)}">
    <span style="width:${pct}%;background:${usageBarColor(usage.ratio)}"></span></div>`;
}

function txRow(tx) {
  const cat = categoryById(tx.cat);
  const sign = tx.type === 'in' ? '+' : '−';
  const cls = tx.type === 'in' ? 'amt-in' : 'amt-out';
  return `<li class="tx-row">
    <span class="tx-icon" style="background:${cat.color}22">${cat.icon}</span>
    <span class="tx-main"><strong>${esc(tx.note)}</strong><small>${esc(cat.name)} · ${dateLabel(tx.date)}</small></span>
    <span class="tx-amt ${cls}">${sign}${rupiah(tx.amount)}</span>
    <span class="tx-actions">
      <button type="button" class="btn-small" data-action="edit-tx" data-id="${tx.id}">Ubah</button>
      <button type="button" class="btn-small btn-danger" data-action="delete-tx" data-id="${tx.id}">Hapus</button>
    </span>
  </li>`;
}

// Tips hemat dihitung dari data bulan yang sedang dilihat — bukan teks tempelan.
function savingsTips(month) {
  const usage = categoryUsage(month);
  const totals = monthTotals(month);
  const tips = [];
  for (const u of usage.filter((x) => x.ratio > 1)) {
    tips.push(`⚠️ <strong>${esc(u.category.name)}</strong> sudah melewati batas: keluar ${rupiah(u.spent)} dari anggaran ${rupiah(u.category.limit)}. Kurangi ${rupiah(u.spent - u.category.limit)} bulan depan agar kembali aman.`);
  }
  for (const u of usage.filter((x) => x.ratio >= 0.85 && x.ratio <= 1)) {
    tips.push(`👀 <strong>${esc(u.category.name)}</strong> hampir menyentuh batas (${percent(u.ratio)} terpakai, sisa ${rupiah(u.category.limit - u.spent)}). Tahan dulu belanja kategori ini sampai bulan berganti.`);
  }
  const biggest = usage[0];
  if (biggest && biggest.spent > 0) {
    tips.push(`🔎 Pengeluaran terbesar bulan ini: <strong>${esc(biggest.category.name)}</strong> sebesar ${rupiah(biggest.spent)} (${percent(totals.expense ? biggest.spent / totals.expense : 0)} dari semua pengeluaran).`);
  }
  if (totals.income > 0) {
    const rate = totals.net / totals.income;
    if (rate >= 0.2) tips.push(`🌱 Hebat — rasio menabung bulan ini ${percent(rate)} dari pemasukan, sudah di atas anjuran minimal 20%. Arahkan sisanya ke target tabungan di halaman Perencana.`);
    else if (rate > 0) tips.push(`🌱 Sisa bulan ini ${rupiah(totals.net)} (${percent(rate)} dari pemasukan). Sedikit di bawah anjuran 20% — coba sisihkan di awal bulan, bukan dari sisa di akhir.`);
    else tips.push(`🧯 Pengeluaran bulan ini lebih besar dari pemasukan. Mulai dari kategori yang melewati batas, lalu tunda belanja keinginan sampai bulan depan.`);
  }
  return tips;
}

// Selisih persen terhadap bulan sebelumnya, untuk catatan kartu KPI dashboard.
// Kosong bila bulan sebelumnya tidak punya angka pembanding (mis. bulan pertama data).
function deltaNote(current, previous, upIsBad) {
  if (!previous || previous <= 0 || current === previous) return '';
  const diff = (current - previous) / previous;
  const up = diff > 0;
  const word = up === upIsBad ? 'naik' : 'turun';
  return ` · ${word} ${percent(Math.abs(diff))} dari bulan lalu`;
}

export function dashboardView(month) {
  const hh = getHousehold();
  const totals = monthTotals(month);
  const prev = monthTotals(shiftMonth(month, -1));
  const usage = categoryUsage(month);
  const recent = transactionsInMonth(month).slice(0, 6);
  const bills = getBills();
  const savingsRate = totals.income > 0 ? totals.net / totals.income : 0;
  return `
  <section class="page-head">
    <div>
      <h1>Anggaran ${esc(hh.name)}</h1>
      <p class="sub">${esc(hh.city)} · ${esc(hh.members)} · Ringkasan ${monthLabel(month)}</p>
    </div>
    ${monthPicker(month, '#/')}
  </section>

  <section class="cards">
    <article class="card stat"><h3>Saldo Saat Ini</h3><p class="stat-value">${rupiah(currentBalance())}</p><p class="stat-note">Semua rekening, per transaksi terakhir</p></article>
    <article class="card stat"><h3>Pemasukan · ${monthLabel(month).split(' ')[0]}</h3><p class="stat-value in">${rupiah(totals.income)}</p><p class="stat-note">${totals.count} transaksi tercatat bulan ini${deltaNote(totals.income, prev.income, false)}</p></article>
    <article class="card stat"><h3>Pengeluaran · ${monthLabel(month).split(' ')[0]}</h3><p class="stat-value out">${rupiah(totals.expense)}</p><p class="stat-note">Dari anggaran total ${rupiah(totals.budgetTotal)}${deltaNote(totals.expense, prev.expense, true)}</p></article>
    <article class="card stat"><h3>Sisa Anggaran</h3><p class="stat-value">${rupiah(totals.remaining)}</p><p class="stat-note">Rasio menabung bulan ini ${percent(Math.max(0, savingsRate))}</p></article>
  </section>

  <section class="grid-2">
    <article class="card">
      <div class="card-head"><h2>Anggaran per Kategori</h2><a href="#/anggaran">Atur anggaran →</a></div>
      <ul class="usage-list usage-list-compact">
        ${usage.map((u) => `<li>
          <div class="usage-top"><span>${u.category.icon} ${esc(u.category.name)}</span><span>${rupiah(u.spent)} <small>/ ${rupiah(u.category.limit)}</small></span></div>
          ${usageBar(u)}
        </li>`).join('')}
      </ul>
    </article>
    <article class="card">
      <div class="card-head"><h2>Pengeluaran per Kategori</h2><a href="#/transaksi">Lihat transaksi →</a></div>
      <p class="note catbars-note">Terurut dari terbesar — total ${rupiah(totals.expense)} bulan ini. Panjang batang sebanding dengan rupiahnya, jadi kategori terbesar langsung terlihat.</p>
      ${categoryBars(usage, totals.expense)}
      <div class="focus-box">
        <strong>Fokus bulan ini:</strong>
        ${(() => {
          const risk = [...usage].filter((u) => u.category.limit > 0).sort((a, b) => b.ratio - a.ratio)[0];
          return risk
            ? `${esc(risk.category.name)} terpakai ${percent(risk.ratio)} dan tersisa ${rupiah(risk.category.limit - risk.spent)}. Tiga kategori terbesar menyerap ${percent(topSpendingShare(month))} dari seluruh pengeluaran.`
            : 'Belum ada kategori yang perlu diwaspadai bulan ini.';
        })()}
      </div>
    </article>
  </section>

  <section class="card">
    <div class="card-head"><h2>Tren 6 Bulan Terakhir</h2><span class="legend-inline"><span class="dot" style="background:#009e73"></span> Pemasukan <span class="dot" style="background:#d55e00"></span> Pengeluaran</span></div>
    ${trendChart(trend(month, 6))}
  </section>

  <section class="grid-2">
    <article class="card">
      <div class="card-head"><h2>Transaksi Terakhir</h2><a href="#/transaksi">Semua transaksi →</a></div>
      <ul class="tx-list">${recent.map(txRow).join('') || '<li class="empty">Belum ada transaksi bulan ini.</li>'}</ul>
    </article>
    <article class="card">
      <div class="card-head"><h2>Tagihan Rutin Berikutnya</h2><a href="#/perencana">Perencana →</a></div>
      <ul class="bill-list">
        ${bills.map((b) => `<li><span>${categoryById(b.cat).icon} <strong>${esc(b.name)}</strong></span><span>${rupiah(b.amount)} <small>· tgl ${b.dueDay}</small></span></li>`).join('')}
      </ul>
      <h2 class="tips-title">Tips Hemat Bulan Ini</h2>
      <ul class="tips">${savingsTips(month).map((t) => `<li>${t}</li>`).join('')}</ul>
    </article>
  </section>`;
}

// ——— Halaman Transaksi ———

function categoryOptions(selected, kind) {
  return getCategories()
    .filter((c) => !kind || c.kind === kind)
    .map((c) => `<option value="${c.id}"${c.id === selected ? ' selected' : ''}>${esc(c.name)}</option>`)
    .join('');
}

// Form tambah/ubah transaksi. editing = transaksi yang sedang diubah, atau null.
export function txForm(editing, month) {
  const isEdit = Boolean(editing);
  const tx = editing ?? { date: `${month}-01`, type: 'out', cat: 'dapur', note: '', amount: '' };
  return `<form id="tx-form" class="card form-card">
    <h2>${isEdit ? 'Ubah Transaksi' : 'Tambah Transaksi'}</h2>
    <input type="hidden" name="id" value="${isEdit ? tx.id : ''}">
    <div class="form-grid">
      <label>Tanggal<input type="date" name="date" required value="${tx.date}"></label>
      <label>Jenis
        <select name="type" id="tx-type">
          <option value="out"${tx.type === 'out' ? ' selected' : ''}>Pengeluaran</option>
          <option value="in"${tx.type === 'in' ? ' selected' : ''}>Pemasukan</option>
        </select>
      </label>
      <label>Kategori
        <select name="cat" id="tx-cat">${categoryOptions(tx.cat, tx.type)}</select>
      </label>
      <label>Jumlah (Rp)<input type="number" name="amount" required min="1" step="any" value="${tx.amount}" placeholder="cth. 150000"></label>
      <label class="span-2">Catatan<input type="text" name="note" required maxlength="80" value="${esc(tx.note)}" placeholder="cth. Belanja mingguan di pasar"></label>
    </div>
    <div class="form-actions">
      <button type="submit" class="btn-primary">${isEdit ? 'Simpan Perubahan' : 'Tambah Transaksi'}</button>
      ${isEdit ? '<a class="btn-ghost" href="#/transaksi">Batal</a>' : ''}
    </div>
  </form>`;
}

export function transactionsView({ month, cat = 'all', type = 'all', q = '', editing = null, showForm = false }) {
  const all = transactionsInMonth(month);
  const filtered = all.filter((t) =>
    (cat === 'all' || t.cat === cat) &&
    (type === 'all' || t.type === type) &&
    (!q || t.note.toLowerCase().includes(q.toLowerCase())));
  const inSum = filtered.filter((t) => t.type === 'in').reduce((a, t) => a + t.amount, 0);
  const outSum = filtered.filter((t) => t.type === 'out').reduce((a, t) => a + t.amount, 0);
  return `
  <section class="page-head">
    <div>
      <h1>Transaksi</h1>
      <p class="sub">Semua uang masuk dan keluar · ${monthLabel(month)}</p>
    </div>
    ${monthPicker(month, '#/transaksi')}
  </section>

  ${showForm || editing ? txForm(editing, month) : '<p><button type="button" class="btn-primary" data-action="show-form">＋ Tambah Transaksi</button></p>'}

  <form id="filter-form" class="card filter-bar">
    <label>Kategori
      <select name="cat"><option value="all">Semua kategori</option>${categoryOptions(cat === 'all' ? '' : cat)}</select>
    </label>
    <label>Jenis
      <select name="type">
        <option value="all"${type === 'all' ? ' selected' : ''}>Semua</option>
        <option value="in"${type === 'in' ? ' selected' : ''}>Pemasukan</option>
        <option value="out"${type === 'out' ? ' selected' : ''}>Pengeluaran</option>
      </select>
    </label>
    <label class="grow">Cari catatan<input type="search" name="q" value="${esc(q)}" placeholder="cth. bensin, SPP, belanja…"></label>
    <button type="submit" class="btn-primary">Terapkan Filter</button>
  </form>

  <section class="cards cards-3">
    <article class="card stat"><h3>Transaksi Tampil</h3><p class="stat-value">${filtered.length}</p><p class="stat-note">dari ${all.length} transaksi bulan ini</p></article>
    <article class="card stat"><h3>Total Masuk (filter)</h3><p class="stat-value in">${rupiah(inSum)}</p><p class="stat-note">Sesuai filter di atas</p></article>
    <article class="card stat"><h3>Total Keluar (filter)</h3><p class="stat-value out">${rupiah(outSum)}</p><p class="stat-note">Sesuai filter di atas</p></article>
  </section>

  <section class="card">
    <ul class="tx-list tx-full">
      ${filtered.map(txRow).join('') || '<li class="empty">Tidak ada transaksi yang cocok dengan filter ini. Coba longgarkan filternya, atau tambah transaksi baru.</li>'}
    </ul>
  </section>`;
}

// ——— Halaman Anggaran ———

export function budgetView(month) {
  const totals = monthTotals(month);
  const usage = categoryUsage(month);
  const totalRatio = totals.budgetTotal > 0 ? totals.expense / totals.budgetTotal : 0;
  return `
  <section class="page-head">
    <div>
      <h1>Anggaran per Kategori</h1>
      <p class="sub">Batas bulanan tiap kategori · ${monthLabel(month)}</p>
    </div>
    ${monthPicker(month, '#/anggaran')}
  </section>

  <section class="card">
    <div class="usage-top big"><span><strong>Total terpakai ${percent(totalRatio)}</strong> dari seluruh anggaran</span><span>${rupiah(totals.expense)} <small>/ ${rupiah(totals.budgetTotal)}</small></span></div>
    <div class="bar bar-big"><span style="width:${Math.min(100, Math.round(totalRatio * 100))}%;background:${usageBarColor(totalRatio)}"></span></div>
    <p class="note">Sisa anggaran semua kategori: <strong>${rupiah(totals.remaining)}</strong>. Batas yang diubah di halaman ini langsung dipakai dashboard dan tips hemat.</p>
  </section>

  <section class="budget-grid">
    ${usage.map((u) => {
      const left = u.category.limit - u.spent;
      const status = u.ratio > 1
        ? `<span class="badge over">Lewat ${rupiah(-left)}</span>`
        : u.ratio >= 0.85
          ? `<span class="badge warn">Hampir habis · sisa ${rupiah(left)}</span>`
          : `<span class="badge ok">Aman · sisa ${rupiah(left)}</span>`;
      return `<article class="card budget-card">
        <div class="budget-head"><span class="tx-icon" style="background:${u.category.color}22">${u.category.icon}</span><h2>${esc(u.category.name)}</h2>${status}</div>
        <p class="budget-nums">${rupiah(u.spent)} <small>dari ${rupiah(u.category.limit)} · ${percent(u.ratio)}</small></p>
        ${usageBar(u)}
        <form class="limit-form" data-action-form="set-limit" data-id="${u.category.id}">
          <label>Batas baru (Rp)<input type="number" name="limit" min="0" step="any" value="${u.category.limit}" required></label>
          <button type="submit" class="btn-small">Simpan Batas</button>
        </form>
      </article>`;
    }).join('')}
  </section>

  <section class="card">
    <h2>Cara membaca halaman ini</h2>
    <p class="note">Batang hijau berarti pemakaian masih di bawah 85% batas, kuning berarti hampir habis, dan oranye kemerahan berarti sudah melewati batas.
    Naikkan batas hanya bila memang kebutuhan tetap bertambah — batas yang terlalu longgar membuat peringatan tidak berguna.
    Total semua batas saat ini ${rupiah(totals.budgetTotal)} per bulan, sedangkan pemasukan ${monthLabel(month)} sebesar ${rupiah(totals.income)}.</p>
  </section>`;
}

// ——— Halaman Perencana ———

function goalCard(goal, month) {
  const ratio = goal.target > 0 ? goal.saved / goal.target : 0;
  const pace = goalPace(goal, month);
  const projected = pace.status === 'achieved'
    ? 'Sudah tercapai 🎉'
    : pace.projectedMonth
      ? `Perkiraan tercapai ${monthLabel(pace.projectedMonth)} (${pace.monthsNeeded} bulan lagi)`
      : 'Belum ada proyeksi — setoran rutin masih nol';
  const paceBadge = pace.status === 'achieved'
    ? '<span class="badge ok">Tercapai</span>'
    : pace.status === 'on-track'
      ? '<span class="badge ok">Sesuai jalur</span>'
      : '<span class="badge warn">Perlu dikejar</span>';
  const paceAdvice = pace.status === 'behind'
    ? `<p class="pace-note">Agar tepat tenggat, naikkan setoran menjadi <strong>${rupiah(pace.requiredMonthly)}/bulan</strong> (kurang ${rupiah(pace.requiredMonthly - goal.monthly)} dari sekarang).</p>`
    : pace.status === 'on-track'
      ? `<p class="pace-note">${pace.deadlineMonths === pace.monthsNeeded
        ? 'Proyeksi tiba tepat pada bulan tenggat bila setoran ini dipertahankan.'
        : `Proyeksi tiba ${pace.deadlineMonths - pace.monthsNeeded} bulan lebih awal dari tenggat bila setoran ini dipertahankan.`}</p>`
      : '';
  return `<article class="card goal-card">
    <div class="budget-head"><span class="tx-icon">${goal.icon}</span><h2>${esc(goal.name)}</h2>
      <button type="button" class="btn-small btn-danger" data-action="delete-goal" data-id="${goal.id}">Hapus</button></div>
    <p class="budget-nums">${rupiah(goal.saved)} <small>dari ${rupiah(goal.target)} · ${percent(ratio)}</small></p>
    <div class="bar"><span style="width:${Math.min(100, Math.round(ratio * 100))}%;background:#2e7d5b"></span></div>
    <p class="goal-status">${paceBadge}</p>
    <p class="note">Setoran rutin ${rupiah(goal.monthly)}/bulan · tenggat ${monthLabel(goal.deadline)}.<br>${projected}</p>
    ${paceAdvice}
    <form class="limit-form" data-action-form="add-goal-fund" data-id="${goal.id}">
      <label>Tambah dana (Rp)<input type="number" name="amount" min="1000" step="any" placeholder="cth. 250000" required></label>
      <button type="submit" class="btn-small">Tambah</button>
    </form>
  </article>`;
}

function billStatus(bill, month) {
  const paid = transactionsInMonth(month).some((t) => t.type === 'out' && t.cat === bill.cat && t.amount >= bill.amount * 0.8);
  return paid
    ? '<span class="badge ok">Lunas bulan ini</span>'
    : '<span class="badge warn">Belum tercatat lunas</span>';
}

export function plannerView({ month, calc = null, sim = null }) {
  const goals = getGoals();
  const usage = categoryUsage(month);
  const rule = rule503020(month);
  const simUse = sim ?? { cat: usage[0]?.category.id ?? 'dapur', pct: 20 };
  const simSpent = usage.find((u) => u.category.id === simUse.cat)?.spent ?? 0;
  const simSaveMonth = Math.round((simSpent * simUse.pct) / 100);
  const ruleRows = [
    { label: 'Kebutuhan (anjuran 50%)', value: rule.needs, target: 0.5, color: '#0072b2' },
    { label: 'Keinginan (anjuran 30%)', value: rule.wants, target: 0.3, color: '#cc79a7' },
    { label: 'Tabungan & sisa (anjuran 20%)', value: rule.saved, target: 0.2, color: '#009e73' },
  ];
  const calcResult = calc
    ? (() => {
        const months = calc.monthly > 0 ? Math.ceil(calc.target / calc.monthly) : 0;
        const needPerMonth = calc.deadlineMonths > 0 ? Math.ceil(calc.target / calc.deadlineMonths) : 0;
        return `<div class="calc-result">
          <p>Dengan setoran <strong>${rupiah(calc.monthly)}/bulan</strong>, target ${rupiah(calc.target)} tercapai dalam <strong>${months} bulan</strong> — sekitar <strong>${monthLabel(shiftMonth(month, months))}</strong>.</p>
          <p>Kalau harus tercapai dalam <strong>${calc.deadlineMonths} bulan</strong>, setoran yang dibutuhkan <strong>${rupiah(needPerMonth)}/bulan</strong>.</p>
        </div>`;
      })()
    : '';
  return `
  <section class="page-head">
    <div>
      <h1>Perencana Keuangan</h1>
      <p class="sub">Target tabungan, kalkulator, dan simulasi hemat · data ${monthLabel(month)}</p>
    </div>
    ${monthPicker(month, '#/perencana')}
  </section>

  <h2 class="section-title">Target Tabungan</h2>
  <section class="budget-grid">
    ${goals.map((g) => goalCard(g, month)).join('')}
  </section>

  <section class="grid-2">
    <article class="card">
      <h2>Kalkulator Target Tabungan</h2>
      <p class="note">Isi target dan kemampuan menabungmu — kalkulator menghitung kapan target tercapai dan berapa setoran untuk tenggat pilihanmu.</p>
      <form id="calc-form" class="stack-form">
        <label>Target tabungan (Rp)<input type="number" name="target" required min="10000" step="any" value="${calc?.target ?? 10000000}"></label>
        <label>Setoran per bulan (Rp)<input type="number" name="monthly" required min="1000" step="any" value="${calc?.monthly ?? 750000}"></label>
        <label>Tenggat (bulan)<input type="number" name="deadlineMonths" required min="1" max="240" value="${calc?.deadlineMonths ?? 12}"></label>
        <button type="submit" class="btn-primary">Hitung</button>
      </form>
      ${calcResult}
    </article>

    <article class="card">
      <h2>Simulasi Hemat per Kategori</h2>
      <p class="note">Geser persentase penghematan untuk melihat efeknya ke sisa anggaran, berdasarkan pengeluaran ${monthLabel(month)} yang sebenarnya.</p>
      <form id="sim-form" class="stack-form">
        <label>Kategori
          <select name="cat">${getCategories().filter((c) => c.kind === 'out').map((c) => `<option value="${c.id}"${c.id === simUse.cat ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
        </label>
        <label>Persentase dihemat: <strong>${simUse.pct}%</strong>
          <input type="range" name="pct" min="5" max="50" step="5" value="${simUse.pct}">
        </label>
        <button type="submit" class="btn-primary">Hitung Simulasi</button>
      </form>
      <div class="calc-result">
        <p>Pengeluaran ${esc(categoryById(simUse.cat).name)} bulan ini ${rupiah(simSpent)}. Menghemat ${simUse.pct}% berarti:</p>
        <p>💰 Hemat <strong>${rupiah(simSaveMonth)}/bulan</strong> · <strong>${rupiah(simSaveMonth * 12)}/tahun</strong></p>
        <p>Sisa anggaran bulan ini naik dari ${rupiah(monthTotals(month).remaining)} menjadi <strong>${rupiah(monthTotals(month).remaining + simSaveMonth)}</strong>.</p>
      </div>
    </article>
  </section>

  <section class="card form-card">
    <h2>Target Baru</h2>
    <p class="note">Tambah target tabunganmu sendiri — langsung masuk ke daftar di atas dan ikut dihitung proyeksinya.</p>
    <form id="goal-form" class="form-grid">
      <label class="span-2">Nama target<input type="text" name="name" required maxlength="60" placeholder="cth. Dana pendidikan anak"></label>
      <label>Emoji<input type="text" name="icon" maxlength="4" placeholder="🎯"></label>
      <label>Target (Rp)<input type="number" name="target" required min="10000" step="any" placeholder="cth. 10000000"></label>
      <label>Sudah terkumpul (Rp)<input type="number" name="saved" min="0" step="any" value="0"></label>
      <label>Setoran per bulan (Rp)<input type="number" name="monthly" required min="1000" step="any" placeholder="cth. 500000"></label>
      <label>Tenggat<input type="month" name="deadline" required value="${shiftMonth(month, 12)}"></label>
      <div class="form-actions span-2"><button type="submit" class="btn-primary">Simpan Target</button></div>
    </form>
  </section>

  <section class="grid-2">
    <article class="card">
      <h2>Aturan 50/30/20 · ${monthLabel(month)}</h2>
      <p class="note">Pembagian pemasukan ${rupiah(rule.income)} bulan ini dibandingkan anjuran umum: 50% kebutuhan, 30% keinginan, 20% tabungan.</p>
      ${ruleRows.map((r) => {
        const share = rule.income > 0 ? r.value / rule.income : 0;
        return `<div class="rule-row">
          <div class="usage-top"><span>${r.label}</span><span>${rupiah(r.value)} · ${percent(share)}</span></div>
          <div class="bar"><span style="width:${Math.min(100, Math.round(share * 100))}%;background:${r.color}"></span></div>
        </div>`;
      }).join('')}
      <p class="note">${rule.income > 0 && rule.saved / rule.income >= 0.2
        ? 'Rasio tabunganmu sudah memenuhi anjuran 20% bulan ini. Pertahankan!'
        : 'Rasio tabunganmu masih di bawah 20%. Coba simulasi hemat di samping untuk menutup selisihnya.'}</p>
    </article>

    <article class="card">
      <h2>Tagihan Rutin Bulanan</h2>
      <ul class="bill-list bill-status">
        ${getBills().map((b) => `<li><span>${categoryById(b.cat).icon} <strong>${esc(b.name)}</strong><br><small>Jatuh tempo tgl ${b.dueDay} · ${rupiah(b.amount)}</small></span>${billStatus(b, month)}</li>`).join('')}
      </ul>
      <p class="note">Status “lunas” terbaca otomatis dari transaksi bulan ini pada kategori yang sama dengan nominal mendekati tagihan. Total tagihan rutin: <strong>${rupiah(getBills().reduce((a, b) => a + b.amount, 0))}/bulan</strong>.</p>
    </article>
  </section>`;
}
