import { describe, expect, it } from 'vitest';
import {
  cartReducer,
  emptyCartState,
  getCartCount,
  getCartSubtotal,
  MAX_LINE_QTY,
} from '../state/cart';
import {
  CART_STORAGE_KEY,
  loadCartFromStorage,
  parseCartStorage,
  saveCartToStorage,
} from '../state/storage';

describe('cartReducer & storage', () => {
  it('adds menu items, merges identical menu lines, and sums quantities accurately', () => {
    let cart = cartReducer(emptyCartState, { type: 'ADD_MENU', menuId: 'niku' });
    cart = cartReducer(cart, { type: 'ADD_MENU', menuId: 'niku' });
    cart = cartReducer(cart, { type: 'ADD_MENU', menuId: 'ebi-tempura' });

    expect(cart.lines).toHaveLength(2);
    expect(cart.lines[0].qty).toBe(2);
    expect(getCartCount(cart)).toBe(3);
  });

  it('merges identical custom configurations regardless of side order', () => {
    let cart = cartReducer(emptyCartState, {
      type: 'ADD_CUSTOM',
      baseId: 'kake',
      sideIds: ['nori-tempura', 'ebi-tempura'],
    });
    cart = cartReducer(cart, {
      type: 'ADD_CUSTOM',
      baseId: 'kake',
      sideIds: ['ebi-tempura', 'nori-tempura'],
    });

    expect(cart.lines).toHaveLength(1);
    expect(cart.lines[0].qty).toBe(2);
    expect(cart.lines[0].sideIds).toEqual(['ebi-tempura', 'nori-tempura']);
  });

  it('clamps quantity to MAX_LINE_QTY and removes line on decrement from 1', () => {
    let cart = cartReducer(emptyCartState, { type: 'ADD_MENU', menuId: 'kake' });
    const lineId = cart.lines[0].id;

    cart = cartReducer(cart, { type: 'SET_QTY', lineId, qty: 250 });
    expect(cart.lines[0].qty).toBe(MAX_LINE_QTY);

    cart = cartReducer(cart, { type: 'SET_QTY', lineId, qty: 1 });
    cart = cartReducer(cart, { type: 'DECREMENT_QTY', lineId });
    expect(cart.lines).toHaveLength(0);
    expect(getCartCount(cart)).toBe(0);
  });

  it('returns null subtotal when official prices are null (never fake Rp0)', () => {
    const cart = cartReducer(emptyCartState, { type: 'ADD_MENU', menuId: 'beef-curry' });
    expect(getCartSubtotal(cart)).toBeNull();
  });

  it('persists valid cart and recovers safely from corrupt or mismatched storage', () => {
    const cart = cartReducer(emptyCartState, {
      type: 'ADD_CUSTOM',
      baseId: 'niku',
      sideIds: ['chicken-katsu'],
    });
    saveCartToStorage(cart);
    const loaded = loadCartFromStorage();
    expect(loaded).toEqual(cart);

    // Corrupt JSON
    expect(parseCartStorage('{not-valid-json')).toEqual(emptyCartState);

    // Wrong schema version
    expect(parseCartStorage(JSON.stringify({ version: 99, lines: [] }))).toEqual(
      emptyCartState,
    );

    // Unknown IDs stripped & invalid lines dropped
    window.localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        lines: [
          { id: 'bad', kind: 'menu', menuId: 'pork-ramen', qty: 1 },
          {
            id: 'custom-test',
            kind: 'custom',
            baseId: 'kake',
            sideIds: ['ebi-tempura', 'invalid-topping'],
            qty: 2,
          },
        ],
      }),
    );
    const recovered = loadCartFromStorage();
    expect(recovered.lines).toHaveLength(1);
    expect(recovered.lines[0].sideIds).toEqual(['ebi-tempura']);
    expect(recovered.lines[0].qty).toBe(2);
  });
});
