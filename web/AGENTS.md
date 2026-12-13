# Instruksi Codex untuk Frontend Kedai Bang Jun

## Konteks dan ruang lingkup
- Repository ini adalah frontend proyek capstone Dicoding Asah 2026 “Digitalisasi Pengelolaan Stok Bahan Baku Kedai Bang Jun”, tim A26-CS092.
- Fokus aplikasi adalah manajemen stok bahan baku: CRUD bahan, transaksi masuk/keluar, saldo stok, stok minimum, peringatan, riwayat, analisis risiko ML, dan AI Stock Assistant.
- Jangan menambahkan POS/kasir, penjualan, keuangan/akuntansi, integrasi platform pemesanan, pengurangan stok dari penjualan/resep, payroll, perpajakan, atau prediksi/rekomendasi pembelian kompleks tanpa persetujuan.
- ML mengklasifikasikan risiko stok; Generative AI menjelaskan kondisi stok. AI tidak boleh mengarang angka atau mengubah stok. Perubahan stok hanya melalui transaksi tervalidasi.
- Jangan mengarang kontrak API. Koordinasikan dengan backend; sebelum API tersedia gunakan mock data yang diberi label jelas.

## Aturan implementasi
- Periksa struktur dan file relevan yang benar-benar ada sebelum mengedit. Gunakan kembali komponen dan pola yang tersedia.
- Implementasikan hanya bagian yang diminta. Jangan mendesain ulang halaman yang telah disetujui atau mengubah halaman lain yang tidak berkaitan.
- Figma adalah acuan visual utama. Jika desain belum tersedia untuk tugas desain, minta acuannya sebelum membuat layout baru.
- Pisahkan tanggung jawab komponen, gunakan semantic HTML, aksesibilitas dasar, dan layout responsif desktop/tablet/ponsel.
- Gunakan `src/styles.css`; jangan membuat atau memindahkan CSS ke file lain tanpa alasan teknis jelas dan persetujuan.
- Gunakan token warna dan tipografi proyek. Hindari warna, font, efek, atau dekorasi baru tanpa alasan yang disetujui.
- Perhatikan loading, empty, error, dan success state yang relevan. Pastikan interaksi dan validasi berjalan, bukan hanya tampilannya.
- Jangan menambah dependency atau mengubah konfigurasi Vite, Tailwind, dan routing sembarangan. Jelaskan manfaat serta minta persetujuan sebelum dependency baru.
- Jangan menghapus file/kode tanpa alasan jelas. Jangan menjalankan tes/build/lint kecuali diminta pengguna.

## Standar desain
- Primary `#B85C38`, hover `#9F4D2E`, light `#F3E5DE`; secondary `#75866A`, hover `#627457`, light `#E9EEE6`; tertiary `#E5B95C`, light `#FBF3DF`.
- Netral `#252A27`, `#5C645F`, `#777C77`; page `#F7F5F0`; surface `#FFFFFF` dan soft `#FAF8F4`; border `#E8E4DC` dan subtle `#EFECE5`.
- Success `#4D6A56`/`#EAF2EB`, warning `#B98519`/`#FBF5E8`, danger `#C45532`/`#F9EDE8`, info `#58768A`/`#EAF0F4`.
- Poppins untuk heading; Inter untuk body, label, tabel, dan form.
- Arah visual: bersih, minimalis, profesional, modern-hangat, hierarki jelas, whitespace cukup, mudah dipindai. Hindari gradient tanpa kebutuhan, glassmorphism, neon, shadow berlebihan, radius besar, terlalu banyak card, dan ikon dekoratif.

## Alur kerja
1. Pahami tugas dan periksa file terkait.
2. Sampaikan rencana singkat beserta file yang akan dibuat/diubah.
3. Implementasikan hanya lingkup yang diminta.
4. Periksa hasil dan jalankan pemeriksaan relevan hanya jika diminta.
5. Laporkan perubahan, verifikasi, dan keterbatasan.

Detail proyek dan kondisi repository saat audit awal ada di `docs/PROJECT_CONTEXT.md`.
