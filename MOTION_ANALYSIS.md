# Motion Analysis — Reference Choreography & Marugame Udon V8 Adaptation

**Reference inspected**: `ssstik.io_1798113589639.mp4` (32.23s, 768×576, 30fps; sampled at 0.2s intervals across `0.6s–5.4s` and 0.33s intervals across `15.0s–20.5s`, silent analysis only).

## 1. Frame-by-Frame Choreography Breakdown

| Segment | Observed Motion Mechanics in Reference | Original Marugame V8 Motion Translation |
|---|---|---|
| **0.7s–1.5s & 1.7s–2.4s** (Hero Dish Switch) | Utensil sweeps across a consistent overhead ceramic bowl; incoming food reveals beneath a directional mask while title cross-transitions in place; background stays grounded. | **4-Phase 1.15s Nested Bowl Timeline**: `BowlRotationLayer` rotates (`-6°` anticipation → `+22°` main turn → `-2.5°` overshoot → `0°` settle) together with both outgoing & incoming food layers, while `BowlTravelLayer` shifts slightly (`±14px`, `scale 0.94`), `ChopstickMotionLayer` sweeps in lockstep with directional `clip-path`, and outgoing/incoming headlines overlap with zero blank frame. |
| **3.4s–5.2s** (Hero → Builder Handoff) | As scroll begins, chopsticks align vertically at left rim; the single bowl lifts out of Hero, crosses the section boundary while chopsticks sweep left-to-right wiping the finished dish into the plain base bowl, landing seamlessly on the wooden mat. | **Scroll-Driven Curved & Rotating Handoff (`ScrollBowlTransition.tsx`)**: Live `getBoundingClientRect()` interpolation along a subtle horizontal arc (`arcX = sin(t*π)*-26px`) with continuous bowl rotation (`0° → -14° → 0°`), dynamic contact shadow, strictly isolated stacking contexts (`isolation: isolate`), and complementary `clip-path` masks preventing any topping bleed during forward or reverse scroll. |
| **5.5s–14.5s** (Ingredient Assembly) | Ingredients lift from selectors, travel to the bowl, settle on noodles, and toggle source indicators to checkmarked state. | **Independent `<FlyingIngredientSprite />` + Bowl Recoil Physics**: Each clicked or dragged transparent PNG lifts (`100ms`), travels along a natural arc (`320ms`), and settles (`120ms`) onto chef-plated coordinates; the udon bowl reacts with a subtle physical weight recoil (`scale 0.985, y +3px, rotate ±1.5°`). |
| **15.2s–16.2s & 19.0s–20.5s** (Meal Summary & Menu Nav) | Clicking Save transforms the assembled bowl into a split editorial summary without breaking continuity; clicking Menu smoothly exits and scrolls to Featured Menu. | **Shared-Element FLIP Summary (`MealSummaryModal.tsx`)**: Hides underlying builder bowl (zero ghosting), FLIP-animates the exact `<AssembledMeal />` bowl with subtle rotation into the editorial crimson/washi stage, reverses cleanly on `Escape`/`×`, and scrolls smoothly to `#menu` on `"Jelajahi Menu"`. |

## 2. Transform-Layer Separation (Zero Overwrite Architecture)
To ensure multiple GSAP timelines and pointer interactions never fight over the same CSS `transform`:
- **`BowlTravelLayer`**: `x`, `y`, `scale` (dish anticipation shift + restrained desktop pointer parallax).
- **`BowlRotationLayer`**: `rotation` (`transform-origin: 50% 50%` — rotates ceramic bowl + outgoing + incoming food layers as one physical body).
- **`FoodMaskLayer`**: `clip-path` only.
- **`BowlShadow`**: dynamic shadow opacity, blur, and offset.
- **`ChopstickMotionLayer`**: independent `left`, `y`, `rotation`, `scale`.
- **`SteamLayer`**: independent gentle opacity/vertical drift (disabled under `prefers-reduced-motion`).
