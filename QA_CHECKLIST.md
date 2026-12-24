# QA & Acceptance Checklist

Record actual environment, browser/device emulation, date, build and test output. Mark pass/fail/not-tested (not all pass by default).

## Functional
- [ ] Header brand, nav, anchor offsets, mobile open/close, Escape, active state.
- [ ] All hero slides correct name, image, copy; manual controls keyboard/touch; reduced motion.
- [ ] Builder base select, side toggle, drag valid (1 add), outside drop (0 changes), click/tap alternative, keyboard selection, reset.
- [ ] Selected controls and preview match exactly; no duplicate side; no accidental change of previously saved line.
- [ ] Add custom line and direct menu line, count, identical line handling, quantity decrement, remove, empty state.
- [ ] Drawer open/close, backdrop, focus restore, Escape, scroll locking cleaned up.
- [ ] Refresh persists valid local bag; corrupted storage fallback; unknown IDs ignored.
- [ ] Menu filters, search case insensitive, empty results, clear search.
- [ ] Real outbound URLs work; “Order” points to official app page; no pseudo-checkout.
- [ ] Prices unknown properly handled; demo pricing (if enabled) explicitly marked every place.
- [ ] Promo not stale; outlet info checked; not fake official branding.

## Viewport review
- [ ] 1440×900: hero and nav polished, full content, natural scroll, legible menu.
- [ ] 1024×768: shorter viewport; builder panels fit, no chopped controls.
- [ ] 768×1024: tablet, navigation and grids adapt.
- [ ] 390×844: mobile hero, filter, builder and bag; no horizontal overflow.
- [ ] 360×800: smallest target: touch targets ≥44px, no overlaps.
- [ ] Zoom 200%; landscape mobile; check keyboard focus and footer.
Screenshots: top hero, builder empty & selected, bag, menu, outlet/footer on desktop and mobile. Capture through actual local browser if available; never claim visual QA if not viewed. Inspect individual screenshots full size.

## Accessibility
- [ ] Semantic landmarks, unique h1, heading order. Alt text descriptive; decorative motifs hidden.
- [ ] Focus indicators, keyboard-only nav, visible active state, accessible names.
- [ ] Drawer focus trap and body scroll restore. aria-live status for add/remove.
- [ ] Color contrast WCAG AA text/control labels. No info via color alone.
- [ ] prefers-reduced-motion: no parallax/forced scroll/autoplay; all actions work.
- [ ] No hover dependency; buttons and links have correct semantics.

## Performance
- [ ] Build production successful, no TS/lint errors, no runtime warnings or console errors.
- [ ] Image dimensions/aspect ratio set; optimize assets; no video in public/dist.
- [ ] Motion does not cause layout shifts; scroll remains native; GSAP contexts cleanup.
- [ ] Light assets lazy loaded; hero prioritized. Test network/CPU throttle if browser supports.
- [ ] Lighthouse performance/accessibility scores recorded (only if actually tested).

## Unit test cases
Builder: invalid id no-op; select base; add/remove idempotence; cancel drag unchanged; reset; snapshot independent.
Cart: add item, add custom, identical merge, qty bound, remove, count sum, null subtotal, storage parse/version recovery.
Menu: filter category, case-insensitive search, no result, consistent IDs.
E2E: home → builder → add side → save → bag → refresh → remove; desktop+mobile; menu search + link check; reduced motion.

## Handoff checklist
- [ ] Source + lockfile, verified actual build command, README run instructions.
- [ ] Document assets source and illustrative labels; no protected audio.
- [ ] No credentials, no personal info, no misleading public deployment.
- [ ] Clear list of completed features, unimplemented P1/P2, known defects, test results; don't assert production ready.
