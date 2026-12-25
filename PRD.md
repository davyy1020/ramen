# Product Requirements Document — Marugame Udon Creative Redesign
Version 1.0 | Status: handoff untuk implementasi | Bahasa utama UI: Indonesia
Target: prototipe frontend interaktif independen, desktop + mobile web

## 1. Latar belakang
Website resmi Marugame Udon Indonesia menyediakan kategori menu, promosi, informasi outlet, profil, kontak serta aplikasi membership. Tujuan redesign adalah menyajikan konten tersebut melalui pengalaman editorial visual, transisi scroll halus, foto makanan yang menggugah selera, dan fitur membuat kombinasi mangkuk udon yang mudah dipahami. Video Nami Ramen berdurasi 32,23 detik memperlihatkan hero yang berganti hidangan, custom bowl dengan topping yang dapat dipindah, rekap pesanan visual, menu editorial, bagian kunjungan, dan footer ilustratif. Ambil pola interaksinya, bukan salin layout atau aset.

## 2. Tujuan produk
- Mengubah cara pengunjung melihat menu dari daftar statis menjadi pengalaman cerita visual makanan.
- Membantu pengunjung menemukan hidangan dan informasi menu secara cepat.
- Mendemonstrasikan pemilihan udon + pendamping menggunakan builder dan keranjang lokal.
- Membawa pengunjung ke kanal resmi untuk transaksi, promosi, lokasi, dan aplikasi.
- Menjadi karya portofolio berstandar kualitas UI/UX, tidak menyerupai halaman resmi secara menyesatkan.

## 3. Target pengguna & job to be done
1. Pengunjung baru: ingin memahami jenis udon dan membandingkan pilihan.
2. Penggemar Marugame: ingin menemukan menu favorit/pendamping dan outlet.
3. Pengunjung mobile: ingin mengakses menu dan link pemesanan tanpa scroll yang melelahkan.
4. Reviewer portofolio: ingin melihat kualitas implementasi animasi, microinteraction, dan responsive.

## 4. KPI prototipe (target, bukan hasil terukur)
- 100% alur browse → builder → bag dapat diselesaikan dengan mouse, touch, dan keyboard.
- Tampilan stabil pada viewport 360, 390, 768, 1024, 1440 px.
- Lighthouse target: performance ≥85 mobile, accessibility ≥95, best practices ≥90 (ukur di production build, catat kondisi).
- LCP target ≤2,5 detik, CLS ≤0,1, INP ≤200 ms pada perangkat yang memadai; ukur bila memungkinkan.
- Tidak ada console error, dead button, horizontal overflow, atau tindakan order/pembayaran nyata yang tidak diotorisasi.

## 5. Information architecture
Single-page experience, anchor navigation; halaman detail opsional:
- #home Hero showcase
- #craft Story / handmade process
- #build Interactive udon builder
- #menu Menu & filter
- #promotions Promotions (tautan resmi)
- #visit Store locations
- #membership PoinMU & official app
- Footer/contact/privacy + disclaimer
Global: sticky navigation, mobile menu, bag drawer, toast/aria-live, back-to-top optional.
Site perlu punya heading unik per section, nav text asli, dan URL hash yang dapat dibagikan.

## 6. Fungsionalitas P0

### F01 — Navigation
Sticky header: text brand/wordmark yang diizinkan, Beranda, Rakit Udon, Menu, Outlet, bag count. Desktop links; mobile button membuka menu. Tampilkan active section berdasarkan posisi scroll, bukan warna saja. Anchor fokus benar dan scroll margin memperhitungkan header. Escape/klik luar menutup overlay; scroll tetap bisa dilakukan setelah ditutup.

### F02 — Hero food showcase
Tampilan first viewport editorial premium dengan hero hidangan (Niku Udon), headline berbahasa Indonesia, deskripsi singkat, CTA “Jelajahi menu”, CTA “Rakit udonmu”. Pilihan minimal 3 hidangan terverifikasi: Niku Udon, Beef Curry Udon, Spicy Tori Baitan Udon. Transisi gambar/copy sinkron; manual prev/next atau pilihan nama, indikator posisi. Bila autoplay dipakai, interval 6–8 detik; pause saat interaksi, focus, hover atau reduced motion; tidak boleh memaksa scroll. Lebih aman mulai manual. Hero food visual original/boleh memakai foto menu resmi sesuai hak penggunaan. Tidak menyalin backdrop gunung/ombak Nami.

