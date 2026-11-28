// Data awal Serambi: keuangan Keluarga Prasetyo (2 dewasa, 2 anak, tinggal di Yogyakarta).
// Semua angka rupiah asli dan konsisten — total, grafik, dan indikator anggaran dihitung dari
// baris-baris ini oleh store.js. Pengguna bisa mengubah semuanya dari dalam situs; perubahan
// tersimpan di localStorage dan data di bawah ini hanya dipakai pada kunjungan pertama.
//
// Kategori pengeluaran punya "limit" = batas anggaran per bulan. Kategori pemasukan limit 0.
// Warna kategori memakai palet Okabe–Ito yang aman untuk buta warna (dengan ungu/abu
// sebagai pelengkap kategori ke-8/9), agar batang dan legenda tetap bisa dibedakan
// pembaca dengan penglihatan warna terbatas sekalipun.

export const household = {
  name: 'Keluarga Prasetyo',
  city: 'Yogyakarta',
  members: '2 dewasa · 2 anak',
  openingBalance: 12450000, // saldo semua rekening pada 1 Juni 2026
  openingDate: '2026-06-01',
};

export const categories = [
  { id: 'gaji', name: 'Gaji', kind: 'in', limit: 0, color: '#009e73', icon: '💼' },
  { id: 'usaha', name: 'Usaha Sampingan', kind: 'in', limit: 0, color: '#56b4e9', icon: '🧁' },
  { id: 'masuk-lain', name: 'Pemasukan Lain', kind: 'in', limit: 0, color: '#cc79a7', icon: '🎁' },
  { id: 'dapur', name: 'Belanja Dapur', kind: 'out', limit: 3200000, color: '#e69f00', icon: '🛒' },
  { id: 'transportasi', name: 'Transportasi', kind: 'out', limit: 900000, color: '#0072b2', icon: '🛵' },
  { id: 'utilitas', name: 'Listrik & Air', kind: 'out', limit: 750000, color: '#d55e00', icon: '💡' },
  { id: 'sekolah', name: 'Sekolah Anak', kind: 'out', limit: 1500000, color: '#56b4e9', icon: '🎒' },
  { id: 'kesehatan', name: 'Kesehatan', kind: 'out', limit: 600000, color: '#cc79a7', icon: '🩺' },
  { id: 'rumah', name: 'Rumah & Perabot', kind: 'out', limit: 500000, color: '#009e73', icon: '🏠' },
  { id: 'komunikasi', name: 'Pulsa & Internet', kind: 'out', limit: 350000, color: '#6a3d9a', icon: '📶' },
  { id: 'hiburan', name: 'Hiburan', kind: 'out', limit: 450000, color: '#b79f00', icon: '🎬' },
  { id: 'lainnya', name: 'Lainnya', kind: 'out', limit: 400000, color: '#999999', icon: '📦' },
];

