# Motion & Interaction Specification

## Motion rules
Motion must explain hierarchy, selection, transition, or state. Avoid scroll hijacking and forced smooth scroll; browser native scroll works. CSS transforms/opacity preferred; GSAP for choreography, Framer Motion or CSS for local transitions (avoid duplicating control of same property). Clean up effects on unmount, invalidate measurements on resize without excessive handlers. Use requestAnimationFrame for drag preview where needed; animate only compositor-friendly properties. Reduced motion: disable parallax/pinning, autoplay, spring overshoot; instant/short opacity transition. 
Default eases: power2.out for reveal, power3.inOut for hero; spring damping 24–34 when applicable. Durations below are targets, tune on actual device.

| Motion | Trigger | Behavior | Time/notes |
|---|---|---|---|
| Header entrance | first load | fade/translate ≤12px once | 350ms; no long intro |
| Hero food reveal | initial render | opacity 0→1; scale .95→1 | 700–900ms; image always in DOM |
| Headline | slide change | vertical fade for old + new title | 250–450ms; content synchronized |
| Hero slide | manual selector | crossfade/transform ≤5% | 650–850ms; no overlap of hit controls |
| Scroll chapter reveal | element ~20% visible | translateY 20–32→0, opacity | 450–650ms |
| Food imagery | scroll in viewport | parallax y ≤4% or scale 1.02 | scrub 0.4–0.8; disable mobile low perf |
| Section dividers | normal scroll | color/texture transition | via CSS, no forced snap |
| Builder entry | section visible | preview fade, controls short stagger | 450ms; controls immediately usable |
| Hover/tap | option | lift/outline, pointer feedback | 140–220ms |
| Drag start | selected pointer | ghost image, subtle shadow/scale | no permanent state commit |
| Drag move | pointer moving | visual ghost follows pointer; target highlight | 60fps target |
| Drop valid | pointerup/keyboard add | selected state, layer enters with scale .85→1 and opacity | 180–260ms; one state commit |
| Drop invalid / cancel | pointerup outside, Escape | ghost returns/removes | 180ms; unchanged state |
| Remove | remove item | layer opacity/scale out, state remove | 180ms |
| Save to bag | button | count updates, confirmation label/toast | 200–350ms; no fake checkout |
| Open drawer | bag | translate x 100%→0 desktop, y→0 mobile, backdrop fade | 260–320ms; trap focus |
| Menu filter | change | content fades / layout reposition | 180–250ms; no delayed state |
| Footer | near view | only mild image/editorial reveal | 450ms |

## Interaction logic (builder)
- Use dnd-kit core pointer + keyboard sensors (or robust native pointer alternative with equivalent accessibility).
- Item data carries id only. State `selectedSideIds` immutable Set/array. Dnd droppable named `bowl-tray`. onDragEnd checks active id & valid over id; invalid ignored. 
- For mobile, prefer tap/selection; drag optional with activation distance/touch delay. Never disable normal vertical scroll across whole screen.
- Keyboard: every option button can add/remove with Enter/Space; dnd keyboard path optional but must not block toggles. Escape cancels drag, not all selection.
- Position layers by normalized coordinates; prevent stacking randomly: arrange temps on tray or fixed placement; CSS container aspect-ratio. For each base image, proper crop. Avoid putting cutout on scales that obscure noodles/text.
- For assets lacking alpha, use clean tile crop in tray (do not falsely claim transparent cutouts). Real transparent PNG/WebP for overlap if possible.
- Show list + checkmarks to communicate state even without preview image. Use aria-pressed.
- On change base, retain sides and update base preview; do not clear silently. On saving, snapshot configuration, not mutable array references.
- Bag toast aria-live polite; count = total item qty. Don't animate number in a way that hides updated values.

## Scroll choreography
Homepage starts in normal document flow: hero → craft → builder → featured menu → catalogue → visit → app/footer. Provide full access without JS animations. Prefer one or two major GSAP scroll-driven sequences; do not pin every section. Hero optional sticky visual only if tested at small heights. For ScrollTrigger pin, reserve height, avoid nested overflow, kill triggers on breakpoint change. Use gsap.matchMedia for reduced motion/desktop. No animations that hide content before load in JS-disabled fallback.
