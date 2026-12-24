# Instruksi permanen AI agent

## Tujuan
Bangun prototipe website redesign Marugame Udon Indonesia yang premium, interaktif, responsive, dan visually distinct. Pelajari bahasa gerak dari video lokal, gunakan fakta serta menu dari website resmi. Jangan sekadar menulis plan; buat source code nyata dan jalankan pengujian.

## Urutan baca
README.md → PRD.md → VIDEO_ANALYSIS.md → DESIGN_SYSTEM.md → MOTION_SPEC.md → TECH_SPEC.md → CONTENT_AND_ASSETS.md → menu-data.json → QA_CHECKLIST.md. MASTER_PROMPT.md adalah konteks instruksi utama.

## Aturan kerja
- Periksa direktori dan file yang sudah ada sebelum membuat proyek. Jangan menghapus video, dokumen, atau file pengguna.
- Jangan menyalin UI Nami secara pixel-perfect: gunakan komposisi, tipografi, warna, materi visual dan ilustrasi original. Jangan memakai nama/branding Nami atau asetnya.
- Pertahankan identitas konteks Marugame melalui menu, informasi, nuansa Jepang, warna merah, dan tautan resmi. Gunakan label kecil “Unofficial redesign concept” di footer/menu pesanan; jangan menyamar sebagai situs resmi.
- Jangan mengambil kode situs pihak ketiga, bypass login, mengunduh musik dari internet, atau memasukkan video TikTok ke public/assets. Referensi hanya untuk analisis.
- Tidak ada pembayaran, login, pengumpulan data pribadi, atau pengiriman pesanan pada MVP. Keranjang adalah demonstrasi lokal. Order resmi hanya menggunakan tautan resmi.
- Jangan membuat harga, promo, jadwal, outlet atau klaim layanan terlihat terverifikasi. Gunakan null untuk harga resmi yang tidak diketahui. Bila demo harga diaktifkan, labeli “Harga simulasi – bukan harga resmi” di builder, kartu menu, dan bag.
- Jika gambar resmi tidak bisa diperoleh dengan izin/akses yang sesuai, gunakan gambar ilustrasi generatif berlabel konseptual; jangan memakai screenshot Nami sebagai layout atau background.
- Gunakan elemen native semantik, keyboard, pointer/touch, reduced motion, alt text. Tidak ada interaksi hover-only.
- Jangan menambah dependensi tak perlu. Pin versi paket melalui lockfile. Jangan menyimpan secret.
- Tiap tahap: implementasi → lint/typecheck → tes → cek browser desktop/mobile. Perbaiki semua error sebelum menyatakan selesai.
- Jangan deploy publik tanpa instruksi pengguna; buat preview lokal dulu.
- Jika tidak bisa melakukan analisis video dengan tool, jangan pura-pura melihatnya: pakai VIDEO_ANALYSIS.md, catat batasan, lanjutkan.
- Berikan ringkasan hasil dengan langkah run, fitur berjalan, batasan, sumber data, status tes, serta daftar file yang diubah.
