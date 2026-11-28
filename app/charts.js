// Grafik Serambi digambar sebagai SVG dari data langsung — tanpa pustaka luar, tanpa canvas,
// jadi selalu tajam di screenshot maupun di ponsel dan tidak memuat apa pun dari jaringan.

import { esc, monthShort, rupiah, rupiahShort } from './format.js';

// Donat pemakaian per kategori (dipertahankan sebagai fungsi bantu; ringkasan utama
// dashboard kini memakai categoryBars di bawah karena batang terurut lebih akurat dibaca).
// usage = [{ category, spent }] dari store.categoryUsage().
// Bagian yang nol dilewati; di tengah tertulis total pengeluaran persis, agar angka pada
// grafik selalu sama dengan kartu pengeluaran dan total pada halaman Transaksi.
export function donutChart(usage, size = 200) {
  const total = usage.reduce((acc, u) => acc + u.spent, 0);
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 6;
  const inner = r * 0.62;
  if (total <= 0) {
    return `<svg viewBox="0 0 ${size} ${size}" class="chart" role="img" aria-label="Belum ada pengeluaran">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e5e0d5" stroke-width="${r - inner}"/>
      <text x="${cx}" y="${cy}" text-anchor="middle" class="chart-empty">Belum ada data</text></svg>`;
  }
  let angle = -Math.PI / 2;
  const parts = [];
  for (const u of usage) {
    if (u.spent <= 0) continue;
    const sweep = (u.spent / total) * Math.PI * 2;
    const a0 = angle;
    const a1 = angle + sweep;
    angle = a1;
    const large = sweep > Math.PI ? 1 : 0;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const xi1 = cx + inner * Math.cos(a1);
    const yi1 = cy + inner * Math.sin(a1);
    const xi0 = cx + inner * Math.cos(a0);
    const yi0 = cy + inner * Math.sin(a0);
    parts.push(
      `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} ` +
      `L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z" ` +
      `fill="${u.category.color}" stroke="#fff" stroke-width="1.5"><title>${esc(u.category.name)}: ${rupiah(u.spent)}</title></path>`,
    );
  }
  return `<svg viewBox="0 0 ${size} ${size}" class="chart" role="img" aria-label="Grafik pengeluaran per kategori">
    ${parts.join('')}
    <text x="${cx}" y="${cy - 8}" text-anchor="middle" class="chart-center-label">Total keluar</text>
    <text x="${cx}" y="${cy + 16}" text-anchor="middle" class="chart-center-value">${rupiah(total)}</text>
  </svg>`;
}

// Batang mendatar pengeluaran per kategori, terurut dari terbesar — menggantikan peran
// donat sebagai ringkasan utama di dashboard. Mengikuti hierarki persepsi Cleveland–McGill:
// panjang batang pada skala bersama dibaca jauh lebih akurat daripada sudut/luas irisan
// donat, dan setiap batang membawa label angka sendiri (nama, rupiah, persen) sehingga
// warna tidak pernah menjadi satu-satunya pembawa arti. usage dari store.categoryUsage().
export function categoryBars(usage, totalExpense, width = 640) {
  const rows = usage.filter((u) => u.spent > 0);
  if (!rows.length || totalExpense <= 0) {
    return `<svg viewBox="0 0 ${width} 40" class="chart chart-wide" role="img" aria-label="Belum ada pengeluaran">
      <text x="0" y="24" class="chart-empty">Belum ada pengeluaran bulan ini</text></svg>`;
  }
  const max = Math.max(...rows.map((u) => u.spent));
  const labelW = 150;
  const valueW = 128;
  const barArea = width - labelW - valueW;
  const rowH = 27;
  const barH = 15;
  const height = rows.length * rowH + 4;
  const parts = [];
  rows.forEach((u, i) => {
    const y = i * rowH + 4;
    const w = Math.max(3, (u.spent / max) * barArea);
    const pct = Math.round((u.spent / totalExpense) * 100);
    parts.push(
      `<text x="0" y="${y + barH - 3}" class="chart-cat">${esc(u.category.icon)} ${esc(u.category.name)}</text>`,
      `<rect x="${labelW}" y="${y}" width="${w.toFixed(1)}" height="${barH}" rx="4" fill="${u.category.color}"><title>${esc(u.category.name)}: ${rupiah(u.spent)}</title></rect>`,
      `<text x="${labelW + w + 8}" y="${y + barH - 3}" class="chart-cat-value">${rupiahShort(u.spent)} · ${pct}%</text>`,
    );
  });
  return `<svg viewBox="0 0 ${width} ${height}" class="chart chart-wide" role="img" aria-label="Batang pengeluaran per kategori, terurut dari terbesar">
    ${parts.join('')}
  </svg>`;
}

