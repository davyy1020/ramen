# Follow-up prompts untuk iterasi setelah build pertama

## 1. Audit visual premium
“Open the current working site in the local browser at 1440×900, 1024×768 and 390×844. Compare the rendered experience against DESIGN_SYSTEM.md and the video interaction goals, not exact visuals. Identify and FIX poor composition, small typography, insufficient food prominence, low contrast, generic cards, inconsistent spacing, overflow, and weak original Japanese identity. Preserve functionality and factual content. Do not clone the Nami interface. Save before/after screenshots only as local QA. Rebuild and report changes.”

## 2. Motion polish
“Review GSAP/CSS animations with MOTION_SPEC.md. Improve hero synchronization, scroll reveals, smooth but native scrolling, builder drop feedback and bag transitions; remove janky or distracting motion. Test prefers-reduced-motion, mobile performance and cleanup. No scroll hijacking, video embedding or music.”

## 3. Builder and cart QA
“Audit and fix the actual end-to-end builder and local cart. Test base selection, side toggle, drag from option to valid and invalid target, click/touch/keyboard add/remove, reset, save, bag count, quantity +/−, remove, refresh and corrupted localStorage. Confirm identical configs behave consistently, unknown prices show no misleading totals, and order link points to official app. Add automated reducer tests. Run tests and show results.”

## 4. Asset pass
“Inspect the food photography and visual accuracy. Use official permitted menu images when available, otherwise original concept imagery labeled clearly. Check all sources, crop, sizes, cutout edges, alpha, plausible ingredient arrangement, loading behavior and fallback. Do not copy Nami artwork or reuse reference video frames. Optimize large images. No invented claims that conceptual images are official.”

## 5. Final release audit
“Use QA_CHECKLIST.md line by line. Run production build, typecheck, lint, unit tests, E2E if installed; verify desktop/mobile keyboard and reduced motion. Check external links, empty states, responsive layout, errors, and source accuracy. Fix major issues rather than just list them. Provide reproducible run commands and a truthful test summary. No public deployment until requested.”
