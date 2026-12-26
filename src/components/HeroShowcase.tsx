import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, Pause, Play, Search } from 'lucide-react';
import { HERO_SLIDES, type HeroSlide } from '../data/menu';
import { MasterCeramicRim } from './MasterCeramicRim';
import { OverheadBowl } from './OverheadBowl';
import { UtensilChopsticks } from './UtensilChopsticks';

interface HeroShowcaseProps {
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  heroBowlRef: React.RefObject<HTMLDivElement | null>;
  bowlHiddenByScroll: boolean;
  reducedMotion: boolean;
  onBuildFromHero: (slide: HeroSlide) => void;
  onStartFromKake: () => void;
  onOpenMenuSearch: (prefillQuery?: string) => void;
}

const HERO_THEMES: Record<string, string> = {
  niku: 'radial-gradient(circle at 68% 48%, #AD1823 0%, #86111B 48%, #600F18 100%)',
  'beef-curry':
    'radial-gradient(circle at 68% 48%, #B26A1E 0%, #834412 52%, #522309 100%)',
  'spicy-tori-baitan':
    'radial-gradient(circle at 68% 48%, #BD381E 0%, #8E1E14 52%, #5B0F0D 100%)',
  'tori-baitan':
    'radial-gradient(circle at 68% 48%, #8F2530 0%, #5B1924 52%, #2B1F30 100%)',
  'chicken-katsu-curry':
    'radial-gradient(circle at 68% 48%, #A5631A 0%, #773E11 52%, #491F08 100%)',
};

