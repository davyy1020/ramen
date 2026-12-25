export interface PlatedCoordinate {
  leftPct: number;
  topPct: number;
  widthPct: number;
  rotateDeg: number;
  zIndex: number;
  /** Individualized directional contact shadow so each tempura feels seated on warm udon */
  contactShadow: string;
}

/**
 * V7 Natural Culinary Composition Engine:
 * Asymmetrical chef-plated coordinates with natural scale variation, controlled overlap,
 * and individualized directional contact shadows — keeping handmade noodles visible in center.
 */
export const BOWL_INGREDIENT_LAYOUTS: Readonly<Record<string, PlatedCoordinate>> = {
  'nori-tempura': {
    leftPct: 29,
    topPct: 30,
    widthPct: 20,
    rotateDeg: -22,
    zIndex: 2,
    contactShadow: 'drop-shadow(3px 5px 7px rgba(18, 10, 6, 0.48))',
  },
  chikuwa: {
    leftPct: 52,
    topPct: 27,
    widthPct: 23,
    rotateDeg: 18,
    zIndex: 3,
    contactShadow: 'drop-shadow(3px 6px 8px rgba(18, 10, 6, 0.5))',
  },
  'ebi-tempura': {
    leftPct: 69,
    topPct: 39,
    widthPct: 31,
    rotateDeg: 11,
    zIndex: 5,
    contactShadow: 'drop-shadow(4px 8px 11px rgba(18, 10, 6, 0.54))',
  },
  'chicken-katsu': {
    leftPct: 34,
    topPct: 64,
    widthPct: 33,
    rotateDeg: -8,
    zIndex: 4,
    contactShadow: 'drop-shadow(4px 9px 12px rgba(18, 10, 6, 0.56))',
  },
  'kakiage-tempura': {
    leftPct: 66,
    topPct: 67,
    widthPct: 25,
    rotateDeg: 14,
    zIndex: 6,
    contactShadow: 'drop-shadow(4px 7px 10px rgba(18, 10, 6, 0.52))',
  },
};
