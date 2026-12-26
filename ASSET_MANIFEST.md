# Asset Manifest — Marugame Udon Indonesia Redesign Concept (V5)

All visual assets in `public/images/` are **original conceptual AI culinary visuals** or **original generated editorial artwork**, explicitly labeled as conceptual in the UI. Zero official Marugame product photography, zero copyrighted Nami Ramen assets, zero reference video frames, and zero audio files are shipped in `public/` or `dist/`.

| Asset Path (`public/images/...`) | Purpose | Perspective / Format | Origin & Processing |
|---|---|---|---|
| `hero/niku-udon-overhead.jpg` | Hero Slide 01, Builder Base (`niku`), Featured Dish 01 | 90° Overhead 1:1 JPEG | Original conceptual AI studio render |
| `hero/beef-curry-overhead.jpg` | Hero Slide 02, Builder Base (`beef-curry`), Featured Dish 02 | 90° Overhead 1:1 JPEG | Original conceptual AI studio render |
| `hero/spicy-tori-overhead.jpg` | Hero Slide 03, Featured Dish 03 | 90° Overhead 1:1 JPEG | Original conceptual AI studio render |
| `hero/kake-udon-overhead.jpg` | Builder Base (`kake`), Dashi Udon catalogue | 90° Overhead 1:1 JPEG | Original conceptual AI studio render |
| `hero/tori-baitan-overhead.jpg` | Builder Base (`tori-baitan`) | 90° Overhead 1:1 JPEG | Original conceptual AI studio render |
| `hero/chicken-katsu-curry-overhead.jpg` | Catalogue (`chicken-katsu-curry`) | 90° Overhead 1:1 JPEG | Original conceptual AI studio render |
| `hero/niku-udon-concept.png` | Craft Story Chapter 02 | 3/4 Editorial PNG | Included kit conceptual asset (`assets/udon-hero-concept.png`) |
| `hero/beef-curry-udon.jpg` | Craft Story Chapter 03 | 3/4 Editorial JPEG | Original conceptual AI studio render |
| `hero/spicy-tori-baitan-udon.jpg` | Secondary visual backup | 3/4 Editorial JPEG | Original conceptual AI studio render |
| `ingredients/ebi-tempura.png` | Builder / AssembledMeal / Catalogue | 90° Overhead 32-bit Transparent PNG | Extracted & de-fringed (alpha erosion + RGB edge decontamination) from kit atlas |
| `ingredients/chicken-katsu.png` | Builder / AssembledMeal / Catalogue | 90° Overhead 32-bit Transparent PNG | Extracted & de-fringed from kit atlas |
| `ingredients/nori-tempura.png` | Builder / AssembledMeal / Catalogue | 90° Overhead 32-bit Transparent PNG | Extracted, shadow-cleaned & de-fringed from original conceptual atlas |
| `ingredients/kakiage-tempura.png` | Builder / AssembledMeal / Catalogue | 90° Overhead 32-bit Transparent PNG | Extracted, shadow-cleaned & de-fringed from original conceptual atlas |
| `ingredients/chikuwa.png` | Builder / AssembledMeal / Catalogue | 90° Overhead 32-bit Transparent PNG | Extracted, matte-choked & de-fringed from original conceptual atlas |
| `ingredients/beef-sukiyaki.png` | Builder Demo Garnish (`demo-beef-sukiyaki`) | 90° Overhead 32-bit Transparent PNG | Extracted & matte-choked from kit atlas (labeled illustrative demo garnish) |
| `ingredients/soft-egg.png` | Builder Demo Garnish (`demo-soft-egg`) | 90° Overhead 32-bit Transparent PNG | Extracted & matte-choked from kit atlas (labeled illustrative demo garnish) |
| `ingredients/negi-scallions.png` | Builder Demo Garnish (`demo-negi`) | 90° Overhead 32-bit Transparent PNG | Extracted & matte-choked from kit atlas (labeled illustrative demo garnish) |
| `texture/washi-editorial-bg.jpg` | Hero atmospheric backdrop | 16:9 Editorial Illustration JPEG | Original Japanese sumi-e bamboo, mist, & vermilion sun on washi paper |
| `texture/hinoki-tabletop.jpg` | Interactive Builder dining tabletop | 90° Overhead 16:9 Studio JPEG | Original natural Japanese Hinoki cypress wood planks photograph |
| `texture/footer-wheat-craft-art.jpg` | Artistic Footer full-bleed panorama | 16:9 Editorial Woodblock JPEG | Original Sanuki wheat stalks, stoneware bowls, steam & vermilion sun on charcoal paper |
| `craft/handmade-udon.jpg` | Craft Story Chapter 01 | 4:3 Editorial JPEG | Original conceptual handmade udon dough photography |
| `craft/crispy-tempura-editorial.jpg` | Craft Story Chapter 03 (Tempura) | 4:3 Editorial JPEG | Original conceptual warm editorial tempura assortment photography |
| `craft/outlet-atmosphere.jpg` | Outlet Section 50/50 split | 16:9 Architectural JPEG | Original conceptual Japanese open-kitchen interior |
| `menu/rice-donburi-concept.jpg` | Rice category catalogue | 4:3 Editorial JPEG | Original conceptual Japanese donburi photography |

