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
  niku: 'radial-gradient(circle at 72% 46%, rgba(196, 154, 108, 0.25) 0%, rgba(244, 233, 210, 0) 62%)',
  'beef-curry':
    'radial-gradient(circle at 72% 46%, rgba(184, 126, 46, 0.28) 0%, rgba(244, 233, 210, 0) 64%)',
  'spicy-tori-baitan':
    'radial-gradient(circle at 72% 46%, rgba(184, 34, 39, 0.22) 0%, rgba(244, 233, 210, 0) 64%)',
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
  const titleRef = useRef<HTMLHeadingElement | null>(null);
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

  // Optional accessible auto-cycle when user enables Play (pauses under reduced motion)
  useEffect(() => {
    if (!autoPlay || reducedMotion) return;
    const timer = window.setInterval(() => {
      setPrevIndex(lastIndexRef.current);
      onSelectIndex((lastIndexRef.current + 1) % HERO_SLIDES.length);
    }, 6200);
    return () => window.clearInterval(timer);
  }, [autoPlay, reducedMotion, onSelectIndex]);

  // Synchronized Utensil-Driven Clip-Path Reveal (780ms)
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

    // Stage 1: Lift utensil to left rim (110ms)
    tl.fromTo(
      utensilEl,
      { left: '96%', rotation: 16, y: 0, scale: 1 },
      { left: '-4%', rotation: -6, y: -14, scale: 1.05, duration: 0.14, ease: 'power2.out' },
      0,
    );

    // Set initial mask completely concealed on the left before sweep
    gsap.set(maskEl, { clipPath: 'inset(0% 100% 0% 0%)' });

    // Stage 2: Sweep utensil left-to-right across the stationary bowl, revealing incoming dish pixel-synced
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

    // Stage 3: Settle utensil back into resting diagonal beside right rim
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

    // Synchronized editorial text mask reveal
    if (metaRef.current) {
      tl.fromTo(
        metaRef.current,
        { y: 10, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.36, ease: 'power2.out' },
        0.1,
      );
    }
    if (titleRef.current) {
      tl.fromTo(
        titleRef.current,
        { yPercent: 105, opacity: 0.2 },
        { yPercent: 0, opacity: 1, duration: 0.52, ease: 'power3.out' },
        0.14,
      );
    }
    if (subRef.current) {
      tl.fromTo(
        subRef.current,
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.44, ease: 'power2.out' },
        0.2,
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

      {/* Layer 2: Dish-specific atmospheric wash */}
      <div
        className="v5-hero-atmosphere"
        aria-hidden="true"
        style={{
          background: DISH_ATMOSPHERES[current.id] ?? DISH_ATMOSPHERES.niku,
        }}
      />

      <div className="container v5-hero-grid">
        {/* Left editorial typography column — fixed slots guarantee <= 2px scroll displacement */}
        <div className="v5-hero-copy">
          <div ref={metaRef} className="v5-hero-tag-row">
            <span className="v3-hero-tag">{current.categoryTag}</span>
          </div>

          <div className="v5-hero-title-mask">
            <h1 ref={titleRef} className="v3-hero-title">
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

          {/* Stationary editorial dish controls */}
          <div className="v3-hero-switcher" aria-label="Pilih hidangan unggulan">
            <div className="v3-switcher-tabs" role="tablist" aria-label="Pilih hidangan hero">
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
                    <span className="v3-switcher-name">{slide.headline}</span>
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
                  {autoPlay ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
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

        {/* Right stationary bowl anchor with utensil-driven clip-path mask transition */}
        <div className="v3-hero-stage">
          <div className="v3-hero-ring" aria-hidden="true" />

          <div
            ref={heroBowlRef}
            className="v6-hero-bowl-anchor"
            style={{ visibility: bowlHiddenByScroll ? 'hidden' : 'visible' }}
            data-testid="hero-bowl-anchor"
          >
            {/* Preload all 3 dish images offscreen so zero blank frames occur */}
            <div className="v6-preload-hidden" aria-hidden="true">
              {HERO_SLIDES.map((s) => (
                <img key={s.id} src={s.overheadPath} alt="" loading="eager" />
              ))}
            </div>

            {/* Outgoing dish layer (stays underneath while incoming wipes over it) */}
            {outgoing ? (
              <div className="v6-bowl-layer v6-bowl-layer--outgoing" aria-hidden="true">
                <OverheadBowl src={outgoing.overheadPath} alt="" priority cropScale={1.66} />
              </div>
            ) : null}

            {/* Incoming / Active dish layer (revealed via synchronized clip-path wipe) */}
            <div ref={incomingMaskRef} className="v6-bowl-layer v6-bowl-layer--incoming">
              <OverheadBowl
                src={current.overheadPath}
                alt={current.imageAlt}
                priority
                cropScale={1.66}
              />
            </div>

            {/* Independent Utensil Layer sweeping in lockstep with the clip-path boundary */}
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
