# Technical Implementation Specification

## Recommended stack (not mandatory)
Vite + React + TypeScript, CSS Modules or Tailwind CSS (choose one plus design tokens), GSAP + ScrollTrigger for scene motion, @dnd-kit/core for builder, Lucide icons (consistent licensed icon library), optional Framer Motion for drawer/layout transitions. LocalStorage for demo bag. Vitest + Testing Library for reducers/components; Playwright E2E if available. Use npm unless existing project uses pnpm/yarn. Do not use an unnecessarily heavy server stack. No original background music.

If existing folder contains project, inspect first and integrate rather than scaffold destructively. If folder has only docs/video, scaffold React TS in same folder *without overwriting docs/video*; if scaffolder refuses nonempty dir, scaffold in temp subdirectory then copy generated files after checking conflicts. Do not run destructive commands. Node LTS version compatible with selected Vite; npm install only from official registry. Record actual versions in README and lockfile.

## Suggested structure
```
ramen/
  ssstik.io_1798113589639.mp4  # private design reference, NOT public
  AGENTS.md
  PRD.md
  MASTER_PROMPT.md
  ...other docs...
  menu-data.json
  assets/                     # reference kit; copy approved optimized assets into public
  public/
    images/
      hero/
      menu/
      ingredients/
      texture/
  src/
    main.tsx
    App.tsx
    styles/
      tokens.css
      global.css
    components/
      Header.tsx
      HeroShowcase.tsx
      CraftStory.tsx
      UdonBuilder.tsx
      BowlPreview.tsx
      IngredientOption.tsx
      MenuExplorer.tsx
      MenuCard.tsx
      BagDrawer.tsx
      Promotions.tsx
      OutletSection.tsx
      Membership.tsx
      Footer.tsx
      Toast.tsx
    data/
      menu.ts
      outlets.ts
    state/
      cart.ts
      builder.ts
      storage.ts
    hooks/
      useReducedMotion.ts
      useSectionNavigation.ts
    utils/
      formatCurrency.ts
    tests/
      builder.test.ts
      cart.test.ts
      menu.test.ts
  .gitignore
  package.json
  package-lock.json
  README.md
```
Keep docs intact; if README conflicts, extend it with “Development” instead of overwrite.

## Typed data model
```ts
type Category = "Udon" | "Rice" | "Tempura" | "Kids Menu" | "Bento Box" | "Extra order" | "Dessert" | "Drinks";
type MenuItem = { id: string; name: string; category: Category; description: string;
  priceIdr: number | null; officialUrl: string; availability: "check_official";
  imagePath?: string; imageSource?: string; imageIsIllustrative?: boolean };
type BuilderSelection = { baseId: string | null; sideIds: string[] };
type CartLine = { id: string; kind: "menu" | "custom"; baseId?: string; menuId?: string;
  sideIds?: string[]; qty: number; demoUnitPriceIdr?: number };
type Cart = { version: 1; lines: CartLine[] };
```
Separate verified facts and demo data. Never store undefined prices as 0. Keep ID stable and slug-based. Use Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}) if displaying simulated price. 
## Reducer behavior
- chooseBase(valid id) updates base only.
- toggleSide(valid id) adds/removes once; unknown id no-op.
- reset resets base (explicit default or null) and sides.
- saveCustom validates base and sides, canonical sorted sideIds for line comparison; identical configuration increments qty or adds new line (document decision); copy array.
- addMenu validates item id; increments existing identical line.
- setQty validates integer ≥1; decrement from 1 via remove or prompt (choose consistent); max 99.
- remove line by id.
- cartCount=sum(qty), not lines.length. 
- If any price null (default), subtotal null and show "Cek harga di aplikasi resmi".
- localStorage key `marugame-concept-cart-v1`; read JSON safely, schema version, item validity, qty validation. Corrupt/unavailable storage fallback empty. Store only line IDs/qty; no personal data.
- Optional demo pricing behind explicit constant `ENABLE_DEMO_PRICING=false` by default. Separate map with invented values explicitly labeled; no mixing with real claims.

## Component responsibility
Header manages nav/bag button; app owns drawer state and global cart; Hero manages selected slide index and prefers reduced motion; UdonBuilder owns selection, accepts cart callback; BowlPreview renders layers purely from selection data; MenuExplorer filters local dataset and renders MenuCard; BagDrawer uses cart and reducer actions; Footer only external links. Avoid global context for state needed in only one section. Use lazy images, proper size/size attrs, priority hero only.

## External links
Official menu https://www.marugameudon.co.id/menus/
Official app/order https://www.marugameudon.co.id/app/
Promotions https://www.marugameudon.co.id/promotions/
Stores https://www.marugameudon.co.id/stores/
Official homepage https://www.marugameudon.co.id/
Use anchor links with rel="noopener noreferrer" for new tab, clear destination text. Check official contact URL from homepage if adding link. No fake contact form, no billing.
## SEO/privacy
Title “Marugame Udon — Redesign Concept”, description indicating unofficial design. Open Graph use original concept image, never imply official site. No tracking, cookies, account fields, or personal data. Add noindex meta for prototype if publicly previewed. 
## Performance
Local optimized WebP/AVIF; hero max roughly 250–450 KB optimized, other photos ≤150–200 KB when possible. Responsive srcset. Explicit widths/heights/aspect-ratio. Defer lower sections. GSAP import only where needed; avoid full 3D. Use preloading carefully. Grain CSS/lightweight static; no full-screen animated noise. Video file and reference frames excluded from Git and dist. Test at slow CPU network if possible.
## Commands (agent adapts to actual package)
npm install
npm run dev
npm run build
npm run lint
npm run typecheck (add tsc --noEmit script)
npm test (configure Vitest)
npm run test:e2e (configure if Playwright available)
If tooling unavailable, record exact error, still perform manual QA and do not claim tests passed.
