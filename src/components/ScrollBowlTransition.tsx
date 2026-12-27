import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HERO_SLIDES } from '../data/menu';
import { AssembledMeal } from './AssembledMeal';
import { MasterCeramicRim } from './MasterCeramicRim';
import { NorenCurtainOverlay } from './NorenCurtainOverlay';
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
  onScrollProgress?: (progress: number) => void;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(x: number): number {
  const c = clamp01(x);
  return c * c * (3 - 2 * c);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * V14 Unified Photorealistic Reversible Scroll Handoff + Perspective Tilt (13deg -> 0deg) + Parting Noren:
 * - Hero & Builder use the EXACT SAME photorealistic Master Blue-and-White Ceramic Udon Bowl.
 * - As the user scrolls down from #home -> #build, the bowl smoothly flattens from its 13° Hero
 *   perspective tilt to pure 0° top-down overhead while gliding diagonally onto the Hinoki table.
 * - Outer-framed Japanese Noren curtains part smoothly mid-scroll (scrollY-gated for mobile safety).
 * - If Hero dish matches Builder base, base broth/noodles stay 100% continuous with zero jarring swap.
 */
export function ScrollBowlTransition({
  heroBowlRef,
  builderBowlRef,
  activeHeroIndex,
  builderBaseId,
  builderSideIds,
  reducedMotion,
  onHandoffActiveChange,
  onScrollProgress,
}: ScrollBowlTransitionProps) {
  const [handoffActive, setHandoffActive] = useState(false);
  const [norenProgress, setNorenProgress] = useState(0);
  const overlayBowlRef = useRef<HTMLDivElement | null>(null);
  const tiltWrapRef = useRef<HTMLDivElement | null>(null);
  const rimRotRef = useRef<HTMLDivElement | null>(null);
  const heroInnerRotRef = useRef<HTMLDivElement | null>(null);
  const builderInnerRotRef = useRef<HTMLDivElement | null>(null);
  const builderMaskLayerRef = useRef<HTMLDivElement | null>(null);
  const heroMaskLayerRef = useRef<HTMLDivElement | null>(null);
  const utensilRef = useRef<HTMLDivElement | null>(null);
  const isActiveRef = useRef(false);
  const onProgressRef = useRef(onScrollProgress);
  onProgressRef.current = onScrollProgress;

  const heroSlide = HERO_SLIDES[activeHeroIndex] ?? HERO_SLIDES[0];
  const sameVisualBowl = Boolean(
    heroSlide.builderBaseId &&
      builderBaseId &&
      heroSlide.builderBaseId === builderBaseId &&
      builderSideIds.length === 0,
  );
  const sameVisualRef = useRef(sameVisualBowl);
  sameVisualRef.current = sameVisualBowl;

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      isActiveRef.current = false;
      setHandoffActive(false);
      setNorenProgress(0);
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
        const scrollGate = smoothstep(window.scrollY / 58);
        const p = self.progress * scrollGate;
        onProgressRef.current?.(p);
        setNorenProgress(p);

        // Desktop (>960px) only + actual scrollY > 12px so stacked mobile/tablet never float over Hero text
        const isDesktop = window.innerWidth > 960;
        const active = isDesktop && window.scrollY > 12 && p > 0.015 && p < 0.985;

        if (active !== isActiveRef.current) {
          isActiveRef.current = active;
          setHandoffActive(active);
          onHandoffActiveChange(active);
        }

        const heroEl = heroBowlRef.current;
        const builderEl = builderBowlRef.current;
        const overlayEl = overlayBowlRef.current;
        const tiltEl = tiltWrapRef.current;
        const builderMaskEl = builderMaskLayerRef.current;
        const heroMaskEl = heroMaskLayerRef.current;
        const utensilEl = utensilRef.current;

        if (!active || !heroEl || !builderEl || !overlayEl) return;

        const hRect = heroEl.getBoundingClientRect();
        const bRect = builderEl.getBoundingClientRect();
        if (hRect.width <= 0 || bRect.width <= 0) return;

        // Curved bowl travel & scale interpolation from Hero anchor -> Builder anchor
        const moveT = clamp01((p - 0.08) / 0.84);
        const easedMove =
          moveT < 0.5 ? 2 * moveT * moveT : 1 - Math.pow(-2 * moveT + 2, 2) / 2;

        const arcX = Math.sin(easedMove * Math.PI) * -18;
        const travelRot = Math.sin(easedMove * Math.PI) * -10;
        const x = lerp(hRect.left, bRect.left, easedMove) + arcX;
        const y = lerp(hRect.top, bRect.top, easedMove);
        const size = lerp(hRect.width, bRect.width, easedMove);

        overlayEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        overlayEl.style.width = `${size}px`;
        overlayEl.style.height = `${size}px`;

        // Smoothly flatten perspective tilt from Hero food-ad 13° -> pure 0° top-down Builder angle!
        if (tiltEl) {
          const tiltDeg = lerp(13, 0, easedMove);
          tiltEl.style.transform = `perspective(1100px) rotateX(${tiltDeg.toFixed(2)}deg)`;
        }

        // Rotate ceramic rim + interior imagery together while keeping outer clip-path strictly vertical
        const rotCss = `rotate(${travelRot.toFixed(2)}deg)`;
        if (rimRotRef.current) rimRotRef.current.style.transform = rotCss;
        if (heroInnerRotRef.current) heroInnerRotRef.current.style.transform = rotCss;
        if (builderInnerRotRef.current) builderInnerRotRef.current.style.transform = rotCss;

        // Synchronized vertical chopstick wipe across interior layers (36%..72%)
        const wipeT = clamp01((p - 0.36) / 0.36);
        const wipePct = wipeT * 100;
        const rightClip = Math.max(0, 100 - wipePct);

        if (sameVisualRef.current) {
          // Exact same photorealistic dish -> glide cleanly without slicing chopsticks across unchanged food
          if (heroMaskEl) heroMaskEl.style.clipPath = 'inset(0% 0% 0% 0%)';
          if (builderMaskEl) builderMaskEl.style.clipPath = 'inset(0% 100% 0% 0%)';
          if (utensilEl) {
            utensilEl.style.opacity = '0';
          }
        } else {
          if (heroMaskEl) heroMaskEl.style.clipPath = `inset(0% 0% 0% ${wipePct.toFixed(2)}%)`;
          if (builderMaskEl) builderMaskEl.style.clipPath = `inset(0% ${rightClip.toFixed(2)}% 0% 0%)`;

          if (utensilEl) {
            if (p < 0.16) {
              const prepT = clamp01(p / 0.16);
              const leftPct = lerp(-10, 0, prepT);
              const rot = lerp(-12, 0, prepT);
              utensilEl.style.left = `${leftPct.toFixed(2)}%`;
              utensilEl.style.opacity = `${lerp(0.45, 1, prepT).toFixed(2)}`;
              utensilEl.style.transform = `translate(-50%, -50%) rotate(${rot.toFixed(2)}deg)`;
            } else if (p <= 0.72) {
              utensilEl.style.left = `${wipePct.toFixed(2)}%`;
              utensilEl.style.opacity = '1';
              utensilEl.style.transform = 'translate(-50%, -50%) rotate(0deg)';
            } else {
              const parkT = clamp01((p - 0.72) / 0.22);
              const leftPct = lerp(100, 114, parkT);
              const rot = lerp(0, 12, parkT);
              utensilEl.style.left = `${leftPct.toFixed(2)}%`;
              utensilEl.style.opacity = `${lerp(1, 0, parkT).toFixed(2)}`;
              utensilEl.style.transform = `translate(-50%, -50%) rotate(${rot.toFixed(2)}deg)`;
            }
          }
        }
      },
      onLeave: () => {
        if (isActiveRef.current) {
          isActiveRef.current = false;
          setHandoffActive(false);
          onHandoffActiveChange(false);
        }
        setNorenProgress(1);
      },
      onLeaveBack: () => {
        if (isActiveRef.current) {
          isActiveRef.current = false;
          setHandoffActive(false);
          onHandoffActiveChange(false);
        }
        setNorenProgress(0);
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
    <>
      <NorenCurtainOverlay
        progress={norenProgress}
        visible={norenProgress > 0.08 && norenProgress < 0.56}
      />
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
          <div ref={tiltWrapRef} className="v14-scroll-tilt-wrap">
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

            <div ref={rimRotRef} className="v12-scroll-rim-wrap">
              <MasterCeramicRim />
            </div>

            <div ref={utensilRef} className="v6-scroll-utensil">
              <UtensilChopsticks />
            </div>
          </div>
        </div>
      </div>
    </>,
    document.body,
  );
}
