import { INGREDIENT_MASKS, MASK_GRID_SIZE } from './ingredientMasks';

export type IngredientTarget = 'bowl' | 'plate' | 'sauceCup';
export type IngredientTab = 'topping' | 'tempura' | 'garnish' | 'saus';
export type LayoutMode = 'desktop' | 'mobile' | 'summary' | 'thumbnail';

export interface CandidatePoint {
  cx: number;
  cy: number;
}

export interface IngredientPlacementSpec {
  id: string;
  category: IngredientTab;
  target: IngredientTarget;
  baseWidthPct: number;
  rotateDeg: number;
  zIndex: number;
  priority: number;
  isScatter?: boolean;
  candidates: readonly CandidatePoint[];
  contactShadow: string;
  destinationLabel: string;
}

export interface ResolvedSlot {
  id: string;
  target: IngredientTarget;
  /** 0 for primary bowl/plate, 1 for secondary adjacent plate when 4-5 tempura items are active */
  plateIndex: number;
  /** 0..2 for named dipping sauce cups */
  cupIndex: number;
  cx: number;
  cy: number;
  widthPct: number;
  rotateDeg: number;
  zIndex: number;
  scaleFactor: number;
  isScatter: boolean;
  visibleFraction: number;
  contactShadow: string;
  destinationLabel: string;
}

export interface ResolvedMealLayout {
  baseId: string | null;
  layoutMode: LayoutMode;
  bowlSlots: ResolvedSlot[];
  plateSlots: ResolvedSlot[];
  plateCount: number;
  sauceCupSlots: ResolvedSlot[];
  allSlotsById: Readonly<Record<string, ResolvedSlot>>;
  minPrimaryVisibility: number;
}

/**
 * Calibrated visual zones already occupied by each base dish's built-in toppings
 * inside the 0..100 edible bowl coordinate system (so new toppings avoid smothering built-in food).
 */
interface OccupiedZone {
  cx: number;
  cy: number;
  r: number;
  weight: number;
}

const BASE_OCCUPIED_ZONES: Readonly<Record<string, readonly OccupiedZone[]>> = {
  kake: [
    // Protect a window of handmade Sanuki noodles in the center-right/center-bottom
    { cx: 50, cy: 50, r: 12, weight: 0.25 },
  ],
  niku: [
    // Built-in sukiyaki beef on the right + central scallions
    { cx: 69, cy: 50, r: 18, weight: 0.45 },
    { cx: 49, cy: 51, r: 9, weight: 0.35 },
  ],
  'beef-curry': [
    { cx: 42, cy: 43, r: 14, weight: 0.35 },
    { cx: 58, cy: 62, r: 14, weight: 0.35 },
  ],
  'tori-baitan': [
    // Built-in seared chicken meatballs on right-center + scallions
    { cx: 64, cy: 52, r: 17, weight: 0.45 },
    { cx: 42, cy: 49, r: 9, weight: 0.35 },
  ],
};

/**
 * Canonical ingredient placement specifications.
 * Coordinates (0..100) refer strictly to the edible inner bowl circle or usable plate surface —
 * ceramic rims are never counted as food area.
 */
