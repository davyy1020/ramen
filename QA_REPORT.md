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

## 7. V12 "Dari dapur ke meja" — Complete Quality Revision Addendum
- **Automated Verification (Post-QA-Fixes Build)**:
  - `npm run typecheck`: **PASS** (0 errors)
  - `npm run lint`: **PASS** (0 errors, 0 warnings)
  - `npm test` (`vitest run`): **PASS** — 5/5 files, **18/18 tests passed** (including `src/tests/layout.test.ts` verifying ≥85% exact 96×96 alpha silhouette visibility across 0, 1, 2, 5, 8, and all 18 ingredients on all 4 bases in forward & reversed order, 5 unique Hero photos, and `src/tests/app.test.tsx` verifying Hero→Builder CTA sync, dual plates, dipping sauce cups, `Pilihanmu`, undoable reset, menu search/filter, and nationwide outlet CTA).
  - `npm run build`: **PASS** (`dist/assets/index-PgYecqHx.js`, `dist/assets/index-D_AT1jOw.css`)
- **P0 & P1 Resolved**:
  - **Deterministic Layout Engine & 96×96 Masks (`resolveMealLayout`)**: Beef Sukiyaki left vs Ajitama right (zero overlap), 2 adjacent porcelain tempura serving plates (`3+2`) for 4–5 tempuras, 3 named ceramic `kozara` dipping cups for thick sauces (`Spicy Mayo`, `Tartar Mayo`, `Abura Sauce`), translucent broth-clipped `Rayu Chili Oil` droplets, and strict 3-layer `.ingredient-anchor` / `.ingredient-pose` / `.ingredient-motion` DOM separation eliminating GSAP double-centering drift.
  - **Hero→Builder Sync & Art Direction**: 5 genuinely distinct un-tinted overhead bowls (`Niku`, `Beef Curry`, `Spicy Tori`, `Tori Baitan`, `Katsu Curry` — deleted fake red-washed Niku), individually calibrated per-dish inner-rim crops (`OverheadBowl.tsx`, zero black rim leaks across Hero/Builder/Menu/Summary), restrained 8° 660ms dish turn, 0px-aligned vertical chopstick scroll wipe (`ScrollBowlTransition.tsx`), single ivory-gold udon strand motif, subtle dry-ink brush accent, and single-row compact switcher (`‹ 01 / 05 · Niku ›`) below 1180px.
  - **Builder UX, Mobile & Overflow-Safe Modal**: Cross-category `Pilihanmu (n)` drawer, undoable Reset & Preset, full Indonesian `@dnd-kit` announcements, mobile sticky side-by-side Bowl + Plate(s) + Sauce Cups preview + `Perbesar` sheet, overflow-safe `MealSummaryModal` (`max-height: min(680px, calc(100dvh - 32px))` + internal scrolling list), and zero overlapping toast while modal is open.
  - **Post-Round-1 Chrome QA Fixes Implemented**: Fixed desktop 18-item modal height constraint (`grid-template-rows: minmax(0, 1fr)` + `max-height` on right pane), moved desktop nav breakpoint to `> 960px` & restricted floating scroll handoff to desktop `> 960px && scrollY > 12` (fixing `768×1024` navbar/bowl collision and `390×844` empty top preview at `scrollY=0`), tightened `320×568` header brand width, rendered calibrated `<OverheadBowl>` on Udon catalogue cards, tightened circular honest-tile typography, cleared entry banner on manual base selection, removed double `"di"` in ARIA live text, and kept mobile sauce cups on 1 row. *(Post-fix visual re-check skipped per user request to inspect directly on live GitHub Pages.)*

## 8. V14 Unified Photorealistic 3-Bowl Rotating Orbit & Tilt Scroll Addendum
- **Creative Direction Resolution**: Unified visual realism 100% across Hero, Scroll Handoff, Builder, Summary Modal, Simpanan, and Catalogue using the exact same photorealistic Master Blue-and-White Ceramic Bowl (eliminating CGI-vs-photo mismatch and removing Three.js/GLB bundle weight).
- **Build, Lint, Typecheck & Automated Tests**:
  - `npm run typecheck`: **PASS** (0 errors)
  - `npm run lint`: **PASS** (0 errors, 0 warnings)
  - `npm test` (`vitest run`): **PASS** — 6/6 files, **21/21 tests passed** (including `src/tests/orbitMotion.test.tsx` verifying 3-bowl Hero render, flanking-bowl click switch, `Jeda putar` pause/resume, horizontal swipe with vertical scroll lock, and `NorenCurtainOverlay` parting lifecycle)
  - `npm run build`: **PASS** (`dist/assets/index-*.js` ~175 kB gzip, zero external 3D/CDN assets)
