# Serambi — Anggaran Rumah Tangga

[![make.fun bounty](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![make.fun rank](https://make.fun/badge/best-household-budget-site-20261126-1457/indra260/household-budget-site/rank.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![make.fun reward](https://make.fun/badge/best-household-budget-site-20261126-1457/indra260/household-budget-site/reward.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)

**Serambi** adalah situs pencatat anggaran rumah tangga yang lengkap dan bekerja penuh di
peramban — tanpa server, tanpa akun, tanpa jaringan. Dibangun sebagai entri untuk bounty
make.fun [“Make the best household budget site”](https://make.fun/c/best-household-budget-site-20261126-1457).

Situs ini menampilkan keuangan contoh **Keluarga Prasetyo** dari Yogyakarta (Juni–November
2026) agar setiap halaman langsung terisi angka asli; semua isinya bisa diubah dari dalam
situs dan tersimpan di `localStorage` peramban. Dashboard menyorot kategori yang paling
mepet ke batasnya dan porsi tiga kategori terbesar, sedangkan Perencana menilai apakah
setoran tiap target cukup cepat untuk tenggatnya.

## Fitur

- **Dashboard** — saldo saat ini, pemasukan & pengeluaran bulan terpilih (dengan selisih
  persen terhadap bulan sebelumnya), sisa anggaran, rasio menabung, batang pemakaian per
  kategori, batang mendatar pengeluaran per kategori terurut dari terbesar dengan label
  rupiah + persen di tiap batang (SVG, palet aman buta warna Okabe–Ito), grafik tren
  pemasukan vs pengeluaran 6 bulan bergaris bantu skala, transaksi terakhir, tagihan
  rutin, dan tips hemat yang dihitung dari data bulan itu sendiri.
- **Transaksi** — daftar lengkap dengan filter bulan, kategori, jenis, dan pencarian
  catatan; tambah, ubah, dan hapus transaksi lewat form; total masuk/keluar mengikuti filter.
- **Anggaran** — batas bulanan untuk 9 kategori pengeluaran dengan indikator pemakaian
  (aman / hampir habis / lewat batas) dan form pengubah batas yang langsung berlaku.
- **Perencana** — target tabungan dengan progres, perkiraan tanggal tercapai, tambah dana
  dan target baru; kalkulator target tabungan (kapan tercapai & setoran untuk tenggat,
  jawaban contoh sudah terhitung saat halaman dibuka); simulasi hemat per kategori
  (efek per bulan, per tahun, dan ke sisa anggaran); panel aturan 50/30/20; daftar
  tagihan rutin dengan status lunas terbaca dari transaksi.
- **Responsif** — tata letak menyesuaikan ponsel: kartu, grid anggaran, dan formulir
  runtuh rapi ke satu kolom di layar sempit.

## Menjalankan

Butuh Node.js 22.18+.

```sh
node serve.ts            # sajikan app/ di http://localhost:8080
```

Untuk menghasilkan keluaran entri (salinan `app/` + `screenshots/` + `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Struktur

| Berkas | Isi |
| --- | --- |
| `main.ts` | Program penyerahan: menyalin `app/` dan `screenshots/`, menulis `dossier.json` |
| `app/index.html` | Kerangka halaman, navigasi |
| `app/data.js` | Data contoh: kategori, 100 transaksi, target tabungan, tagihan |
| `app/store.js` | State & seluruh perhitungan (total, pemakaian, laju target, tren, 50/30/20), persistensi localStorage |
| `app/format.js` | Format Rupiah, tanggal, dan bulan Bahasa Indonesia |
| `app/charts.js` | Grafik SVG: batang kategori terurut, donat, & batang tren bergaris bantu |
| `app/views.js` | Keempat halaman sebagai fungsi HTML |
| `app/main.js` | Router hash & penghubung semua form/tombol ke aksi |
| `app/style.css` | Seluruh gaya & tata letak responsif |
| `vendor/makefun-frontend.ts` | Pustaka dossier make.fun (vendored, tidak diubah) |
| `screenshots/` | 4 tangkapan layar situs yang berjalan (dashboard + transaksi + perencana desktop, dan halaman anggaran pada lebar ponsel 390px) |

## Lisensi

MIT — lihat `LICENSE`.
