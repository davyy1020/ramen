import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
  gsap.registerPlugin(ScrollTrigger);
}

let activeLenis: Lenis | null = null;

/** Smoothly scrolls to a numeric Y offset via Lenis (falling back cleanly to native scroll). */
export function smoothScrollToY(top: number, duration = 0.72) {
  if (typeof window === 'undefined') return;
  if (activeLenis) {
    activeLenis.scrollTo(top, { duration });
    return;
  }
  const prefersReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top, behavior: prefersReduced ? 'auto' : 'smooth' });
}

/** Smoothly scrolls to a section ID via Lenis using exact numeric top (avoids double header/scroll-margin offset). */
export function smoothScrollToElement(id: string, duration = 0.75) {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const el = document.getElementById(id);
  if (!el) return;
  const headerH = document.querySelector<HTMLElement>('.site-header')?.offsetHeight ?? 72;
  const targetY = Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerH);
  if (activeLenis) {
    activeLenis.scrollTo(targetY, { duration });
    return;
  }
  const prefersReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: targetY, behavior: prefersReduced ? 'auto' : 'smooth' });
}

/**
 * V19 Lenis Smooth Scroll Engine synced 1:1 with GSAP ticker & ScrollTrigger.
 * - Tuned crisp (`duration: 0.68`, `wheelMultiplier: 1.05`) with zero ScrollTrigger double-lerp.
 * - Pauses/resumes without tearing down & recreating Lenis when dialogs toggle.
 */
export function useSmoothScroll(reducedMotion: boolean, paused: boolean) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (
      reducedMotion ||
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function' ||
      typeof window.requestAnimationFrame !== 'function'
    ) {
      return;
    }

    if (navigator.userAgent.toLowerCase().includes('jsdom')) {
      return;
    }

    const lenis = new Lenis({
      duration: 0.68,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1.05,
      touchMultiplier: 1,
      autoRaf: false,
    });

    lenisRef.current = lenis;
    activeLenis = lenis;
    document.documentElement.classList.add('lenis-active');

    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    const onAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const link = target?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute('href');
      if (!hash || hash === '#' || hash === '#main-content') return;
      const destId = hash.slice(1);
      const dest = document.getElementById(destId);
      if (!dest) return;
      e.preventDefault();
      smoothScrollToElement(destId, 0.78);
    };
    document.addEventListener('click', onAnchorClick);

    let fontsActive = true;
    if (document.fonts && typeof document.fonts.ready?.then === 'function') {
      document.fonts.ready.then(() => {
        if (fontsActive) ScrollTrigger.refresh();
      });
    }

    return () => {
      fontsActive = false;
      document.removeEventListener('click', onAnchorClick);
      gsap.ticker.remove(onTick);
      document.documentElement.classList.remove('lenis-active');
      if (activeLenis === lenis) activeLenis = null;
      lenisRef.current = null;
      lenis.destroy();
    };
  }, [reducedMotion]);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (paused) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [paused]);
}
