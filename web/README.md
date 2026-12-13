# Digitalisasi Pengelolaan Stok Bahan Baku Kedai Bang Jun

Frontend capstone project Dicoding Asah 2026 untuk membantu Kedai Bang Jun mengelola persediaan bahan baku secara digital dan lebih terstruktur.

## Tentang proyek

Aplikasi berfokus pada pencatatan bahan baku, pengelolaan stok masuk dan stok keluar, pemantauan saldo, peringatan berdasarkan status persediaan, riwayat transaksi, dan ringkasan stok melalui Dashboard. Aplikasi ini bukan sistem POS/kasir maupun sistem keuangan.

## Fitur frontend

- **Dashboard:** ringkasan jumlah bahan dan distribusi status, daftar bahan berstatus Menipis/Kritis, serta maksimal delapan transaksi aktual terbaru. Panel visualisasi masih berupa empty state.
- **Bahan Baku:** tambah, lihat detail, edit, dan arsip nonpermanen; pencarian nama, filter lima status, enam opsi pengurutan, dan pagination sepuluh bahan per halaman.
- **Stok Masuk:** mencatat penambahan saldo dan transaksi. Jika stok belum pernah dicatat, transaksi masuk pertama menjadi saldo awal.
- **Stok Keluar:** mencatat pengurangan saldo dengan alasan wajib dan keterangan opsional.
- **Riwayat Transaksi:** pencarian, filter jenis dan rentang tanggal, pengurutan terbaru, pagination delapan transaksi per halaman, serta tautan ke detail.
- **Detail bahan baku dan detail transaksi:** menampilkan data sesuai bahan atau transaksi yang dipilih.
- **Toast notification:** feedback global untuk tindakan yang berhasil atau kondisi yang perlu diketahui pengguna.
- **Tata letak responsif:** aturan responsif tersedia untuk berbagai ukuran layar. Tampilan mobile halaman Bahan Baku dan Riwayat Transaksi masih memiliki riwayat masalah horizontal overflow dan belum dinyatakan terverifikasi selesai.

AI Assistant dan visualisasi grafik Dashboard belum diimplementasikan. Recharts sudah menjadi dependency proyek, tetapi belum digunakan untuk grafik Dashboard.

## Teknologi

Teknologi dan dependency utama berdasarkan `package.json`:

- React dan React DOM `^19.3.1`
- Vite `^8.3.6` dengan plugin React
- Tailwind CSS `^4.3.5` melalui plugin Vite
- React Router `^8.5.2`
- Lucide React `^1.78.0`
- Recharts `^3.11.1` (terpasang, belum digunakan untuk visualisasi Dashboard)

Styling aplikasi berada di `src/styles.css`. Font antarmuka menggunakan Inter dan Poppins.

## Persyaratan

- Node.js `^20.19.0` atau `>=22.12.0`, sesuai persyaratan Vite 8.
- npm yang kompatibel dengan versi Node.js tersebut. Metadata Vite tidak menetapkan versi minimum npm tersendiri.

## Instalasi dan menjalankan

```bash
npm install
npm run dev
```

> `npm run start:dev` tidak tersedia di `package.json`; script pengembangan yang tersedia bernama `dev`.

Script lain yang tersedia:

| Perintah | Kegunaan |
| --- | --- |
| `npm run build` | Membuat build produksi |
| `npm run lint` | Menjalankan ESLint |
| `npm run preview` | Menyajikan hasil build secara lokal |

Belum ada script `test` yang didefinisikan di `package.json`.

## Kondisi pengembangan saat ini

- Frontend menggunakan state lokal React. Data awal bahan baku berasal dari 28 fixture di `src/data/materials.js`, sedangkan daftar transaksi dimulai kosong.
- Perubahan data hanya tersimpan selama aplikasi berjalan. Memuat ulang aplikasi mengembalikan state ke fixture awal dan mengosongkan transaksi yang dicatat selama sesi.
- Backend, API, database, autentikasi, dan persistensi permanen belum terintegrasi.
- Status stok tidak dihitung ulang otomatis karena ambang Normal, Menipis, dan Kritis belum disepakati.
- Transaksi sintetis yang mungkin disediakan tim Data Science hanya untuk pengujian atau analisis; transaksi tersebut bukan catatan operasional aktual Kedai Bang Jun. Dashboard frontend saat ini membaca transaksi aktual dari state aplikasi dan tidak mengisi tabel dengan transaksi simulasi.
- Panel grafik Dashboard masih menampilkan keadaan belum tersedia.
- AI Assistant masih berupa placeholder; logika AI/ML belum tersedia di frontend.
- Tampilan waktu transaksi menggunakan format 12 jam AM/PM dengan konteks WITA. Input waktu menggunakan kontrol native, sehingga tampilannya dapat berbeda menurut browser/perangkat.
- Belum semua halaman diverifikasi secara visual pada seluruh ukuran layar. Bahan Baku dan Riwayat Transaksi memiliki masalah horizontal overflow mobile yang masih perlu ditangani.

## Struktur proyek

```text
public/
  favicon.svg
  icons.svg
src/
  assets/
    logo-bang-jun.png
  components/
    layout/AppLayout.jsx
    materials/MaterialForm.jsx
    ui/ToastProvider.jsx
  data/
    dashboardData.js
    materials.js
  pages/
    AIAssistant.jsx
    BahanBaku.jsx
    Dashboard.jsx
    DetailBahanBaku.jsx
    DetailTransaksi.jsx
    EditBahanBaku.jsx
    RiwayatTransaksi.jsx
    StokKeluar.jsx
    StokMasuk.jsx
    TambahBahanBaku.jsx
  App.jsx
  main.jsx
  styles.css
docs/
  PROJECT_CONTEXT.md
AGENTS.md
index.html
package.json
vite.config.js
```

## Dokumentasi proyek

- [`AGENTS.md`](AGENTS.md) — aturan ruang lingkup, implementasi, dan design system untuk pengerjaan frontend.
- [`docs/PROJECT_CONTEXT.md`](docs/PROJECT_CONTEXT.md) — konteks proyek dan catatan kondisi implementasi frontend.

