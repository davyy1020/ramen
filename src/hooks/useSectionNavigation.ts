import { useEffect, useState } from 'react';

export const NAV_SECTIONS = [
  { id: 'home', label: 'Beranda' },
  { id: 'build', label: 'Rakit Udon' },
  { id: 'menu', label: 'Menu' },
  { id: 'visit', label: 'Outlet' },
] as const;

export type NavSectionId = (typeof NAV_SECTIONS)[number]['id'];

export function useSectionNavigation(): NavSectionId {
  const [activeId, setActiveId] = useState<NavSectionId>('home');

  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const sectionIds: NavSectionId[] = NAV_SECTIONS.map((s) => s.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const visibilityMap = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visibilityMap.set(
            entry.target.id,
            entry.isIntersecting ? entry.intersectionRatio : 0,
          );
        }

        let bestId: NavSectionId | null = null;
        let bestScore = 0;
        for (const id of sectionIds) {
          const score = visibilityMap.get(id) ?? 0;
          if (score > bestScore) {
            bestScore = score;
            bestId = id;
          }
        }
        if (bestId) {
          setActiveId(bestId);
        }
      },
      {
        rootMargin: '-20% 0px -55% 0px',
        threshold: [0, 0.1, 0.25, 0.5, 0.75],
      },
    );

    elements.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
    };
  }, []);

  return activeId;
}