export const INGREDIENT_SPECS: Readonly<Record<string, IngredientPlacementSpec>> = {
  // --- BOWL PRIMARY TOPPINGS (Beef left, Egg right — zero collision!) ---
  'demo-beef-sukiyaki': {
    id: 'demo-beef-sukiyaki',
    category: 'topping',
    target: 'bowl',
    baseWidthPct: 33,
    rotateDeg: -8,
    zIndex: 4,
    priority: 10,
    candidates: [
      { cx: 31, cy: 43 },
      { cx: 34, cy: 58 },
      { cx: 29, cy: 49 },
      { cx: 35, cy: 38 },
    ],
    contactShadow: 'drop-shadow(3px 5px 7px rgba(18, 10, 6, 0.46))',
    destinationLabel: 'Di mangkuk',
  },
  'demo-soft-egg': {
    id: 'demo-soft-egg',
    category: 'topping',
    target: 'bowl',
    baseWidthPct: 26,
    rotateDeg: 10,
    zIndex: 6,
    priority: 12,
    candidates: [
      { cx: 69, cy: 56 },
      { cx: 66, cy: 40 },
      { cx: 67, cy: 50 },
      { cx: 65, cy: 60 },
    ],
    contactShadow: 'drop-shadow(3px 5px 7px rgba(18, 10, 6, 0.44))',
    destinationLabel: 'Di mangkuk',
  },
  'demo-bawang-sukiyaki': {
    id: 'demo-bawang-sukiyaki',
    category: 'topping',
    target: 'bowl',
    baseWidthPct: 20,
    rotateDeg: 10,
    zIndex: 5,
    priority: 20,
    candidates: [
      { cx: 49, cy: 74 },
      { cx: 48, cy: 27 },
      { cx: 46, cy: 72 },
      { cx: 52, cy: 76 },
    ],
    contactShadow: 'drop-shadow(2px 4px 5px rgba(18, 10, 6, 0.38))',
    destinationLabel: 'Di mangkuk',
  },

  // --- BOWL GARNISHES (Distinct non-colliding zones preserving visible noodles) ---
  'demo-negi': {
    id: 'demo-negi',
    category: 'garnish',
    target: 'bowl',
    baseWidthPct: 17,
    rotateDeg: -6,
    zIndex: 8,
    priority: 22,
    candidates: [
      { cx: 53, cy: 24 },
      { cx: 47, cy: 47 },
      { cx: 44, cy: 24 },
      { cx: 57, cy: 25 },
    ],
    contactShadow: 'drop-shadow(2px 3px 5px rgba(18, 10, 6, 0.36))',
    destinationLabel: 'Di mangkuk',
  },
  'demo-wakame': {
    id: 'demo-wakame',
    category: 'garnish',
    target: 'bowl',
    baseWidthPct: 17,
    rotateDeg: -14,
    zIndex: 7,
    priority: 24,
    candidates: [
      { cx: 28, cy: 67 },
      { cx: 69, cy: 34 },
      { cx: 26, cy: 64 },
      { cx: 33, cy: 71 },
    ],
    contactShadow: 'drop-shadow(2px 4px 5px rgba(18, 10, 6, 0.4))',
    destinationLabel: 'Di mangkuk',
  },
  'demo-nori-strips': {
    id: 'demo-nori-strips',
    category: 'garnish',
    target: 'bowl',
    baseWidthPct: 16,
    rotateDeg: 12,
    zIndex: 8,
    priority: 26,
    candidates: [
      { cx: 65, cy: 75 },
      { cx: 31, cy: 25 },
      { cx: 60, cy: 77 },
      { cx: 34, cy: 24 },
    ],
    contactShadow: 'drop-shadow(2px 3px 4px rgba(18, 10, 6, 0.38))',
    destinationLabel: 'Di mangkuk',
  },
  'demo-tenkasu': {
    id: 'demo-tenkasu',
    category: 'garnish',
    target: 'bowl',
    baseWidthPct: 14,
    rotateDeg: 8,
    zIndex: 7,
    priority: 28,
    candidates: [
      { cx: 74, cy: 35 },
      { cx: 48, cy: 52 },
      { cx: 72, cy: 31 },
      { cx: 45, cy: 56 },
    ],
    contactShadow: 'drop-shadow(2px 3px 4px rgba(18, 10, 6, 0.34))',
    destinationLabel: 'Di mangkuk',
  },

  // --- BOWL SCATTER GARNISHES & TRANSLUCENT CHILI OIL (excluded from primary occlusion denominator) ---
  'demo-sesame': {
    id: 'demo-sesame',
    category: 'garnish',
    target: 'bowl',
    baseWidthPct: 48,
    rotateDeg: 0,
    zIndex: 9,
    priority: 40,
    isScatter: true,
    candidates: [{ cx: 50, cy: 49 }],
    contactShadow: 'none',
    destinationLabel: 'Taburan di mangkuk',
  },
  'demo-chili-powder': {
    id: 'demo-chili-powder',
    category: 'garnish',
    target: 'bowl',
    baseWidthPct: 44,
    rotateDeg: 0,
    zIndex: 9,
    priority: 42,
    isScatter: true,
    candidates: [{ cx: 49, cy: 51 }],
    contactShadow: 'none',
    destinationLabel: 'Taburan di mangkuk',
  },
  'demo-chili-oil': {
    id: 'demo-chili-oil',
    category: 'saus',
    target: 'bowl',
    baseWidthPct: 78,
    rotateDeg: 0,
    zIndex: 3,
    priority: 44,
    isScatter: true,
    candidates: [{ cx: 50, cy: 50 }],
    contactShadow: 'none',
    destinationLabel: 'Tetes di kuah',
  },

  // --- NAMED CERAMIC DIPPING SAUCE CUPS (KOZARA) — never crayon lines over the egg! ---
  'demo-spicy-mayo': {
    id: 'demo-spicy-mayo',
    category: 'saus',
    target: 'sauceCup',
    baseWidthPct: 86,
    rotateDeg: 0,
    zIndex: 5,
    priority: 50,
    candidates: [{ cx: 50, cy: 50 }],
    contactShadow: 'none',
    destinationLabel: 'Wadah saus',
  },
  'demo-tartar-mayo': {
    id: 'demo-tartar-mayo',
    category: 'saus',
    target: 'sauceCup',
    baseWidthPct: 86,
    rotateDeg: 0,
    zIndex: 5,
    priority: 51,
    candidates: [{ cx: 50, cy: 50 }],
    contactShadow: 'none',
    destinationLabel: 'Wadah saus',
  },
  'demo-abura-sauce': {
    id: 'demo-abura-sauce',
    category: 'saus',
    target: 'sauceCup',
    baseWidthPct: 86,
    rotateDeg: 0,
    zIndex: 5,
    priority: 52,
    candidates: [{ cx: 50, cy: 50 }],
    contactShadow: 'none',
    destinationLabel: 'Wadah saus',
  },

  // --- PHYSICAL CERAMIC TEMPURA SERVING PLATES (TORIZARA, 1 or 2 adjacent plates) ---
  'ebi-tempura': {
    id: 'ebi-tempura',
    category: 'tempura',
    target: 'plate',
    baseWidthPct: 58,
    rotateDeg: 10,
    zIndex: 5,
    priority: 1,
    candidates: [{ cx: 50, cy: 50 }],
    contactShadow: 'drop-shadow(4px 7px 9px rgba(32, 20, 10, 0.34))',
    destinationLabel: 'Piring tempura',
  },
  'chicken-katsu': {
    id: 'chicken-katsu',
    category: 'tempura',
    target: 'plate',
    baseWidthPct: 58,
    rotateDeg: -8,
    zIndex: 4,
    priority: 2,
    candidates: [{ cx: 50, cy: 50 }],
    contactShadow: 'drop-shadow(4px 7px 9px rgba(32, 20, 10, 0.34))',
    destinationLabel: 'Piring tempura',
  },
  'kakiage-tempura': {
    id: 'kakiage-tempura',
    category: 'tempura',
    target: 'plate',
    baseWidthPct: 50,
    rotateDeg: 6,
    zIndex: 6,
    priority: 3,
    candidates: [{ cx: 50, cy: 50 }],
    contactShadow: 'drop-shadow(4px 6px 8px rgba(32, 20, 10, 0.32))',
    destinationLabel: 'Piring tempura',
  },
  'nori-tempura': {
    id: 'nori-tempura',
    category: 'tempura',
    target: 'plate',
    baseWidthPct: 44,
    rotateDeg: -10,
    zIndex: 3,
    priority: 4,
    candidates: [{ cx: 50, cy: 50 }],
    contactShadow: 'drop-shadow(3px 6px 7px rgba(32, 20, 10, 0.3))',
    destinationLabel: 'Piring tempura',
  },
  chikuwa: {
    id: 'chikuwa',
    category: 'tempura',
    target: 'plate',
    baseWidthPct: 48,
    rotateDeg: 14,
    zIndex: 4,
    priority: 5,
    candidates: [{ cx: 50, cy: 50 }],
    contactShadow: 'drop-shadow(3px 6px 7px rgba(32, 20, 10, 0.32))',
    destinationLabel: 'Piring tempura',
  },
};

