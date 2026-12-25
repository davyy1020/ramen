# QA Report — Marugame Udon Indonesia Redesign Concept (V5)

- **Date**: 25 December 2026
- **Environment**: Windows 11, Node.js v22.19.0, npm 10.9.3, Vite 6.4.6, Chrome DevTools Browser QA
- **Local Production Preview Verified**: `http://localhost:4173`
- **Live GitHub Pages Target**: `https://davyy1020.github.io/ramen/`

## 1. Automated Technical Checks
| Check | Command | Result |
|---|---|---|
| TypeScript | `npm run typecheck` | **PASS** (0 errors) |
| ESLint | `npm run lint` | **PASS** (0 errors, 0 warnings) |
| Unit & Integration Tests | `npm test` (`vitest run`) | **PASS** — 4/4 files, **15/15 tests passed** (`builder.test.ts`, `cart.test.ts`, `menu.test.ts`, `app.test.tsx`) |
| Production Build | `npm run build` (`tsc -b && vite build`) | **PASS** |

## 2. Functional & Interaction Acceptance Results
| Area | Test Performed | Result |
|---|---|---|
| **Hero V5** | Rapid consecutive Next/Prev clicks across Niku Udon, Beef Curry Udon, Spicy Tori Baitan; distinct dish atmospheres; uncluttered layout (no circle stamp/square badge) | **PASS** — 0 vertical scroll displacement, 0 header clipping, 100% synced titles/tabs/bowls |
| **Builder V5 (In-Bowl Assembly)** | Natural Hinoki wood tabletop (`hinoki-tabletop.jpg`), physical 3-phase GSAP flying-ingredient drop animation, all 5 transparent PNG ingredients simultaneously inside inner bowl rim, click-in-bowl removal, base switch preserving toppings | **PASS** — Zero rectangular boxes, all 5 fit cleanly inside bowl rim |
| **Editorial Meal Summary & BagDrawer** | `.v5-summary-spread` renders immutable `<AssembledMeal size="md" />` snapshot; `BagDrawer` renders `76px` `<AssembledMeal size="sm" />` thumbnail, clean inline `Tambahan:` text, qty +/−, remove, Escape close, `localStorage` persistence after reload, zero page shift (`scrollbar-gutter: stable`) | **PASS** |
| **Featured Menu & Catalogue** | 3 distinct dish campaigns (ivory Niku, golden-ochre Curry, vermilion-blush Spicy Tori); collapsed catalogue accurately displays `Menampilkan 6 dari 32 menu cocok (32 total terverifikasi)`; search `"katsu"` returns 3 matches; expand/collapse works | **PASS** |
| **Story, Promo/PoinMU, Outlet & Artistic Footer** | Alternating wide-photo Craft Story, compact 2-column Promo/PoinMU strip, Jakarta outlet filter + official locator link, full-bleed Sanuki wheat + ceramic bowls + vermilion sun Artistic Footer (`footer-wheat-craft-art.jpg`) | **PASS** |

## 3. Multi-Viewport Responsive & Network Verification
Tested in Chrome across **7 viewports**:
- `1920 × 1080` — **PASS** (0 horizontal overflow)
- `1440 × 900` — **PASS** (single-screen Hero & Builder fit, 0 overflow)
- `1366 × 768` — **PASS** (clean above-the-fold Hero, 0 overflow)
- `1024 × 768` — **PASS** (0 overflow)
- `768 × 1024` — **PASS** (single-line nav, 0 overflow)
- `390 × 844` — **PASS** (clean mobile Hero, Builder & Bag sheet, 0 overflow)
- `360 × 800` — **PASS** (clean compact header without brand clipping, 0 overflow)

- **Console Errors**: `0`
- **Network 404s**: `0` (all 29 assets returned `200`/`304`)

## 4. Known Minor Limitations
- Local outlet examples are verified Jakarta locations only; nationwide outlet search and live official pricing/ordering are routed to `https://www.marugameudon.co.id/`.
- Automated Lighthouse CLI and Playwright E2E packages are not installed in this workspace; browser QA was performed directly in Chrome via DevTools.

