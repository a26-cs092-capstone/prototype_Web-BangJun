# Konteks Proyek: Kedai Bang Jun

Dokumen ini mencatat kondisi frontend berdasarkan source saat ini. Status “terimplementasi” berarti perilaku tersedia di source; bukan pernyataan bahwa setiap alur telah diuji otomatis atau diverifikasi di browser.

## Identitas dan tujuan

**Nama proyek:** Digitalisasi Pengelolaan Stok Bahan Baku Kedai Bang Jun  
**Program/tim:** Capstone Dicoding Asah 2026, ID tim A26-CS092  
**Repository:** Frontend

Kedai Bang Jun adalah UMKM kuliner di Samarinda yang menjual antara lain nasi ayam katsu, nasi pok pok, dan nasi goreng. Persediaan sebelumnya dikelola manual. Aplikasi bertujuan membantu pemilik mengelola stok bahan baku, transaksi stok, dan riwayatnya secara lebih terstruktur.

## Ruang lingkup dan batasan

Fokus proyek adalah manajemen stok bahan baku:

- Dashboard persediaan.
- CRUD bahan baku dan pengarsipan.
- Pencatatan Stok Masuk dan Stok Keluar.
- Perubahan saldo melalui transaksi tervalidasi.
- Stok minimum, status persediaan, dan daftar bahan yang perlu perhatian.
- Riwayat dan detail transaksi.
- Analisis risiko persediaan dengan Machine Learning dan AI Stock Assistant berbasis Generative AI sebagai rencana proyek; keduanya belum terintegrasi pada frontend.

Rumus operasional yang menjadi konteks: **Stok Akhir = Stok Awal + Stok Masuk - Stok Keluar**. Frontend menerapkan perubahan saldo saat transaksi masuk/keluar berhasil. Status bahan tidak dihitung ulang otomatis: pemilik/tim belum menetapkan ambang status yang disepakati. Status fixture yang ada dipertahankan.

Di luar ruang lingkup tanpa persetujuan: POS/kasir, pencatatan penjualan, keuangan/akuntansi, integrasi platform pemesanan, pengurangan stok otomatis dari penjualan atau resep, payroll/perpajakan, dan prediksi permintaan atau rekomendasi pembelian kompleks tanpa data memadai.

### Prinsip AI/ML dan integrasi

- Rencana ML adalah mengklasifikasikan risiko persediaan; Generative AI menjelaskan kondisi berdasarkan data yang tersedia.
- AI tidak boleh mengarang angka atau mengubah saldo. Perubahan stok dilakukan melalui transaksi tervalidasi.
- Frontend belum memiliki integrasi AI/ML, backend, API, atau database.
- Jangan mengarang endpoint, autentikasi, atau kontrak request/response. Koordinasikan kontrak dengan tim backend sebelum integrasi.

## Pengguna dan pembagian tim

Pengguna utama adalah pemilik Kedai Bang Jun.

- **Ketua tim:** Narendra Augusta Srianandha — UI/UX, frontend, koordinasi dan integrasi.
- Muhammad Ilyasa' 'Izzuddin — frontend, backend, UI/UX.
- Mochammad Rezky Ramadhan — backend, cybersecurity, QA/testing.
- Najwa Zhafir Hanysa — data wrangling, EDA, visualisasi data.
- Muhammad David Rahadian — data wrangling, data dictionary, validasi data, dokumentasi perhitungan stok.
- Septian Bayu Pradana — Excel lanjutan, dasar web, AI-assisted development.

Pembagian umum: backend menangani database, business logic, dan REST API; Data Science menangani dataset, analisis, dan model klasifikasi; frontend menangani UI/interaksi/integrasi API; QA menangani validasi, pengujian, dan identifikasi bug.

## Teknologi, konfigurasi, dan menjalankan project

- React dan React DOM ^19.3.1.
- Vite ^8.3.6, @vitejs/plugin-react ^6.1.2.
- Tailwind CSS ^4.3.5, @tailwindcss/vite ^4.3.5.
- React Router (react-router) ^8.5.2.
- Lucide React ^1.78.0.
- Recharts ^3.11.1 terpasang tetapi belum tampak digunakan.
- ESLint ^10.14.0 dengan plugin React Hooks dan React Refresh.

