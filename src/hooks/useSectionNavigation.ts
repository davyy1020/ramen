import { useEffect, useState } from 'react';

export const NAV_SECTIONS = [
  { id: 'home', label: 'Kedai' },
  { id: 'featured-bowls', label: 'Sajian' },
  { id: 'build', label: 'Rakit Udon' },
  { id: 'menu', label: 'Menu' },
  { id: 'visit', label: 'Outlet' },
] as const;

export type NavSectionId = (typeof NAV_SECTIONS)[number]['id'];

/**
 * Scroll-position spy resilient to GSAP ScrollTrigger pin-spacers.
 * Checks live `getBoundingClientRect().top` of each anchor section so the
 * navbar underline always highlights the exact visible chapter.
 */
export function useSectionNavigation(): NavSectionId {
  const [activeId, setActiveId] = useState<NavSectionId>('home');

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }

    const sectionIds: NavSectionId[] = NAV_SECTIONS.map((s) => s.id);
    let rafId = 0;

    const computeActive = () => {
      rafId = 0;
      const headerH = document.querySelector<HTMLElement>('.site-header')?.offsetHeight ?? 72;
      const threshold = headerH + 140;

      let current: NavSectionId = 'home';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= threshold) {
          current = id;
        }
      }

      // Snap cleanly to Outlet when scrolled all the way to the bottom footer
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
      if (atBottom) {
        current = 'visit';
      }

      setActiveId((prev) => (prev === current ? prev : current));
    };

    const onScrollOrResize = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(computeActive);
      }
    };

    computeActive();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return activeId;
}
