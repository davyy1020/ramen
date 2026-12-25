export type IngredientTarget = 'bowl' | 'plate';
export type IngredientTab = 'topping' | 'tempura' | 'garnish' | 'saus';

export interface PlatedCoordinate {
  target: IngredientTarget;
  leftPct: number;
  topPct: number;
  widthPct: number;
  rotateDeg: number;
  zIndex: number;
  contactShadow: string;
}

/**
 * V11 Dual-Container Culinary Placement Engine:
 * - Toppings, garnishes, and sauces plate inside the blue-and-white ceramic udon bowl (0–100% inner canvas).
 * - Tempura items plate naturally on the physical white ceramic serving plate (torizara) beside the bowl.
 */
export const BOWL_INGREDIENT_LAYOUTS: Readonly<Record<string, PlatedCoordinate>> = {
  // --- BOWL TOPPINGS ---
  'demo-beef-sukiyaki': {
    target: 'bowl',
    leftPct: 33,
    topPct: 48,
    widthPct: 36,
    rotateDeg: -8,
    zIndex: 4,
    contactShadow: 'drop-shadow(3px 6px 9px rgba(18, 10, 6, 0.48))',
  },
  'demo-soft-egg': {
    target: 'bowl',
    leftPct: 36,
    topPct: 49,
    widthPct: 28,
    rotateDeg: 10,
    zIndex: 6,
    contactShadow: 'drop-shadow(3px 6px 8px rgba(18, 10, 6, 0.45))',
  },
  'demo-tamago': {
    target: 'bowl',
    leftPct: 62,
    topPct: 54,
    widthPct: 24,
    rotateDeg: -12,
    zIndex: 5,
    contactShadow: 'drop-shadow(3px 5px 8px rgba(18, 10, 6, 0.44))',
  },
  'demo-bawang-sukiyaki': {
    target: 'bowl',
    leftPct: 40,
    topPct: 36,
    widthPct: 26,
    rotateDeg: 14,
    zIndex: 5,
    contactShadow: 'drop-shadow(2px 4px 6px rgba(18, 10, 6, 0.42))',
  },

  // --- BOWL GARNISHES ---
  'demo-negi': {
    target: 'bowl',
    leftPct: 55,
    topPct: 29,
    widthPct: 22,
    rotateDeg: -6,
    zIndex: 8,
    contactShadow: 'drop-shadow(2px 4px 6px rgba(18, 10, 6, 0.4))',
  },
  'demo-tenkasu': {
    target: 'bowl',
    leftPct: 70,
    topPct: 37,
    widthPct: 22,
    rotateDeg: 8,
    zIndex: 7,
    contactShadow: 'drop-shadow(2px 3px 5px rgba(18, 10, 6, 0.36))',
  },
  'demo-wakame': {
    target: 'bowl',
    leftPct: 29,
    topPct: 65,
    widthPct: 23,
    rotateDeg: -14,
    zIndex: 7,
    contactShadow: 'drop-shadow(2px 4px 6px rgba(18, 10, 6, 0.42))',
  },
  'demo-sesame': {
    target: 'bowl',
    leftPct: 52,
    topPct: 50,
    widthPct: 42,
    rotateDeg: 0,
    zIndex: 9,
    contactShadow: 'none',
  },
  'demo-chili-powder': {
    target: 'bowl',
    leftPct: 50,
    topPct: 48,
    widthPct: 38,
    rotateDeg: 0,
    zIndex: 9,
    contactShadow: 'none',
  },
  'demo-nori-strips': {
    target: 'bowl',
    leftPct: 64,
    topPct: 63,
    widthPct: 24,
    rotateDeg: 12,
    zIndex: 8,
    contactShadow: 'drop-shadow(2px 3px 5px rgba(18, 10, 6, 0.4))',
  },

  // --- BOWL SAUCES (clipped to inner food surface) ---
  'demo-spicy-mayo': {
    target: 'bowl',
    leftPct: 50,
    topPct: 52,
    widthPct: 58,
    rotateDeg: -8,
    zIndex: 10,
    contactShadow: 'drop-shadow(0 2px 3px rgba(60, 20, 10, 0.25))',
  },
  'demo-tartar-mayo': {
    target: 'bowl',
    leftPct: 48,
    topPct: 55,
    widthPct: 52,
    rotateDeg: 10,
    zIndex: 10,
    contactShadow: 'drop-shadow(0 2px 3px rgba(40, 30, 15, 0.22))',
  },
  'demo-abura-sauce': {
    target: 'bowl',
    leftPct: 50,
    topPct: 50,
    widthPct: 66,
    rotateDeg: 0,
    zIndex: 3,
    contactShadow: 'none',
  },
  'demo-chili-oil': {
    target: 'bowl',
    leftPct: 50,
    topPct: 50,
    widthPct: 68,
    rotateDeg: 15,
    zIndex: 10,
    contactShadow: 'none',
  },

  // --- PHYSICAL CERAMIC TEMPURA SERVING PLATE (TORIZARA) ---
  'ebi-tempura': {
    target: 'plate',
    leftPct: 52,
    topPct: 36,
    widthPct: 68,
    rotateDeg: 12,
    zIndex: 5,
    contactShadow: 'drop-shadow(4px 8px 10px rgba(32, 20, 10, 0.34))',
  },
  'chicken-katsu': {
    target: 'plate',
    leftPct: 48,
    topPct: 64,
    widthPct: 68,
    rotateDeg: -8,
    zIndex: 4,
    contactShadow: 'drop-shadow(4px 8px 10px rgba(32, 20, 10, 0.34))',
  },
  'nori-tempura': {
    target: 'plate',
    leftPct: 35,
    topPct: 29,
    widthPct: 44,
    rotateDeg: -18,
    zIndex: 2,
    contactShadow: 'drop-shadow(3px 6px 8px rgba(32, 20, 10, 0.3))',
  },
  'kakiage-tempura': {
    target: 'plate',
    leftPct: 56,
    topPct: 54,
    widthPct: 56,
    rotateDeg: 10,
    zIndex: 6,
    contactShadow: 'drop-shadow(4px 7px 9px rgba(32, 20, 10, 0.32))',
  },
  chikuwa: {
    target: 'plate',
    leftPct: 64,
    topPct: 28,
    widthPct: 48,
    rotateDeg: 22,
    zIndex: 3,
    contactShadow: 'drop-shadow(3px 6px 8px rgba(32, 20, 10, 0.32))',
  },
};

export function isPlateIngredient(id: string): boolean {
  return BOWL_INGREDIENT_LAYOUTS[id]?.target === 'plate';
}
