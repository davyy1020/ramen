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
  const incomingTitleRef = useRef<HTMLHeadingElement | null>(null);
  const outgoingTitleRef = useRef<HTMLSpanElement | null>(null);
  const metaRef = useRef<HTMLDivElement | null>(null);
  const subRef = useRef<HTMLParagraphElement | null>(null);
  const incomingMaskRef = useRef<HTMLDivElement | null>(null);
  const utensilSweepRef = useRef<HTMLDivElement | null>(null);
  const wipeTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const lastIndexRef = useRef(activeIndex);

  const selectDish = (nextIdx: number) => {
    if (nextIdx === activeIndex) return;
    setPrevIndex(activeIndex);
    onSelectIndex(nextIdx);
  };

  const handlePrev = () => {
    const nextIdx = activeIndex === 0 ? HERO_SLIDES.length - 1 : activeIndex - 1;
    selectDish(nextIdx);
  };

  const handleNext = () => {
    const nextIdx = activeIndex === HERO_SLIDES.length - 1 ? 0 : activeIndex + 1;
    selectDish(nextIdx);
  };

  useEffect(() => {
    if (!autoPlay || reducedMotion) return;
    const timer = window.setInterval(() => {
      setPrevIndex(lastIndexRef.current);
      onSelectIndex((lastIndexRef.current + 1) % HERO_SLIDES.length);
    }, 6200);
    return () => window.clearInterval(timer);
  }, [autoPlay, reducedMotion, onSelectIndex]);

  // Synchronized Utensil-Driven Clip-Path Reveal + Overlapping Outgoing/Incoming Headlines (Zero Empty Flash!)
  useEffect(() => {
    const previousIdx = lastIndexRef.current;
    lastIndexRef.current = activeIndex;

    if (wipeTimelineRef.current) {
      wipeTimelineRef.current.kill();
      wipeTimelineRef.current = null;
    }

    const maskEl = incomingMaskRef.current;
    const utensilEl = utensilSweepRef.current;

    if (previousIdx === activeIndex || reducedMotion || !maskEl || !utensilEl) {
      if (maskEl) gsap.set(maskEl, { clipPath: 'inset(0% 0% 0% 0%)' });
      if (utensilEl) gsap.set(utensilEl, { left: '96%', rotation: 16, y: 0, scale: 1 });
      return;
    }

    const proxy = { progress: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        setPrevIndex(null);
      },
    });

    // Stage 1: Lift utensil to left rim
    tl.fromTo(
      utensilEl,
      { left: '96%', rotation: 16, y: 0, scale: 1 },
      { left: '-4%', rotation: -7, y: -16, scale: 1.06, duration: 0.14, ease: 'power2.out' },
      0,
    );

    gsap.set(maskEl, { clipPath: 'inset(0% 100% 0% 0%)' });

    // Stage 2: Sweep utensil left-to-right synced pixel-for-pixel with incoming food mask
    tl.to(
      proxy,
      {
        progress: 1,
        duration: 0.62,
        ease: 'power2.inOut',
        onUpdate: () => {
          const pct = proxy.progress * 100;
          const rightClip = Math.max(0, 100 - pct);
          maskEl.style.clipPath = `inset(0% ${rightClip}% 0% 0%)`;
          utensilEl.style.left = `${-4 + pct * 1.02}%`;
        },
      },
      0.12,
    );

    // Stage 3: Settle utensil back to resting diagonal
    tl.to(
      utensilEl,
      {
        left: '96%',
        rotation: 16,
        y: 0,
        scale: 1,
        duration: 0.18,
        ease: 'power2.out',
      },
      0.72,
    );

    // Overlapping outgoing + incoming headline transition (never blank!)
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
        { yPercent: 0, opacity: 1, duration: 0.48, ease: 'power3.out' },
        0.1,
      );
    }
    if (metaRef.current) {
      tl.fromTo(
        metaRef.current,
        { y: 8, opacity: 0.3 },
        { y: 0, opacity: 1, duration: 0.34, ease: 'power2.out' },
        0.08,
      );
    }
    if (subRef.current) {
      tl.fromTo(
        subRef.current,
        { y: 10, opacity: 0.25 },
        { y: 0, opacity: 1, duration: 0.42, ease: 'power2.out' },
        0.14,
      );
    }

    wipeTimelineRef.current = tl;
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
      onMouseEnter={() => {
        if (autoPlay) setAutoPlay(false);
      }}
    >
      {/* Layer 1: Original illustrated Japanese washi backdrop with gentle live drift */}
      <div className={`v3-hero-backdrop${reducedMotion ? '' : ' v6-ambient-drift'}`} aria-hidden="true">
        <img
          src={assetUrl('images/texture/washi-editorial-bg.jpg')}
          alt=""
          className="v3-hero-backdrop-img"
          loading="eager"
          decoding="async"
        />
      </div>

      {/* Layer 2: Dish-specific atmospheric light wash */}
      <div
        className="v5-hero-atmosphere"
        aria-hidden="true"
        style={{
          background: DISH_ATMOSPHERES[current.id] ?? DISH_ATMOSPHERES.niku,
        }}
      />

      <div className="container v5-hero-grid">
        {/* Left editorial typography column — tight rhythm, overlapping titles, single-row tabs */}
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

          {/* Compact single-row dish switcher — zero awkward 2nd-row wrap */}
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

        {/* Right stationary bowl anchor with utensil-driven clip-path mask + subtle rising steam */}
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