vite.config.js mengaktifkan plugin React dan Tailwind. src/main.jsx memasang BrowserRouter, mengimpor src/styles.css, lalu merender App. Semua styling proyek berada di src/styles.css. index.html memuat Google Fonts Inter dan Poppins. eslint.config.js mengatur ESLint untuk JavaScript/JSX.

Script package.json: dev, build, lint, dan preview. Tidak ada script test dan tidak ditemukan suite test pada source yang diperiksa. Keberhasilan build/lint tidak dinyatakan oleh dokumen ini.

## Struktur frontend aktual

~~~
public/
  favicon.svg
  icons.svg
src/
  assets/logo-bang-jun.png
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
docs/PROJECT_CONTEXT.md
AGENTS.md
index.html
package.json
package-lock.json
README.md
vite.config.js
eslint.config.js
~~~

src/pages/AIAssistant.jsx saat ini kosong (0 byte) dan tidak digunakan sebagai route component. Route AI Assistant menampilkan fungsi Placeholder yang berada di App.jsx. README.md masih merupakan template React/Vite.

## Arsitektur dan mekanisme data

### State dan persistensi

- App.jsx memiliki state bersama materials dan stockTransactions.
- materials diinisialisasi dari 28 fixture pada src/data/materials.js. Fixture diberi komentar bahwa nilainya representatif dan bukan data persediaan live.
- stockTransactions dimulai sebagai array kosong.
- Halaman mengubah state React melalui props dan setter bersama. Dashboard, riwayat, dan detail membaca state tersebut.
- Tidak ditemukan pemanggilan API, akses database, localStorage, atau persistensi lain. Perubahan hilang saat aplikasi dimuat ulang dan state kembali ke data awal.
- Beberapa teks UI menjelaskan mock state, tetapi belum ada label simulasi universal di semua halaman.

### Struktur data bahan baku

Fixture memiliki id, name, currentStock, minimumStock, unit, status, dan active. updatedAt hanya tersedia setelah perubahan yang dilakukan melalui aplikasi; fixture lama tidak diberi timestamp historis.

- Bahan baru dimulai dengan currentStock: null dan status Belum ditentukan.
- currentStock: null berarti stok belum dicatat; angka 0 berarti stok tercatat dan jumlahnya nol.
- Satuan bahan baru dapat berupa kg, gram, liter, ml, bungkus, pack, karung, piring, atau butir. Tidak ada konversi satuan otomatis.
- Status yang ada tidak dihitung ulang saat stok berubah. Belum ada aturan ambang status yang disepakati.

### Struktur data transaksi

Transaksi menyimpan:

- id
- materialId
- materialName
- type (Stok Masuk atau Stok Keluar)
- quantity (angka positif)
- unit
- date (string YYYY-MM-DD)
- time (string internal HH:mm)
- notes (keterangan opsional)
- reason hanya pada transaksi Stok Keluar

Alasan Stok Keluar wajib dipilih dari Penggunaan operasional, Bahan rusak, Bahan kadaluwarsa, Bahan terbuang, atau Lainnya. Keterangan tambahan untuk pilihan Lainnya tetap menggunakan notes. Tampilan aman untuk transaksi lama yang tidak memiliki reason, dengan fallback —.

### Saldo dan timestamp

- Stok Masuk: bahan aktif dapat dipilih; jumlah harus positif. Untuk currentStock: null, jumlah masuk menjadi saldo awal. Jika saldo berupa angka, jumlah ditambahkan.
- Stok Keluar: hanya bahan aktif dengan stok numerik lebih dari nol yang dapat dipilih; jumlah harus positif dan tidak melebihi stok tersedia. Saldo dikurangi sesuai jumlah transaksi.
- Kedua alur menambahkan transaksi ke stockTransactions, menampilkan Toast sukses, dan tidak menghitung ulang status bahan.
- updatedAt dibuat sebagai ISO timestamp UTC setelah validasi berhasil saat bahan ditambahkan/diedit atau saldonya berubah melalui transaksi masuk/keluar. Timestamp tidak memakai tanggal transaksi yang dapat diedit pengguna.
- Detail Bahan Baku dan formulir Edit memformat timestamp valid ke tanggal/waktu Asia/Makassar (WITA). Timestamp kosong/tidak valid ditampilkan sebagai “Belum tersedia”. Fixture lama tanpa timestamp tetap demikian dan ditempatkan di akhir pengurutan tanggal.

