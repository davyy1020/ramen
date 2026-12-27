import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCw,
  Search,
} from 'lucide-react';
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

if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
  gsap.registerPlugin(ScrollTrigger);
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

const HERO_WATERMARKS: Record<string, string> = {
  niku: 'NIKU UDON',
  'beef-curry': 'BEEF CURRY UDON',
  'spicy-tori-baitan': 'SPICY TORI BAITAN',
  'tori-baitan': 'TORI BAITAN UDON',
  'chicken-katsu-curry': 'KATSU CURRY UDON',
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
  const [spinPaused, setSpinPaused] = useState(false);
  const [mobilePickerOpen, setMobilePickerOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  const totalSlides = HERO_SLIDES.length;
  const current = HERO_SLIDES[activeIndex] ?? HERO_SLIDES[0];
  const prevNeighbor = HERO_SLIDES[(activeIndex - 1 + totalSlides) % totalSlides];
  const nextNeighbor = HERO_SLIDES[(activeIndex + 1) % totalSlides];
  const outgoing =
    prevIndex !== null && prevIndex !== activeIndex ? HERO_SLIDES[prevIndex] : null;

  const heroRef = useRef<HTMLElement | null>(null);
  const watermarkRef = useRef<HTMLDivElement | null>(null);
  const udonWavePrimaryRef = useRef<SVGPathElement | null>(null);
  const udonWaveAccentRef = useRef<SVGPathElement | null>(null);
  const heroCopyRef = useRef<HTMLDivElement | null>(null);
  const orbitParallaxRef = useRef<HTMLDivElement | null>(null);
  const bowlTravelRef = useRef<HTMLDivElement | null>(null);
  const bowlRotationRef = useRef<HTMLDivElement | null>(null);
  const bowlShadowRef = useRef<HTMLDivElement | null>(null);
  const incomingMaskRef = useRef<HTMLDivElement | null>(null);
  const utensilSweepRef = useRef<HTMLDivElement | null>(null);
  const leftOrbitRef = useRef<HTMLButtonElement | null>(null);
  const rightOrbitRef = useRef<HTMLButtonElement | null>(null);

  const incomingTitleRef = useRef<HTMLHeadingElement | null>(null);
  const outgoingTitleRef = useRef<HTMLSpanElement | null>(null);
  const subRef = useRef<HTMLParagraphElement | null>(null);

  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const activeTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const lastIndexRef = useRef(activeIndex);
  const directionRef = useRef<1 | -1>(1);
  const switchTokenRef = useRef(0);
  const hasEnteredRef = useRef(false);

  // Preload & warm-decode all 5 photorealistic hero dish images once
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

  // Track hero viewport visibility so spin & autoplay pause when Hero leaves screen
  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        setIsVisible(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.2 },
    );
    observer.observe(heroEl);
    return () => observer.disconnect();
  }, []);

  // V17 Scroll-Triggered Entrance Choreography (fires as user exits Kedai Opening Movie into 3-Bowl Hero; instant visible in jsdom/reducedMotion)
  useEffect(() => {
    if (hasEnteredRef.current) return;
    hasEnteredRef.current = true;
    if (
      reducedMotion ||
      typeof window === 'undefined' ||
      navigator.userAgent.toLowerCase().includes('jsdom')
    ) {
      return;
    }

    const heroEl = heroRef.current;
    const travelEl = bowlTravelRef.current;
    const rotEl = bowlRotationRef.current;
    const shadowEl = bowlShadowRef.current;
    const utensilEl = utensilSweepRef.current;
    const leftEl = leftOrbitRef.current;
    const rightEl = rightOrbitRef.current;
    const copyEl = heroCopyRef.current;
    const wave1 = udonWavePrimaryRef.current;
    const wave2 = udonWaveAccentRef.current;
    if (!heroEl || !travelEl || !rotEl || !utensilEl) return;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: heroEl,
        start: 'top 80%',
        once: true,
      },
    });

    // 1. Staggered editorial entrance (kicker -> headline -> subcopy -> CTAs -> switcher)
    if (copyEl) {
      const revealEls = copyEl.querySelectorAll(
        '.v11-hero-brand-line, .v12-hero-title-mask, .v12-hero-sub, .v12-hero-ctas, .v14-hero-kake-link, .v14-hero-switcher',
      );
      tl.fromTo(
        revealEls,
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.64,
          stagger: 0.065,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
        0.04,
      );
    }

    // 2. Signature golden Sanuki udon wave draws itself smoothly across the Hero horizon
    [wave1, wave2].forEach((path, i) => {
      if (!path || typeof path.getTotalLength !== 'function') return;
      const len = path.getTotalLength();
      if (len > 0) {
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
        tl.to(
          path,
          { strokeDashoffset: 0, duration: 1.25, ease: 'power2.inOut' },
          0.12 + i * 0.08,
        );
      }
    });

    // 3. Center bowl & flanking orbit bowls sweep cleanly into place
    tl.fromTo(
      travelEl,
      { y: -26, x: 24, scale: 0.88 },
      { y: 0, x: 0, scale: 1, duration: 0.82, ease: 'power3.out' },
      0.04,
    ).fromTo(
      rotEl,
      { rotation: -22 },
      { rotation: 0, duration: 0.86, ease: 'power3.out' },
      0.04,
    );

    if (leftEl) {
      tl.fromTo(
        leftEl,
        { x: -36, y: 14, scale: 0.78, opacity: 0 },
        { x: 0, y: 0, scale: 1, opacity: 0.84, duration: 0.76, ease: 'power3.out', clearProps: 'opacity' },
        0.16,
      );
    }
    if (rightEl) {
      tl.fromTo(
        rightEl,
        { x: 36, y: 14, scale: 0.78, opacity: 0 },
        { x: 0, y: 0, scale: 1, opacity: 0.84, duration: 0.76, ease: 'power3.out', clearProps: 'opacity' },
        0.2,
      );
    }

    if (shadowEl) {
      tl.fromTo(
        shadowEl,
        { scale: 1.08, opacity: 0.22, y: 16 },
        { scale: 1, opacity: 0.52, y: 0, duration: 0.82, ease: 'power3.out' },
        0.04,
      );
    }

    tl.fromTo(
      utensilEl,
      { y: -22, opacity: 0, rotation: 22 },
      { y: 0, opacity: 1, rotation: 13, duration: 0.68, ease: 'power3.out' },
      0.16,
    );

    // Keep entrance timeline independent from dish-switch activeTimelineRef so mount never kills it!
    return () => {
      tl.kill();
    };
  }, [reducedMotion]);

  // V15 Desktop Cursor Depth Parallax (fine pointer only, GPU quickTo, auto-resets on leave)
  useEffect(() => {
    const heroEl = heroRef.current;
    if (
      reducedMotion ||
      !heroEl ||
      typeof window.matchMedia !== 'function' ||
      !window.matchMedia('(pointer: fine)').matches
    ) {
      return;
    }

    const watermarkEl = watermarkRef.current;
    const stageEl = orbitParallaxRef.current;
    if (!watermarkEl && !stageEl) return;

    const wmX = watermarkEl
      ? gsap.quickTo(watermarkEl, 'x', { duration: 0.8, ease: 'power3.out' })
      : null;
    const wmY = watermarkEl
      ? gsap.quickTo(watermarkEl, 'y', { duration: 0.8, ease: 'power3.out' })
      : null;
    const stX = stageEl
      ? gsap.quickTo(stageEl, 'x', { duration: 0.65, ease: 'power3.out' })
      : null;
    const stY = stageEl
      ? gsap.quickTo(stageEl, 'y', { duration: 0.65, ease: 'power3.out' })
      : null;

    const onMove = (e: PointerEvent) => {
      const rect = heroEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1..1
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      wmX?.(nx * -18);
      wmY?.(ny * -9);
      stX?.(nx * 12);
      stY?.(ny * 8);
    };

    const onLeave = () => {
      wmX?.(0);
      wmY?.(0);
      stX?.(0);
      stY?.(0);
    };

    heroEl.addEventListener('pointermove', onMove, { passive: true });
    heroEl.addEventListener('pointerleave', onLeave, { passive: true });
    return () => {
      heroEl.removeEventListener('pointermove', onMove);
      heroEl.removeEventListener('pointerleave', onLeave);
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

  // Optional carousel auto-cycle pauses on user interaction, focus, offscreen, or reduced motion
  useEffect(() => {
    if (!autoPlay || reducedMotion || !isVisible) return;
    const timer = window.setInterval(() => {
      directionRef.current = 1;
      setPrevIndex(lastIndexRef.current);
      onSelectIndex((lastIndexRef.current + 1) % HERO_SLIDES.length);
    }, 6200);
    return () => window.clearInterval(timer);
  }, [autoPlay, reducedMotion, isVisible, onSelectIndex]);

  // V15 Photorealistic 3-Bowl Curved Orbital Switch + Synced Interior Reveal
  useEffect(() => {
    const previousIdx = lastIndexRef.current;
    lastIndexRef.current = activeIndex;

    // Never interfere with the opening choreography on initial mount
    if (previousIdx === activeIndex) {
      return;
    }

    if (activeTimelineRef.current) {
      activeTimelineRef.current.kill();
      activeTimelineRef.current = null;
    }

    const travelEl = bowlTravelRef.current;
    const rotEl = bowlRotationRef.current;
    const shadowEl = bowlShadowRef.current;
    const maskEl = incomingMaskRef.current;
    const utensilEl = utensilSweepRef.current;
    const leftEl = leftOrbitRef.current;
    const rightEl = rightOrbitRef.current;

    if (reducedMotion || !travelEl || !rotEl || !maskEl || !utensilEl) {
      if (travelEl) gsap.set(travelEl, { x: 0, y: 0, scale: 1 });
      if (rotEl) gsap.set(rotEl, { rotation: 0 });
      if (shadowEl) gsap.set(shadowEl, { scale: 1, opacity: 0.5, x: 0, y: 0 });
      if (maskEl) gsap.set(maskEl, { clipPath: 'inset(0% 0% 0% 0%)' });
      if (utensilEl) gsap.set(utensilEl, { left: '103%', rotation: 13, y: 0, scale: 1 });
      if (leftEl) gsap.set(leftEl, { x: 0, scale: 1, opacity: 0.84 });
      if (rightEl) gsap.set(rightEl, { x: 0, scale: 1, opacity: 0.84 });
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

    // V15 True Payakumbuah Curved Orbital Swap:
    // Center bowl arcs boldly from incoming side orbit (scale 0.64 -> 1, 38deg rotational sweep)
    // while both flanking bowls simultaneously glide along the orbital curve!
    tl.fromTo(
      travelEl,
      { x: 118 * dir, y: -42, scale: 0.66 },
      { x: 0, y: 0, scale: 1, duration: 0.72, ease: 'power3.out' },
      0,
    )
      .fromTo(
        rotEl,
        { rotation: 38 * dir },
        { rotation: 0, duration: 0.76, ease: 'power3.out' },
        0,
      )
      .to(
        utensilEl,
        {
          left: sweepRightToLeft ? '100%' : '0%',
          rotation: sweepRightToLeft ? 4 : -4,
          y: -10,
          scale: 1.04,
          duration: 0.14,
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
        0.1,
      )
      .to(
        utensilEl,
        { left: '98%', rotation: 13, y: 0, scale: 1, duration: 0.24, ease: 'power3.out' },
        0.46,
      );

    // Flanking neighbor bowls smoothly sweep around the orbital arc (zero rim collision!)
    if (leftEl) {
      tl.fromTo(
        leftEl,
        { x: 64 * dir, y: 18, scale: 0.72, rotation: 24 * dir, opacity: 0.28 },
        { x: 0, y: 0, scale: 1, rotation: 0, opacity: 0.86, duration: 0.68, ease: 'power3.out' },
        0.03,
      );
    }
    if (rightEl) {
      tl.fromTo(
        rightEl,
        { x: 64 * dir, y: 18, scale: 0.72, rotation: 24 * dir, opacity: 0.28 },
        { x: 0, y: 0, scale: 1, rotation: 0, opacity: 0.86, duration: 0.68, ease: 'power3.out' },
        0.03,
      );
    }

    if (shadowEl) {
      tl.to(shadowEl, { opacity: 0.42, duration: 0.2 }, 0.08).to(
        shadowEl,
        { opacity: 0.52, duration: 0.28 },
        0.34,
      );
    }

    if (outgoingTitleRef.current) {
      tl.fromTo(
        outgoingTitleRef.current,
        { yPercent: 0, opacity: 1 },
        { yPercent: -102, opacity: 0, duration: 0.26, ease: 'power2.in' },
        0.02,
      );
    }
    if (incomingTitleRef.current) {
      tl.fromTo(
        incomingTitleRef.current,
        { yPercent: 102, opacity: 0.3 },
        { yPercent: 0, opacity: 1, duration: 0.4, ease: 'power3.out' },
        0.08,
      );
    }
    if (subRef.current) {
      tl.fromTo(
        subRef.current,
        { y: 8, opacity: 0.35 },
        { y: 0, opacity: 1, duration: 0.36, ease: 'power2.out' },
        0.12,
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

  // Horizontal swipe gesture with strict horizontal intent lock so vertical scrolling is NEVER hijacked
  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (dx < 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
  };

  const handleStagePointerCancel = () => {
    swipeStartRef.current = null;
  };

  const hasExactBase = current.builderBaseId !== null;
  const primaryCtaLabel = hasExactBase
    ? `Rakit ${current.shortLabel}`
    : 'Pilih dasar udon';
  const watermarkText = HERO_WATERMARKS[current.id] ?? current.headline.toUpperCase();
  const isSpinRunning = !spinPaused && !reducedMotion && isVisible && !bowlHiddenByScroll;

  return (
    <section
      id="featured-bowls"
      ref={heroRef}
      className="v11-hero v12-hero v14-hero"
      aria-label="Sorotan hidangan utama"
      style={{ background: HERO_THEMES[current.id] ?? HERO_THEMES.niku }}
      onFocus={() => {
        if (autoPlay) setAutoPlay(false);
      }}
      onPointerDown={() => {
        if (autoPlay) setAutoPlay(false);
      }}
    >
      {/* Washi fiber grain + Editorial watermark + Sanuki wheat & self-drawing ivory-gold udon strand */}
      <div className="v11-hero-art v12-hero-art" aria-hidden="true">
        <div className="v12-washi-grain" />
        <div ref={watermarkRef} className="v13-hero-giant-bg-title" key={current.id}>
          {watermarkText}
        </div>
        <svg
          className="v11-hero-wheat-svg"
          viewBox="0 0 1440 760"
          fill="none"
          preserveAspectRatio="xMidYMax slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g fill="#2A0408" opacity="0.26">
            <path d="M-12 760 Q 52 630 112 495" stroke="#2A0408" strokeWidth="3.2" fill="none" />
            <ellipse cx="66" cy="586" rx="15" ry="5.5" transform="rotate(-48 66 586)" />
            <ellipse cx="86" cy="550" rx="14" ry="5.2" transform="rotate(-44 86 550)" />
            <ellipse cx="104" cy="516" rx="12.5" ry="4.8" transform="rotate(-40 104 516)" />
            <ellipse cx="42" cy="608" rx="15" ry="5.5" transform="rotate(-18 42 608)" />
            <ellipse cx="60" cy="574" rx="14" ry="5" transform="rotate(-16 60 574)" />
          </g>
          <path
            ref={udonWavePrimaryRef}
            d="M-30 718 C 240 668, 520 678, 820 612 C 1035 566, 1180 658, 1470 712"
            stroke="#FFF3DA"
            strokeOpacity="0.46"
            strokeWidth="2.3"
          />
          <path
            ref={udonWaveAccentRef}
            d="M-30 721 C 240 671, 520 681, 820 615 C 1035 569, 1180 661, 1470 715"
            stroke="#C39451"
            strokeOpacity="0.62"
            strokeWidth="1.2"
          />
        </svg>
      </div>

      <div className="container v11-hero-grid v12-hero-grid v14-hero-grid">
        {/* Left Editorial Column — Laptop-height-safe typography & inline single-row switcher */}
        <div ref={heroCopyRef} className="v11-hero-copy v12-hero-copy v14-hero-copy">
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

          <div className="v12-hero-text-group v14-hero-text-group">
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
            className="v12-hero-kake-link v14-hero-kake-link"
            onClick={onStartFromKake}
            data-testid="hero-start-kake-btn"
          >
            Atau mulai dari awal (Kake Udon)
          </button>

          {/* Compact Single-Row 5-Dish Switcher + Inline Turntable Pause */}
          <div className="v11-hero-switcher v12-hero-switcher v14-hero-switcher" aria-label="Pilih hidangan unggulan">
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
              <>
                <button
                  type="button"
                  className="v11-arrow-btn v12-autoplay-btn"
                  onClick={() => setAutoPlay((p) => !p)}
                  aria-label={autoPlay ? 'Jeda ganti otomatis' : 'Ganti hidangan otomatis'}
                  aria-pressed={autoPlay}
                  title={autoPlay ? 'Jeda ganti otomatis' : 'Ganti otomatis'}
                >
                  {autoPlay ? (
                    <Pause size={14} aria-hidden="true" />
                  ) : (
                    <Play size={14} aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  className={`v13-control-pill v14-spin-pill${spinPaused ? ' is-paused' : ''}`}
                  onClick={() => setSpinPaused((p) => !p)}
                  aria-pressed={spinPaused}
                  data-testid="hero-spin-toggle"
                >
                  <RotateCw size={13} aria-hidden="true" />
                  <span>{spinPaused ? 'Putar' : 'Jeda putar'}</span>
                </button>
              </>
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

        {/* Right Photorealistic 3-Bowl Rotating Orbit Stage — Strict Flex Gap (0 Rim Collision!) */}
        <div
          className="v11-hero-stage v12-hero-stage v13-hero-stage v14-orbit-stage"
          onPointerDown={handleStagePointerDown}
          onPointerUp={handleStagePointerUp}
          onPointerCancel={handleStagePointerCancel}
          data-testid="hero-orbit-stage"
        >
          {/* Subtle organic dry-ink brush accent behind center bowl */}
          <svg
            className={`v12-dry-brush-accent${bowlHiddenByScroll ? ' is-faded' : ''}`}
            viewBox="0 0 400 400"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M 272 34 C 344 76, 382 158, 366 244 C 358 286, 336 322, 304 346"
              stroke="#FFF3DA"
              strokeOpacity="0.14"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray="165 14 70 18 40"
            />
            <path
              d="M 76 326 C 36 276, 22 204, 42 138"
              stroke="#C39451"
              strokeOpacity="0.16"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray="92 16 44"
            />
          </svg>

          <div ref={orbitParallaxRef} className="v14-orbit-row">
            {/* Left Flanking Orbit Bowl (Previous Dish — Clickable, Separated Cleanly!) */}
            <button
              ref={leftOrbitRef}
              type="button"
              className={`v14-orbit-side v14-orbit-side--prev${bowlHiddenByScroll ? ' is-receded' : ''}`}
              onClick={handlePrev}
              aria-label={`Pilih hidangan sebelumnya: ${prevNeighbor.headline}`}
              data-testid="hero-orbit-prev-bowl"
            >
              <span
                className={`v14-side-spin${isSpinRunning ? ' is-spinning' : ''}`}
                aria-hidden="true"
              >
                <OverheadBowl
                  src={prevNeighbor.overheadPath}
                  dishId={prevNeighbor.id}
                  alt=""
                />
              </span>
              <span className="v14-orbit-side-label">{prevNeighbor.shortLabel}</span>
            </button>

            {/* Center Dominant Photorealistic Ceramic Bowl (Same Asset as Builder!) */}
            <div
              ref={heroBowlRef}
              className="v6-hero-bowl-anchor v11-hero-bowl-anchor v14-orbit-center"
              style={{ visibility: bowlHiddenByScroll ? 'hidden' : 'visible' }}
              data-testid="hero-bowl-anchor"
            >
              {!reducedMotion && !bowlHiddenByScroll ? (
                <div className="v15-hero-steam" aria-hidden="true">
                  <span className="v15-steam-wisp v15-steam-wisp--1" />
                  <span className="v15-steam-wisp v15-steam-wisp--2" />
                  <span className="v15-steam-wisp v15-steam-wisp--3" />
                </div>
              ) : null}

              <div ref={bowlTravelRef} className="v8-bowl-travel">
                <div ref={bowlShadowRef} className="v11-bowl-shadow" aria-hidden="true" />

                <div className="v14-bowl-tilt">
                  <div
                    ref={bowlRotationRef}
                    className="v8-bowl-rotation"
                    data-testid="hero-bowl-rotation"
                  >
                    <div className={`v14-turntable-spin${isSpinRunning ? ' is-spinning' : ''}`}>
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
                </div>
              </div>

              <div ref={utensilSweepRef} className="v11-hero-utensil-wrap v14-hero-utensil" aria-hidden="true">
                <UtensilChopsticks />
              </div>
            </div>

            {/* Right Flanking Orbit Bowl (Next Dish — Clickable, Separated Cleanly!) */}
            <button
              ref={rightOrbitRef}
              type="button"
              className={`v14-orbit-side v14-orbit-side--next${bowlHiddenByScroll ? ' is-receded' : ''}`}
              onClick={handleNext}
              aria-label={`Pilih hidangan berikutnya: ${nextNeighbor.headline}`}
              data-testid="hero-orbit-next-bowl"
            >
              <span
                className={`v14-side-spin v14-side-spin--reverse${isSpinRunning ? ' is-spinning' : ''}`}
                aria-hidden="true"
              >
                <OverheadBowl
                  src={nextNeighbor.overheadPath}
                  dishId={nextNeighbor.id}
                  alt=""
                />
              </span>
              <span className="v14-orbit-side-label">{nextNeighbor.shortLabel}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Seamless wine-red to warm Hinoki wood atmospheric horizon */}
      <div className="v11-hero-wood-blend" aria-hidden="true" />
    </section>
  );
}