- **Chrome Browser QA (`http://localhost:4173/`, Laptop `1536×730` @ 125% scaling & Mobile `390×844`)**:
  - **Console Errors / Warnings**: **0 errors, 0 warnings**, **0 network 404s**.
  - **Non-Overlapping 3-Bowl Rotating Orbit**: Strict positive CSS flex gap (`--v14-orbit-gap`) guarantees clear daylight separation between the dominant spinning center bowl and both clickable flanking bowls across `1536×730`, `1440×900`, `1366×768`, and `390×844` — zero rim collision, zero horizontal overflow.
  - **Laptop-Height-Safe Hero & Watermark**: Inline single-row switcher + `Jeda putar`, tightened 2-line Hero headlines (`Niku Udon`, `Tori Baitan Udon`, `Beef Curry Udon`), and scaled editorial watermarks (`TORI BAITAN UDON`, `BEEF CURRY UDON`) fit cleanly inside `1536×730` without bottom or right-edge clipping.
  - **Reversible Perspective Tilt (`13° → 0°`) + Parting Noren + State Continuity**: Photorealistic bowl smoothly flattens from Hero food-ad perspective to 90° top-down onto the Hinoki table without slicing chopsticks across an unchanged dish, outer-framed noren curtains part cleanly mid-scroll (scrollY-gated so mobile `scrollY=0` stays spotless), untouched Builder base auto-syncs (`Tori Baitan` Hero → `✓ Tori Baitan` Builder), and customized Builder toppings + `Simpanan` stay 100% preserved across round-trip scroll.
- **Remaining Limitations**:
  - Physical iOS Safari and Android Chrome mobile devices were not tested (mobile QA was performed via Chrome DevTools `390×844` emulation).
  - Local outlet examples are Jakarta-focused, prices remain `null` (*"Harga cek di aplikasi resmi"*), and no live checkout or external data submission exists.

## 9. V16 GoMore Studio "Website-Like-A-Movie" Scroll-Choreography Addendum
- **New Cinematic Scroll Modules (100% Unified Photorealistic Assets)**:
  1. `ManifestoScrub.tsx`: Word-by-word scroll-scrubbed editorial culinary manifesto (`opacity 0.16 → 1`).
  2. `AnatomyScrollSection.tsx`: Pinned architectural blueprint split (`min-width: 1024px`) with 3 live scroll-scrubbed counters (`05` lapisan penyajian, `32` menu terverifikasi, `18` pilihan bahan rakit), 5 progressive steps, and photorealistic exploded-to-assembled bowl + transparent PNG ingredient layers (`beef-sukiyaki`, `soft-egg`, `negi-scallions`, `ebi-tempura`, `chicken-katsu`).
  3. `MenuExplorer.tsx`: Upgraded Featured Dishes into **pinned horizontal filmstrip gallery** (`"Enam sajian, satu dapur."` — 6 glossy editorial cards with horizontal scrub + card bowl tilt on desktop, native snap-scroll rail on mobile/reduced-motion) while preserving the 32-item searchable catalogue untouched.
  4. `CraftScrollMovie.tsx`: Replaced `#craft` with a **full-viewport pinned 5-chapter culinary scroll-movie** (`ADONAN 24°C`, `DASHI 88°C`, `KARI 92°C`, `TEMPURA 180°C`, `DAPUR 68°C`), featuring bottom clickable chapter HUD scrubber bar + right-edge vertical culinary temperature telemetry ruler (with vertical editorial card fallback on mobile/reduced-motion).
  5. `OutletSection.tsx` & `Footer.tsx`: Added hairline gradient wipe hover on outlet rows and scroll-rising edge-to-edge architectural `MARUGAME UDON` finale monument wordmark.
