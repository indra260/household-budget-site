// Pemformatan angka, tanggal, dan teks untuk Serambi. Semua fungsi murni dan deterministik:
// bulan selalu nama bulan Indonesia, uang selalu Rupiah tanpa desimal.

const MONTHS_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

// 8500000 -> "Rp8.500.000" (pemisah ribuan titik, gaya Indonesia).
export function rupiah(amount) {
  const sign = amount < 0 ? '-' : '';
  const digits = String(Math.round(Math.abs(amount)));
  return `${sign}Rp${digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

// Versi ringkas untuk label grafik: 8500000 -> "Rp8,5 jt", 750000 -> "Rp750 rb".
export function rupiahShort(amount) {
  const abs = Math.abs(amount);
  if (abs >= 1000000) {
    const v = (amount / 1000000).toFixed(1).replace('.', ',').replace(/,0$/, '');
    return `Rp${v} jt`;
  }
  if (abs >= 1000) return `Rp${Math.round(amount / 1000)} rb`;
  return rupiah(amount);
}

// '2026-11' -> 'November 2026'
export function monthLabel(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  return `${MONTHS_ID[m - 1]} ${y}`;
}

// '2026-11' -> 'Nov 26' untuk sumbu grafik.
export function monthShort(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  return `${MONTHS_SHORT[m - 1]} ${String(y).slice(2)}`;
}

// '2026-11-24' -> '24 Nov 2026'
export function dateLabel(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number);
  return `${d} ${MONTHS_SHORT[m - 1]} ${y}`;
}

// '2026-11-24' -> '2026-11'
export function monthKeyOf(isoDate) {
  return isoDate.slice(0, 7);
}

// Geser kunci bulan: shiftMonth('2026-11', -1) -> '2026-10'.
export function shiftMonth(monthKey, delta) {
  const [y, m] = monthKey.split('-').map(Number);
  const total = y * 12 + (m - 1) + delta;
  const ny = Math.floor(total / 12);
  const nm = (total % 12) + 1;
  return `${ny}-${String(nm).padStart(2, '0')}`;
}

// 0.875 -> '88%'
export function percent(ratio) {
  return `${Math.round(ratio * 100)}%`;
}

// Escape teks pengguna sebelum masuk ke HTML.
export function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
