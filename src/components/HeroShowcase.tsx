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
  const prevIndexRef = useRef(0);
  const current = HERO_SLIDES[activeIndex];

  const heroRef = useRef<HTMLElement | null>(null);
  const copyWrapRef = useRef<HTMLDivElement | null>(null);
  const bowlRefs = useRef<Array<HTMLDivElement | null>>([]);
  const isFirstMount = useRef(true);

  useEffect(() => {
    const prevIdx = prevIndexRef.current;
    prevIndexRef.current = activeIndex;

    const bowls = bowlRefs.current;
    const incomingBowl = bowls[activeIndex];
    const outgoingBowl = prevIdx !== activeIndex ? bowls[prevIdx] : null;
    const copyEl = copyWrapRef.current;

    if (reducedMotion || isFirstMount.current) {
      isFirstMount.current = false;
      bowls.forEach((el, idx) => {
        if (!el) return;
        gsap.set(el, {
          opacity: idx === activeIndex ? 1 : 0,
          scale: idx === activeIndex ? 1 : 0.92,
          rotate: 0,
          zIndex: idx === activeIndex ? 2 : 1,
          pointerEvents: idx === activeIndex ? 'auto' : 'none',
        });
      });
      return;
    }

    const direction =
      activeIndex === 0 && prevIdx === HERO_SLIDES.length - 1
        ? 1
        : activeIndex === HERO_SLIDES.length - 1 && prevIdx === 0
          ? -1
          : activeIndex >= prevIdx
            ? 1
            : -1;

    // Kill any in-flight tweens cleanly to support rapid repeated clicks with zero conflict
    bowls.forEach((el) => {
      if (el) gsap.killTweensOf(el);
    });
    if (copyEl) {
      gsap.killTweensOf(copyEl.querySelectorAll('[data-hero-anim]'));
    }

    const ctx = gsap.context(() => {
      bowls.forEach((el, idx) => {
        if (!el || idx === activeIndex || idx === prevIdx) return;
        gsap.set(el, { opacity: 0, scale: 0.9, zIndex: 0, pointerEvents: 'none' });
      });

      if (outgoingBowl) {
        gsap.set(outgoingBowl, { zIndex: 1, pointerEvents: 'none' });
        gsap.to(outgoingBowl, {
          opacity: 0,
          scale: 0.88,
          rotate: direction * 12,
          duration: 0.45,
          ease: 'power2.inOut',
        });
      }

      if (incomingBowl) {
        gsap.set(incomingBowl, { zIndex: 2, pointerEvents: 'auto' });
        gsap.fromTo(
          incomingBowl,
          { opacity: 0, scale: 1.07, rotate: direction * -12 },
          {
            opacity: 1,
            scale: 1,
            rotate: 0,
            duration: 0.62,
            ease: 'power3.out',
          },
        );
      }

      if (copyEl) {
        gsap.fromTo(
          copyEl.querySelectorAll('[data-hero-anim]'),
          { y: 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.42,
            stagger: 0.05,
            ease: 'power2.out',
          },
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
        {/* Left editorial typography column with reserved stable height slots (zero CLS / scroll jump) */}
        <div ref={copyWrapRef} className="v3-hero-copy">
          <div className="v3-hero-meta" data-hero-anim>
            <span className="v3-hanko-inline" aria-hidden="true">
              手打
            </span>
            <span className="v3-hero-tag">{current.categoryTag}</span>
          </div>

          <div className="v4-hero-title-slot">
            <h1 className="v3-hero-title" data-hero-anim>
              {current.headline}
            </h1>
          </div>

          <div className="v4-hero-sub-slot">
            <p className="v3-hero-sub" data-hero-anim>
              {current.subcopy}
            </p>
          </div>

          <p className="v3-hero-note" data-hero-anim>
            {current.flavorNote}
          </p>

          <div className="v3-hero-ctas">
            <a href="#build" className="btn btn-primary">
              <span>Rakit Udonmu</span>
              <ArrowRight size={17} aria-hidden="true" />
            </a>
            <a href="#menu" className="btn btn-editorial-outline">
              <span>Jelajahi Menu</span>
            </a>
          </div>

          {/* Minimal editorial dish switcher */}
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

        {/* Right dominant floating overhead stoneware bowl — all 3 preloaded & stacked in fixed geometry */}
        <div className="v3-hero-stage">
          <div className="v3-hero-ring" aria-hidden="true" />

          <div className="v4-hero-bowl-stack">
            {HERO_SLIDES.map((slide, idx) => (
              <div
                key={slide.id}
                ref={(node) => {
                  bowlRefs.current[idx] = node;
                }}
                className="v4-hero-bowl-layer"
                style={{
                  opacity: idx === 0 ? 1 : 0,
                  zIndex: idx === 0 ? 2 : 1,
                }}
                aria-hidden={idx !== activeIndex}
              >
                <OverheadBowl
                  src={slide.overheadPath}
                  alt={slide.imageAlt}
                  priority
                  cropScale={1.66}
                />
              </div>
            ))}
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