## Status halaman dan fitur

“Terimplementasi pada source” tidak berarti telah melewati suite otomatis. Lihat bagian Responsivitas dan pengujian untuk status verifikasi.

| Halaman/fitur | Status source | Implementasi dan batasan |
|---|---|---|
| Dashboard | Sebagian selesai | Ringkasan jumlah bahan aktif dan distribusi status berasal dari materials; daftar perhatian memakai status Menipis/Kritis yang sudah ada. Aktivitas menampilkan maksimal delapan transaksi aktual terbaru dari stockTransactions, tanpa transaksi simulasi, dan memiliki empty state. Dua panel grafik masih empty state. |
| Bahan Baku | Terimplementasi | Menampilkan bahan aktif, menu Detail/Edit/arsip, pencarian nama tanpa membedakan kapitalisasi, filter Semua Status/Normal/Menipis/Kritis/Belum ditentukan, enam opsi sort, serta pagination 10 data. Pengarsipan mengubah active menjadi false, bukan menghapus data. |
| Tambah Bahan Baku | Terimplementasi | Memakai MaterialForm. Nama wajib, maksimum 60 karakter, trim, dan tidak boleh duplikat tanpa membedakan kapitalisasi. Satuan dan stok minimum wajib; stok minimum tidak negatif. Bahan baru dimulai dengan stok null dan status Belum ditentukan. |
| Edit Bahan Baku | Terimplementasi | Form terisi dari ID route; ID tidak ditemukan atau bahan nonaktif menghasilkan state tidak ditemukan. Dropdown satuan terkunci jika stok sudah tercatat. Edit tidak mengubah saldo atau menghitung ulang status. |
| Detail Bahan Baku | Terimplementasi | Menampilkan stok, stok minimum, status, satuan, timestamp, dan transaksi yang difilter menurut materialId, terbaru dahulu. Null dibedakan dari angka nol. Alasan dan keterangan ditampilkan terpisah. |
| Stok Masuk | Terimplementasi | Memvalidasi bahan aktif, jumlah positif, tanggal/waktu, dan keterangan maksimum 250 karakter. Menambah saldo atau mencatat stok awal untuk saldo null; mencatat transaksi dan menampilkan Toast sukses. |
| Stok Keluar | Terimplementasi | Hanya memilih bahan aktif dengan stok tercatat dan lebih dari nol. Memvalidasi jumlah positif dan tidak melebihi stok; alasan wajib; keterangan opsional maksimum 250 karakter. Mengurangi saldo, mencatat transaksi, dan menampilkan Toast sukses. |
| Riwayat Transaksi | Terimplementasi | Pencarian nama bahan, filter jenis dan rentang tanggal yang dapat digabung, urutan tanggal/waktu terbaru, pagination 8 data, badge tipe, dan empty state. Tautan detail memakai ID transaksi aktual. |
| Detail Transaksi | Terimplementasi | Read-only berdasarkan ID route. Menampilkan informasi transaksi aktual, alasan/keterangan terpisah, dan state tidak ditemukan. Tidak menampilkan saldo sebelum/sesudah karena datanya tidak tersedia. |
| AI Assistant | Belum tersedia | Route /ai-assistant masih memakai placeholder. AIAssistant.jsx kosong; tidak ada logika AI/ML atau integrasi. |

## Komponen bersama, navigasi, dan pengalaman pengguna

