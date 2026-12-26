import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HERO_SLIDES } from '../data/menu';
import { AssembledMeal } from './AssembledMeal';
import { MasterCeramicRim } from './MasterCeramicRim';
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
 * V12 Bidirectional Scroll-Driven Shared Bowl & 0px-Aligned Chopstick Wipe:
 * - Single ScrollTrigger progress drives all 5 choreography stages (0-15, 15-38, 38-72, 72-90, 90-100%).
 * - Both masked food layers and the sweeping vertical chopsticks share the EXACT SAME
 *   un-rotated local horizontal coordinate (`wipePct`), guaranteeing <= 1px alignment between
 *   chopstick centerline and reveal edge at every scroll position (forward and reverse).
 * - If Hero dish matches Builder base, base broth/noodles stay continuous while toppings/table reveal cleanly.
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
  const rimRotRef = useRef<HTMLDivElement | null>(null);
  const heroInnerRotRef = useRef<HTMLDivElement | null>(null);
  const builderInnerRotRef = useRef<HTMLDivElement | null>(null);
  const builderMaskLayerRef = useRef<HTMLDivElement | null>(null);
  const heroMaskLayerRef = useRef<HTMLDivElement | null>(null);
  const utensilRef = useRef<HTMLDivElement | null>(null);
  const isActiveRef = useRef(false);

  const heroSlide = HERO_SLIDES[activeHeroIndex] ?? HERO_SLIDES[0];
  const sameBaseDish = Boolean(
    heroSlide.builderBaseId && builderBaseId && heroSlide.builderBaseId === builderBaseId,
  );
  const sameBaseRef = useRef(sameBaseDish);
  sameBaseRef.current = sameBaseDish;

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
      end: 'top 24%',
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const p = self.progress;
        // Desktop (>960px) only + require actual user scroll (>12px) so tall tablets (768x1024)
        // and stacked mobile layouts NEVER float the bowl over the Hero headline at scrollY=0!
        const isDesktop = window.innerWidth > 960;
        const active = isDesktop && window.scrollY > 12 && p > 0.01 && p < 0.99;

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

        // 15%..90%: Curved bowl travel & scale interpolation from Hero anchor -> Builder anchor
        const moveT = clamp01((p - 0.12) / 0.78);
        const easedMove =
          moveT < 0.5 ? 2 * moveT * moveT : 1 - Math.pow(-2 * moveT + 2, 2) / 2;

        const arcX = Math.sin(easedMove * Math.PI) * -18;
        const travelRot = Math.sin(easedMove * Math.PI) * -8;
        const x = lerp(hRect.left, bRect.left, easedMove) + arcX;
        const y = lerp(hRect.top, bRect.top, easedMove);
        const size = lerp(hRect.width, bRect.width, easedMove);

        overlayEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        overlayEl.style.width = `${size}px`;
        overlayEl.style.height = `${size}px`;

        // Rotate ceramic rim + interior imagery together while keeping outer clip-path strictly vertical!
        const rotCss = `rotate(${travelRot.toFixed(2)}deg)`;
        if (rimRotRef.current) rimRotRef.current.style.transform = rotCss;
        if (heroInnerRotRef.current) heroInnerRotRef.current.style.transform = rotCss;
        if (builderInnerRotRef.current) builderInnerRotRef.current.style.transform = rotCss;

        // 38%..72%: Single shared normalized X value driving BOTH vertical chopsticks AND clip-path wipe edge!
        const wipeT = clamp01((p - 0.36) / 0.38);
        const wipePct = wipeT * 100;
        const rightClip = Math.max(0, 100 - wipePct);

        if (sameBaseRef.current) {
          // Same base dish: keep base continuous and reveal builder toppings smoothly across wipe
          if (heroMaskEl) heroMaskEl.style.clipPath = `inset(0% 0% 0% ${wipePct.toFixed(2)}%)`;
          if (builderMaskEl) builderMaskEl.style.clipPath = `inset(0% ${rightClip.toFixed(2)}% 0% 0%)`;
        } else {
          if (heroMaskEl) heroMaskEl.style.clipPath = `inset(0% 0% 0% ${wipePct.toFixed(2)}%)`;
          if (builderMaskEl) builderMaskEl.style.clipPath = `inset(0% ${rightClip.toFixed(2)}% 0% 0%)`;
        }

        if (utensilEl) {
          if (p < 0.15) {
            // 0..15%: Prepare chopsticks upright on the left side of the bowl
            const prepT = clamp01(p / 0.15);
            const leftPct = lerp(-10, 0, prepT);
            const rot = lerp(-12, 0, prepT);
            utensilEl.style.left = `${leftPct.toFixed(2)}%`;
            utensilEl.style.opacity = `${lerp(0.5, 1, prepT).toFixed(2)}`;
            utensilEl.style.transform = `translate(-50%, -50%) rotate(${rot.toFixed(2)}deg)`;
          } else if (p <= 0.74) {
            // 15..74%: Strictly vertical chopsticks locked 1:1 with wipePct inside bowl local coordinates!
            utensilEl.style.left = `${wipePct.toFixed(2)}%`;
            utensilEl.style.opacity = '1';
            utensilEl.style.transform = 'translate(-50%, -50%) rotate(0deg)';
          } else {
            // 74..92%: Park chopsticks gently to the right and fade cleanly into table rest
            const parkT = clamp01((p - 0.74) / 0.22);
            const leftPct = lerp(100, 114, parkT);
            const rot = lerp(0, 12, parkT);
            utensilEl.style.left = `${leftPct.toFixed(2)}%`;
            utensilEl.style.opacity = `${lerp(1, 0, parkT).toFixed(2)}`;
            utensilEl.style.transform = `translate(-50%, -50%) rotate(${rot.toFixed(2)}deg)`;
          }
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

    const onViewportChange = () => {
      ScrollTrigger.refresh();
    };
    window.addEventListener('resize', onViewportChange, { passive: true });
    window.addEventListener('orientationchange', onViewportChange, { passive: true });

    return () => {
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('orientationchange', onViewportChange);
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
        {/* Un-rotated clip-path mask stage guarantees 0px drift behind vertical sweeping chopsticks! */}
        <div className="v12-scroll-mask-stage">
          <div ref={builderMaskLayerRef} className="v7-handoff-layer v7-handoff-layer--builder">
            <div ref={builderInnerRotRef} className="v8-scroll-bowl-rot">
              <AssembledMeal
                baseId={builderBaseId}
                sideIds={builderSideIds}
                showCeramicRim={false}
                size="lg"
                reducedMotion
              />
            </div>
          </div>

          <div ref={heroMaskLayerRef} className="v7-handoff-layer v7-handoff-layer--hero">
            <div ref={heroInnerRotRef} className="v8-scroll-bowl-rot">
              <OverheadBowl
                src={heroSlide.overheadPath}
                dishId={heroSlide.id}
                alt=""
                showCeramicRim={false}
                priority
              />
            </div>
          </div>
        </div>

        {/* Single unbroken rotating Master Blue-and-White Ceramic Rim */}
        <div ref={rimRotRef} className="v12-scroll-rim-wrap">
          <MasterCeramicRim />
        </div>

        {/* Vertical sweeping chopsticks synchronized 1:1 with clip-path wipe edge */}
        <div ref={utensilRef} className="v6-scroll-utensil">
          <UtensilChopsticks />
        </div>
      </div>
    </div>,
    document.body,
  );
}