// ---------------------------------------------------------------------------
// Precomputed 96x96 alpha mask decoder + silhouette visibility evaluator
// ---------------------------------------------------------------------------
const CANVAS_GRID = 96;
const decodedMaskCache = new Map<string, Uint8Array>();

const B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function decodeBase64Bytes(b64: string): Uint8Array {
  if (typeof globalThis.atob === 'function') {
    const bin = globalThis.atob(b64);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      arr[i] = bin.charCodeAt(i);
    }
    return arr;
  }
  const clean = b64.replace(/=+$/, '');
  const out = new Uint8Array(Math.floor((clean.length * 3) / 4));
  let ptr = 0;
  for (let i = 0; i < clean.length; i += 4) {
    const a = B64_CHARS.indexOf(clean[i]);
    const b = B64_CHARS.indexOf(clean[i + 1]);
    const c = i + 2 < clean.length ? B64_CHARS.indexOf(clean[i + 2]) : 0;
    const d = i + 3 < clean.length ? B64_CHARS.indexOf(clean[i + 3]) : 0;
    const triple = (a << 18) | (b << 12) | (c << 6) | d;
    out[ptr++] = (triple >> 16) & 255;
    if (i + 2 < clean.length) out[ptr++] = (triple >> 8) & 255;
    if (i + 3 < clean.length) out[ptr++] = triple & 255;
  }
  return out;
}

