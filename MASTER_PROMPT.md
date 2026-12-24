# MASTER PROMPT — Paste ke Antigravity IDE

You are a senior creative frontend engineer, UI/UX designer, interaction designer, and QA engineer. Your task is to build an actual responsive, polished, working **unofficial Marugame Udon Indonesia website redesign prototype** from the project folder. Do not just describe a design or give code snippets: inspect the workspace, implement code, run the app, iterate from actual rendered results, and deliver working source.

## Context and references
- Local reference video in this folder: `ssstik.io_1798113589639.mp4` (32.23 seconds). Analyze the visual choreography and user interactions; **do not use the video, music, screenshots, Nami branding, illustrations or existing interface as production assets**.
- Official content source: https://www.marugameudon.co.id/ (menu, brand information, store locations, promotions, official app). Use verified facts from provided dataset and source pages. The reference video is only for interaction inspiration, NOT content. Do not include ramen names, pork/chashu, Nami pricing, or copied page visuals.
- This is an independent concept for a portfolio, not an official site or redesign of live production; clearly label this. Do not impersonate the brand or make a pixel-perfect clone of the reference. Build an original contemporary Japanese editorial identity using warm ivory, deep red and charcoal, original linework and food photography.
- Read every provided file first: AGENTS.md, PRD.md, VIDEO_ANALYSIS.md, DESIGN_SYSTEM.md, MOTION_SPEC.md, TECH_SPEC.md, CONTENT_AND_ASSETS.md, menu-data.json, QA_CHECKLIST.md, FOLLOWUP_PROMPTS.md. The README describes assets and setup. Use these as source of truth; if discrepancies, prioritize explicit user instructions, factual menu data and PRD, then design specifications.

## Goal
Create an immersive restaurant experience: a cinematic editorial hero with animated menu switching, native scroll-based storytelling, a powerful interactive udon builder (drag + tap + keyboard), responsive interactive menu, local demo order bag, store info, promotions and PoinMU entry point. Visual quality should feel bespoke, not a generic template or generic SaaS interface. The best visual focus is actual food, not excessive decorative UI.

## Before coding
1. Inspect root and existing code. Preserve reference video, docs, user files. If no existing app, initialize React + TypeScript + Vite without overwriting existing files. Choose npm and a compatible LTS Node version unless existing project dictates otherwise.
2. Inspect video if you have a local video tool. Otherwise, if FFmpeg is already available, extract sparse visual stills locally (no audio, no internet upload), e.g. create reference-frames then `ffmpeg -i "ssstik.io_1798113589639.mp4" -vf "fps=1/2,scale=960:-1" -an "reference-frames/frame-%03d.jpg"`. Treat them as analysis only, gitignore them. If tools cannot inspect video, use supplied VIDEO_ANALYSIS.md timeline and explicitly note the limit. Never claim to have inspected inaccessible frames.
3. Review official links and menu-data.json. Treat it as a verified starting subset (not exhaustive). Never fabricate current prices, outlet hours, promos, inventory, or official customization. Default missing prices to null. 
4. Give a short implementation plan and file map, then proceed automatically with code; ask only if genuinely blocked.

## Implementation requirements
- Build React + TS with clean component boundaries, local state/reducer, data-driven catalogue, CSS tokens, responsive layouts. Tailwind/CSS Modules or standard CSS is acceptable. Use GSAP ScrollTrigger for one or two meaningful scroll sequences; use dnd-kit for pointer/keyboard or an equivalent robust interaction. Use CSS or a lightweight local animation library for transitions; avoid double animation controllers.
- Hero: 3 verified options (Niku Udon, Beef Curry Udon, Spicy Tori Baitan Udon), giant food photo, confident editorial heading, CTAs to Menu/Builder, controls switch slides manually, optional autoplay only if accessible. Original composition distinct from Nami.
- Craft section: visually communicate freshly handmade udon, broth, tempura without invented factual details.
- Builder: central realistic bowl/side tray, choose valid base, select Ebi Tempura, Chicken Katsu, Nori Tempura, Kakiage Tempura, Chikuwa as companions. Show selections instantly via preview & checkmarks. If no transparent cutout, show legitimate tile preview rather than poor overlay. Drop on valid zone adds once; outside cancels. Provide equal click/touch/keyboard support, reset and save. Base change retains sides. Mark builder as a demo, not confirmed official custom ordering. Do not falsely insert arbitrary paid toppings into official meals.
- Bag: actual local cart with count, line items, qty +/- and remove, state persisted via versioned localStorage. Include functional drawer, empty state, focus trap, Escape, restore focus, no checkout simulation that looks real. Button navigates to official app. Default money totals unknown, not Rp0; optional simulated values must be explicitly labeled consistently.
- Menu: 3 featured editorial sections and searchable/filterable menu cards; Udon, Rice, Tempura local dataset, links to remaining official categories. Show content verified from sources. All CTAs work (local action or official link).
- Promotion: link to official current pages rather than stale invented campaigns. Outlet: verified sample locations and official locator; app: PoinMU/official app link; footer contact, disclaimer, official links.
- Visual: use DESIGN_SYSTEM.md palette and typography, crisp editorial hierarchy, large original food images, restrained texture and visual accents. Keep layouts asymmetrical, clean. Generate or use assets ethically; included hero/atlas are AI concepts not official photographs. Label conceptual imagery. Build original artwork, no copyrighted Nami assets, no music. Avoid fake logos and misrepresenting official site.
- Responsive: mobile 360/390, tablet, desktop 1024/1440. Use clamp, flex/grid, container sizing, 44px touch targets. Builder mobile tap controls; do not hide essential buttons. Keep native scroll.
- Accessibility: semantic regions, alt, visible keyboard focus, ARIA state, keyboard navigation, drawer accessibility, reduced motion, contrast. No blocked scroll or hover-only actions.
- Performance: optimize images, aspect ratio, priority hero/lazy lower sections, compositor CSS animation, GSAP cleanup, no video in public or output. Add .gitignore for video, reference frames, node_modules, dist as appropriate. No secrets.
- No payment, account login, data collection, backend order, promo claims, or real integration without permission. Do not deploy publicly; run local dev server.

## Working stages
1. Set up app and data, typography/tokens/components.
2. Build hero, navigation, storytelling, menu, builder, bag, outlet/promo/app/footer.
3. Add visual assets and motion; wire all interactions. Do not leave mock buttons.
4. Test reducer logic; run build, lint, typecheck and relevant tests. Preview at desktop and mobile; inspect screenshots in full size. Correct overlaps, inadequate contrast, scroll jumps, missing assets, mobile usability, state bugs. Repeat build/test after changes.
5. Provide final walkthrough with commands, actual test outcomes, files changed, data provenance, mock limitations and remaining improvements. If browser/screenshot/video tools unavailable, report that limitation plainly, do not claim verification.

## Deliverables
Working source code, lockfile, instructions to start locally, data files, optimized permitted assets, build output if useful, documented verification results. Keep original docs. The site must open in a local browser and be usable even when animation is disabled. Quality and working interaction matter more than adding unnecessary features.

Start now by reading the files and inspecting the project; then implement the website.
