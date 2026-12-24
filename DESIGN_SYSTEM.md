# Design System & Art Direction

## Design intent
“Crafted by hand, served with warmth” — pengalaman restoran Jepang modern dan editorial. Fokus visual makanan, nuansa merah/cream/charcoal, material kertas hangat, keramik, dan original noodle-line motif. Berbeda dari Nami yang dominan biru/cream dan ilustrasi gunung/ombak. Bukan website resmi.

## Tokens
| Token | Value | Tujuan |
|---|---|---|
| --ink | #1E1A17 | Body/dark panels |
| --paper | #F7F0E3 | Background |
| --cream | #FFF9F0 | Cards/surfaces |
| --red | #B51E23 | CTA/highlight |
| --deep-red | #85181B | Hero/detail block |
| --wood | #B78555 | Material accent |
| --muted | #6A625B | Secondary text (cek contrast) |
| --line | #D9CDBB | Divider |
| --success | #43734C | Status selected (jangan hanya warna) |
| --focus | #005FCC | Fokus keyboard |
Spacing 4,8,12,16,24,32,48,64,96,128. Max content 1280–1440px; page gutters 20px mobile / 40px tablet / 72px desktop. Radius 6–12px controls, 16–24px image/editorial cards, jangan pill semua. Shadow subtle; gambar jadi fokus. Body line-height 1.55–1.7. Target height kontrol ≥44px.

## Typography
- Display: Fraunces, DM Serif Display, atau Playfair Display untuk editorial (pilih satu, font license open). Jangan memakai font yang identik dari Nami. 
- Body/interface: Manrope, Plus Jakarta Sans, atau Inter (satu pilihan). Font fallback system.
- Desktop hero 72–112px fluid clamp; mobile 42–56px; heading section 46–72px desktop, 32–44px mobile; body 16–18px; nav 14–16px; caption 13–14px.
- No overtracking di paragraf; headline maks 2–3 baris. Gunakan bahasa Indonesia alami.
- Jangan memuat font eksternal yang tidak dibutuhkan; self-host bila lisensi/akses mengizinkan.

## Layout directions
### Header
Cream, 72–80px, compact wordmark typography jika logo asli tak berizin, nav center/right, bag button solid red + count. Logo brand tidak direka ulang dengan bentuk mirip logo resmi; gunakan text label yang jelas. Mobile 64px dengan menu.
### Hero
Editorial asymmetric split. Kiri 42%, kanan 58% full-height food photo; dark red or charcoal backdrop photo atau strip vertikal di tepi. Hero foreground cream/black text, headline besar “Udon hangat, dibuat sepenuh hati.” atau nama dish sebagai slide title. Selector menu di bawah hero, bukan meniru navigasi Nami. Food photo besar dengan breathing space, satu CTA utama + satu secondary. Optional minimal steam parallax via CSS opacity, no fake video.
### Craft story
Tiga kartu/chapters atau horizontal strip yang memperkenalkan handmade udon, broth, tempura. One visual per idea. Parallax subtle di gambar, bukan setiap text.
### Builder
Backdrop warm cream dengan accent deep red; pale ceramics center preview di panel besar dan subtle grain. Desktop 25/50/25 column (base / preview / sides) atau 2-column preview+controls. Side cards horizontal thumbnail + name + checkbox; preview menggunakan gambar bowl yang benar atau konseptual berlabel. Tempura di side tray, tidak overlap menu utama secara tidak masuk akal. Summary bar di bawah; no Nami wood-square/blue/red symmetrical copy. Mobile center preview, tabs base/extras, grid/tap toggles; no tiny drag targets.
### Featured menu & catalogue
Gunakan 3 hero-style featured dishes dengan image crop, nama, satu kalimat deskripsi, CTA. Grid item lebih pendek, filters sticky optional tanpa scroll trap. Foto rasio konsisten 4:3, alt sesuai dish. Jangan counterfeit dish photo sebagai foto resmi.
### Visit & app
Gambar restoran yang memiliki izin atau ilustrasi original, beberapa verified outlet, link official. CTA PoinMU di card cream/red. Footer charcoal dan red accent, label unofficial.
### Texture/ornament
Grain halus CSS (static texture low opacity) atau imagegen original; motif wave/udon lines sendiri, stempel abstrak, paper edge minimal. Hindari terlalu banyak kanji/ornamen yang tidak bermakna. No copied scenic illustration from video. 
## UI states
Hover: slight lift 2–4px or contrast. Selection: outline + check + text. Focus: outline 3px with offset. Disabled: explicit reason where relevant. Loading: skeleton aspect ratio. Empty: concise message + usable CTA. Error: recover action. Toast: aria-live polite, dismissable, not sole feedback.
## Responsive specs
360/390px: single column hero, header nav hidden, 2-col toppings when possible, bag full-screen sheet; no arbitrary hero height. 768px: grid 2 col; 1024+ builder 3 col. Use clamp/minmax and avoid fixed pixel width for body. Main content min-width:0. Verify keyboard safe scroll and large 200% text zoom.