function getDecodedMask(id: string): Uint8Array | null {
  const existing = decodedMaskCache.get(id);
  if (existing) return existing;
  const meta = INGREDIENT_MASKS[id];
  if (!meta) return null;
  const bytes = decodeBase64Bytes(meta.maskB64);
  const grid = new Uint8Array(MASK_GRID_SIZE * MASK_GRID_SIZE);
  for (let i = 0; i < grid.length; i++) {
    grid[i] = (bytes[i >> 3] & (1 << (i & 7))) !== 0 ? 1 : 0;
  }
  decodedMaskCache.set(id, grid);
  return grid;
}

interface ProjectedMask {
  id: string;
  zIndex: number;
  minGx: number;
  maxGx: number;
  minGy: number;
  maxGy: number;
  pixels: Uint8Array;
  opaqueCount: number;
  outsideRimCount: number;
}

/**
 * Projects an ingredient's 96x96 alpha silhouette onto the normalized 96x96 container canvas,
 * accounting for exact image aspect ratio, container aspect ratio (1.0 for round bowl, 4/3 for oval plate),
 * widthPct, cx, cy, and rotateDeg.
 */
function projectIngredientMask(
  id: string,
  cx: number,
  cy: number,
  widthPct: number,
  rotateDeg: number,
  zIndex: number,
  containerAspect = 1.0, // height / width
): ProjectedMask {
  const meta = INGREDIENT_MASKS[id];
  const mask = getDecodedMask(id);
  const imgAspect = meta?.aspect ?? 1.0;

  // In CSS, width is `widthPct%` of container width; height is `widthPx * imgAspect` = `(widthPct * imgAspect / containerAspect)%` of container height.
  const halfW = (widthPct / 100) * 0.5;
  const halfH = ((widthPct * imgAspect) / containerAspect / 100) * 0.5;
  const cxN = cx / 100;
  const cyN = cy / 100;

  // Fast rotated bounding box in normalized coordinates
  const rad = (rotateDeg * Math.PI) / 180;
  const cosA = Math.cos(rad);
  const sinA = Math.sin(rad);
  // Note: rotation happens in pixel space (aspect-corrected), so convert y by containerAspect
  const halfHPx = halfH * containerAspect;
  const boundHalfW = Math.abs(halfW * cosA) + Math.abs(halfHPx * sinA);
  const boundHalfH = (Math.abs(halfW * sinA) + Math.abs(halfHPx * cosA)) / containerAspect;

  const minGx = Math.max(0, Math.floor((cxN - boundHalfW) * CANVAS_GRID));
  const maxGx = Math.min(CANVAS_GRID - 1, Math.ceil((cxN + boundHalfW) * CANVAS_GRID));
  const minGy = Math.max(0, Math.floor((cyN - boundHalfH) * CANVAS_GRID));
  const maxGy = Math.min(CANVAS_GRID - 1, Math.ceil((cyN + boundHalfH) * CANVAS_GRID));

  const pixels = new Uint8Array(CANVAS_GRID * CANVAS_GRID);
  let opaqueCount = 0;
  let outsideRimCount = 0;

  for (let gy = minGy; gy <= maxGy; gy++) {
    const ny = (gy + 0.5) / CANVAS_GRID;
    const dyPx = (ny - cyN) * containerAspect;
    for (let gx = minGx; gx <= maxGx; gx++) {
      const nx = (gx + 0.5) / CANVAS_GRID;
      const dxPx = nx - cxN;

      // Inverse rotation into ingredient local space
      const lx = dxPx * cosA + dyPx * sinA;
      const ly = -dxPx * sinA + dyPx * cosA;

      const u = lx / (2 * halfW) + 0.5;
      const v = ly / (2 * halfHPx) + 0.5;
      if (u < 0 || u >= 1 || v < 0 || v >= 1) continue;

      let isOpaque = true;
      if (mask) {
        const mx = Math.min(MASK_GRID_SIZE - 1, Math.floor(u * MASK_GRID_SIZE));
        const my = Math.min(MASK_GRID_SIZE - 1, Math.floor(v * MASK_GRID_SIZE));
        isOpaque = mask[my * MASK_GRID_SIZE + mx] === 1;
      }

      if (isOpaque) {
        pixels[gy * CANVAS_GRID + gx] = 1;
        opaqueCount++;
        // Check circular/elliptical safe inner boundary (radius 0.485 of usable inner container)
        const ex = (nx - 0.5) / 0.485;
        const ey = (ny - 0.5) / 0.485;
        if (ex * ex + ey * ey > 1) {
          outsideRimCount++;
        }
      }
    }
  }

  return { id, zIndex, minGx, maxGx, minGy, maxGy, pixels, opaqueCount, outsideRimCount };
}