## 5. V6–V7 Motion Continuity & Visual Realism Addendum
- **Hero V7 (`1440×900`, `1366×768`)**: **PASS** — Compact single-row tabs (`01 Niku`, `02 Beef Curry`, `03 Spicy Tori`), tight eyebrow-to-headline rhythm, overlapping outgoing/incoming headlines (never blank), utensil-driven clip-path reveal, subtle rising bowl steam, and `scrollY = 0`.
- **Reverse-Scroll Topping Bleed Fix**: **PASS** — Isolated stacking contexts (`isolation: isolate`) + complementary clip-path masks on both Builder and Hero layers keep all 5 customized toppings strictly on the Builder side of the vertical chopsticks sweep during forward and reverse scroll; Hero renders pure featured dishes at `scrollY = 0` while Builder retains all 5 toppings.
- **Matte-Choked Transparent PNGs & Natural Culinary Plating**: **PASS** — 2-pixel inward matte-choke + dark-edge color decontamination eliminated white edge halos; asymmetrical coordinates + individualized directional contact shadows (`src/data/bowlLayout.ts`) create natural plated depth.
- **Summary Modal Zero Ghosting**: **PASS** — Underlying builder bowl hides cleanly while `.v6-summary-stage` is open over a grounded warm scrim; Escape restores builder state.
- **Tempura Craft Story Photo & Vivid Artistic Footer**: **PASS** — Dedicated `crispy-tempura-editorial.jpg` (`200 OK`) in Chapter 03; brightened Footer panorama (`opacity: 0.96` with directional top scrim) showcases golden Sanuki wheat, stoneware bowls, and vermilion sun with crisp link legibility.
- **Responsive (`1920`, `1440`, `1366`, `390`, `360`)**: **PASS** — 0 console errors, 0 network 404s, 0 horizontal overflow.

## 6. V11 Authentic Japanese Brand Experience & Art Direction Addendum
- **Build, Lint, Typecheck & Tests**:
  - `npm run typecheck`: **PASS** (0 errors)
  - `npm run lint`: **PASS** (0 errors, 0 warnings)
  - `npm test` (`vitest run`): **PASS** — 4/4 files, **15/15 tests passed**, 0 unhandled errors (`ScrollTrigger.killAll()` cleanup added in `src/tests/setup.ts`)
  - `npm run build`: **PASS** (`dist/assets/index-9Fz8dE7W.js` & `dist/assets/index-Mf2wnLCN.css`)
- **Master Blue-and-White Ceramic Bowl (`MasterCeramicRim.tsx` + `OverheadBowl.tsx`)**: **PASS** — Single reusable glazed white ceramic rim with cobalt-blue (`#183665`) brush motifs and warm caramel lip used consistently across Hero, Hero 4-phase GSAP dish transitions, Scroll handoff, Builder, Meal Summary, and BagDrawer; interior-only `clip-path` masking eliminates rim splitting.
- **Vermilion Red Hero V11 (`HeroShowcase.tsx`)**: **PASS** — Rich vermilion red (`#B71926`/`#790F18`) backdrop with ivory Enso brush circle, subtle crimson wheat stalks, golden udon hairlines, and 5 featured dishes (`Niku Udon`, `Beef Curry Udon`, `Spicy Tori Baitan`, `Beef Mala Udon`, `Katsu Curry Udon`); all 5 tabs sit on ONE single horizontal row at `1440×900` and `1366×768`; 0 vertical scroll displacement during switching.
- **Red-to-Hinoki-Wood Scroll Handoff (`ScrollBowlTransition.tsx`)**: **PASS** — Continuous diagonal rotating master ceramic bowl handoff from Hero into Builder with zero reverse-scroll topping bleed.
- **Full-Width Seamless Hinoki Dining Table Builder (`UdonBuilder.tsx` + `TempuraServingPlate.tsx`)**: **PASS** — 3-zone desktop dining table (`33%` left controls | `43%` center master bowl | `24%` right indigo wheat napkin, physical white glazed ceramic tempura plate, horizontal chopsticks on ceramic rest), 4 editorial tabs (`Tempura`, `Topping`, `Garnish`, `Saus` — 18 interactive ingredients), dual droppable targets (`udon-bowl` vs `tempura-plate`), physical GSAP flight animation, and clean `Nori Tempura` thumbnail alignment verified at `1440×900` and `390×844`.
- **Saved Meal Summary (`MealSummaryModal.tsx`) & Bag Persistence**: **PASS** — Displays both assembled blue-and-white ceramic bowl and physical white ceramic tempura plate side-by-side with `localStorage` persistence.
- **Sunset Restaurant Footer (`Footer.tsx`)**: **PASS** — Warm sunset atmospheric gradient, blank indigo/vermilion noren curtains, and crisp ivory navigation links.
- **Multi-Viewport Chrome Verification (`1920×1080`, `1440×900`, `1366×768`, `390×844`, `360×800`)**: **PASS** — 0 console errors, 0 network 404s, 0 horizontal overflow.
- **Asset Limitation (Documented in `ASSET_MANIFEST.md`)**: Image generation service (`gemini-nano-banana-3`) returned `HTTP 503 UNAVAILABLE` during V11 execution; resolved honestly via modular layered ceramic/plate/garnish components over existing photorealistic overhead udon interiors and matte-choked transparent PNG cutouts.
