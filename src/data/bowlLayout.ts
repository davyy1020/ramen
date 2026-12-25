export interface PlatedCoordinate {
  leftPct: number;
  topPct: number;
  widthPct: number;
  rotateDeg: number;
  zIndex: number;
}

/**
 * Calibrated normalized bowl-canvas coordinates (0–100%) so all 5 tempura ingredients
 * sit naturally INSIDE the inner stoneware rim with realistic relative proportions
 * and generous visible handmade udon noodles in the center.
 */
export const BOWL_INGREDIENT_LAYOUTS: Readonly<Record<string, PlatedCoordinate>> = {
  'nori-tempura': { leftPct: 30, topPct: 31, widthPct: 21, rotateDeg: -16, zIndex: 2 },
  chikuwa: { leftPct: 50, topPct: 26, widthPct: 22, rotateDeg: -12, zIndex: 3 },
  'ebi-tempura': { leftPct: 68, topPct: 36, widthPct: 28, rotateDeg: 14, zIndex: 5 },
  'chicken-katsu': { leftPct: 35, topPct: 65, widthPct: 30, rotateDeg: -10, zIndex: 4 },
  'kakiage-tempura': { leftPct: 66, topPct: 64, widthPct: 25, rotateDeg: 8, zIndex: 6 },
};
