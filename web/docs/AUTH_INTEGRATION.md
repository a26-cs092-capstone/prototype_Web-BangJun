# Catatan Integrasi Autentikasi

## Kondisi saat ini

Frontend menggunakan simulasi autentikasi untuk menguji alur Login, protected route, dan Logout. Simulasi ini tidak memverifikasi identitas pengguna dan bukan mekanisme keamanan. Form meminta isian wajib agar alur dapat dicoba, tetapi nilai nama pengguna maupun kata sandi tidak dikirim ke layanan simulasi dan tidak disimpan. Checkbox “Ingat saya” hanya elemen UI.

## Lokasi yang perlu diganti saat backend siap

- `src/auth/authSimulation.js`: ganti fungsi simulasi dengan pemanggilan layanan autentikasi backend setelah kontrak disepakati. Jangan menetapkan endpoint atau format respons sebelum koordinasi dengan backend.
- `src/context/AuthContext.jsx`: ganti pencatatan status simulasi dengan status sesi autentikasi backend. Saat ini hanya penanda `kedai-bang-jun-dev-authenticated` disimpan di `sessionStorage`; tidak ada token atau kata sandi yang disimpan.
- `src/pages/Login.jsx`: hubungkan submit form ke operasi login dari layanan tersebut, lalu tampilkan validasi atau error sesuai kontrak backend. Jangan meneruskan kredensial ke penyimpanan browser.
- `src/components/layout/AppLayout.jsx`: hubungkan aksi Logout dengan operasi logout backend, kemudian bersihkan status sesi di frontend dan arahkan ke Login.
- `src/components/auth/ProtectedRoute.jsx`: gunakan status sesi yang telah divalidasi backend, termasuk mekanisme untuk memeriksa sesi saat aplikasi dimuat ulang.

## Keterbatasan keamanan

`sessionStorage` dapat dibaca atau diubah melalui browser dan penanda saat ini mudah dimanipulasi. Route guard hanya mengatur navigasi frontend; ia tidak melindungi data atau API. Jangan menggunakan simulasi ini untuk produksi. Perlindungan akses sebenarnya wajib dilakukan oleh backend setelah mekanisme autentikasi dan otorisasi disepakati.