- **Smooth Scroll & ScrollTrigger Hygiene**: `useSmoothScroll.ts` refreshes `ScrollTrigger` after `document.fonts.ready`; `gsap.matchMedia()` gates all `pin: true` choreography strictly to `(min-width: 1024px) and (prefers-reduced-motion: no-preference)`; `overflow-x: clip` prevents sticky/pin breakage.

## 10. V17 Opening "Masuk ke Kedai Udon" Scroll-Movie & V16.1 Polish Addendum
- **Opening Kedai Shopfront Movie (`CraftScrollMovie.tsx` promoted to `#home`)**:
  - Opens directly at the Japanese udon kedai entrance beneath indigo & crimson noren curtains (`手 打 麺 処`) with a wooden rod.
  - Scrolling smoothly **parts the noren curtains left/right** while **dollying forward (`scale: 1.0 → 1.22`)** into the open kitchen and cycling briskly (`+=235%` pin) through `01 KEDAI 28°C → 02 ADONAN 24°C → 03 DASHI 88°C → 04 KARI 92°C → 05 TEMPURA 180°C`, with clickable bottom HUD scrubber (`smoothScrollToY` via Lenis), right-edge temperature ruler, and `"Langsung ke Sajian & Rakit ↓"` skip button.
- **All 6 V16.1 Polish Fixes Delivered**:
  1. Disabled CSS `scroll-behavior: smooth` while Lenis is mounted (`html.lenis-active`) and routed HUD chapter clicks + anchor links through Lenis (zero double-easing).
  2. Held every chapter caption solid at `opacity: 1` until `80%` of its segment with stronger directional scrims (fixing dimmed Chapter 01 copy).
  3. Prioritized photorealistic menu items in the default collapsed 6-card `Semua` view (all 32 verified items remain intact when expanded, filtered, or searched).
  4. Updated navbar to 5 pinned-resilient items (`Kedai · Sajian · Rakit Udon · Menu · Outlet`) powered by live `getBoundingClientRect().top` scroll-spy (`useSectionNavigation.ts`).
  5. Tightened pin pacing (`Anatomy` `+=135%`, `CraftScrollMovie` `+=235%`) and added mobile swipe hints on both the Kedai chapter rail and Horizontal Filmstrip.
  6. Raised Hero chopsticks clear of the golden wave, deleted unused `CraftStory.tsx`, and set `priority` on the Builder base bowl image.

## 11. V18 Blender 5.3 Cycles 3D Restaurant Walkthrough (`<canvas>` Scroll-Scrubber) Addendum
- **Asset Generation & Quality Gate**:
  - Built architectural Japanese *machiya* udon restaurant (`scripts/render_kedai_walkthrough.py`): wet dark slate pavers, charred cedar (*yakisugi*) facade & rafters, glowing ribbed *chouchin* lanterns, backlit *shoji* lattice screens, crisp `MARUGAME UDON` signboard & `SANUKI UDON OPEN` easel, animated 3D cloth indigo/crimson *noren* curtains with surface-conforming ivory crests, warm honey *hinoki* counter, wooden bar stools, pendant lamps, hanging *kifuda* plaques, indigo wave *kakejiku* scrolls, ceramic subway tiles, hammered copper noodle boilers with simmering dark broth, bamboo *tebo* strainers, hanging brass ladles, and layered warm rising steam wisps.
  - Iterated lighting from Pass 1 (overexposed) → Pass 2 (moody warm-vs-cool Kyoto blue hour, `AgX - High Contrast`) verified visually on 5 keyframes before full render.
  - Rendered **64 WebP frames (`1280×720`, quality 74, Cycles OPTIX GPU + OptiX denoiser)** into `public/images/kedai-walkthrough/` (**2.78 MB total**, **44.4 KB avg/frame**).
- **Automated Technical Checks**:
  - `npm run typecheck`: **PASS** (0 errors)
  - `npm run lint`: **PASS** (0 errors, 0 warnings)
  - `npm test` (`vitest run`): **PASS** — 6/6 files, **23/23 tests passed**
  - `npm run build`: **PASS** (64/64 WebP frames bundled in `dist/images/kedai-walkthrough/`)
