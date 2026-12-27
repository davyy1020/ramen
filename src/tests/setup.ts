import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { afterAll, afterEach, vi } from 'vitest';

if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

afterEach(() => {
  ScrollTrigger.killAll();
  gsap.globalTimeline.clear();
  cleanup();
  window.localStorage.clear();
});

afterAll(() => {
  ScrollTrigger.killAll();
  ScrollTrigger.clearMatchMedia?.();
  gsap.globalTimeline.clear();
  gsap.ticker.lagSmoothing(0);
});
