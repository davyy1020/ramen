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
 * V6 Scroll-Driven Shared Bowl Handoff (Hero -> Builder):
 * Interpolates a single fixed visual bowl across the boundary between #home and #build
 * using live getBoundingClientRect() measurements + synchronized chopsticks clip-path wipe
 * transforming the finished Hero dish into the Builder base bowl (preserving any user toppings).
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
      start: 'top 94%',
      end: 'top 22%',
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
        const maskEl = heroMaskLayerRef.current;
        const utensilEl = utensilRef.current;

        if (!active || !heroEl || !builderEl || !overlayEl) return;

        const hRect = heroEl.getBoundingClientRect();
        const bRect = builderEl.getBoundingClientRect();
        if (hRect.width <= 0 || bRect.width <= 0) return;

        // Smooth eased position & scale interpolation across section boundary
        const moveT = clamp01((p - 0.05) / 0.85);
        const easedMove = moveT < 0.5
          ? 2 * moveT * moveT
          : 1 - Math.pow(-2 * moveT + 2, 2) / 2;

        const x = lerp(hRect.left, bRect.left, easedMove);
        const y = lerp(hRect.top, bRect.top, easedMove);
        const size = lerp(hRect.width, bRect.width, easedMove);

        overlayEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        overlayEl.style.width = `${size}px`;
        overlayEl.style.height = `${size}px`;

        // Progress 0.30 -> 0.78: chopsticks sweep left->right across bowl,
        // concealing the finished hero dish and revealing the builder base bowl beneath!
        const wipeT = clamp01((p - 0.28) / 0.5);
        const wipePct = wipeT * 100;

        if (maskEl) {
          maskEl.style.clipPath = `inset(0% 0% 0% ${wipePct}%)`;
        }

        if (utensilEl) {
          // Utensil moves from left edge (-4%) to right tabletop edge (104%) in lockstep with wipePct
          const utensilLeft = -4 + wipePct * 1.08;
          const rot = lerp(-4, 0, wipeT);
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
        {/* Target Layer: Current Builder Bowl (preserves any existing user toppings!) */}
        <div className="v6-bowl-layer">
          <AssembledMeal
            baseId={builderBaseId}
            sideIds={builderSideIds}
            size="lg"
            reducedMotion
          />
        </div>

        {/* Outgoing Layer: Finished Hero Dish progressively masked away by sweeping chopsticks */}
        <div ref={heroMaskLayerRef} className="v6-bowl-layer v6-bowl-layer--incoming">
          <OverheadBowl
            src={heroSlide.overheadPath}
            alt=""
            priority
            cropScale={1.66}
          />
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
