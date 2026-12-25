import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { HERO_SLIDES } from '../data/menu';
import { assetUrl } from '../utils/assetUrl';
import { OverheadBowl } from './OverheadBowl';
import { UtensilChopsticks } from './UtensilChopsticks';

interface HeroShowcaseProps {
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  heroBowlRef: React.RefObject<HTMLDivElement | null>;
  bowlHiddenByScroll: boolean;
  reducedMotion: boolean;
}

const DISH_ATMOSPHERES: Record<string, string> = {
  niku: 'radial-gradient(circle at 72% 46%, rgba(196, 154, 108, 0.26) 0%, rgba(244, 233, 210, 0) 62%)',
  'beef-curry':
    'radial-gradient(circle at 72% 46%, rgba(184, 126, 46, 0.3) 0%, rgba(244, 233, 210, 0) 64%)',
  'spicy-tori-baitan':
    'radial-gradient(circle at 72% 46%, rgba(184, 34, 39, 0.24) 0%, rgba(244, 233, 210, 0) 64%)',
};

const COMPACT_TAB_LABELS: Record<string, string> = {
  niku: 'Niku',
  'beef-curry': 'Beef Curry',
  'spicy-tori-baitan': 'Spicy Tori',
};

export function HeroShowcase({
  activeIndex,
  onSelectIndex,
  heroBowlRef,
  bowlHiddenByScroll,
  reducedMotion,
}: HeroShowcaseProps) {
  const [prevIndex, setPrevIndex] = useState<number | null>(null);
  const [autoPlay, setAutoPlay] = useState(false);
  const current = HERO_SLIDES[activeIndex];
  const outgoing = prevIndex !== null && prevIndex !== activeIndex ? HERO_SLIDES[prevIndex] : null;

  const heroRef = useRef<HTMLElement | null>(null);
  // Dedicated nested transform layers (zero overwrite between travel, rotation, shadow & utensil)
  const bowlTravelRef = useRef<HTMLDivElement | null>(null);
  const bowlRotationRef = useRef<HTMLDivElement | null>(null);
  const bowlShadowRef = useRef<HTMLDivElement | null>(null);
  const incomingMaskRef = useRef<HTMLDivElement | null>(null);
  const utensilSweepRef = useRef<HTMLDivElement | null>(null);

  const incomingTitleRef = useRef<HTMLHeadingElement | null>(null);
  const outgoingTitleRef = useRef<HTMLSpanElement | null>(null);
  const metaRef = useRef<HTMLDivElement | null>(null);
  const subRef = useRef<HTMLParagraphElement | null>(null);

  const activeTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const isAnimatingRef = useRef(false);
  const lastIndexRef = useRef(activeIndex);
  const directionRef = useRef<1 | -1>(1);

  const selectDish = (nextIdx: number, explicitDir?: 1 | -1) => {
    if (nextIdx === activeIndex) return;
    if (explicitDir) {
      directionRef.current = explicitDir;
    } else {
      directionRef.current = nextIdx > activeIndex ? 1 : -1;
    }
    setPrevIndex(activeIndex);
    onSelectIndex(nextIdx);
  };

  const handlePrev = () => {
    const nextIdx = activeIndex === 0 ? HERO_SLIDES.length - 1 : activeIndex - 1;
    selectDish(nextIdx, -1);
  };

  const handleNext = () => {
    const nextIdx = activeIndex === HERO_SLIDES.length - 1 ? 0 : activeIndex + 1;
    selectDish(nextIdx, 1);
  };

  useEffect(() => {
    if (!autoPlay || reducedMotion) return;
    const timer = window.setInterval(() => {
      directionRef.current = 1;
      setPrevIndex(lastIndexRef.current);
      onSelectIndex((lastIndexRef.current + 1) % HERO_SLIDES.length);
    }, 6200);
    return () => window.clearInterval(timer);
  }, [autoPlay, reducedMotion, onSelectIndex]);

  // Subtle desktop pointer parallax on BowlTravelLayer when idle
  const handleHeroPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reducedMotion || isAnimatingRef.current || e.pointerType !== 'mouse') return;
    const travelEl = bowlTravelRef.current;
    const heroEl = heroRef.current;
    if (!travelEl || !heroEl) return;

    const rect = heroEl.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;

    gsap.to(travelEl, {
      x: nx * 10,
      y: ny * 8,
      duration: 0.65,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  const handleHeroPointerLeave = () => {
    if (reducedMotion || isAnimatingRef.current || !bowlTravelRef.current) return;
    gsap.to(bowlTravelRef.current, {
      x: 0,
      y: 0,
      duration: 0.6,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  // V8 4-Phase 1.15s Coordinated Hero Bowl Rotation + Utensil Mask Timeline
  useEffect(() => {
    const previousIdx = lastIndexRef.current;
    lastIndexRef.current = activeIndex;

    if (activeTimelineRef.current) {
      activeTimelineRef.current.kill();
      activeTimelineRef.current = null;
    }

    const travelEl = bowlTravelRef.current;
    const rotEl = bowlRotationRef.current;
    const shadowEl = bowlShadowRef.current;
    const maskEl = incomingMaskRef.current;
    const utensilEl = utensilSweepRef.current;

    if (previousIdx === activeIndex || reducedMotion || !travelEl || !rotEl || !maskEl || !utensilEl) {
      isAnimatingRef.current = false;
      if (travelEl) gsap.set(travelEl, { x: 0, y: 0, scale: 1 });
      if (rotEl) gsap.set(rotEl, { rotation: 0 });
      if (shadowEl) gsap.set(shadowEl, { scale: 1, opacity: 0.42, x: 0, y: 0 });
      if (maskEl) gsap.set(maskEl, { clipPath: 'inset(0% 0% 0% 0%)' });
      if (utensilEl) gsap.set(utensilEl, { left: '96%', rotation: 16, y: 0, scale: 1 });
      return;
    }

    const dir = directionRef.current;
    const sweepRightToLeft = dir < 0;
    const proxy = { progress: 0 };
    isAnimatingRef.current = true;

    const tl = gsap.timeline({
      onComplete: () => {
        isAnimatingRef.current = false;
        setPrevIndex(null);
      },
    });

    // Initial mask completely closed on the incoming side
    gsap.set(maskEl, {
      clipPath: sweepRightToLeft ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)',
    });

    // PHASE A — Anticipation (0–160ms): counter-rotate bowl -6deg, slight scale down, lift chopsticks
    tl.to(rotEl, { rotation: -6 * dir, duration: 0.16, ease: 'power2.out' }, 0)
      .to(travelEl, { x: -8 * dir, y: 3, scale: 0.97, duration: 0.16, ease: 'power2.out' }, 0)
      .to(
        utensilEl,
        {
          left: sweepRightToLeft ? '104%' : '-4%',
          rotation: sweepRightToLeft ? 8 : -8,
          y: -16,
          scale: 1.06,
          duration: 0.16,
          ease: 'power2.out',
        },
        0,
      );

    if (shadowEl) {
      tl.to(shadowEl, { scale: 0.93, opacity: 0.3, x: -6 * dir, y: 6, duration: 0.16 }, 0);
    }

    // PHASE B — Main Bowl Rotation & Synchronized Utensil Wipe (160–640ms)
    tl.to(rotEl, { rotation: 22 * dir, duration: 0.48, ease: 'power2.inOut' }, 0.16)
      .to(travelEl, { x: 14 * dir, y: -4, scale: 0.94, duration: 0.48, ease: 'power2.inOut' }, 0.16)
      .to(
        proxy,
        {
          progress: 1,
          duration: 0.5,
          ease: 'power2.inOut',
          onUpdate: () => {
            const pct = proxy.progress * 100;
            if (sweepRightToLeft) {
              const leftClip = Math.max(0, 100 - pct);
              maskEl.style.clipPath = `inset(0% 0% 0% ${leftClip}%)`;
              utensilEl.style.left = `${104 - pct * 1.08}%`;
            } else {
              const rightClip = Math.max(0, 100 - pct);
              maskEl.style.clipPath = `inset(0% ${rightClip}% 0% 0%)`;
              utensilEl.style.left = `${-4 + pct * 1.08}%`;
            }
          },
        },
        0.15,
      );

    if (shadowEl) {
      tl.to(shadowEl, { scale: 0.9, opacity: 0.25, x: 12 * dir, y: 12, duration: 0.48 }, 0.16);
    }

    // PHASE C — Arrival & Subtle Overshoot (640–940ms)
    tl.to(rotEl, { rotation: -2.5 * dir, duration: 0.3, ease: 'power3.out' }, 0.64)
      .to(travelEl, { x: 0, y: 0, scale: 1.015, duration: 0.3, ease: 'power3.out' }, 0.64)
      .to(
        utensilEl,
        {
          left: '96%',
          rotation: 16,
          y: 0,
          scale: 1,
          duration: 0.28,
          ease: 'power3.out',
        },
        0.68,
      );

    if (shadowEl) {
      tl.to(shadowEl, { scale: 1.02, opacity: 0.46, x: 0, y: 0, duration: 0.3 }, 0.64);
    }

    // PHASE D — Physical Grounded Settle (940–1160ms)
    tl.to(rotEl, { rotation: 0, duration: 0.22, ease: 'power2.out' }, 0.94).to(
      travelEl,
      { scale: 1, duration: 0.22, ease: 'power2.out' },
      0.94,
    );

    if (shadowEl) {
      tl.to(shadowEl, { scale: 1, opacity: 0.42, duration: 0.22 }, 0.94);
    }

    // Synchronized overlapping headlines (zero blank frame!)
    if (outgoingTitleRef.current) {
      tl.fromTo(
        outgoingTitleRef.current,
        { yPercent: 0, opacity: 1 },
        { yPercent: -102, opacity: 0, duration: 0.38, ease: 'power2.in' },
        0.06,
      );
    }
    if (incomingTitleRef.current) {
      tl.fromTo(
        incomingTitleRef.current,
        { yPercent: 102, opacity: 0.3 },
        { yPercent: 0, opacity: 1, duration: 0.52, ease: 'power3.out' },
        0.12,
      );
    }
    if (metaRef.current) {
      tl.fromTo(
        metaRef.current,
        { y: 8, opacity: 0.3 },
        { y: 0, opacity: 1, duration: 0.36, ease: 'power2.out' },
        0.1,
      );
    }
    if (subRef.current) {
      tl.fromTo(
        subRef.current,
        { y: 10, opacity: 0.25 },
        { y: 0, opacity: 1, duration: 0.44, ease: 'power2.out' },
        0.16,
      );
    }

    activeTimelineRef.current = tl;
    return () => {
      tl.kill();
    };
  }, [activeIndex, reducedMotion]);

  return (
    <section
      id="home"
      ref={heroRef}
      className="v5-hero"
      aria-label="Sorotan hidangan utama"
      onPointerMove={handleHeroPointerMove}
      onPointerLeave={handleHeroPointerLeave}
      onMouseEnter={() => {
        if (autoPlay) setAutoPlay(false);
      }}
    >
      <div className={`v3-hero-backdrop${reducedMotion ? '' : ' v6-ambient-drift'}`} aria-hidden="true">
        <img
          src={assetUrl('images/texture/washi-editorial-bg.jpg')}
          alt=""
          className="v3-hero-backdrop-img"
          loading="eager"
          decoding="async"
        />
      </div>

      <div
        className="v5-hero-atmosphere"
        aria-hidden="true"
        style={{
          background: DISH_ATMOSPHERES[current.id] ?? DISH_ATMOSPHERES.niku,
        }}
      />

      <div className="container v5-hero-grid">
        <div className="v5-hero-copy">
          <div ref={metaRef} className="v5-hero-tag-row">
            <span className="v3-hero-tag">{current.categoryTag}</span>
          </div>

          <div className="v7-hero-title-mask">
            {outgoing ? (
              <span
                ref={outgoingTitleRef}
                className="v3-hero-title v7-hero-title-outgoing"
                aria-hidden="true"
              >
                {outgoing.headline}
              </span>
            ) : null}
            <h1 ref={incomingTitleRef} className="v3-hero-title v7-hero-title-incoming">
              {current.headline}
            </h1>
          </div>

          <div className="v5-hero-sub-slot">
            <p ref={subRef} className="v3-hero-sub">
              {current.subcopy}
            </p>
          </div>

          <div className="v3-hero-ctas">
            <a href="#build" className="btn btn-primary">
              <span>Rakit Udonmu</span>
              <ArrowRight size={17} aria-hidden="true" />
            </a>
            <a href="#menu" className="btn btn-editorial-outline">
              <span>Jelajahi Menu</span>
            </a>
          </div>

          <div className="v7-hero-switcher" aria-label="Pilih hidangan unggulan">
            <div className="v7-switcher-tabs" role="tablist" aria-label="Pilih hidangan hero">
              {HERO_SLIDES.map((slide, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={`v3-switcher-tab${isSelected ? ' is-active' : ''}`}
                    onClick={() => selectDish(idx)}
                  >
                    <span className="v3-switcher-num">{slide.indexLabel}</span>
                    <span className="v3-switcher-name">
                      {COMPACT_TAB_LABELS[slide.id] ?? slide.headline}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="v3-switcher-arrows">
              {!reducedMotion ? (
                <button
                  type="button"
                  className="icon-btn icon-btn-minimal"
                  onClick={() => setAutoPlay((p) => !p)}
                  aria-label={autoPlay ? 'Jeda rotasi hidangan otomatis' : 'Putar rotasi hidangan otomatis'}
                  aria-pressed={autoPlay}
                >
                  {autoPlay ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
                </button>
              ) : null}
              <button
                type="button"
                className="icon-btn icon-btn-minimal"
                onClick={handlePrev}
                aria-label="Hidangan sebelumnya"
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="icon-btn icon-btn-minimal"
                onClick={handleNext}
                aria-label="Hidangan berikutnya"
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Right V8 Nested HeroBowlScene */}
        <div className="v3-hero-stage">
          <div className="v3-hero-ring" aria-hidden="true" />

          {!reducedMotion && !bowlHiddenByScroll ? (
            <div className="v7-bowl-steam" aria-hidden="true" />
          ) : null}

          <div
            ref={heroBowlRef}
            className="v6-hero-bowl-anchor"
            style={{ visibility: bowlHiddenByScroll ? 'hidden' : 'visible' }}
            data-testid="hero-bowl-anchor"
          >
            <div className="v6-preload-hidden" aria-hidden="true">
              {HERO_SLIDES.map((s) => (
                <img key={s.id} src={s.overheadPath} alt="" loading="eager" />
              ))}
            </div>

            {/* Layer 1: BowlTravelLayer (translation, scale, desktop pointer parallax) */}
            <div ref={bowlTravelRef} className="v8-bowl-travel">
              {/* Dynamic Contact Shadow */}
              <div ref={bowlShadowRef} className="v8-bowl-shadow" aria-hidden="true" />

              {/* Layer 2: BowlRotationLayer (center-origin rotation of bowl + food contents together!) */}
              <div
                ref={bowlRotationRef}
                className="v8-bowl-rotation"
                data-testid="hero-bowl-rotation"
              >
                {outgoing ? (
                  <div className="v6-bowl-layer v6-bowl-layer--outgoing" aria-hidden="true">
                    <OverheadBowl src={outgoing.overheadPath} alt="" priority cropScale={1.66} />
                  </div>
                ) : null}

                <div ref={incomingMaskRef} className="v6-bowl-layer v6-bowl-layer--incoming">
                  <OverheadBowl
                    src={current.overheadPath}
                    alt={current.imageAlt}
                    priority
                    cropScale={1.66}
                  />
                </div>
              </div>
            </div>

            {/* Independent ChopstickMotionLayer */}
            <div ref={utensilSweepRef} className="v6-hero-utensil-wrap" aria-hidden="true">
              <UtensilChopsticks />
            </div>
          </div>

          <p className="v3-hero-caption">
            <strong>{current.item.name}</strong> · Visual konseptual
          </p>
        </div>
      </div>
    </section>
  );
}