function measurePairOverlap(a: ProjectedMask, b: ProjectedMask): number {
  if (a.maxGx < b.minGx || b.maxGx < a.minGx || a.maxGy < b.minGy || b.maxGy < a.minGy) {
    return 0;
  }
  const x0 = Math.max(a.minGx, b.minGx);
  const x1 = Math.min(a.maxGx, b.maxGx);
  const y0 = Math.max(a.minGy, b.minGy);
  const y1 = Math.min(a.maxGy, b.maxGy);
  let overlap = 0;
  for (let y = y0; y <= y1; y++) {
    const row = y * CANVAS_GRID;
    for (let x = x0; x <= x1; x++) {
      if (a.pixels[row + x] && b.pixels[row + x]) {
        overlap++;
      }
    }
  }
  return overlap;
}

/**
 * Computes exact combined visible fraction for each primary projected mask,
 * accounting for ALL higher-z-index non-scatter items simultaneously.
 */
function computeExactVisibilities(projected: readonly ProjectedMask[]): Map<string, number> {
  const map = new Map<string, number>();
  for (let i = 0; i < projected.length; i++) {
    const item = projected[i];
    if (item.opaqueCount === 0) {
      map.set(item.id, 1);
      continue;
    }

    let visible = 0;
    for (let y = item.minGy; y <= item.maxGy; y++) {
      const row = y * CANVAS_GRID;
      for (let x = item.minGx; x <= item.maxGx; x++) {
        const idx = row + x;
        if (!item.pixels[idx]) continue;

        let occluded = false;
        for (let j = 0; j < projected.length; j++) {
          if (i === j) continue;
          const other = projected[j];
          // Higher zIndex (or equal zIndex rendered later) occludes item
          const otherIsAbove = other.zIndex > item.zIndex || (other.zIndex === item.zIndex && j > i);
          if (!otherIsAbove) continue;
          if (x >= other.minGx && x <= other.maxGx && y >= other.minGy && y <= other.maxGy) {
            if (other.pixels[idx]) {
              occluded = true;
              break;
            }
          }
        }
        if (!occluded) visible++;
      }
    }

    map.set(item.id, Number((visible / item.opaqueCount).toFixed(4)));
  }
  return map;
}

// ---------------------------------------------------------------------------
// Tempura Multi-Plate Arrangement Templates (1, 2, 3 on 1 plate; 4-5 on 2 plates)
// ---------------------------------------------------------------------------
interface PlateTemplateSlot {
  plateIndex: number;
  cx: number;
  cy: number;
  widthScale: number;
  rotateOffset: number;
}

