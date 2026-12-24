# Analisis video lokal & direction adaptasi

File: ssstik.io_1798113589639.mp4. Durasi 32,233 detik; 768×576; 30 fps; ada audio. Analisis berikut berdasarkan sampel frame video yang diunggah, bukan rekonstruksi kode aslinya. Timestamp adalah posisi sampel untuk melihat fitur, bukan jaminan persis awal transisi. Audio tidak digunakan.

| Waktu sampel | Yang terlihat pada referensi Nami | Adaptasi Marugame (original) |
|---|---|---|
| 0:00 | Hero Kara Miso, judul besar, mangkuk top-down, ilustrasi Jepang, sticky header | Hero Niku/Beef Curry dengan food photography dominan, tipografi sans/serif editorial, elemen red seal atau motif garis udon sendiri |
| 0:03 | Hero Shoyu; hidangan dan judul berganti di tempat | Hero 3 hidangan terverifikasi, transisi 600–900 ms dan selector manual |
| 0:06 | Builder dengan base noodle bowl, area topping di samping; pointer menarik topping | Studio “Rakit udonmu”, center bowl, panel base/pendamping, drag/drop dan tap |
| 0:09 | Beef-like topping dan telur terlihat, checkmark pada pilihan, total berubah | Pilihan pendamping terpilih tampil sebagai cutout/tray; subtotal hanya jika demo pricing jelas |
| 0:12 | Nori ditambahkan; pilihan aktif dan jumlah topping diperbarui | Pendamping Nori Tempura (bukan nori sheet biasa yang disalin); highlight/checkmark; ringkasan pilihan |
| 0:15 | Tambah item ke bag; counter dari 0 ke 1 | Klik Save to bag; feedback singkat lalu drawer/ringkasan |
| 0:18 | Order receipt merah/krem, visual bowl dan daftar line-item | Original summary card/drawer; visual hidangan, item, qty, link resmi; bukan checkout |
| 0:21 | House favourites: menu editorial dengan hero food image di satu sisi, detail dan CTA | Featured Niku / Curry / Tori dengan layout original; lanjut filter katalog |
| 0:25 | Menu berikutnya dan mulai visit section | Photo-led story, outlet section dan official app CTA |
| 0:31 | Footer brand, daftar link, alamat, ilustrasi ombak | Footer original brand/links, hotline, disclaimer; motif mie/keramik orisinal |

## Karakter yang perlu diadaptasi
- Motion berfungsi sebagai navigasi dan feedback; bukan hiasan random.
- Food image punya visual hierarchy kuat melawan area teks sederhana.
- Navbar konstan dan terlihat aktif sesuai section.
- Scroll antar bab terasa seamless; tidak perlu memaksa snap atau meniru arah/komposisi yang sama.
- Interaksi meracik makanan bersifat langsung, punya feedback, state & ringkasan.
- Menu disajikan secara editorial, berbeda dari marketplace grid standar.
- Nuansa Jepang dapat dibangun lewat warna, tekstur kertas, tipografi, keramik dan ilustrasi original.

## Jangan ditiru
Brand Nami, teks, logo, layout persis, backdrop Fuji dan wave artwork spesifik, visual fish/koi yang sama, ilustrasi atau screenshot, kartu struk identik, font/layout identik, nama ramen dan pork/chashu, harga referensi, musik.

## Agent video workflow
1. Cari video di root folder atau referensi lokal. Jika platform mampu inspeksi video, gunakan frame/frame timeline; jangan mengupload file ke layanan tak dikenal.
2. Bila FFmpeg tersedia, ekstrak still frames secara lokal ke folder temporary yang di-gitignore. Gunakan perintah Windows PowerShell atau terminal:
   `ffmpeg -i "ssstik.io_1798113589639.mp4" -vf "fps=1/2,scale=960:-1" -an "reference-frames/frame-%03d.jpg"`
   Buat folder reference-frames terlebih dahulu. Tidak perlu install software dari sumber tak jelas. Jangan memasukkan frame ke bundle final.
3. Jika ffmpeg tidak ada, analisis tabel di atas; catat bahwa verifikasi video langsung belum dilakukan.
4. Buat daftar komponen, timeline, state dan asset gaps. Gunakan original visual direction di DESIGN_SYSTEM.md.
