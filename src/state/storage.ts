import { getMenuItemById } from '../data/menu';
import { isValidBuilderBase, isValidBuilderSide } from './builder';
import {
  buildCustomLineId,
  buildMenuLineId,
  CART_SCHEMA_VERSION,
  CartLine,
  CartState,
  emptyCartState,
  MAX_LINE_QTY,
} from './cart';

export const CART_STORAGE_KEY = 'marugame-concept-cart-v1';

function sanitizeCartLine(raw: unknown): CartLine | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Record<string, unknown>;
  const qty = candidate.qty;
  if (typeof qty !== 'number' || !Number.isInteger(qty) || qty < 1) {
    return null;
  }
  const safeQty = Math.min(MAX_LINE_QTY, qty);

  if (candidate.kind === 'menu') {
    const menuId = candidate.menuId;
    if (typeof menuId !== 'string' || !getMenuItemById(menuId)) {
      return null;
    }
    return {
      id: buildMenuLineId(menuId),
      kind: 'menu',
      menuId,
      qty: safeQty,
    };
  }

  if (candidate.kind === 'custom') {
    const baseId = candidate.baseId;
    if (typeof baseId !== 'string' || !isValidBuilderBase(baseId)) {
      return null;
    }
    const rawSides = Array.isArray(candidate.sideIds) ? candidate.sideIds : [];
    const safeSides = Array.from(
      new Set(
        rawSides.filter(
          (id): id is string => typeof id === 'string' && isValidBuilderSide(id),
        ),
      ),
    ).sort();

    return {
      id: buildCustomLineId(baseId, safeSides),
      kind: 'custom',
      baseId,
      sideIds: safeSides,
      qty: safeQty,
    };
  }

  return null;
}

export function parseCartStorage(rawJson: string | null): CartState {
  if (!rawJson) return emptyCartState;

  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object') return emptyCartState;

    const record = parsed as Record<string, unknown>;
    if (record.version !== CART_SCHEMA_VERSION || !Array.isArray(record.lines)) {
      return emptyCartState;
    }

    const mergedById = new Map<string, CartLine>();
    for (const rawLine of record.lines) {
      const sanitized = sanitizeCartLine(rawLine);
      if (!sanitized) continue;
      const existing = mergedById.get(sanitized.id);
      if (existing) {
        existing.qty = Math.min(MAX_LINE_QTY, existing.qty + sanitized.qty);
      } else {
        mergedById.set(sanitized.id, sanitized);
      }
    }

    return {
      version: CART_SCHEMA_VERSION,
      lines: Array.from(mergedById.values()),
    };
  } catch {
    return emptyCartState;
  }
}

export function loadCartFromStorage(storage?: Storage | null): CartState {
  try {
    const target =
      storage !== undefined
        ? storage
        : typeof window !== 'undefined'
          ? window.localStorage
          : null;
    if (!target) return emptyCartState;
    return parseCartStorage(target.getItem(CART_STORAGE_KEY));
  } catch {
    return emptyCartState;
  }
}

export function saveCartToStorage(
  cart: CartState,
  storage?: Storage | null,
): void {
  try {
    const target =
      storage !== undefined
        ? storage
        : typeof window !== 'undefined'
          ? window.localStorage
          : null;
    if (!target) return;
    target.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Gracefully ignore storage quota or privacy mode errors
  }
}
