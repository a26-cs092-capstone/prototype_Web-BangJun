# Laporan Pengujian QA - Kedai Bang Jun

Tanggal: 18 Desember 2026
Lingkungan: produksi https://kedai-bang-jun.vercel.app (aplikasi fullstack Vercel + Supabase)
Layanan AI: https://prototype-ai-stock-assistant.vercel.app
Suite: `qa-and-docs/api-tests.mjs` (otomatis, 21 skenario)

Cara menjalankan ulang:

```bash
node qa-and-docs/api-tests.mjs                       # produksi
node qa-and-docs/api-tests.mjs http://localhost:3000 # lokal
```

Hasil terakhir: **21/21 lulus, 0 gagal** (lihat `qa-and-docs/last-run.json`).

## Ringkasan

| Alur / aspek diuji | Skenario dan hasil diharapkan | Hasil aktual / bukti | Kendala / tindak lanjut |
|---|---|---|---|
| Login | Login `admin` dengan password salah. Seharusnya ditolak. | Lulus. HTTP 401 dengan pesan kredensial salah. | Tidak ada. |
| Login | Login dengan kredensial benar. Seharusnya mengembalikan token. | Lulus. Token sesi diterima. | Tidak ada. |
| Otorisasi | Akses `/materials` tanpa token. Seharusnya ditolak. | Lulus. HTTP 401. | Tidak ada. |
| Security headers | Respons API harus membawa header keamanan. | Lulus. `nosniff`, `DENY`, `no-referrer`, `Permissions-Policy` aktif. | Tidak ada. |
| Pengelolaan data bahan baku | Tambah bahan baru, lalu lihat, ubah, dan arsipkan. | Lulus. Data dibuat, namanya diubah, dan diarsipkan (`is_aktif=false`). | Hapus permanen belum tersedia; pengarsipan adalah perilaku yang disepakati. |
| Validasi input bahan baku | Nama kosong dan stok minimum negatif. Seharusnya ditolak dengan pesan jelas. | Lulus. Keduanya HTTP 400. | Tidak ada. |
| Pencatatan stok masuk | Catat 5 kg pada bahan uji. Saldo seharusnya bertambah 5 kg. | Lulus. Saldo bertambah tepat 5 kg. | Tidak ada. |
| Pencatatan stok keluar | Catat 2 kg pada bahan uji. Saldo seharusnya berkurang 2 kg. | Lulus. Saldo berkurang tepat 2 kg. | Tidak ada. |
| Validasi transaksi stok | Stok keluar 999 kg saat saldo kecil; satuan `pcs` padahal satuan bahan `kg`; transaksi tanpa tanggal/waktu. Semua seharusnya ditolak. | Lulus. Ketiganya HTTP 400 dengan pesan peringatan. | Tidak ada. |
| Dashboard dan peringatan minimum | Ringkasan status dan daftar perhatian. | Lulus. Summary mengikuti data; daftar perhatian hanya berisi `Menipis`/`Kritis`. | Tidak ada. |
| Riwayat transaksi | Transaksi baru harus muncul di riwayat. | Lulus. Transaksi hasil uji tercatat dan bisa dicari. | Tidak ada. |
| REST API model AI | `/ai/predict` dengan input valid. | Lulus. Mengembalikan status dan probabilitas. | Tidak ada. |
| REST API model AI | `/ai/predict` dengan `features` bukan objek. Seharusnya 422. | Awalnya **gagal**: dibalas HTTP 500. Setelah error handler backend diperbaiki, uji ulang menghasilkan 422. | Sudah diperbaiki dan diuji ulang. |
| Integrasi Generative AI | `/ai/assistant` dengan ringkasan stok. Seharusnya menjawab relevan tanpa mengubah stok. | Lulus. `provider: llm`, jawaban menyebut bahan dan angka dari konteks; tidak ada perubahan stok. | Bergantung pada kuota model gratis; ada fallback bila gagal. |
| Integrasi frontend, backend, AI | Alur `/api/v1/ai/*` dari aplikasi fullstack ke layanan FastAPI. | Lulus. Ketiga layanan saling terhubung. | Tidak ada. |
| Deployment dan responsivitas | Aplikasi dapat diakses online dan menyesuaikan ukuran layar. | Lulus untuk akses online. Lebar halaman terverifikasi 394 px di emulasi iPhone 16; sebelumnya halaman bahan/riwayat bisa digeser horizontal dan sudah diperbaiki (`contain: layout`). | Verifikasi di perangkat fisik belum dilakukan. |
| Kemudahan penggunaan aplikasi | Owner mencoba alur utama. | **Belum diuji.** | Perlu demonstrasi ke owner UMKM. |

## Pengujian lain dari tim

- Pengolahan dan validasi dataset: dilakukan tim Data Science (19 pemeriksaan, 17 lulus, 2 ditandai dengan catatan).
- Pengembangan dan evaluasi model: Random Forest terpilih, accuracy 0,8449 dan macro F1 0,7149 pada data uji temporal (dibanding Logistic Regression 0,7644 / 0,6164).

## Temuan dan perbaikan

| Temuan | Dampak | Perbaikan | Uji ulang |
|---|---|---|---|
| Input AI tidak valid dibalas HTTP 500 | Pesan tidak informatif, status salah | Error handler Express meneruskan status dari proxy AI | Lulus, sekarang 422 |
| Halaman bahan baku dan riwayat transaksi bisa digeser horizontal di layar HP | Tabel lebar memperluas layout halaman | `contain: layout` pada container halaman | Lebar halaman 394 px di emulasi 393 px |

## Batasan

- Pengujian otomatis mencakup API, bukan tampilan visual setiap halaman.
- Responsivitas baru diverifikasi lewat emulasi browser, belum di perangkat fisik.
- Uji kemudahan penggunaan oleh owner belum dilakukan.
- RLS Supabase aktif tanpa policy; akses database dibatasi lewat role backend.