### F03 — Builder “Rakit udonmu”
Ruang interaktif: panel kiri untuk pilih udon dasar, center bowl, panel kanan/bawah untuk pendamping/topping. Kandidat base: Kake Udon, Niku Udon, Beef Curry Udon, Tori Baitan Udon. Tampilkan foto yang sesuai; jangan merakit base yang berbeda atau menyebutnya produk resmi jika kombinasi tidak tersedia.
- Pilih satu base. Pilih pendamping yang terverifikasi: Ebi Tempura, Chicken Katsu, Nori Tempura, Kakiage Tempura, Chikuwa. Pendamping dapat ditempatkan pada tray/sisi mangkuk (lebih realistis daripada memaksa semua ke dalam kuah). Bila membuat demo topping egg/scallion/beef, tandai “topping ilustratif”, bukan penjualan add-on resmi.
- Tambahkan dengan drag-and-drop, tap/click button, dan keyboard. Visualisasi item terpilih berupa cutout layer / side tray dengan koordinat deterministik. Drag yang batal tidak mengubah state; drop di area valid menambahkan satu saja; item yang sudah dipilih tidak double-add. Klik lagi atau tombol remove menghapus. State pilihan tetap terlihat dalam list dan preview.
- Gunakan progress status singkat, ringkasan pilihan, reset dengan konfirmasi bila perubahan berarti. Jangan me-reset pilihan saat sekadar pindah nav.
- “Simpan ke bag” disabled bila base kosong. Agar pengalaman terasa nyata, animasikan konfirmasi dan buka ringkasan opsional.
- Harga resmi tidak tersedia pada sumber menu. Default ringkasan menampilkan jumlah komponen tanpa total uang, label “Harga cek di aplikasi resmi”. Opsional demo pricing dapat diaktifkan hanya jika agent menghasilkan data terpisah berlabel simulasi di seluruh view.

### F04 — Bag / order summary
Drawer sisi kanan desktop, bottom/full height sheet mobile. Pada setiap line item: nama base + pilihan pendamping, kuantitas, remove, edit builder bila feasible. Simpan di localStorage (versioned). Bag count = sum quantities, bukan sum toppings. Empty state + CTA ke builder/menu. Tombol “Lanjut ke aplikasi resmi” menuju https://www.marugameudon.co.id/app/. Tidak ada checkout palsu, konfirmasi order, atau transaksi. Kalau harga null, total tidak dihitung dan tidak menampilkan Rp0 sebagai harga asli. Drawer harus focus trap, Escape, restore focus, body scroll lock (bersihkan setelah close).

### F05 — Menu
Featured menu editorial 3–4 hidangan besar, image/text berselang-seling tetapi layout original (misal image landscape crop + red headline, bukan tiga baris identik Nami). Setelahnya grid katalog dengan filter Udon, Rice, Tempura. Tampilkan kategori tambahan Kids Menu, Bento Box, Extra order, Dessert, Drinks sebagai tautan/akses ke katalog resmi jika data belum tersedia.
- Gunakan menu-data.json, data lokal typed, bukan hardcode nama di multiple components.
- Search label “Cari menu”, pencarian case insensitive, filter & hasil kosong yang jelas. Filter updates count.
- Kartu: image, nama, kategori, summary, tombol “Simpan ke bag” atau “Cek harga resmi”. Bila item pendamping dipilih standalone, bag mendukung jenis item berbeda.
- Tombol lihat semua menu ke https://www.marugameudon.co.id/menus/.
- Jangan label “best seller” tanpa data. Gunakan “Pilihan menu” atau “Coba jelajahi”.

### F06 — Responsiveness
Desktop ≥1024: spacious 12-col, hero split/asymmetric, visual dominant. Tablet: dua column responsif bila muat. Mobile ≤767: image/top copy stack, menu list 1–2 columns, builder controls sebagai horizontal scroll/accordion atau tray grid dengan tap. Bola/mangkuk terlihat selalu, summary bar tidak menutupi konten. Seluruh section tetap dapat dikunjungi walau GSAP gagal.

## 7. P1
### Brand story
Tiga tahap storytelling: udon yang dibuat fresh (konsep handmade), kuah, pendamping tempura. Parafrase konten resmi. Tidak mengarang proses operasional rinci atau klaim sertifikasi baru.
### Promosi
Informasi promosi bisa berubah; default satu section editorial CTA “Lihat promo terkini” ke halaman promo resmi. Jangan memuat promo kedaluwarsa.
### Outlet
Filter contoh wilayah (Jakarta, provinsi lain via link resmi); tampilkan beberapa outlet yang telah diverifikasi, alamat, link “Lihat semua outlet” dan opsi ke situs locator. Jangan invent jam operasional atau lokasi berbasis GPS. Jika menambah pencarian, hasil hanya berasal dari data lokal verified.
### Membership
PoinMU, kupon dan online ordering dari aplikasi resmi; CTA ke halaman app. Tidak ada login atau data pengunjung.
### Contact/footer
Hotline resmi +62 811 3453 345, tautan Contact Us, privacy official bila verified. Tampilkan disclaimer “Konsep redesign independen untuk portofolio. Bukan situs resmi Marugame Udon.”

