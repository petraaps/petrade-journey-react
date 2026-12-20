# PeTrade Journey — Tugas 12 Testing dan Optimisasi Performa

PeTrade Journey adalah jurnal trading berbasis React dan Vite untuk mencatat trade, meninjau riwayat, dan memantau performa akun.

## Kontrak fungsi dan unit test

| Fungsi | Kontrak | Skenario uji |
| --- | --- | --- |
| `siapkanTrade(form)` | Merapikan pair menjadi huruf kapital, mengubah lot size dan profit/loss (P/L) menjadi angka, lalu mengembalikan payload tanpa mengubah input. Mengembalikan pesan kesalahan tanpa payload jika format pair salah, lot size di bawah 0,01, P/L kosong atau tidak valid, atau tanda P/L tidak sesuai hasil trade. | Form valid, karakter pair salah, lot size di bawah minimum, Break Even dengan P/L nol di batas lot minimum, P/L kosong, dan Loss dengan P/L positif. |
| `hitungPerformaTrading(trades)` | Mengembalikan total trade, jumlah Win dan Loss, win rate, dan total P/L. Break Even masuk dalam total trade, tetapi tidak dihitung sebagai Win atau Loss. Daftar kosong menghasilkan semua nilai nol tanpa pembagian dengan nol. | Campuran Win, Loss, dan Break Even, daftar kosong, serta daftar yang hanya berisi Loss. |

Kesembilan test case mengikuti pola Arrange–Act–Assert dan lulus. Jalankan `npm.cmd test` dari folder utama proyek. [Kode unit test](../frontend/src/lib/trades.test.js) · [Screenshot hasil Vitest](screenshots/tugas-12/01-hasil-unit-test.png)

## Audit Lighthouse sebelum dan sesudah

Kedua build produksi diaudit dari panel Lighthouse di Chrome DevTools dengan mode Navigation, emulasi mobile Moto G Power, dan throttling Slow 4G. Pengujian memuat dashboard setelah login otomatis ke API lokal simulasi. Kedua audit menggunakan 600 trade dan data candle contoh yang sama.

| Metrik | Sebelum | Sesudah |
| --- | ---: | ---: |
| Skor Performance | 84/100 | 84/100 |
| Total Blocking Time (TBT) | 90 ms | 0 ms |
| Largest Contentful Paint (LCP) | 4,6 s | 4,5 s |

Tiga rekomendasi audit awal adalah mengurangi permintaan yang memblokir render dengan potensi penghematan 140 ms, memperpendek rantai permintaan jaringan yang kritis, dan mengurangi JavaScript yang tidak digunakan dengan potensi penghematan 179 KiB. [Audit sebelum](screenshots/tugas-12/02-lighthouse-sebelum.png) · [Audit sesudah](screenshots/tugas-12/03-lighthouse-sesudah.png)

## Dua optimisasi

1. **Memoization ringkasan trading.** Dashboard menghitung statistik dan total P/L dalam satu kali iterasi setiap kali daftar trade berubah. `useMemo` menyimpan hasilnya, dan `React.memo` memungkinkan ringkasan akun serta performa melewati render ulang saat prop masing-masing tetap sama.
2. **Muat lebih banyak pada riwayat.** Dashboard merender 10 baris pada awalnya. Setiap klik menampilkan hingga 10 trade berikutnya. Pada data audit, jumlah baris awal turun dari 600 menjadi 10, sehingga browser membuat lebih sedikit elemen DOM. Ringkasan tetap dihitung dari seluruh trade.

TBT turun menjadi 0 ms pada audit sesudah optimisasi. Skor tetap 84 karena kontribusi TBT sudah mendapat 30 poin pada kedua audit dan LCP masih sekitar 4,5 detik. [Tampilan desktop](screenshots/tugas-12/04-desktop.png) · [Tampilan mobile](screenshots/tugas-12/05-mobile.png)
