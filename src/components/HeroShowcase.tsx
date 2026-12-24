import { useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { HERO_SLIDES } from '../data/menu';

interface HeroShowcaseProps {
  reducedMotion: boolean;
}

export function HeroShowcase({ reducedMotion }: HeroShowcaseProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = HERO_SLIDES[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? HERO_SLIDES.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === HERO_SLIDES.length - 1 ? 0 : prev + 1));
  };

  return (
    <section id="home" className="hero-section" aria-label="Sorotan hidangan utama">
      <div className="container hero-grid">
        <div className="hero-copy">
          <span className="hero-kicker">
            <Sparkles size={14} aria-hidden="true" />
            <span>Hangatnya udon, dari suapan pertama</span>
          </span>

          <h1
            className={`hero-title${reducedMotion ? '' : ' is-entering'}`}
            key={`title-${current.id}`}
          >
            {current.headline}
          </h1>

          <p
            className={`hero-dish-sub${reducedMotion ? '' : ' is-entering'}`}
            key={`sub-${current.id}`}
          >
            {current.subcopy}
          </p>

          <p className="hero-flavor-note">
            <span className="hero-flavor-dot" aria-hidden="true" />
            <span>{current.flavorNote}</span>
          </p>

          <div className="hero-ctas">
            <a href="#menu" className="btn btn-primary">
              <span>Jelajahi menu</span>
              <ArrowRight size={17} aria-hidden="true" />
            </a>
            <a href="#build" className="btn btn-secondary">
              <span>Rakit udonmu</span>
            </a>
          </div>

          <div className="hero-controls" aria-label="Pemilih hidangan hero">
            <div className="hero-controls-top">
              <span className="hero-slide-counter" aria-live="polite">
                Hidangan 0{activeIndex + 1} / 0{HERO_SLIDES.length} · {current.eyebrow}
              </span>
              <div className="hero-arrows">
                <button
                  type="button"
                  className="icon-btn"
                  onClick={handlePrev}
                  aria-label="Hidangan sebelumnya"
                >
                  <ChevronLeft size={18} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={handleNext}
                  aria-label="Hidangan berikutnya"
                >
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="hero-slide-tabs" role="tablist" aria-label="Pilih hidangan unggulan">
              {HERO_SLIDES.map((slide, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={`hero-tab${isSelected ? ' is-active' : ''}`}
                    onClick={() => setActiveIndex(idx)}
                  >
                    <span className="hero-tab-num">0{idx + 1}</span>
                    <span className="hero-tab-name">{slide.headline}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="hero-stage">
          <div className="hero-vertical-rail" aria-hidden="true">
            UDON · DASHI · TEMPURA
          </div>

          <div className="hero-hanko-seal" aria-hidden="true">
            <div className="hero-hanko-inner">
              <span className="hero-hanko-jp">手打</span>
              <span className="hero-hanko-sub">Udon Craft</span>
            </div>
          </div>

          <div className="hero-frame">
            <img
              key={current.id}
              src={current.imagePath}
              alt={current.imageAlt}
              className={`hero-photo${reducedMotion ? '' : ' is-entering'}`}
              width={1200}
              height={900}
              fetchPriority="high"
            />
            {!reducedMotion ? <div className="hero-steam" aria-hidden="true" /> : null}
            <div className="hero-frame-caption">
              <span className="hero-caption-dish">{current.item.name}</span>
              <span className="hero-caption-note">Visual konseptual · Bukan foto resmi</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
