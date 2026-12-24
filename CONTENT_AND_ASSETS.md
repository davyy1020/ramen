# Content, data sources, and visual asset production

## Content source
Checked 24 December 2026. Official website publicly states menu categories Udon, Rice, Kids Menu, Tempura, Bento Box, Extra order, Dessert, Drinks. Menus in menu-data.json are verified examples, not exhaustive. No prices displayed on inspected official menu pages. Recheck if updating live data.
- Home: https://www.marugameudon.co.id/
- Udon: https://www.marugameudon.co.id/menus/
- Rice: https://www.marugameudon.co.id/menus/27/rice/
- Tempura: https://www.marugameudon.co.id/menus/26/tempura/
- About: https://www.marugameudon.co.id/about-us/
- Outlet: https://www.marugameudon.co.id/stores/
- Promo: https://www.marugameudon.co.id/promotions/
- App: https://www.marugameudon.co.id/app/

Use facts, paraphrase descriptions, not copied marketing prose. Example headings/copy original:
- Hero: “Hangatnya udon, dari suapan pertama.” / “Nikmati udon dan tempura dengan cita rasa Jepang.”
- Craft: “Dari adonan ke mangkuk.” / “Kenali udon, kuah, dan pendamping favoritmu.”
- Builder: “Rakit udonmu.” / “Pilih hidangan utama serta pendamping. Simpan kombinasi sebagai inspirasi pesanan.”
- Menu: “Temukan rasamu.” / “Udon, nasi, tempura, dan pilihan lainnya.”
- Visit: “Temukan Marugame terdekat.” / “Periksa lokasi dan informasi terkini melalui halaman outlet resmi.”
- Membership: “Kumpulkan PoinMU.” / “Lihat program loyalitas, kupon, dan fitur pemesanan pada aplikasi resmi.”
- Bag: “Kombinasi tersimpan (demo). Harga dan ketersediaan mengikuti outlet/aplikasi resmi.”
- Disclaimer: “Konsep redesign independen untuk portofolio. Bukan situs resmi Marugame Udon.”

## Example verified outlet records
Grand Indonesia — West Mall, Lt. 3A, Unit 21A, 22 & 22A, Jl. MH Thamrin No.1, Jakarta Pusat.
Gandaria City — Lt. UG, Unit MU 16–17, Jl. K.H. M. Syafii Hadzami No.8, Jakarta.
Pondok Indah Mall 2 — Lt.3, Unit 350–351, Jl. Metro Pondok Indah Blok 3B, Jakarta.
Blok M Plaza — Jl. Bulungan No.78, LG No.09–12, Jakarta Selatan.
Source store official page, recheck exact addresses and hours before production. No invented timings. Add more via official links.
Hotline: +62 811 3453 345. PoinMU and app-exclusive coupons referenced by official website.

## Asset plan (priority)
| Asset | Need | Source |
|---|---|---|
| Hero Niku-inspired | 1 dramatic high-res image | included AI concept, not official photo |
| Hero Beef Curry / Spicy Tori | 2 polished dish visuals | official permitted imagery or distinct generated concept |
| Base bowls | 3–4 photos consistent perspective | official permitted or generated cutouts |
| Side/extras | Ebi, Katsu, Nori, Kakiage, Chikuwa | permitted photos or original cutouts |
| Menu catalogue | all displayed items | verified authentic photos when approved, fallback category photo clearly illustrative |
| Craft story | noodles, dashi, tempura | original photo/illustration |
| Restaurant | visual depicting location/atmosphere | only authorized actual outlet photo or label illustration |
| Pattern/grain | subtle light texture | original low-weight CSS or generated |
| Wordmark | plain text “Marugame Udon” | brand name for reference, no fake official logo |
No direct Nami screenshots, logos, illustrations, wave art or fish graphics. Avoid random food AI images mislabeled as exact products. No pork ingredients. No TikTok soundtrack or embedded video.

## Included assets
- assets/udon-hero-concept.png — generated studio photo inspired by udon, beef, scallions, egg. It is not an official Niku Udon product photo. Treat as hero atmosphere/concept, label if presented as named dish image.
- assets/ingredient-atlas-concept.png — generated 3×2 photo atlas; intended cells: plain udon, beef slices, ebi tempura, egg, scallions, katsu. Verify visual positions before use. Background is cream, not transparent; use as thumbnail grid (CSS background-position with background-size: 300% 200%) or create separately licensed transparent PNG assets for overlay. Egg/beef/scallion are illustrative add-ons unless confirmed. Do not imply this atlas depicts official menu products.
- All generated images can be copied into public/images after optimization; preserve originals in reference folder. Optimize to WebP/AVIF with reputable tool/editor, retain source metadata and alt text. 
- If asset is illustrative add a short label (not every image needs a large badge, but context makes clear). Source official menu photo links may be found by agent via publicly visible product image attributes, subject to rights/permission. Avoid hotlink dependence; do not bypass access. 

## Image generation prompts (use only if available; do not claim official)
### Hero alternatives
“Premium Japanese udon restaurant editorial photography, large handmade thick white udon noodles in a dark ceramic bowl, thin sliced beef in amber dashi [or Japanese curry and sliced beef / chicken broth with spicy chicken and mushrooms as appropriate], three-quarter top-down camera, carefully styled, dramatic soft light, deep red-brown setting, clean background, realistic culinary textures, no logos no text, no pork, 4:3 or 3:2 composition, food centered with enough negative space for layout. Original photo concept.”
### Builder base
“Exactly overhead photograph of a single ceramic dish containing thick white udon noodles and amber dashi, bowl centered, full rim included, no other items, transparent background, consistent scale, realistic restaurant food photo. No text/logo.” Generate variants for curry/tori, preserve bowl scale/perspective.
### Tempura assets
“Single isolated realistic piece(s) of [Ebi Tempura / Chicken Katsu / Nori Tempura / Kakiage Tempura / Chikuwa], overhead camera matching main food preview, crisp detail, transparent background, natural soft light, no plate/side garnish/text/logo. Original illustrative photography.” For tray, a cream background tile is acceptable if alpha unavailable.
### Craft scene
“Hands of a Japanese noodle cook shaping thick udon dough on a clean wooden workbench, close-up, flour dust, authentic culinary atmosphere, warm natural light, original editorial photograph, no logo, no face needed, no text.”
### Texture
“Subtle ivory washi paper fiber texture, seamless or tileable, restrained warm tone, minimal contrast, no text, no illustration from existing reference.”
### Footer illustration
“Original minimalist ink line pattern of looping udon noodles and ceramic bowl rim on warm ivory paper, vermilion accents, modern Japanese-inspired graphic, no text, no Fuji/wave scene, no existing artwork reproduction.”

## Asset quality
Check food plausibility, bowl edges/cutout fringe, ingredient consistency, no distorted chopsticks, no random letters, no pork, no copied Nami. Verify at desktop and 390px. If image fails, render CSS placeholder with dish name/photo unavailable. Do not use external random placeholder websites in final production.