## 8. Out-of-scope
- Pemesanan/checkout nyata, payment, loyalty API, account/auth, live outlet pricing, inventori.
- Penggunaan gambar/screenshot Nami atau replikasi visual identik.
- Audio/musik, playback video TikTok, akses akun, scraping tersembunyi atau bypass.
- Mengubah website resmi Marugame, menerbitkan domain yang misleading, official brand claim.

## 9. User flows
Browse: Home → klik “Jelajahi menu” → menu → filter/search → lihat item → simpan (demo) atau aplikasi resmi.
Builder: Home → builder → pilih Kake → pilih Ebi → preview/summary update → pilih/tambah Chicken Katsu → hapus salah satu → simpan → bag count +1 → drawer.
Bag: Bag → qty +/− → remove → empty state → kembali menu; refresh mempertahankan state valid.
Visit: Nav Outlet → pilih contoh lokasi → link locator resmi.
Mobile: Menu hamburger → Rakit Udon → tap pendamping → summary → simpan → drawer dengan close.
Reduced motion: Semua alur berjalan dengan transisi minimal tanpa pinning/parallax.

## 10. Acceptance criteria
- AC01 Hero memiliki minimum tiga pilihan menu, manual controls, state sinkron, CTA berfungsi.
- AC02 Builder dapat menambah/menghapus tanpa reload; tidak ada topping ganda untuk pilihan toggle.
- AC03 Mouse drag dan input pointer/touch/keyboard setara. Drag/drop di luar area tidak menambah.
- AC04 Bag count + item list benar; qty +/−, remove, close, empty state, storage restore dan invalid storage recovery.
- AC05 Search/filter berfungsi; no result jelas; foto yang gagal memiliki fallback.
- AC06 Navigasi anchor, menu mobile, focus restore, escape dan reduced motion diuji.
- AC07 Semua harga atau kombinasi demo dibedakan dari data resmi; tidak mengklaim transaksi nyata.
- AC08 Desktop/mobile diuji tanpa overlap, clip, text mismatch, overflow; demo data tidak disebut harga resmi.
- AC09 Semua tautan external official benar; tidak ada CTA yang mati.
- AC10 Build production, typecheck, lint, dan tes inti lulus atau dokumentasikan kegagalan yang tidak terselesaikan.

## 11. Definition of done
Source code lengkap, lockfile, README run/test, data & sumber, assets dengan asal/izin, build sukses, bukti QA desktop/mobile, minimal unit tests builder & cart, daftar trade-off. Jangan menyatakan selesai hanya karena hero terlihat bagus. Jadikan situs usable tanpa animation library bila gagal memuat.

---

## 12. V5 Creative Direction & Architecture Update
Pada iterasi V5, pengalaman utama ditingkatkan dari katalog web standar menjadi pengalaman kuliner editorial Jepang:
- **Urutan Narasi**: Hero zero-shift (`#home`) → Meja Rakit Udon Interaktif dengan pendaratan bahan fisik langsung ke dalam mangkuk (`#build`) → Ringkasan Racikan Editorial (`saved-receipt-card`) → 3 Kampanye Menu Unggulan (`#menu`) + Katalog 32 Item yang dapat diperluas → Kisah Udon Buatan Tangan bergaya editorial bergantian (`#craft`) → Strip Promosi & PoinMU (`#promotions`) → Outlet Jakarta Split 50/50 (`#visit`) → Footer Ilustrasi Panorama Gandum Sanuki & Keramik.
- **Reusable `<AssembledMeal />`**: Satu komponen komposisi berlapis dipakai bersama di Builder, Ringkasan Racikan Tersimpan, dan thumbnail mini BagDrawer menggunakan snapshot immutable dan 5 aset PNG transparan murni (de-fringed).
- **Kompatibilitas GitHub Pages**: Konfigurasi `base: './'`, helper `assetUrl()`, dan GitHub Actions workflow `.github/workflows/deploy.yml` untuk publikasi di `https://davyy1020.github.io/ramen/`.