## Excluded Private Assets (`.gitignore`)
- `ssstik.io_1798113589639.mp4` (private local interaction reference only — never bundled or pushed)
- `marugame-redesign-showcase.mp4` (local review recording — excluded)
- `Marugame_Udon_AI_Kit.zip`, `marugame-ai-kit/` (excluded)

## V11 Asset Generation Status & Transparent Disclosure
- During the V11 pass, `gemini-nano-banana-3` returned **HTTP 503 UNAVAILABLE** (*"No capacity available on the server"*) for new image-generation requests.
- Rather than shipping incomplete placeholders or static screenshots of the concept mockups, V11 implements:
  - **`MasterCeramicRim.tsx`**: One reusable vector/glaze blue-and-white Japanese ceramic bowl rim (cobalt blue intersecting double-line & crescent brush motifs + warm caramel stoneware rim) framing our existing photorealistic Sanuki udon & broth interiors across all 5 Hero dishes, Scroll Handoff, Builder, Meal Summary, and BagDrawer with 100% identical geometry and zero rim split.
  - **`TempuraServingPlate.tsx`**: Physical oval white glazed ceramic tempura plate with caramel rim + folded tempura parchment liner (`tenpira-gami`) holding our 5 matte-choked transparent PNG tempura cutouts.
  - **`IngredientVisual.tsx`**: Uses all 8 matte-choked transparent PNG cutouts (`ebi-tempura`, `chicken-katsu`, `nori-tempura`, `kakiage-tempura`, `chikuwa`, `beef-sukiyaki`, `soft-egg`, `negi-scallions`) plus layered organic SVG garnish & sauce-drizzle visuals (`Tenkasu`, `Wakame`, `Bawang Sukiyaki`, `Wijen Sangrai`, `Bubuk Cabai`, `Nori Iris`, `Spicy Mayo`, `Tartar Mayo`, `Abura Sauce`, `Rayu Chili Oil`) clearly labeled as unofficial visual simulations.
  - **Missing photorealistic PNGs (blocked by 503)**: Dedicated photographic cutouts for `Spicy Chicken`, `Teriyaki Chicken`, `Chikuwa Cheese`, `Beef Croquette`, `Skewered Tofu Roll`, `Tori Chili Tempura`, `Satsuma Butter`, and a fresh photographic sunset restaurant exterior can be swapped directly into `public/images/ingredients/` and `public/images/texture/` once image-generation capacity returns.

## V12 Asset Calibration, 96×96 Masks & Honest Visual Status
- **Image Generation Service Check (25 Dec 2026)**: Retested `gemini-nano-banana-3` for a dedicated `Beef Mala Udon` overhead bowl; server returned `HTTP 503 UNAVAILABLE` (*"No capacity available"*).
- **Zero Fake/Reused Food Photography Policy**:
  - Removed the V11 red-tinted `Niku Udon` glaze hack completely (`.v11-mala-broth-glaze` deleted). Hero Slide 04 now showcases our genuine, unique overhead studio render `hero/tori-baitan-overhead.jpg` (`Tori Baitan Udon`), so all 5 Hero dishes have 100% distinct, neutral-lit overhead photography.
  - Catalogue items without dedicated photos (`Beef Mala Udon`, `Beef Croquette`, `Chikuwa Cheese`, `Skewered Tofu Roll`, `Tori Chili Tempura`, `Satsuma Butter`, non-photographed Rice/Udon variants) render an honest typographic editorial tile referencing the official site instead of reusing `Kakiage` or `Niku` imagery.
- **Individual Per-Dish Bowl Calibration (`OverheadBowl.tsx`)**: Measured actual dark stoneware inner radii across all 6 `1024×1024` overhead photographs (`niku: 2.18`, `beef-curry: 2.13`, `spicy-tori-baitan: 2.04`, `tori-baitan: 2.14`, `chicken-katsu-curry: 1.98`, `kake: 1.98` with exact `%` center offsets) so zero legacy dark bowl rim leaks inside the master blue-and-white ceramic bowl across Hero, Builder, Menu, Summary, and Simpanan.
- **Build-Time 96×96 Alpha Occupancy Masks (`scripts/generate-ingredient-masks.cjs` → `src/data/ingredientMasks.ts`)**: Precomputes exact binary occupancy grids for all 18 builder ingredients (8 matte-choked overhead PNGs + 10 upgraded organic/sauce visuals) used by `resolveMealLayout()` to verify ≥85% visible opaque area on every primary object.