- **Round 1 Chrome QA (`1536×730` & `390×844`) — Initial Findings**:
  - **Console Errors / Warnings**: **0 errors, 0 warnings**
  - **Network Requests**: **177 requests, 0 404s** (all 64 WebP frames loaded cleanly with `200`/`304`)
  - **Horizontal Overflow**: Desktop `scrollWidth 1521 <= 1536` (**PASS**); Mobile `390 <= 390` (**PASS**)
  - **Section Transitions**: `"Langsung ke Sajian & Rakit"` CTA jumped cleanly to `#featured-bowls` (`top = 76.04px`), `#build` flush beneath `#featured-bowls` (`76.07px`, zero overlap).
  - **Defects Identified & Fixed in Pass 2**:
    1. *Caption timeline normalization overlap on HUD tabs* (`02 NOREN` showed `01 KEDAI` ghosting at `0.42`; `03 KONTER` overlapped `02` & `03`): Replaced GSAP normalized timeline caption tweens with exact non-overlapping `computeCaptionState(p, ch)` sync directly inside ScrollTrigger `onUpdate`, and aligned `02 NOREN` jump point to `0.25` (right underneath the parting noren!).
    2. *Desktop contrast pockets over white lantern / copper boiler rim*: Strengthened directional edge scrim + deep warm text-shadow on `.v18-walkthrough-caption`.
    3. *Mobile hero scrim over glowing white lanterns*: Darkened lower `.v17-mobile-kedai-scrim` + added text-shadow and top padding so `MARUGAME UDON` signboard shines cleanly above legible headline text.
    4. *Mobile hero copy mismatch*: Updated mobile description to match horizontal swipe cards (`"Geser kartu di bawah untuk menelusuri kedai dari noren hingga dapur terbuka."`).
- **Remaining Action**:
  - **Local Only (Not Committed/Pushed)**: Ready for user visual inspection on `http://localhost:4173/`. Push to GitHub Pages only upon user approval.

## 12. V19 Full-HD 1080p Sharpness, Zero-Lag Scroll Engine & Anatomy Removal Addendum
- **Sharpness Upgrade (`scripts/render_kedai_walkthrough.py`)**:
  - Replaced `1280×720` (`28` samples, DOF ON, quality 74) with **native `1920×1080` Full HD**, **`dof.use_dof = False`** (edge-to-edge architectural crispness), **`72` frames**, `40` samples, `adaptive_threshold = 0.025`, `OPENIMAGEDENOISE` GPU (`RGB_ALBEDO_NORMAL`, `ACCURATE` prefilter), and `WebP quality = 85` (**8.79 MB total**, **125 KB avg/frame**).
- **Zero-Lag 60fps Scroll Fixes**:
  - Pre-decoded all 72 frames via `createImageBitmap(img)` (GPU texture upload, zero main-thread WebP decode stall during scrub; closes bitmaps on unmount) onto an opaque `2d` canvas (`{ alpha: false }`, `imageSmoothingQuality: 'high'`, DPR capped at `2`).
  - Eliminated ScrollTrigger React re-renders inside `CraftScrollMovie` (`activeChapterRef` + direct DOM class/ARIA updates).
  - Eliminated Lenis + GSAP double-easing lag: Lenis tuned to `duration: 0.68, wheelMultiplier: 1.05` (pauses/resumes without recreating instance); set `scrub: true` across `CraftScrollMovie` (tightened pin `+=185%`), `ManifestoScrub`, and `MenuExplorer` horizontal filmstrip + card bowl tilt.
- **Viewport Clipping Fix (Windows Scrollbar / DPI)**:
  - Computed exact live `window.innerHeight - headerH` height on `.v16-movie-desktop`, replaced `100vw` positioning with `100%`, and increased `.v16-movie-ruler` right inset (`clamp(26px, 3vw, 48px)`) and `.v16-movie-hud` bottom padding (`22px`) so `01 KEDAI..04 DAPUR` and `JARAK` never clip.
- **Removed Redundant `AnatomyScrollSection`**:
  - Deleted `src/components/AnatomyScrollSection.tsx`, removed its mount from `App.tsx`, and deleted unused `.v16-anatomy*` CSS (~340 lines). Flow now goes directly from `UdonBuilder` → `JapaneseMarquee` → `ManifestoScrub` → `MenuExplorer`.
