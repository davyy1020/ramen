import { getMenuItemById } from '../data/menu';
import { isValidBuilderBase, isValidBuilderSide } from './builder';

export const CART_SCHEMA_VERSION = 1;
export const MAX_LINE_QTY = 99;
export const ENABLE_DEMO_PRICING = false;

export interface CartLine {
  id: string;
  kind: 'menu' | 'custom';
  menuId?: string;
  baseId?: string;
  sideIds?: string[];
  qty: number;
  demoUnitPriceIdr?: number;
}

export interface CartState {
  version: 1;
  lines: CartLine[];
}

export type CartAction =
  | { type: 'ADD_MENU'; menuId: string }
  | { type: 'ADD_CUSTOM'; baseId: string; sideIds: string[] }
  | { type: 'SET_QTY'; lineId: string; qty: number }
  | { type: 'INCREMENT_QTY'; lineId: string }
  | { type: 'DECREMENT_QTY'; lineId: string }
  | { type: 'REMOVE_LINE'; lineId: string }
  | { type: 'CLEAR' }
  | { type: 'HYDRATE'; cart: CartState };

export const emptyCartState: CartState = {
  version: CART_SCHEMA_VERSION,
  lines: [],
};

function clampQty(qty: number): number {
  if (!Number.isInteger(qty)) return 1;
  return Math.min(MAX_LINE_QTY, Math.max(1, qty));
}

export function buildMenuLineId(menuId: string): string {
  return `menu:${menuId}`;
}

export function buildCustomLineId(baseId: string, sideIds: readonly string[]): string {
  const canonicalSides = Array.from(
    new Set(sideIds.filter((id) => isValidBuilderSide(id))),
  ).sort();
  return `custom:${baseId}|${canonicalSides.join(',')}`;
}

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD_MENU': {
      const item = getMenuItemById(action.menuId);
      if (!item) return state;

      const lineId = buildMenuLineId(item.id);
      const existing = state.lines.find((line) => line.id === lineId);
      if (existing) {
        return {
          ...state,
          lines: state.lines.map((line) =>
            line.id === lineId
              ? { ...line, qty: Math.min(MAX_LINE_QTY, line.qty + 1) }
              : line,
          ),
        };
      }

      const newLine: CartLine = {
        id: lineId,
        kind: 'menu',
        menuId: item.id,
        qty: 1,
      };
      return {
        ...state,
        lines: [...state.lines, newLine],
      };
    }

    case 'ADD_CUSTOM': {
      if (!isValidBuilderBase(action.baseId)) {
        return state;
      }
      const canonicalSides = Array.from(
        new Set(action.sideIds.filter((id) => isValidBuilderSide(id))),
      ).sort();
      const lineId = buildCustomLineId(action.baseId, canonicalSides);

      const existing = state.lines.find((line) => line.id === lineId);
      if (existing) {
        return {
          ...state,
          lines: state.lines.map((line) =>
            line.id === lineId
              ? { ...line, qty: Math.min(MAX_LINE_QTY, line.qty + 1) }
              : line,
          ),
        };
      }

      const newLine: CartLine = {
        id: lineId,
        kind: 'custom',
        baseId: action.baseId,
        sideIds: [...canonicalSides],
        qty: 1,
      };
      return {
        ...state,
        lines: [...state.lines, newLine],
      };
    }

    case 'SET_QTY': {
      if (!Number.isInteger(action.qty)) return state;
      if (action.qty <= 0) {
        return {
          ...state,
          lines: state.lines.filter((line) => line.id !== action.lineId),
        };
      }
      const nextQty = clampQty(action.qty);
      return {
        ...state,
        lines: state.lines.map((line) =>
          line.id === action.lineId ? { ...line, qty: nextQty } : line,
        ),
      };
    }

    case 'INCREMENT_QTY': {
      return {
        ...state,
        lines: state.lines.map((line) =>
          line.id === action.lineId
            ? { ...line, qty: Math.min(MAX_LINE_QTY, line.qty + 1) }
            : line,
        ),
      };
    }

    case 'DECREMENT_QTY': {
      const target = state.lines.find((line) => line.id === action.lineId);
      if (!target) return state;
      if (target.qty <= 1) {
        return {
          ...state,
          lines: state.lines.filter((line) => line.id !== action.lineId),
        };
      }
      return {
        ...state,
        lines: state.lines.map((line) =>
          line.id === action.lineId ? { ...line, qty: line.qty - 1 } : line,
        ),
      };
    }

    case 'REMOVE_LINE': {
      return {
        ...state,
        lines: state.lines.filter((line) => line.id !== action.lineId),
      };
    }

    case 'CLEAR': {
      return emptyCartState;
    }

    case 'HYDRATE': {
      return action.cart;
    }

    default:
      return state;
  }
}

export function getCartCount(cart: CartState): number {
  return cart.lines.reduce((sum, line) => sum + line.qty, 0);
}

/**
 * Computes cart subtotal only if every line has a verified positive price.
 * Because official Marugame Indonesia prices are not published in the verified dataset (null),
 * this returns null by default so Rp0 is never misrepresented as an official price.
 */
export function getCartSubtotal(cart: CartState): number | null {
  if (cart.lines.length === 0) return null;
  let total = 0;

  for (const line of cart.lines) {
    if (line.kind === 'menu' && line.menuId) {
      const item = getMenuItemById(line.menuId);
      if (!item || item.priceIdr === null) return null;
      total += item.priceIdr * line.qty;
    } else if (line.kind === 'custom' && line.baseId) {
      const base = getMenuItemById(line.baseId);
      if (!base || base.priceIdr === null) return null;
      let lineUnit = base.priceIdr;
      for (const sideId of line.sideIds ?? []) {
        const side = getMenuItemById(sideId);
        if (!side || side.priceIdr === null) return null;
        lineUnit += side.priceIdr;
      }
      total += lineUnit * line.qty;
    } else {
      return null;
    }
  }

  return total;
}