// Batang tren: pemasukan (hijau) vs pengeluaran (oranye) per bulan, dari store.trend().
// Garis bantu mendatar di 0/25/50/75/100% skala penuh + label rupiah di kiri, agar tinggi
// batang bisa dibaca terhadap angka, bukan ditebak. Batang selalu mulai dari nol.
export function trendChart(rows, width = 640, height = 240) {
  const max = Math.max(1, ...rows.flatMap((r) => [r.income, r.expense]));
  const padLeft = 54;
  const padBottom = 26;
  // Ruang di atas batang untuk label angka (Rp8,5 jt) agar tidak terpotong.
  const padTop = 32;
  const plotH = height - padBottom - padTop;
  const base = height - padBottom;
  const groupW = (width - padLeft - 8) / rows.length;
  const barW = Math.min(26, groupW / 3);
  const parts = [];
  for (const f of [0, 0.25, 0.5, 0.75, 1]) {
    const gy = base - f * plotH;
    parts.push(
      `<line x1="${padLeft}" y1="${gy.toFixed(1)}" x2="${width - 8}" y2="${gy.toFixed(1)}" stroke="${f === 0 ? '#ddd5c3' : '#f0ead9'}" stroke-width="1"/>`,
      `<text x="${padLeft - 6}" y="${(gy + 4).toFixed(1)}" text-anchor="end" class="chart-axis">${f === 0 ? 'Rp0' : rupiahShort(max * f)}</text>`,
    );
  }
  rows.forEach((row, i) => {
    const gx = padLeft + i * groupW + groupW / 2;
    const inH = (row.income / max) * plotH;
    const outH = (row.expense / max) * plotH;
    parts.push(
      `<rect x="${(gx - barW - 3).toFixed(1)}" y="${(base - inH).toFixed(1)}" width="${barW}" height="${inH.toFixed(1)}" rx="4" fill="#009e73"><title>Pemasukan ${monthShort(row.month)}: ${rupiah(row.income)}</title></rect>`,
      `<rect x="${(gx + 3).toFixed(1)}" y="${(base - outH).toFixed(1)}" width="${barW}" height="${outH.toFixed(1)}" rx="4" fill="#d55e00"><title>Pengeluaran ${monthShort(row.month)}: ${rupiah(row.expense)}</title></rect>`,
      `<text x="${(gx - barW / 2 - 1.5).toFixed(1)}" y="${(base - inH - 5).toFixed(1)}" text-anchor="middle" class="chart-value" fill="#00795a">${rupiahShort(row.income)}</text>`,
      `<text x="${(gx + barW / 2 + 4.5).toFixed(1)}" y="${(base - outH - 5).toFixed(1)}" text-anchor="middle" class="chart-value" fill="#b34a00">${rupiahShort(row.expense)}</text>`,
      `<text x="${gx}" y="${height - 8}" text-anchor="middle" class="chart-axis">${monthShort(row.month)}</text>`,
    );
  });
  return `<svg viewBox="0 0 ${width} ${height}" class="chart chart-wide" role="img" aria-label="Grafik tren pemasukan dan pengeluaran 6 bulan">
    ${parts.join('')}
  </svg>`;
}

// Satu batang pemakaian anggaran (dipakai juga sebagai HTML, bukan SVG — lihat views.js).
// Palet semantik aman buta warna (Okabe–Ito): hijau aman, oranye waspada, vermillion lewat.
export function usageBarColor(ratio) {
  if (ratio > 1) return '#d55e00';
  if (ratio >= 0.85) return '#e69f00';
  return '#009e73';
}
