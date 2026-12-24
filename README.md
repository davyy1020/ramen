# Marugame Udon Indonesia — Creative Website Redesign
**AI Coding Handoff Kit | v1.0 | 24 Desember 2026**

Paket instruksi siap digunakan di Antigravity IDE (atau coding agent lain). Ini proyek redesign independen/nonresmi untuk belajar atau portofolio, bukan situs produksi perusahaan. Inspirasi interaksi berasal dari video Nami Ramen yang sudah berada di folder proyek; konten menu berasal dari situs Marugame Udon Indonesia.

## Quick start (Windows + Antigravity)
1. Ekstrak ZIP ini ke folder proyek **ramen** yang sudah berisi `ssstik.io_1798113589639.mp4`. Pastikan file-file Markdown berada di root folder tersebut, bukan di folder bertingkat yang sulit ditemukan.
2. Buka folder **ramen** di Antigravity IDE. Pastikan coding agent dapat melihat folder dan video. Jangan upload video ke hosting publik.
3. Buka **MASTER_PROMPT.md**, salin seluruh isinya ke chat AI agent. Jika ada fitur attach/context, tambahkan video dan file PRD.
4. Minta agent membaca **AGENTS.md** dan semua dokumen, memeriksa file yang sudah ada, lalu mulai implementasi. Jangan menjalankan perintah kedua sebelum agent menyelesaikan tahap pertama.
5. Jika agent tidak bisa membaca video secara langsung, ikuti langkah fallback di MASTER_PROMPT.md. Analisis frame yang dicatat pada VIDEO_ANALYSIS.md sudah dapat dipakai.
6. Jalankan preview lokal (agent akan menyiapkan instruksinya) dan gunakan QA_CHECKLIST.md sebelum menerima hasil.

## Struktur paket
- AGENTS.md — instruksi tetap untuk agent, batasan dan aturan kerja.
- PRD.md — tujuan, scope, user flow, fitur, kebutuhan fungsional, acceptance criteria.
- VIDEO_ANALYSIS.md — hasil pemeriksaan video per waktu dan adaptasi fitur.
- DESIGN_SYSTEM.md — arah art direction, layout, typography, warna, responsive.
- MOTION_SPEC.md — motion choreography dan drag-and-drop.
- TECH_SPEC.md — stack, arsitektur, model data, state, struktur file.
- CONTENT_AND_ASSETS.md — konten resmi yang diverifikasi, panduan aset, sumber.
- menu-data.json — dataset awal menu terverifikasi, tanpa harga palsu.
- QA_CHECKLIST.md — pengujian visual, interaksi, performance, aksesibilitas.
- MASTER_PROMPT.md — prompt utama lengkap untuk coding agent.
- FOLLOWUP_PROMPTS.md — prompt audit dan revisi per tahap.
- assets/udon-hero-concept.png — gambar konseptual AI untuk visual hero (bukan foto resmi menu).
- assets/ingredient-atlas-concept.png — gambar konseptual AI berupa 6 objek untuk prototipe; periksa crop dan kualitas sebelum dipakai.

## Prioritas
P0: hero premium, navigasi, animated food showcase, menu, udon builder, bag/summary, mobile, aksesibilitas.
P1: informasi brand, promosi (tautan resmi), pencarian outlet, informasi PoinMU, polish motion.
P2: backend pemesanan nyata, harga resmi per outlet, login, loyalty API, integrasi pembayaran — **jangan diimplementasikan tanpa sumber data, izin, dan API resmi**.

## Prinsip utama
Rasa pengalaman referensi, bukan salinan tampilan Nami. Jangan memakai aset/ilustrasi/logo Nami atau nama makanan ramen dari referensi. Jangan memakai audio TikTok; video hanya untuk analisis internal. Hindari mengklaim website ini resmi, halal secara otomatis tanpa verifikasi sertifikasi, atau fitur builder tersedia di outlet. Semua data dinamis harus diverifikasi.

---

## Development

Prototipe dibangun menggunakan **React 19 + TypeScript + Vite 6**, dengan self-hosted fonts (`@fontsource/fraunces`, `@fontsource/plus-jakarta-sans`), `@dnd-kit/core` (drag-and-drop + keyboard/touch builder), `gsap` (`ScrollTrigger` dengan `gsap.matchMedia`), `lucide-react`, dan `Vitest` + Testing Library.

### Menjalankan Secara Lokal
```powershell
npm install
npm run dev
```
Buka URL lokal yang ditampilkan Vite (default `http://localhost:5173`).

### Pengujian & Validasi
```powershell
npm run typecheck
npm run lint
npm test
npm run build
```

### Catatan Aset & Data
- `ssstik.io_1798113589639.mp4` hanya digunakan sebagai referensi analisis interaksi lokal dan dikecualikan dari bundle produksi maupun Git (`.gitignore`).
- Seluruh foto makanan di `public/images/` merupakan visual konseptual AI (termasuk `assets/udon-hero-concept.png` dan `assets/ingredient-atlas-concept.png` dari kit ini serta visual konseptual tambahan untuk Beef Curry Udon, Spicy Tori Baitan Udon, tempura pendamping, craft story, dan suasana outlet), bukan foto produk resmi Marugame Udon.
- Dataset menu bersumber dari `menu-data.json` (verifikasi 24 Desember 2026) dengan `priceIdr: null` (harga resmi tidak difabrikasi; pengunjung diarahkan ke aplikasi/situs resmi Marugame Udon Indonesia).
