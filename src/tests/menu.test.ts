import { describe, expect, it } from 'vitest';
import { filterMenuItems, MENU_ITEMS } from '../data/menu';

describe('menu dataset & filtering', () => {
  it('has unique stable IDs and no fabricated official prices', () => {
    const ids = new Set(MENU_ITEMS.map((item) => item.id));
    expect(ids.size).toBe(MENU_ITEMS.length);
    for (const item of MENU_ITEMS) {
      expect(item.priceIdr).toBeNull();
      expect(item.officialUrl.startsWith('https://www.marugameudon.co.id/')).toBe(true);
    }
  });

  it('filters by category and performs case-insensitive search', () => {
    const rice = filterMenuItems(MENU_ITEMS, 'Rice', '');
    expect(rice.length).toBeGreaterThan(0);
    expect(rice.every((item) => item.category === 'Rice')).toBe(true);

    const curry = filterMenuItems(MENU_ITEMS, 'Semua', 'cUrRy');
    expect(curry.some((item) => item.id === 'beef-curry')).toBe(true);
    expect(curry.some((item) => item.id === 'beef-curry-rice')).toBe(true);

    const empty = filterMenuItems(MENU_ITEMS, 'Tempura', 'nonexistent-dish-xyz');
    expect(empty).toHaveLength(0);
  });
});
