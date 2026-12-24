import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { HERO_SLIDES } from '../data/menu';
import { assetUrl } from '../utils/assetUrl';
import { OverheadBowl } from './OverheadBowl';

interface HeroShowcaseProps {
  reducedMotion: boolean;
}

export function HeroShowcase({ reducedMotion }: HeroShowcaseProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = HERO_SLIDES[activeIndex];
  const heroRef = useRef<HTMLElement | null>(null);
  const bowlWrapRef = useRef<HTMLDivElement | null>(null);
  const copyWrapRef = useRef<HTMLDivElement | null>(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (reducedMotion) return;
    const bowlEl = bowlWrapRef.current;
    const copyEl = copyWrapRef.current;
    if (!bowlEl || !copyEl) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      if (isFirstRender.current) {
        isFirstRender.current = false;
        tl.fromTo(
          bowlEl,
          { scale: 0.9, rotate: -10, opacity: 0.15 },
          { scale: 1, rotate: 0, opacity: 1, duration: 0.9 },
          0,
        ).fromTo(
          copyEl.querySelectorAll('[data-hero-anim]'),
          { y: 22, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65, stagger: 0.08 },
          0.12,
        );
      } else {
        tl.fromTo(
          bowlEl,
          { scale: 0.88, rotate: -14, opacity: 0.2 },
          { scale: 1, rotate: 0, opacity: 1, duration: 0.72 },
          0,
        ).fromTo(
          copyEl.querySelectorAll('[data-hero-anim]'),
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.48, stagger: 0.06 },
          0.05,
        );
      }
    }, heroRef);

    return () => ctx.revert();
  }, [activeIndex, reducedMotion]);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? HERO_SLIDES.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === HERO_SLIDES.length - 1 ? 0 : prev + 1));
  };

  return (
    <section
      id="home"
      ref={heroRef}
      className="v3-hero"
      aria-label="Sorotan hidangan utama"
      style={
        {
          '--hero-accent': current.accentHue,
        } as React.CSSProperties
      }
    >
      {/* Original illustrated Japanese washi editorial backdrop */}
      <div className="v3-hero-backdrop" aria-hidden="true">
        <img
          src={assetUrl('images/texture/washi-editorial-bg.jpg')}
          alt=""
          className="v3-hero-backdrop-img"
          loading="eager"
          decoding="async"
        />
      </div>

      <div className="container v3-hero-grid">
        {/* Left editorial typography column */}
        <div ref={copyWrapRef} className="v3-hero-copy">
          <div className="v3-hero-meta" data-hero-anim>
            <span className="v3-hanko-inline" aria-hidden="true">
              手打
            </span>
            <span className="v3-hero-tag">{current.categoryTag}</span>
          </div>

          <h1 className="v3-hero-title" data-hero-anim>
            {current.headline}
          </h1>

          <p className="v3-hero-sub" data-hero-anim>
            {current.subcopy}
          </p>

          <p className="v3-hero-note" data-hero-anim>
            {current.flavorNote}
          </p>

          <div className="v3-hero-ctas" data-hero-anim>
            <a href="#build" className="btn btn-primary">
              <span>Rakit Udonmu</span>
              <ArrowRight size={17} aria-hidden="true" />
            </a>
            <a href="#menu" className="btn btn-editorial-outline">
              <span>Jelajahi Menu</span>
            </a>
          </div>

          {/* Minimal editorial dish switcher — no bulky carousel cards */}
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
                    onClick={() => setActiveIndex(idx)}
                  >
                    <span className="v3-switcher-num">{slide.indexLabel}</span>
                    <span className="v3-switcher-name">{slide.headline}</span>
                  </button>
                );
              })}
            </div>

            <div className="v3-switcher-arrows">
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

        {/* Right dominant floating overhead stoneware bowl (55–65% visual weight) */}
        <div className="v3-hero-stage">
          <div className="v3-hero-ring" aria-hidden="true" />
          <div ref={bowlWrapRef} className="v3-hero-bowl-wrap">
            <OverheadBowl
              src={current.overheadPath}
              alt={current.imageAlt}
              priority
              cropScale={1.66}
            />
          </div>

          <div className="v3-hero-hanko" aria-hidden="true">
            <div className="v3-hero-hanko-inner">
              <span className="v3-hero-hanko-jp">丸亀</span>
              <span className="v3-hero-hanko-sub">CONCEPT</span>
            </div>
          </div>

          <p className="v3-hero-caption">
            <strong>{current.item.name}</strong> · Visual studio konseptual (bukan foto resmi)
          </p>
        </div>
      </div>
    </section>
  );
}