// Satu baris per transaksi: { id, date (YYYY-MM-DD), type: 'in'|'out', cat, note, amount }.
export const transactions = [
  // ——— Juni 2026 ———
  { id: 't001', date: '2026-06-01', type: 'in', cat: 'gaji', note: 'Gaji bulan Juni', amount: 8500000 },
  { id: 't002', date: '2026-06-02', type: 'out', cat: 'dapur', note: 'Belanja bulanan di pasar', amount: 712000 },
  { id: 't003', date: '2026-06-05', type: 'out', cat: 'sekolah', note: 'SPP Nadia & Bima', amount: 950000 },
  { id: 't004', date: '2026-06-06', type: 'out', cat: 'transportasi', note: 'Bensin motor (2x)', amount: 300000 },
  { id: 't005', date: '2026-06-09', type: 'out', cat: 'dapur', note: 'Sayur & lauk mingguan', amount: 486000 },
  { id: 't006', date: '2026-06-12', type: 'in', cat: 'usaha', note: 'Jualan kue online', amount: 525000 },
  { id: 't007', date: '2026-06-15', type: 'out', cat: 'komunikasi', note: 'Internet rumah', amount: 299000 },
  { id: 't008', date: '2026-06-16', type: 'out', cat: 'dapur', note: 'Beras 20 kg & minyak', amount: 402000 },
  { id: 't009', date: '2026-06-20', type: 'out', cat: 'utilitas', note: 'Token listrik', amount: 478000 },
  { id: 't010', date: '2026-06-21', type: 'out', cat: 'hiburan', note: 'Makan di luar sekeluarga', amount: 285000 },
  { id: 't011', date: '2026-06-24', type: 'out', cat: 'utilitas', note: 'PDAM bulan Juni', amount: 141000 },
  { id: 't012', date: '2026-06-25', type: 'out', cat: 'kesehatan', note: 'Vitamin & obat warung', amount: 156000 },
  { id: 't013', date: '2026-06-27', type: 'out', cat: 'rumah', note: 'Peralatan kebersihan', amount: 118000 },
  { id: 't014', date: '2026-06-28', type: 'out', cat: 'transportasi', note: 'Ganti oli & servis ringan', amount: 275000 },
  // ——— Juli 2026 ———
  { id: 't015', date: '2026-07-01', type: 'in', cat: 'gaji', note: 'Gaji bulan Juli', amount: 8500000 },
  { id: 't016', date: '2026-07-03', type: 'out', cat: 'dapur', note: 'Belanja bulanan di pasar', amount: 745000 },
  { id: 't017', date: '2026-07-05', type: 'out', cat: 'sekolah', note: 'SPP Nadia & Bima', amount: 950000 },
  { id: 't018', date: '2026-07-08', type: 'out', cat: 'sekolah', note: 'Seragam & sepatu baru', amount: 685000 },
  { id: 't019', date: '2026-07-10', type: 'out', cat: 'dapur', note: 'Sayur & lauk mingguan', amount: 512000 },
  { id: 't020', date: '2026-07-11', type: 'in', cat: 'usaha', note: 'Proyek desain lepas', amount: 1200000 },
  { id: 't021', date: '2026-07-15', type: 'out', cat: 'komunikasi', note: 'Internet rumah', amount: 299000 },
  { id: 't022', date: '2026-07-18', type: 'out', cat: 'transportasi', note: 'Bensin & parkir', amount: 342000 },
  { id: 't023', date: '2026-07-20', type: 'out', cat: 'utilitas', note: 'Token listrik', amount: 496000 },
  { id: 't024', date: '2026-07-22', type: 'out', cat: 'dapur', note: 'Belanja mingguan', amount: 438000 },
  { id: 't025', date: '2026-07-25', type: 'out', cat: 'utilitas', note: 'PDAM bulan Juli', amount: 152000 },
  { id: 't026', date: '2026-07-26', type: 'out', cat: 'hiburan', note: 'Jalan-jalan ke pantai', amount: 410000 },
  { id: 't027', date: '2026-07-28', type: 'out', cat: 'kesehatan', note: 'Periksa mata Nadia', amount: 250000 },
  { id: 't028', date: '2026-07-30', type: 'out', cat: 'rumah', note: 'Kipas angin kamar anak', amount: 389000 },
  // ——— Agustus 2026 ———
  { id: 't029', date: '2026-08-01', type: 'in', cat: 'gaji', note: 'Gaji bulan Agustus', amount: 8500000 },
  { id: 't030', date: '2026-08-03', type: 'out', cat: 'dapur', note: 'Belanja bulanan di pasar', amount: 698000 },
  { id: 't031', date: '2026-08-05', type: 'out', cat: 'sekolah', note: 'SPP Nadia & Bima', amount: 950000 },
  { id: 't032', date: '2026-08-07', type: 'out', cat: 'transportasi', note: 'Bensin motor (2x)', amount: 310000 },
  { id: 't033', date: '2026-08-10', type: 'out', cat: 'dapur', note: 'Sayur & lauk mingguan', amount: 475000 },
  { id: 't034', date: '2026-08-14', type: 'in', cat: 'usaha', note: 'Jualan kue online', amount: 610000 },
  { id: 't035', date: '2026-08-15', type: 'out', cat: 'komunikasi', note: 'Internet rumah', amount: 299000 },
  { id: 't036', date: '2026-08-17', type: 'out', cat: 'hiburan', note: 'Perayaan 17 Agustus di RT', amount: 175000 },
  { id: 't037', date: '2026-08-19', type: 'out', cat: 'dapur', note: 'Beras 20 kg & bumbu', amount: 388000 },
  { id: 't038', date: '2026-08-20', type: 'out', cat: 'utilitas', note: 'Token listrik', amount: 465000 },
  { id: 't039', date: '2026-08-23', type: 'out', cat: 'kesehatan', note: 'Apotek: obat demam anak', amount: 132000 },
  { id: 't040', date: '2026-08-25', type: 'out', cat: 'utilitas', note: 'PDAM bulan Agustus', amount: 146000 },
  { id: 't041', date: '2026-08-27', type: 'out', cat: 'rumah', note: 'Cat & perbaikan pagar', amount: 264000 },
  { id: 't042', date: '2026-08-29', type: 'out', cat: 'lainnya', note: 'Iuran RT & keamanan', amount: 100000 },
  // ——— September 2026 ———
  { id: 't043', date: '2026-09-01', type: 'in', cat: 'gaji', note: 'Gaji bulan September', amount: 8500000 },
  { id: 't044', date: '2026-09-02', type: 'out', cat: 'dapur', note: 'Belanja bulanan di pasar', amount: 726000 },
  { id: 't045', date: '2026-09-05', type: 'out', cat: 'sekolah', note: 'SPP Nadia & Bima', amount: 950000 },
  { id: 't046', date: '2026-09-06', type: 'out', cat: 'sekolah', note: 'Les matematika Nadia', amount: 300000 },
  { id: 't047', date: '2026-09-09', type: 'out', cat: 'dapur', note: 'Sayur & lauk mingguan', amount: 498000 },
  { id: 't048', date: '2026-09-12', type: 'in', cat: 'usaha', note: 'Proyek desain lepas', amount: 1500000 },
  { id: 't049', date: '2026-09-15', type: 'out', cat: 'komunikasi', note: 'Internet rumah', amount: 299000 },
  { id: 't050', date: '2026-09-16', type: 'out', cat: 'transportasi', note: 'Bensin & tol ke Solo', amount: 428000 },
  { id: 't051', date: '2026-09-19', type: 'out', cat: 'dapur', note: 'Belanja mingguan', amount: 451000 },
  { id: 't052', date: '2026-09-20', type: 'out', cat: 'utilitas', note: 'Token listrik', amount: 489000 },
  { id: 't053', date: '2026-09-23', type: 'out', cat: 'kesehatan', note: 'Imunisasi Bima', amount: 320000 },
  { id: 't054', date: '2026-09-25', type: 'out', cat: 'utilitas', note: 'PDAM bulan September', amount: 149000 },
  { id: 't055', date: '2026-09-27', type: 'out', cat: 'hiburan', note: 'Streaming & sewa film', amount: 89000 },
  { id: 't056', date: '2026-09-29', type: 'out', cat: 'rumah', note: 'Deterjen & perlengkapan rumah', amount: 156000 },
  // ——— Oktober 2026 ———
  { id: 't057', date: '2026-10-01', type: 'in', cat: 'gaji', note: 'Gaji bulan Oktober', amount: 8500000 },
  { id: 't058', date: '2026-10-03', type: 'out', cat: 'dapur', note: 'Belanja bulanan di pasar', amount: 758000 },
  { id: 't059', date: '2026-10-05', type: 'out', cat: 'sekolah', note: 'SPP Nadia & Bima', amount: 950000 },
  { id: 't060', date: '2026-10-08', type: 'out', cat: 'dapur', note: 'Sayur & lauk mingguan', amount: 524000 },
  { id: 't061', date: '2026-10-10', type: 'out', cat: 'transportasi', note: 'Servis besar motor', amount: 465000 },
  { id: 't062', date: '2026-10-13', type: 'in', cat: 'usaha', note: 'Jualan kue online', amount: 575000 },
  { id: 't063', date: '2026-10-15', type: 'out', cat: 'komunikasi', note: 'Internet rumah', amount: 299000 },
  { id: 't064', date: '2026-10-17', type: 'out', cat: 'dapur', note: 'Beras 20 kg & minyak', amount: 415000 },
  { id: 't065', date: '2026-10-20', type: 'out', cat: 'utilitas', note: 'Token listrik', amount: 512000 },
  { id: 't066', date: '2026-10-22', type: 'out', cat: 'kesehatan', note: 'Kontrol dokter anak', amount: 275000 },
  { id: 't067', date: '2026-10-24', type: 'out', cat: 'hiburan', note: 'Makan di luar sekeluarga', amount: 318000 },
  { id: 't068', date: '2026-10-25', type: 'out', cat: 'utilitas', note: 'PDAM bulan Oktober', amount: 155000 },
  { id: 't069', date: '2026-10-28', type: 'out', cat: 'rumah', note: 'Lampu & perbaikan keran', amount: 198000 },
  { id: 't070', date: '2026-10-30', type: 'out', cat: 'lainnya', note: 'Hadiah ulang tahun keponakan', amount: 150000 },
  // ——— November 2026 (bulan berjalan) ———
  { id: 't071', date: '2026-11-01', type: 'in', cat: 'gaji', note: 'Gaji bulan November', amount: 8500000 },
  { id: 't072', date: '2026-11-03', type: 'out', cat: 'dapur', note: 'Belanja bulanan di pasar', amount: 685000 },
  { id: 't073', date: '2026-11-04', type: 'out', cat: 'transportasi', note: 'Bensin motor', amount: 150000 },
  { id: 't074', date: '2026-11-05', type: 'out', cat: 'sekolah', note: 'SPP Nadia & Bima', amount: 950000 },
  { id: 't075', date: '2026-11-07', type: 'out', cat: 'dapur', note: 'Sayur & lauk mingguan', amount: 412000 },
  { id: 't076', date: '2026-11-08', type: 'out', cat: 'kesehatan', note: 'Apotek: vitamin keluarga', amount: 168000 },
  { id: 't077', date: '2026-11-10', type: 'out', cat: 'dapur', note: 'Susu, roti & kebutuhan anak', amount: 256500 },
  { id: 't078', date: '2026-11-11', type: 'out', cat: 'transportasi', note: 'Servis motor & ganti ban', amount: 385000 },
  { id: 't079', date: '2026-11-12', type: 'in', cat: 'usaha', note: 'Proyek desain lepas', amount: 1750000 },
  { id: 't080', date: '2026-11-13', type: 'out', cat: 'rumah', note: 'Lampu & perbaikan keran', amount: 215000 },
  { id: 't081', date: '2026-11-14', type: 'out', cat: 'dapur', note: 'Belanja mingguan', amount: 598000 },
  { id: 't082', date: '2026-11-15', type: 'out', cat: 'komunikasi', note: 'Internet rumah', amount: 299000 },
  { id: 't083', date: '2026-11-16', type: 'out', cat: 'transportasi', note: 'Bensin motor', amount: 150000 },
  { id: 't084', date: '2026-11-17', type: 'out', cat: 'dapur', note: 'Gas LPG & galon air', amount: 189000 },
  { id: 't085', date: '2026-11-18', type: 'in', cat: 'usaha', note: 'Jualan kue online', amount: 640000 },
  { id: 't086', date: '2026-11-19', type: 'out', cat: 'hiburan', note: 'Streaming film keluarga', amount: 89000 },
  { id: 't087', date: '2026-11-20', type: 'out', cat: 'utilitas', note: 'Token listrik', amount: 502000 },
  { id: 't088', date: '2026-11-21', type: 'out', cat: 'dapur', note: 'Beras 20 kg & bumbu dapur', amount: 315000 },
  { id: 't089', date: '2026-11-22', type: 'out', cat: 'kesehatan', note: 'Kontrol gigi Nadia', amount: 352000 },
  { id: 't090', date: '2026-11-23', type: 'out', cat: 'transportasi', note: 'Parkir & tol dalam kota', amount: 120000 },
  { id: 't091', date: '2026-11-24', type: 'out', cat: 'dapur', note: 'Belanja mingguan', amount: 472000 },
  { id: 't092', date: '2026-11-24', type: 'out', cat: 'sekolah', note: 'Buku & alat tulis', amount: 185000 },
  { id: 't093', date: '2026-11-25', type: 'out', cat: 'utilitas', note: 'PDAM bulan November', amount: 148500 },
  { id: 't094', date: '2026-11-25', type: 'out', cat: 'komunikasi', note: 'Pulsa dua nomor', amount: 50000 },
  { id: 't095', date: '2026-11-26', type: 'out', cat: 'hiburan', note: 'Makan di luar sekeluarga', amount: 246000 },
  { id: 't096', date: '2026-11-26', type: 'out', cat: 'lainnya', note: 'Fotokopi & materai', amount: 45000 },
  { id: 't097', date: '2026-11-27', type: 'out', cat: 'dapur', note: 'Belanja sayur & telur pagi', amount: 132000 },
  { id: 't098', date: '2026-11-27', type: 'out', cat: 'transportasi', note: 'Isi ulang e-money & parkir', amount: 85000 },
  { id: 't099', date: '2026-11-27', type: 'out', cat: 'hiburan', note: 'Camilan & film anak', amount: 68000 },
  { id: 't100', date: '2026-11-27', type: 'out', cat: 'lainnya', note: 'Donasi Jumat & iuran kebersihan', amount: 100000 },
];

// Target tabungan: saved = yang sudah terkumpul, monthly = setoran rutin per bulan.
export const goals = [
  { id: 'g1', name: 'Dana Darurat', target: 30000000, saved: 18750000, monthly: 1000000, deadline: '2027-12', icon: '🛟' },
  { id: 'g2', name: 'Liburan ke Malang & Batu', target: 7500000, saved: 4200000, monthly: 500000, deadline: '2027-05', icon: '🏖️' },
  { id: 'g3', name: 'Laptop Baru untuk Kerja', target: 10000000, saved: 3600000, monthly: 800000, deadline: '2027-07', icon: '💻' },
];

// Tagihan rutin tiap bulan: dueDay = tanggal jatuh tempo.
export const bills = [
  { id: 'b1', name: 'SPP Nadia & Bima', cat: 'sekolah', amount: 950000, dueDay: 5 },
  { id: 'b2', name: 'Internet rumah', cat: 'komunikasi', amount: 299000, dueDay: 15 },
  { id: 'b3', name: 'Token listrik', cat: 'utilitas', amount: 500000, dueDay: 20 },
  { id: 'b4', name: 'PDAM', cat: 'utilitas', amount: 150000, dueDay: 25 },
];
