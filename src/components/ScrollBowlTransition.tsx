import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HERO_SLIDES } from '../data/menu';
import { AssembledMeal } from './AssembledMeal';
import { OverheadBowl } from './OverheadBowl';
import { UtensilChopsticks } from './UtensilChopsticks';

if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
  gsap.registerPlugin(ScrollTrigger);
}

interface ScrollBowlTransitionProps {
  heroBowlRef: React.RefObject<HTMLDivElement | null>;
  builderBowlRef: React.RefObject<HTMLDivElement | null>;
  activeHeroIndex: number;
  builderBaseId: string | null;
  builderSideIds: readonly string[];
  reducedMotion: boolean;
  onHandoffActiveChange: (active: boolean) => void;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * V7 Scroll-Driven Shared Bowl Handoff (Hero -> Builder):
 * - Curved organic visual trajectory (subtle horizontal arc) instead of linear diagonal movement.
 * - Strictly isolated stacking contexts + complementary clip-path masks on BOTH layers
 *   so customized builder toppings NEVER bleed over Hero dishes during forward or reverse scroll.
 * - Completes landing cleanly before builder Save/controls enter focus.
 */
export function ScrollBowlTransition({
  heroBowlRef,
  builderBowlRef,
  activeHeroIndex,
  builderBaseId,
  builderSideIds,
  reducedMotion,
  onHandoffActiveChange,
}: ScrollBowlTransitionProps) {
  const [handoffActive, setHandoffActive] = useState(false);
  const overlayBowlRef = useRef<HTMLDivElement | null>(null);
  const overlayRotRef = useRef<HTMLDivElement | null>(null);
  const builderMaskLayerRef = useRef<HTMLDivElement | null>(null);
  const heroMaskLayerRef = useRef<HTMLDivElement | null>(null);
  const utensilRef = useRef<HTMLDivElement | null>(null);
  const isActiveRef = useRef(false);

  const heroSlide = HERO_SLIDES[activeHeroIndex] ?? HERO_SLIDES[0];

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      isActiveRef.current = false;
      setHandoffActive(false);
      onHandoffActiveChange(false);
      return;
    }

    const buildSection = document.getElementById('build');
    if (!buildSection) return;

    const st = ScrollTrigger.create({
      trigger: buildSection,
      start: 'top 92%',
      end: 'top 30%',
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const p = self.progress;
        const active = p > 0.01 && p < 0.99;

        if (active !== isActiveRef.current) {
          isActiveRef.current = active;
          setHandoffActive(active);
          onHandoffActiveChange(active);
        }

        const heroEl = heroBowlRef.current;
        const builderEl = builderBowlRef.current;
        const overlayEl = overlayBowlRef.current;
        const builderMaskEl = builderMaskLayerRef.current;
        const heroMaskEl = heroMaskLayerRef.current;
        const utensilEl = utensilRef.current;

        if (!active || !heroEl || !builderEl || !overlayEl) return;

        const hRect = heroEl.getBoundingClientRect();
        const bRect = builderEl.getBoundingClientRect();
        if (hRect.width <= 0 || bRect.width <= 0) return;

        // Smooth eased interpolation with gentle organic curve (non-mechanical)
        const moveT = clamp01((p - 0.04) / 0.88);
        const easedMove =
          moveT < 0.5
            ? 2 * moveT * moveT
            : 1 - Math.pow(-2 * moveT + 2, 2) / 2;

        const arcX = Math.sin(easedMove * Math.PI) * -26;
        const travelRot = Math.sin(easedMove * Math.PI) * -15;
        const x = lerp(hRect.left, bRect.left, easedMove) + arcX;
        const y = lerp(hRect.top, bRect.top, easedMove);
        const size = lerp(hRect.width, bRect.width, easedMove);

        overlayEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        overlayEl.style.width = `${size}px`;
        overlayEl.style.height = `${size}px`;

        if (overlayRotRef.current) {
          overlayRotRef.current.style.transform = `rotate(${travelRot}deg)`;
        }

        // Complementary clip-path masks prevent ANY topping bleed during forward OR reverse scroll!
        const wipeT = clamp01((p - 0.26) / 0.52);
        const wipePct = wipeT * 100;
        const rightClip = Math.max(0, 100 - wipePct);

        if (heroMaskEl) {
          heroMaskEl.style.clipPath = `inset(0% 0% 0% ${wipePct}%)`;
        }
        if (builderMaskEl) {
          builderMaskEl.style.clipPath = `inset(0% ${rightClip}% 0% 0%)`;
        }

        if (utensilEl) {
          const utensilLeft = -4 + wipePct * 1.08;
          const rot = lerp(-5, 0, wipeT);
          utensilEl.style.left = `${utensilLeft}%`;
          utensilEl.style.transform = `translate(-50%, -50%) rotate(${rot}deg)`;
        }
      },
      onLeave: () => {
        if (isActiveRef.current) {
          isActiveRef.current = false;
          setHandoffActive(false);
          onHandoffActiveChange(false);
        }
      },
      onLeaveBack: () => {
        if (isActiveRef.current) {
          isActiveRef.current = false;
          setHandoffActive(false);
          onHandoffActiveChange(false);
        }
      },
    });

    return () => {
      st.kill();
      if (isActiveRef.current) {
        isActiveRef.current = false;
        onHandoffActiveChange(false);
      }
    };
  }, [heroBowlRef, builderBowlRef, reducedMotion, onHandoffActiveChange]);

  if (typeof document === 'undefined' || reducedMotion) return null;

  return createPortal(
    <div
      className="v6-scroll-bowl-portal"
      style={{
        opacity: handoffActive ? 1 : 0,
        visibility: handoffActive ? 'visible' : 'hidden',
      }}
      aria-hidden="true"
      data-testid="scroll-bowl-handoff"
    >
      <div ref={overlayBowlRef} className="v6-scroll-bowl-frame">
        {/* V8 Rotating Scroll Bowl Layer (rotates continuously during Hero -> Builder travel) */}
        <div ref={overlayRotRef} className="v8-scroll-bowl-rot">
          {/* Isolated Builder Composition Layer (clipped cleanly to left of chopsticks) */}
          <div ref={builderMaskLayerRef} className="v7-handoff-layer v7-handoff-layer--builder">
            <AssembledMeal
              baseId={builderBaseId}
              sideIds={builderSideIds}
              size="lg"
              reducedMotion
            />
          </div>

          {/* Isolated Hero Dish Layer (clipped cleanly to right of chopsticks — zero topping bleed!) */}
          <div ref={heroMaskLayerRef} className="v7-handoff-layer v7-handoff-layer--hero">
            <OverheadBowl
              src={heroSlide.overheadPath}
              alt=""
              priority
              cropScale={1.66}
            />
          </div>
        </div>

        {/* Sweeping Vertical Chopsticks synchronized to the exact wipe edge */}
        <div ref={utensilRef} className="v6-scroll-utensil">
          <UtensilChopsticks />
        </div>
      </div>
    </div>,
    document.body,
  );
}
