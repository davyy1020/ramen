import { describe, expect, it } from 'vitest';
import { resolveMealLayout } from '../data/bowlLayout';
import { ALL_BUILDER_ITEMS, BUILDER_BASE_IDS, HERO_SLIDES } from '../data/menu';

const QC_EIGHT_ITEMS = [
  'ebi-tempura',
  'chicken-katsu',
  'demo-beef-sukiyaki',
  'demo-soft-egg',
  'demo-negi',
  'demo-wakame',
  'demo-nori-strips',
  'demo-spicy-mayo',
];

const ALL_EIGHTEEN_IDS = ALL_BUILDER_ITEMS.map((item) => item.id);

describe('V12 resolveMealLayout — deterministic silhouette visibility & non-overlap', () => {
  it('places Beef Sukiyaki on left and Ajitama on right with >= 85% visible opaque area in QC 8-item case', () => {
    const forward = resolveMealLayout('kake', QC_EIGHT_ITEMS, 'desktop');
    const reversed = resolveMealLayout('kake', [...QC_EIGHT_ITEMS].reverse(), 'desktop');

    // Selection order must NEVER change final coordinates
    expect(forward.bowlSlots).toEqual(reversed.bowlSlots);
    expect(forward.plateSlots).toEqual(reversed.plateSlots);
    expect(forward.sauceCupSlots).toEqual(reversed.sauceCupSlots);

    const beef = forward.allSlotsById['demo-beef-sukiyaki'];
    const egg = forward.allSlotsById['demo-soft-egg'];
    const spicyMayo = forward.allSlotsById['demo-spicy-mayo'];

    expect(beef.cx).toBeLessThan(45);
    expect(egg.cx).toBeGreaterThan(55);
    expect(Math.hypot(beef.cx - egg.cx, beef.cy - egg.cy)).toBeGreaterThan(28);
    expect(spicyMayo.target).toBe('sauceCup');
    expect(forward.plateCount).toBe(1);
    expect(forward.minPrimaryVisibility).toBeGreaterThanOrEqual(0.85);
  });

  it('maintains >= 85% opaque visibility for every primary item across ALL 18 ingredients on ALL 4 bases', () => {
    expect(ALL_EIGHTEEN_IDS).toHaveLength(18);

    for (const baseId of BUILDER_BASE_IDS) {
      const normal = resolveMealLayout(baseId, ALL_EIGHTEEN_IDS, 'desktop');
      const reversed = resolveMealLayout(baseId, [...ALL_EIGHTEEN_IDS].reverse(), 'desktop');

      expect(normal.bowlSlots).toEqual(reversed.bowlSlots);
      expect(normal.plateSlots).toEqual(reversed.plateSlots);
      expect(normal.plateCount).toBe(2); // 5 tempura split 3+2 across 2 adjacent ceramic plates
      expect(normal.sauceCupSlots).toHaveLength(3); // Spicy Mayo, Tartar Mayo, Abura Sauce in kozara cups
      expect(normal.allSlotsById['demo-chili-oil'].target).toBe('bowl');
      expect(normal.minPrimaryVisibility).toBeGreaterThanOrEqual(0.85);

      for (const slot of [...normal.bowlSlots, ...normal.plateSlots]) {
        if (!slot.isScatter) {
          expect(
            slot.visibleFraction,
            `Base ${baseId}, item ${slot.id} visibleFraction=${slot.visibleFraction}`,
          ).toBeGreaterThanOrEqual(0.85);
        }
      }
    }
  });

  it('uses 5 unique overhead photos across all 5 Hero slides with zero duplicate image URLs', () => {
    expect(HERO_SLIDES).toHaveLength(5);
    const uniquePhotos = new Set(HERO_SLIDES.map((s) => s.overheadPath));
    expect(uniquePhotos.size).toBe(5);
  });
});
