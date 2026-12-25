import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { HERO_SLIDES } from '../data/menu';
import { MasterCeramicRim } from './MasterCeramicRim';
import { OverheadBowl } from './OverheadBowl';
import { UtensilChopsticks } from './UtensilChopsticks';

interface HeroShowcaseProps {
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  heroBowlRef: React.RefObject<HTMLDivElement | null>;
  bowlHiddenByScroll: boolean;
  reducedMotion: boolean;
}

const HERO_THEMES: Record<string, string> = {
  niku: 'radial-gradient(circle at 68% 48%, #C6212E 0%, #9E1420 48%, #6D0B14 100%)',
  'beef-curry':
    'radial-gradient(circle at 68% 48%, #B86E1D 0%, #8A4512 52%, #59250A 100%)',
  'spicy-tori-baitan':
    'radial-gradient(circle at 68% 48%, #C43B1F 0%, #961E14 52%, #630E0C 100%)',
  'beef-mala':
    'radial-gradient(circle at 68% 48%, #9A1120 0%, #6D0A14 52%, #42060C 100%)',
  'chicken-katsu-curry':
    'radial-gradient(circle at 68% 48%, #AE6A1B 0%, #7F4212 52%, #4E2209 100%)',
};

const COMPACT_TAB_LABELS: Record<string, string> = {
  niku: 'Niku',
  'beef-curry': 'Beef Curry',
  'spicy-tori-baitan': 'Spicy Tori',
  'beef-mala': 'Beef Mala',
  'chicken-katsu-curry': 'Katsu Curry',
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
  const current = HERO_SLIDES[activeIndex] ?? HERO_SLIDES[0];
  const outgoing = prevIndex !== null && prevIndex !== activeIndex ? HERO_SLIDES[prevIndex] : null;

  const heroRef = useRef<HTMLElement | null>(null);
  const bowlTravelRef = useRef<HTMLDivElement | null>(null);
  const bowlRotationRef = useRef<HTMLDivElement | null>(null);
  const bowlShadowRef = useRef<HTMLDivElement | null>(null);
  const incomingMaskRef = useRef<HTMLDivElement | null>(null);
  const utensilSweepRef = useRef<HTMLDivElement | null>(null);

  const incomingTitleRef = useRef<HTMLHeadingElement | null>(null);
  const outgoingTitleRef = useRef<HTMLSpanElement | null>(null);
  const subRef = useRef<HTMLParagraphElement | null>(null);

  const activeTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const isAnimatingRef = useRef(false);
  const lastIndexRef = useRef(activeIndex);
  const directionRef = useRef<1 | -1>(1);

  const selectDish = (nextIdx: number, explicitDir?: 1 | -1) => {
    if (nextIdx === activeIndex) return;
    directionRef.current = explicitDir ?? (nextIdx > activeIndex ? 1 : -1);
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

  // V11 4-Phase Ceramic Bowl Rotation + Interior-Only Utensil Mask Wipe (ZERO rim split!)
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
      if (shadowEl) gsap.set(shadowEl, { scale: 1, opacity: 0.52, x: 0, y: 0 });
      if (maskEl) gsap.set(maskEl, { clipPath: 'inset(0% 0% 0% 0%)' });
      if (utensilEl) gsap.set(utensilEl, { left: '104%', rotation: 14, y: 0, scale: 1 });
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

    gsap.set(maskEl, {
      clipPath: sweepRightToLeft ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)',
    });

    // PHASE A — Anticipation (0–160ms)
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
      tl.to(shadowEl, { scale: 0.93, opacity: 0.36, x: -6 * dir, y: 6, duration: 0.16 }, 0);
    }

    // PHASE B — Main Ceramic Bowl Rotation + Interior Food Wipe (160–640ms)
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
      tl.to(shadowEl, { scale: 0.9, opacity: 0.3, x: 12 * dir, y: 12, duration: 0.48 }, 0.16);
    }

    // PHASE C — Arrival & Overshoot (640–940ms)
    tl.to(rotEl, { rotation: -2.5 * dir, duration: 0.3, ease: 'power3.out' }, 0.64)
      .to(travelEl, { x: 0, y: 0, scale: 1.015, duration: 0.3, ease: 'power3.out' }, 0.64)
      .to(
        utensilEl,
        { left: '104%', rotation: 14, y: 0, scale: 1, duration: 0.28, ease: 'power3.out' },
        0.68,
      );

    if (shadowEl) {
      tl.to(shadowEl, { scale: 1.02, opacity: 0.56, x: 0, y: 0, duration: 0.3 }, 0.64);
    }

    // PHASE D — Settle (940–1160ms)
    tl.to(rotEl, { rotation: 0, duration: 0.22, ease: 'power2.out' }, 0.94).to(
      travelEl,
      { scale: 1, duration: 0.22, ease: 'power2.out' },
      0.94,
    );

    if (shadowEl) {
      tl.to(shadowEl, { scale: 1, opacity: 0.52, duration: 0.22 }, 0.94);
    }

    // Overlapping ivory headlines (zero blank frame!)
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
        { yPercent: 102, opacity: 0.35 },
        { yPercent: 0, opacity: 1, duration: 0.52, ease: 'power3.out' },
        0.12,
      );
    }
    if (subRef.current) {
      tl.fromTo(
        subRef.current,
        { y: 10, opacity: 0.3 },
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
      className="v11-hero"
      aria-label="Sorotan hidangan utama"
      style={{ background: HERO_THEMES[current.id] ?? HERO_THEMES.niku }}
      onPointerMove={handleHeroPointerMove}
      onPointerLeave={handleHeroPointerLeave}
      onMouseEnter={() => {
        if (autoPlay) setAutoPlay(false);
      }}
    >
      {/* Original Textured Vermilion Washi Grain + Subtle Crimson Wheat & Golden Udon Lines */}
      <div className="v11-hero-art" aria-hidden="true">
        <svg
          className="v11-hero-wheat-svg"
          viewBox="0 0 1440 760"
          fill="none"
          preserveAspectRatio="xMidYMax slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Subtle dark crimson Sanuki wheat silhouettes in bottom-left */}
          <g fill="#5C0810" opacity="0.5">
            <path d="M-20 760 Q 75 610 155 460" stroke="#5C0810" strokeWidth="4" fill="none" />
            <ellipse cx="95" cy="560" rx="18" ry="7" transform="rotate(-48 95 560)" />
            <ellipse cx="118" cy="524" rx="17" ry="6.5" transform="rotate(-45 118 524)" />
            <ellipse cx="140" cy="490" rx="15" ry="6" transform="rotate(-40 140 490)" />
            <ellipse cx="64" cy="585" rx="18" ry="7" transform="rotate(-18 64 585)" />
            <ellipse cx="86" cy="548" rx="17" ry="6.5" transform="rotate(-16 86 548)" />
            <path d="M50 760 Q 170 650 280 570" stroke="#5C0810" strokeWidth="3.5" fill="none" />
            <ellipse cx="185" cy="636" rx="18" ry="6.5" transform="rotate(-24 185 636)" />
            <ellipse cx="222" cy="610" rx="17" ry="6" transform="rotate(-20 222 610)" />
            <ellipse cx="256" cy="586" rx="14" ry="5.5" transform="rotate(-18 256 586)" />
          </g>
          {/* Flowing golden lines inspired by Sanuki udon strands */}
          <path
            d="M-40 715 C 240 655, 480 650, 740 705 C 1020 760, 1240 700, 1480 635"
            stroke="#D4A650"
            strokeOpacity="0.65"
            strokeWidth="2.4"
          />
          <path
            d="M-40 732 C 260 675, 500 670, 760 722 C 1040 772, 1260 718, 1480 656"
            stroke="#F8EEDB"
            strokeOpacity="0.28"
            strokeWidth="1.4"
          />
        </svg>
      </div>

      <div className="container v11-hero-grid">
        {/* Left Expressive Warm Ivory Editorial Typography */}
        <div className="v11-hero-copy">
          <div className="v11-hero-brand-line">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M5 19 C 10 14, 14 10, 19 5"
                stroke="#D4A650"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <ellipse cx="11" cy="11" rx="3.2" ry="1.6" transform="rotate(-45 11 11)" fill="#D4A650" />
              <ellipse cx="15" cy="7" rx="3" ry="1.5" transform="rotate(-45 15 7)" fill="#D4A650" />
              <ellipse cx="14" cy="14" rx="3.2" ry="1.6" transform="rotate(15 14 14)" fill="#D4A650" />
            </svg>
            <span className="v11-hero-kicker">MARUGAME UDON · {current.categoryTag}</span>
          </div>

          <div className="v7-hero-title-mask">
            {outgoing ? (
              <span
                ref={outgoingTitleRef}
                className="v11-hero-title v7-hero-title-outgoing"
                aria-hidden="true"
              >
                {outgoing.headline}
              </span>
            ) : null}
            <h1 ref={incomingTitleRef} className="v11-hero-title v7-hero-title-incoming">
              {current.headline}
            </h1>
          </div>

          <div className="v5-hero-sub-slot">
            <p ref={subRef} className="v11-hero-sub">
              {current.subcopy}
            </p>
          </div>

          <div className="v11-hero-ctas">
            <a href="#build" className="btn v11-btn-ivory">
              <span>Rakit Udonmu</span>
              <ArrowRight size={17} aria-hidden="true" />
            </a>
            <a href="#menu" className="btn v11-btn-ivory-ghost">
              <span>Jelajahi Menu</span>
            </a>
          </div>

          {/* Minimalist 5-Dish Editorial Switcher */}
          <div className="v11-hero-switcher" aria-label="Pilih hidangan unggulan">
            <button
              type="button"
              className="v11-arrow-btn"
              onClick={handlePrev}
              aria-label="Hidangan sebelumnya"
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </button>

            <div className="v11-switcher-tabs" role="tablist" aria-label="Pilih hidangan hero">
              {HERO_SLIDES.map((slide, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={`v11-switcher-tab${isSelected ? ' is-active' : ''}`}
                    onClick={() => selectDish(idx)}
                  >
                    {COMPACT_TAB_LABELS[slide.id] ?? slide.headline}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              className="v11-arrow-btn"
              onClick={handleNext}
              aria-label="Hidangan berikutnya"
            >
              <ChevronRight size={18} aria-hidden="true" />
            </button>

            {!reducedMotion ? (
              <button
                type="button"
                className="v11-arrow-btn"
                onClick={() => setAutoPlay((p) => !p)}
                aria-label={autoPlay ? 'Jeda rotasi otomatis' : 'Putar rotasi otomatis'}
                aria-pressed={autoPlay}
              >
                {autoPlay ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              </button>
            ) : null}
          </div>
        </div>

        {/* Right Oversized Blue-and-White Ceramic Udon Bowl + Warm Ivory Enso Brush Circle */}
        <div className="v11-hero-stage">
          {/* Original Japanese Ivory Enso Brush Circle behind the bowl */}
          <svg
            className="v11-enso-circle"
            viewBox="0 0 400 400"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M 210 26 C 308 26, 378 106, 374 206 C 370 302, 294 374, 198 374 C 108 374, 34 306, 28 214 C 24 148, 62 82, 128 48"
              stroke="#F8EEDB"
              strokeOpacity="0.9"
              strokeWidth="22"
              strokeLinecap="round"
            />
            <path
              d="M 232 38 C 312 46, 366 118, 362 204"
              stroke="#D4A650"
              strokeOpacity="0.35"
              strokeWidth="6"
              strokeLinecap="round"
            />
          </svg>

          {!reducedMotion && !bowlHiddenByScroll ? (
            <div className="v7-bowl-steam" aria-hidden="true" />
          ) : null}

          <div
            ref={heroBowlRef}
            className="v6-hero-bowl-anchor v11-hero-bowl-anchor"
            style={{ visibility: bowlHiddenByScroll ? 'hidden' : 'visible' }}
            data-testid="hero-bowl-anchor"
          >
            <div className="v6-preload-hidden" aria-hidden="true">
              {HERO_SLIDES.map((s) => (
                <img key={s.id} src={s.overheadPath} alt="" loading="eager" />
              ))}
            </div>

            <div ref={bowlTravelRef} className="v8-bowl-travel">
              <div ref={bowlShadowRef} className="v11-bowl-shadow" aria-hidden="true" />

              {/* Single Rotating Master Blue-and-White Ceramic Bowl (rim NEVER splits!) */}
              <div
                ref={bowlRotationRef}
                className="v8-bowl-rotation"
                data-testid="hero-bowl-rotation"
              >
                {outgoing ? (
                  <div className="v6-bowl-layer v6-bowl-layer--outgoing" aria-hidden="true">
                    <OverheadBowl
                      src={outgoing.overheadPath}
                      dishId={outgoing.id}
                      alt=""
                      showCeramicRim={false}
                      priority
                      cropScale={2.08}
                    />
                  </div>
                ) : null}

                <div ref={incomingMaskRef} className="v6-bowl-layer v6-bowl-layer--incoming">
                  <OverheadBowl
                    src={current.overheadPath}
                    dishId={current.id}
                    alt={current.imageAlt}
                    showCeramicRim={false}
                    priority
                    cropScale={2.08}
                  />
                </div>

                {/* ONE unbroken Master Blue-and-White Ceramic Rim rotating with the food */}
                <MasterCeramicRim />
              </div>
            </div>

            <div ref={utensilSweepRef} className="v11-hero-utensil-wrap" aria-hidden="true">
              <UtensilChopsticks />
            </div>
          </div>
        </div>
      </div>

      {/* Smooth Organic Red-to-Wood Atmospheric Blend at Bottom of Hero */}
      <div className="v11-hero-wood-blend" aria-hidden="true" />
    </section>
  );
}