export function HeroShowcase({
  activeIndex,
  onSelectIndex,
  heroBowlRef,
  bowlHiddenByScroll,
  reducedMotion,
  onBuildFromHero,
  onStartFromKake,
  onOpenMenuSearch,
}: HeroShowcaseProps) {
  const [prevIndex, setPrevIndex] = useState<number | null>(null);
  const [autoPlay, setAutoPlay] = useState(false);
  const [mobilePickerOpen, setMobilePickerOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  const current = HERO_SLIDES[activeIndex] ?? HERO_SLIDES[0];
  const outgoing =
    prevIndex !== null && prevIndex !== activeIndex ? HERO_SLIDES[prevIndex] : null;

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
  const lastIndexRef = useRef(activeIndex);
  const directionRef = useRef<1 | -1>(1);
  const switchTokenRef = useRef(0);
  const hasEnteredRef = useRef(false);

  // Preload & warm-decode all 5 hero dish images once
  useEffect(() => {
    HERO_SLIDES.forEach((slide) => {
      const img = new Image();
      img.src = slide.overheadPath;
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {
          // Graceful fallback handled by OverheadBowl onError
        });
      }
    });
  }, []);

  // Track hero viewport visibility so autoplay pauses when hero leaves screen
  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        setIsVisible(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.25 },
    );
    observer.observe(heroEl);
    return () => observer.disconnect();
  }, []);

  // Gentle initial entrance: bowl already visible, glides down ~20px (-5deg -> 0deg) over 740ms, chopsticks follow +100ms
  useEffect(() => {
    if (hasEnteredRef.current) return;
    hasEnteredRef.current = true;
    if (reducedMotion) return;

    const travelEl = bowlTravelRef.current;
    const rotEl = bowlRotationRef.current;
    const shadowEl = bowlShadowRef.current;
    const utensilEl = utensilSweepRef.current;
    if (!travelEl || !rotEl || !utensilEl) return;

    const tl = gsap.timeline();
    tl.fromTo(
      travelEl,
      { y: -20, x: 0, scale: 1 },
      { y: 0, x: 0, scale: 1, duration: 0.74, ease: 'power3.out' },
      0,
    ).fromTo(
      rotEl,
      { rotation: -5 },
      { rotation: 0, duration: 0.76, ease: 'power3.out' },
      0,
    );

    if (shadowEl) {
      tl.fromTo(
        shadowEl,
        { scale: 1.06, opacity: 0.34, y: 14 },
        { scale: 1, opacity: 0.5, y: 0, duration: 0.74, ease: 'power3.out' },
        0,
      );
    }

    tl.fromTo(
      utensilEl,
      { y: -18, opacity: 0.4, rotation: 18 },
      { y: 0, opacity: 1, rotation: 13, duration: 0.62, ease: 'power3.out' },
      0.1,
    );

    activeTimelineRef.current = tl;
    return () => {
      tl.kill();
    };
  }, [reducedMotion]);

  const selectDish = (nextIdx: number, explicitDir?: 1 | -1, fromUser = true) => {
    if (fromUser && autoPlay) {
      setAutoPlay(false);
    }
    if (nextIdx === activeIndex) {
      setMobilePickerOpen(false);
      return;
    }
    directionRef.current = explicitDir ?? (nextIdx > activeIndex ? 1 : -1);
    switchTokenRef.current += 1;
    const targetSlide = HERO_SLIDES[nextIdx];
    const token = switchTokenRef.current;

    const commitSwitch = () => {
      if (switchTokenRef.current !== token) return;
      setPrevIndex(activeIndex);
      onSelectIndex(nextIdx);
      setMobilePickerOpen(false);
    };

    // Pre-decode target image (with tight timeout so rapid clicks never feel sluggish)
    if (targetSlide && typeof Image !== 'undefined') {
      const pre = new Image();
      pre.src = targetSlide.overheadPath;
      if (pre.complete) {
        commitSwitch();
      } else if (typeof pre.decode === 'function') {
        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          commitSwitch();
        };
        const timer = window.setTimeout(done, 110);
        pre
          .decode()
          .then(() => {
            window.clearTimeout(timer);
            done();
          })
          .catch(() => {
            window.clearTimeout(timer);
            done();
          });
      } else {
        commitSwitch();
      }
    } else {
      commitSwitch();
    }
  };

  const handlePrev = () => {
    const nextIdx = activeIndex === 0 ? HERO_SLIDES.length - 1 : activeIndex - 1;
    selectDish(nextIdx, -1, true);
  };

  const handleNext = () => {
    const nextIdx = activeIndex === HERO_SLIDES.length - 1 ? 0 : activeIndex + 1;
    selectDish(nextIdx, 1, true);
  };

  // Optional autoplay pauses on user interaction, focus, offscreen, or reduced motion
  useEffect(() => {
    if (!autoPlay || reducedMotion || !isVisible) return;
    const timer = window.setInterval(() => {
      directionRef.current = 1;
      setPrevIndex(lastIndexRef.current);
      onSelectIndex((lastIndexRef.current + 1) % HERO_SLIDES.length);
    }, 6200);
    return () => window.clearInterval(timer);
  }, [autoPlay, reducedMotion, isVisible, onSelectIndex]);

  // V12 Refined Dish Transition: max 8deg turn, 660ms total, 1 rim, 1 shadow, synced interior wipe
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

    if (
      previousIdx === activeIndex ||
      reducedMotion ||
      !travelEl ||
      !rotEl ||
      !maskEl ||
      !utensilEl
    ) {
      if (travelEl) gsap.set(travelEl, { x: 0, y: 0, scale: 1 });
      if (rotEl) gsap.set(rotEl, { rotation: 0 });
      if (shadowEl) gsap.set(shadowEl, { scale: 1, opacity: 0.5, x: 0, y: 0 });
      if (maskEl) gsap.set(maskEl, { clipPath: 'inset(0% 0% 0% 0%)' });
      if (utensilEl) gsap.set(utensilEl, { left: '103%', rotation: 13, y: 0, scale: 1 });
      setPrevIndex(null);
      return;
    }

    const dir = directionRef.current;
    const sweepRightToLeft = dir < 0;
    const proxy = { progress: 0 };
    const runToken = switchTokenRef.current;

    const tl = gsap.timeline({
      onComplete: () => {
        if (switchTokenRef.current === runToken) {
          setPrevIndex(null);
        }
      },
    });

    gsap.set(maskEl, {
      clipPath: sweepRightToLeft ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)',
    });

    // Subtle anticipation + restrained 8deg max turn over 660ms keeping exact bowl center & diameter
    tl.to(rotEl, { rotation: -2.5 * dir, duration: 0.11, ease: 'power2.out' }, 0)
      .to(rotEl, { rotation: 8 * dir, duration: 0.29, ease: 'power2.inOut' }, 0.11)
      .to(rotEl, { rotation: 0, duration: 0.26, ease: 'power3.out' }, 0.4)
      .to(
        utensilEl,
        {
          left: sweepRightToLeft ? '100%' : '0%',
          rotation: sweepRightToLeft ? 4 : -4,
          y: -10,
          scale: 1.03,
          duration: 0.12,
          ease: 'power2.out',
        },
        0,
      )
      .to(
        proxy,
        {
          progress: 1,
          duration: 0.36,
          ease: 'power2.inOut',
          onUpdate: () => {
            const pct = proxy.progress * 100;
            if (sweepRightToLeft) {
              const leftClip = Math.max(0, 100 - pct);
              maskEl.style.clipPath = `inset(0% 0% 0% ${leftClip}%)`;
              utensilEl.style.left = `${100 - pct}%`;
            } else {
              const rightClip = Math.max(0, 100 - pct);
              maskEl.style.clipPath = `inset(0% ${rightClip}% 0% 0%)`;
              utensilEl.style.left = `${pct}%`;
            }
          },
        },
        0.12,
      )
      .to(
        utensilEl,
        { left: '103%', rotation: 13, y: 0, scale: 1, duration: 0.2, ease: 'power3.out' },
        0.48,
      );

    if (shadowEl) {
      tl.to(shadowEl, { opacity: 0.44, duration: 0.22 }, 0.1).to(
        shadowEl,
        { opacity: 0.5, duration: 0.28 },
        0.38,
      );
    }

    if (outgoingTitleRef.current) {
      tl.fromTo(
        outgoingTitleRef.current,
        { yPercent: 0, opacity: 1 },
        { yPercent: -102, opacity: 0, duration: 0.28, ease: 'power2.in' },
        0.04,
      );
    }
    if (incomingTitleRef.current) {
      tl.fromTo(
        incomingTitleRef.current,
        { yPercent: 102, opacity: 0.3 },
        { yPercent: 0, opacity: 1, duration: 0.42, ease: 'power3.out' },
        0.1,
      );
    }
    if (subRef.current) {
      tl.fromTo(
        subRef.current,
        { y: 8, opacity: 0.35 },
        { y: 0, opacity: 1, duration: 0.38, ease: 'power2.out' },
        0.14,
      );
    }

    activeTimelineRef.current = tl;
    return () => {
      tl.kill();
    };
  }, [activeIndex, reducedMotion]);

  const handleTabsKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrev();
    } else if (e.key === 'Home') {
      e.preventDefault();
      selectDish(0, -1, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      selectDish(HERO_SLIDES.length - 1, 1, true);
    }
  };

  const hasExactBase = current.builderBaseId !== null;
  const primaryCtaLabel = hasExactBase
    ? `Rakit ${current.shortLabel}`
    : 'Pilih dasar udon';

  return (
    <section
      id="home"
      ref={heroRef}
      className="v11-hero v12-hero"
      aria-label="Sorotan hidangan utama"
      style={{ background: HERO_THEMES[current.id] ?? HERO_THEMES.niku }}
      onFocus={() => {
        if (autoPlay) setAutoPlay(false);
      }}
      onPointerDown={() => {
        if (autoPlay) setAutoPlay(false);
      }}
    >
      {/* Subtle local washi paper fiber texture (3%) + outer wheat stalks (8%) + single ivory-gold udon strand */}
      <div className="v11-hero-art v12-hero-art" aria-hidden="true">
        <div className="v12-washi-grain" />
        <svg
          className="v11-hero-wheat-svg"
          viewBox="0 0 1440 760"
          fill="none"
          preserveAspectRatio="xMidYMax slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Outer Sanuki wheat stalks kept cleanly outside text/buttons (8% opacity) */}
          <g fill="#2A0408" opacity="0.28">
            <path d="M-12 760 Q 52 630 112 495" stroke="#2A0408" strokeWidth="3.2" fill="none" />
            <ellipse cx="66" cy="586" rx="15" ry="5.5" transform="rotate(-48 66 586)" />
            <ellipse cx="86" cy="550" rx="14" ry="5.2" transform="rotate(-44 86 550)" />
            <ellipse cx="104" cy="516" rx="12.5" ry="4.8" transform="rotate(-40 104 516)" />
            <ellipse cx="42" cy="608" rx="15" ry="5.5" transform="rotate(-18 42 608)" />
            <ellipse cx="60" cy="574" rx="14" ry="5" transform="rotate(-16 60 574)" />
          </g>
          {/* Signature "Dari dapur ke meja" single ivory-gold udon strand leading behind bowl into table */}
          <path
            d="M-30 718 C 240 668, 520 678, 820 612 C 1035 566, 1180 658, 1470 712"
            stroke="#FFF3DA"
            strokeOpacity="0.48"
            strokeWidth="2.4"
          />
          <path
            d="M-30 721 C 240 671, 520 681, 820 615 C 1035 569, 1180 661, 1470 715"
            stroke="#C39451"
            strokeOpacity="0.62"
            strokeWidth="1.2"
          />
        </svg>
      </div>

      <div className="container v11-hero-grid v12-hero-grid">
        {/* Left Editorial Column (42%) — Tight title-to-copy rhythm with rock-steady CTA anchor */}
        <div className="v11-hero-copy v12-hero-copy">
          <div className="v11-hero-brand-line">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M5 19 C 10 14, 14 10, 19 5"
                stroke="#C39451"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <ellipse cx="11" cy="11" rx="3" ry="1.5" transform="rotate(-45 11 11)" fill="#C39451" />
              <ellipse cx="15" cy="7" rx="2.8" ry="1.4" transform="rotate(-45 15 7)" fill="#C39451" />
              <ellipse cx="14" cy="14" rx="3" ry="1.5" transform="rotate(15 14 14)" fill="#C39451" />
            </svg>
            <span className="v11-hero-kicker">MARUGAME UDON · {current.categoryTag}</span>
          </div>

          {/* Stable text group: title + description stay tightly coupled (16px gap) even for 1-line titles */}
          <div className="v12-hero-text-group">
            <div className="v12-hero-title-mask">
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

            <p ref={subRef} className="v11-hero-sub v12-hero-sub">
              {current.subcopy}
            </p>
          </div>

          <div className="v11-hero-ctas v12-hero-ctas">
            <button
              type="button"
              className="btn v11-btn-ivory"
              onClick={() => onBuildFromHero(current)}
              data-testid="hero-primary-cta"
            >
              <span>{primaryCtaLabel}</span>
              <ArrowRight size={17} aria-hidden="true" />
            </button>

            {hasExactBase ? (
              <button
                type="button"
                className="btn v11-btn-ivory-ghost"
                onClick={() => onOpenMenuSearch()}
                data-testid="hero-search-menu-btn"
              >
                <Search size={15} aria-hidden="true" />
                <span>Cari menu</span>
              </button>
            ) : (
              <button
                type="button"
                className="btn v11-btn-ivory-ghost"
                onClick={() => onOpenMenuSearch(current.item.name)}
                data-testid="hero-view-dish-btn"
              >
                <span>Lihat menu ini</span>
              </button>
            )}
          </div>

          <button
            type="button"
            className="v12-hero-kake-link"
            onClick={onStartFromKake}
            data-testid="hero-start-kake-btn"
          >
            Atau mulai dari awal (Kake Udon)
          </button>

          {/* Unified Responsive 5-Dish Switcher (Desktop single-row tabs / Mobile compact 01 / 05 · Niku) */}
          <div className="v11-hero-switcher v12-hero-switcher" aria-label="Pilih hidangan unggulan">
            <button
              type="button"
              className="v11-arrow-btn"
              onClick={handlePrev}
              aria-label="Hidangan sebelumnya"
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </button>

            <div
              className="v11-switcher-tabs v12-switcher-desktop-tabs"
              role="tablist"
              aria-label="Pilih hidangan hero"
              onKeyDown={handleTabsKeyDown}
            >
              {HERO_SLIDES.map((slide, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    tabIndex={isSelected ? 0 : -1}
                    className={`v11-switcher-tab${isSelected ? ' is-active' : ''}`}
                    onClick={() => selectDish(idx)}
                  >
                    {slide.shortLabel}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              className="v12-mobile-dish-trigger"
              aria-expanded={mobilePickerOpen}
              aria-controls="hero-mobile-dish-list"
              onClick={() => setMobilePickerOpen((open) => !open)}
              data-testid="mobile-hero-picker-trigger"
            >
              <span className="v12-mobile-dish-counter">
                {current.indexLabel} / 0{HERO_SLIDES.length}
              </span>
              <span className="v12-mobile-dish-dot" aria-hidden="true">
                ·
              </span>
              <span className="v12-mobile-dish-name">{current.shortLabel}</span>
              <ChevronDown
                size={15}
                className={`v12-mobile-chevron${mobilePickerOpen ? ' is-open' : ''}`}
                aria-hidden="true"
              />
            </button>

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
                className="v11-arrow-btn v12-autoplay-btn"
                onClick={() => setAutoPlay((p) => !p)}
                aria-label={autoPlay ? 'Jeda rotasi otomatis' : 'Putar rotasi otomatis'}
                aria-pressed={autoPlay}
              >
                {autoPlay ? (
                  <Pause size={14} aria-hidden="true" />
                ) : (
                  <Play size={14} aria-hidden="true" />
                )}
              </button>
            ) : null}
          </div>

          {mobilePickerOpen ? (
            <div
              id="hero-mobile-dish-list"
              className="v12-mobile-dish-sheet"
              role="listbox"
              aria-label="Daftar lima hidangan utama"
            >
              {HERO_SLIDES.map((slide, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`v12-mobile-dish-option${isSelected ? ' is-active' : ''}`}
                    onClick={() => selectDish(idx)}
                  >
                    <span>
                      {slide.indexLabel} · {slide.headline}
                    </span>
                    <small>{slide.builderBaseId ? 'Bisa dirakit' : 'Menu spesial'}</small>
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        {/* Right Oversized Ceramic Bowl Stage (58%) — Subtle dry-ink brush accent (no solid left-behind ring!) */}
        <div className="v11-hero-stage v12-hero-stage">
          {/* Subtle organic dry-ink brush arc that fades softly when scroll transition begins */}
          <svg
            className={`v12-dry-brush-accent${bowlHiddenByScroll ? ' is-faded' : ''}`}
            viewBox="0 0 400 400"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M 272 34 C 344 76, 382 158, 366 244 C 358 286, 336 322, 304 346"
              stroke="#FFF3DA"
              strokeOpacity="0.16"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray="165 14 70 18 40"
            />
            <path
              d="M 76 326 C 36 276, 22 204, 42 138"
              stroke="#C39451"
              strokeOpacity="0.18"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray="92 16 44"
            />
          </svg>

          {!reducedMotion && !bowlHiddenByScroll ? (
            <div className="v7-bowl-steam" aria-hidden="true" />
          ) : null}

          <div
            ref={heroBowlRef}
            className="v6-hero-bowl-anchor v11-hero-bowl-anchor v12-hero-bowl-anchor"
            style={{ visibility: bowlHiddenByScroll ? 'hidden' : 'visible' }}
            data-testid="hero-bowl-anchor"
          >
            <div ref={bowlTravelRef} className="v8-bowl-travel">
              <div ref={bowlShadowRef} className="v11-bowl-shadow" aria-hidden="true" />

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
                  />
                </div>

                <MasterCeramicRim />
              </div>
            </div>

            <div ref={utensilSweepRef} className="v11-hero-utensil-wrap" aria-hidden="true">
              <UtensilChopsticks />
            </div>
          </div>
        </div>
      </div>

      {/* Seamless wine-red to warm Hinoki wood atmospheric horizon */}
      <div className="v11-hero-wood-blend" aria-hidden="true" />
    </section>
  );
}