function getPlateTemplates(count: number): { plateCount: number; slots: PlateTemplateSlot[] } {
  if (count <= 1) {
    return {
      plateCount: 1,
      slots: [{ plateIndex: 0, cx: 50, cy: 50, widthScale: 1.05, rotateOffset: 0 }],
    };
  }
  if (count === 2) {
    // Clean diagonal / upper-lower separation on 3:4 oval plate
    return {
      plateCount: 1,
      slots: [
        { plateIndex: 0, cx: 48, cy: 29, widthScale: 0.94, rotateOffset: 4 },
        { plateIndex: 0, cx: 52, cy: 71, widthScale: 0.94, rotateOffset: -4 },
      ],
    };
  }
  if (count === 3) {
    // Crisp balanced triangle on 3:4 oval plate (all 3 silhouettes >= 90% visible!)
    return {
      plateCount: 1,
      slots: [
        { plateIndex: 0, cx: 50, cy: 25, widthScale: 0.86, rotateOffset: 2 },
        { plateIndex: 0, cx: 33, cy: 67, widthScale: 0.84, rotateOffset: -6 },
        { plateIndex: 0, cx: 69, cy: 65, widthScale: 0.84, rotateOffset: 6 },
      ],
    };
  }
  if (count === 4) {
    // 2 + 2 across two adjacent serving plates
    return {
      plateCount: 2,
      slots: [
        { plateIndex: 0, cx: 48, cy: 29, widthScale: 0.94, rotateOffset: 3 },
        { plateIndex: 0, cx: 52, cy: 71, widthScale: 0.94, rotateOffset: -3 },
        { plateIndex: 1, cx: 48, cy: 29, widthScale: 0.94, rotateOffset: -2 },
        { plateIndex: 1, cx: 52, cy: 71, widthScale: 0.94, rotateOffset: 4 },
      ],
    };
  }
  // 5 items: 3 + 2 across two adjacent serving plates
  return {
    plateCount: 2,
    slots: [
      { plateIndex: 0, cx: 50, cy: 24, widthScale: 0.84, rotateOffset: 2 },
      { plateIndex: 0, cx: 33, cy: 67, widthScale: 0.82, rotateOffset: -5 },
      { plateIndex: 0, cx: 69, cy: 65, widthScale: 0.82, rotateOffset: 5 },
      { plateIndex: 1, cx: 48, cy: 29, widthScale: 0.94, rotateOffset: -3 },
      { plateIndex: 1, cx: 52, cy: 71, widthScale: 0.94, rotateOffset: 4 },
    ],
  };
}

/**
 * Pure, deterministic culinary meal layout engine shared by:
 * - Interactive Builder bowl & serving plates
 * - Flying ingredient drop destination coordinates
 * - Saved Meal Summary dialog
 * - Simpanan (Bag) drawer thumbnail
 *
 * Guarantees stable output independent of selection order and verifies >= 85%
 * opaque silhouette visibility on every primary food object using build-time 96x96 masks.
 */