- **AppLayout:** menyediakan sidebar enam menu, navigasi aktif, breadcrumb bertingkat, header, dan Outlet. CSS memiliki aturan responsive yang menempatkan navigasi di atas konten pada layar kecil.
- **MaterialForm:** dipakai bersama oleh halaman Tambah dan Edit, mencakup validasi nama/satuan/stok minimum, penguncian satuan jika stok sudah tercatat, Toast sukses, serta timestamp pembaruan.
- **ToastProvider:** provider global agar notifikasi bertahan saat navigasi. Maksimal tiga toast tampil bersamaan; sisanya menunggu hingga ada slot. Mendukung tombol tutup, animasi, aria-live dan role status/alert. Default durasi: success 3 detik, error 5 detik, warning 4,5 detik, info 3,5 detik. Validasi form menggunakan pesan inline.
- **Pencatatan tanggal/waktu:** form Stok Masuk dan Keluar memakai input native type="time", nilai internal HH:mm, dan tanggal/waktu awal berdasarkan WITA. Bantuan form menyebut format 24 jam/WITA; tampilan input native dapat mengikuti browser/perangkat. Tabel dan detail menampilkan waktu 12 jam AM/PM dengan label WITA.
- **Design system:** token warna utama #B85C38, secondary #75866A, tertiary #E5B95C; netral #252A27, latar #F7F5F0, surface putih; success/warning/danger/info memakai token CSS. Poppins untuk heading, Inter untuk body, label, tabel, dan form. Figma yang disetujui adalah acuan visual utama.

## Responsivitas dan status pengujian

- CSS menyediakan breakpoint untuk layout sidebar, Dashboard, tabel, form, toolbar, dan kontrol halaman.
- Berdasarkan pengujian manual yang dilaporkan pemilik proyek, Dashboard sudah diperiksa di desktop dan smartphone dan hasilnya baik. Dashboard menjadi referensi responsivitas saat ini. Pernyataan ini adalah hasil yang dilaporkan pemilik, bukan pengukuran browser yang dilakukan saat pembaruan dokumen ini.
- Bahan Baku dan Riwayat Transaksi memiliki riwayat masalah horizontal overflow pada mobile yang masih ditunda dan belum dinyatakan selesai. Wrapper tabel menggunakan horizontal scrolling, tetapi jangan menganggap seluruh halaman telah bebas overflow tanpa verifikasi browser.
- Halaman lain belum dinyatakan lolos pemeriksaan visual di semua breakpoint. Media query di source tidak sama dengan verifikasi tampilan.
- Tidak ditemukan file suite test atau script test di package.json.
- Build, lint, dan test tidak dijalankan dalam audit/pembaruan dokumentasi ini. Tidak ada klaim lulus build, lint, test, atau pengujian runtime lainnya.

## Metadata dan pekerjaan pemeliharaan

- README.md masih template React/Vite dan belum menjelaskan proyek Kedai Bang Jun.
- index.html masih memakai lang="en" dan judul template kedai-bang-jun-frontend.
- Placeholder AI di App.jsx menggunakan class text-text-main dan text-text-muted; kecocokan class dengan styling aktual belum dibenahi.
- Recharts terpasang tetapi belum digunakan; jangan menganggap grafik telah dibuat.

## Hal yang belum tersedia atau belum diputuskan

- Integrasi backend/API dan database, kontrak data/API, autentikasi, serta persistensi.
- AI Assistant dan integrasi Generative AI.
- Model klasifikasi risiko ML beserta kontrak integrasinya di frontend.
- Grafik Dashboard.
- Aturan ambang status normal, menipis, dan kritis yang disepakati pemilik/tim.
- Verifikasi browser responsivitas untuk seluruh halaman; khususnya isu overflow mobile Bahan Baku dan Riwayat Transaksi.
- Suite test otomatis.

## Roadmap berdasarkan kondisi aktual

1. Sepakati kebutuhan dan kontrak API/backend/database sebelum integrasi; jangan mengarang endpoint atau skema.
2. Integrasikan frontend dengan backend tanpa mengubah aturan bisnis yang telah disepakati, termasuk penanganan null, status, dan transaksi.
3. Tentukan kebutuhan, sumber data, batas kemampuan, dan rancangan AI Assistant/ML sebelum implementasi.
4. Verifikasi responsivitas halaman yang belum diuji dan lanjutkan penyelesaian masalah overflow mobile Bahan Baku serta Riwayat Transaksi.
5. Perbarui README dan metadata HTML (lang dan judul dokumen).

Penghapusan transaksi simulasi dari Dashboard dan penggunaan transaksi aktual pada Dashboard sudah selesai, sehingga tidak dicantumkan sebagai pekerjaan mendatang.
