import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { HERO_SLIDES } from '../data/menu';
import { assetUrl } from '../utils/assetUrl';
import { OverheadBowl } from './OverheadBowl';

interface HeroShowcaseProps {
  reducedMotion: boolean;
}

const DISH_ATMOSPHERES: Record<string, string> = {
  niku: 'radial-gradient(circle at 72% 46%, rgba(196, 154, 108, 0.24) 0%, rgba(244, 233, 210, 0) 62%)',
  'beef-curry':
    'radial-gradient(circle at 72% 46%, rgba(184, 126, 46, 0.28) 0%, rgba(244, 233, 210, 0) 64%)',
  'spicy-tori-baitan':
    'radial-gradient(circle at 72% 46%, rgba(184, 34, 39, 0.2) 0%, rgba(244, 233, 210, 0) 64%)',
};

export function HeroShowcase({ reducedMotion }: HeroShowcaseProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const prevIndexRef = useRef(0);
  const current = HERO_SLIDES[activeIndex];

  const heroRef = useRef<HTMLElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const metaRef = useRef<HTMLDivElement | null>(null);
  const subRef = useRef<HTMLParagraphElement | null>(null);
  const bowlRefs = useRef<Array<HTMLDivElement | null>>([]);
  const isFirstMount = useRef(true);

  useEffect(() => {
    const prevIdx = prevIndexRef.current;
    prevIndexRef.current = activeIndex;

    const bowls = bowlRefs.current;
    const incomingBowl = bowls[activeIndex];
    const outgoingBowl = prevIdx !== activeIndex ? bowls[prevIdx] : null;

    if (reducedMotion) {
      isFirstMount.current = false;
      bowls.forEach((el, idx) => {
        if (!el) return;
        gsap.set(el, {
          opacity: idx === activeIndex ? 1 : 0,
          scale: 1,
          x: 0,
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

    bowls.forEach((el) => {
      if (el) gsap.killTweensOf(el);
    });
    if (titleRef.current) gsap.killTweensOf(titleRef.current);
    if (metaRef.current) gsap.killTweensOf(metaRef.current);
    if (subRef.current) gsap.killTweensOf(subRef.current);

    const ctx = gsap.context(() => {
      if (isFirstMount.current) {
        isFirstMount.current = false;
        bowls.forEach((el, idx) => {
          if (!el) return;
          gsap.set(el, {
            opacity: idx === activeIndex ? 1 : 0,
            scale: idx === activeIndex ? 1 : 0.9,
            x: 0,
            rotate: 0,
            zIndex: idx === activeIndex ? 2 : 1,
            pointerEvents: idx === activeIndex ? 'auto' : 'none',
          });
        });

        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        if (titleRef.current) {
          tl.fromTo(titleRef.current, { yPercent: 105, opacity: 0.2 }, { yPercent: 0, opacity: 1, duration: 0.65 }, 0.05);
        }
        if (incomingBowl) {
          tl.fromTo(
            incomingBowl,
            { scale: 0.92, rotate: -8, opacity: 0.2 },
            { scale: 1, rotate: 0, opacity: 1, duration: 0.8 },
            0.08,
          );
        }
        if (subRef.current) {
          tl.fromTo(subRef.current, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5 }, 0.18);
        }
        return;
      }

      bowls.forEach((el, idx) => {
        if (!el || idx === activeIndex || idx === prevIdx) return;
        gsap.set(el, { opacity: 0, scale: 0.9, x: 0, zIndex: 0, pointerEvents: 'none' });
      });

      const tl = gsap.timeline();

      if (outgoingBowl) {
        gsap.set(outgoingBowl, { zIndex: 1, pointerEvents: 'none' });
        tl.to(
          outgoingBowl,
          {
            opacity: 0,
            x: direction * -42,
            scale: 0.88,
            rotate: direction * 11,
            duration: 0.45,
            ease: 'power2.inOut',
          },
          0,
        );
      }

      if (incomingBowl) {
        gsap.set(incomingBowl, { zIndex: 2, pointerEvents: 'auto' });
        tl.fromTo(
          incomingBowl,
          { opacity: 0, x: direction * 48, scale: 1.05, rotate: direction * -11 },
          {
            opacity: 1,
            x: 0,
            scale: 1,
            rotate: 0,
            duration: 0.64,
            ease: 'power3.out',
          },
          0.06,
        );
      }

      if (metaRef.current) {
        tl.fromTo(
          metaRef.current,
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.36, ease: 'power2.out' },
          0.05,
        );
      }
      if (titleRef.current) {
        tl.fromTo(
          titleRef.current,
          { yPercent: 105, opacity: 0.15 },
          { yPercent: 0, opacity: 1, duration: 0.52, ease: 'power3.out' },
          0.08,
        );
      }
      if (subRef.current) {
        tl.fromTo(
          subRef.current,
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.44, ease: 'power2.out' },
          0.14,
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
      className="v5-hero"
      aria-label="Sorotan hidangan utama"
    >
      {/* Layer 1: Original illustrated Japanese washi backdrop */}
      <div className="v3-hero-backdrop" aria-hidden="true">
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
        {/* Left editorial typography column — fixed slots prevent even 1px scroll shift */}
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

        {/* Right dominant floating overhead stoneware bowl (55–60% visual weight, zero clutter) */}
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

          <p className="v3-hero-caption">
            <strong>{current.item.name}</strong> · Visual konseptual
          </p>
        </div>
      </div>
    </section>
  );
}