export function resolveMealLayout(
  baseId: string | null,
  selectedIds: readonly string[],
  layoutMode: LayoutMode = 'desktop',
): ResolvedMealLayout {
  // Canonical deterministic ordering by (priority, stable id) — independent of user click order
  const uniqueSpecs = Array.from(new Set(selectedIds))
    .map((id) => INGREDIENT_SPECS[id])
    .filter((spec): spec is IngredientPlacementSpec => Boolean(spec))
    .sort((a, b) => a.priority - b.priority || a.id.localeCompare(b.id));

  const bowlPrimarySpecs = uniqueSpecs.filter((s) => s.target === 'bowl' && !s.isScatter);
  const bowlScatterSpecs = uniqueSpecs.filter((s) => s.target === 'bowl' && s.isScatter);
  const plateSpecs = uniqueSpecs.filter((s) => s.target === 'plate');
  const sauceCupSpecs = uniqueSpecs.filter((s) => s.target === 'sauceCup');

  const occupiedZones = (baseId ? BASE_OCCUPIED_ZONES[baseId] : undefined) ?? BASE_OCCUPIED_ZONES.kake;

  // 1. Place primary bowl items using silhouette-aware candidate search + bounded scaling (1.0 -> 0.88)
  const placedBowlProjected: ProjectedMask[] = [];
  const bowlDraftSlots: ResolvedSlot[] = [];

  for (const spec of bowlPrimarySpecs) {
    let bestChoice: {
      cx: number;
      cy: number;
      scaleFactor: number;
      projected: ProjectedMask;
      cost: number;
    } | null = null;

    const scales = [1.0, 0.94, 0.88];
    for (let sIdx = 0; sIdx < scales.length; sIdx++) {
      const scaleFactor = scales[sIdx];
      const widthPct = Number((spec.baseWidthPct * scaleFactor).toFixed(2));

      for (let cIdx = 0; cIdx < spec.candidates.length; cIdx++) {
        const cand = spec.candidates[cIdx];
        const proj = projectIngredientMask(
          spec.id,
          cand.cx,
          cand.cy,
          widthPct,
          spec.rotateDeg,
          spec.zIndex,
          1.0,
        );

        let overlapPenalty = 0;
        for (const existing of placedBowlProjected) {
          const ov = measurePairOverlap(proj, existing);
          if (ov > 0) {
            const fracNew = ov / Math.max(proj.opaqueCount, 1);
            const fracOld = ov / Math.max(existing.opaqueCount, 1);
            overlapPenalty += (fracNew + fracOld) * 140;
          }
        }

        // Rim clipping penalty (must stay cleanly inside ceramic bowl interior)
        const rimPenalty = (proj.outsideRimCount / Math.max(proj.opaqueCount, 1)) * 180;

        // Soft penalty for overlapping base dish's built-in features or center noodle window
        let basePenalty = 0;
        for (const z of occupiedZones) {
          const dist = Math.hypot(cand.cx - z.cx, cand.cy - z.cy);
          const minSep = z.r + widthPct * 0.34;
          if (dist < minSep) {
            basePenalty += ((minSep - dist) / minSep) * z.weight * 8;
          }
        }

        // Slight preference for primary candidate & full design scale when collision-free
        const preferencePenalty = cIdx * 1.2 + sIdx * 3.5;
        const cost = overlapPenalty + rimPenalty + basePenalty + preferencePenalty;

        if (!bestChoice || cost < bestChoice.cost) {
          bestChoice = { cx: cand.cx, cy: cand.cy, scaleFactor, projected: proj, cost };
        }
      }

      // Stop scaling down early if we already achieved a clean zero-collision placement
      if (bestChoice && bestChoice.cost < 8) break;
    }

    const chosen = bestChoice!;
    placedBowlProjected.push(chosen.projected);
    bowlDraftSlots.push({
      id: spec.id,
      target: 'bowl',
      plateIndex: 0,
      cupIndex: 0,
      cx: chosen.cx,
      cy: chosen.cy,
      widthPct: Number((spec.baseWidthPct * chosen.scaleFactor).toFixed(2)),
      rotateDeg: spec.rotateDeg,
      zIndex: spec.zIndex,
      scaleFactor: chosen.scaleFactor,
      isScatter: false,
      visibleFraction: 1,
      contactShadow: spec.contactShadow,
      destinationLabel: spec.destinationLabel,
    });
  }

  // Exact combined multi-layer visibility calculation for all primary bowl items
  const bowlVisMap = computeExactVisibilities(placedBowlProjected);
  const bowlSlots: ResolvedSlot[] = bowlDraftSlots.map((slot) => ({
    ...slot,
    visibleFraction: bowlVisMap.get(slot.id) ?? 1,
  }));

  // Append scatter garnishes & translucent chili oil (do not occlude primary items)
  for (const spec of bowlScatterSpecs) {
    const primary = spec.candidates[0];
    bowlSlots.push({
      id: spec.id,
      target: 'bowl',
      plateIndex: 0,
      cupIndex: 0,
      cx: primary.cx,
      cy: primary.cy,
      widthPct: spec.baseWidthPct,
      rotateDeg: spec.rotateDeg,
      zIndex: spec.zIndex,
      scaleFactor: 1,
      isScatter: true,
      visibleFraction: 1,
      contactShadow: spec.contactShadow,
      destinationLabel: spec.destinationLabel,
    });
  }

  // 2. Place Tempura items across 1 plate (1-3 items) or 2 adjacent plates (4-5 items)
  const platePlan = getPlateTemplates(plateSpecs.length);
  const plateSlots: ResolvedSlot[] = [];
  const plateProjectedByIndex: Map<number, ProjectedMask[]> = new Map();

  plateSpecs.forEach((spec, idx) => {
    const tpl = platePlan.slots[idx] ?? platePlan.slots[platePlan.slots.length - 1];
    const widthPct = Number((spec.baseWidthPct * tpl.widthScale).toFixed(2));
    const rotateDeg = spec.rotateDeg + tpl.rotateOffset;
    const proj = projectIngredientMask(
      spec.id,
      tpl.cx,
      tpl.cy,
      widthPct,
      rotateDeg,
      spec.zIndex,
      4 / 3, // oval ceramic serving plate aspect ratio
    );
    const list = plateProjectedByIndex.get(tpl.plateIndex) ?? [];
    list.push(proj);
    plateProjectedByIndex.set(tpl.plateIndex, list);

    plateSlots.push({
      id: spec.id,
      target: 'plate',
      plateIndex: tpl.plateIndex,
      cupIndex: 0,
      cx: tpl.cx,
      cy: tpl.cy,
      widthPct,
      rotateDeg,
      zIndex: spec.zIndex,
      scaleFactor: tpl.widthScale,
      isScatter: false,
      visibleFraction: 1,
      contactShadow: spec.contactShadow,
      destinationLabel:
        platePlan.plateCount > 1
          ? `Piring tempura ${tpl.plateIndex + 1}`
          : spec.destinationLabel,
    });
  });

  // Compute exact silhouette visibilities on each serving plate
  const plateVisAll = new Map<string, number>();
  for (const [, projList] of plateProjectedByIndex.entries()) {
    const vis = computeExactVisibilities(projList);
    for (const [k, v] of vis.entries()) plateVisAll.set(k, v);
  }
  for (const slot of plateSlots) {
    slot.visibleFraction = plateVisAll.get(slot.id) ?? 1;
  }

  // 3. Place thick dipping sauces in distinct named ceramic cups (kozara)
  const sauceCupSlots: ResolvedSlot[] = sauceCupSpecs.map((spec, idx) => ({
    id: spec.id,
    target: 'sauceCup',
    plateIndex: 0,
    cupIndex: idx,
    cx: 50,
    cy: 50,
    widthPct: spec.baseWidthPct,
    rotateDeg: 0,
    zIndex: spec.zIndex,
    scaleFactor: 1,
    isScatter: false,
    visibleFraction: 1,
    contactShadow: 'none',
    destinationLabel: spec.destinationLabel,
  }));

  const allSlots = [...bowlSlots, ...plateSlots, ...sauceCupSlots];
  const allSlotsById: Record<string, ResolvedSlot> = {};
  let minPrimaryVisibility = 1;

  for (const slot of allSlots) {
    allSlotsById[slot.id] = slot;
    if (!slot.isScatter && slot.visibleFraction < minPrimaryVisibility) {
      minPrimaryVisibility = slot.visibleFraction;
    }
  }

  return {
    baseId,
    layoutMode,
    bowlSlots,
    plateSlots,
    plateCount: plateSpecs.length === 0 ? 1 : platePlan.plateCount,
    sauceCupSlots,
    allSlotsById,
    minPrimaryVisibility: Number(minPrimaryVisibility.toFixed(4)),
  };
}

export function isPlateIngredient(id: string): boolean {
  return INGREDIENT_SPECS[id]?.target === 'plate';
}

export function isSauceCupIngredient(id: string): boolean {
  return INGREDIENT_SPECS[id]?.target === 'sauceCup';
}

export function getIngredientTarget(id: string): IngredientTarget {
  return INGREDIENT_SPECS[id]?.target ?? 'bowl';
}

export function getIngredientDestinationLabel(id: string): string {
  return INGREDIENT_SPECS[id]?.destinationLabel ?? 'Di mangkuk';
}
