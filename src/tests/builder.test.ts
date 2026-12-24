import { describe, expect, it } from 'vitest';
import {
  builderReducer,
  createBuilderSnapshot,
  initialBuilderState,
} from '../state/builder';

describe('builderReducer', () => {
  it('ignores invalid base and side IDs (no-op)', () => {
    const s1 = builderReducer(initialBuilderState, {
      type: 'CHOOSE_BASE',
      baseId: 'tonkotsu-ramen',
    });
    expect(s1).toBe(initialBuilderState);

    const s2 = builderReducer(initialBuilderState, {
      type: 'ADD_SIDE',
      sideId: 'chashu-pork',
    });
    expect(s2).toBe(initialBuilderState);

    const s3 = builderReducer(initialBuilderState, {
      type: 'TOGGLE_SIDE',
      sideId: 'unknown-id',
    });
    expect(s3).toBe(initialBuilderState);
  });

  it('retains selected sides when changing base', () => {
    let state = builderReducer(initialBuilderState, {
      type: 'ADD_SIDE',
      sideId: 'ebi-tempura',
    });
    state = builderReducer(state, {
      type: 'ADD_SIDE',
      sideId: 'chicken-katsu',
    });
    state = builderReducer(state, {
      type: 'CHOOSE_BASE',
      baseId: 'beef-curry',
    });

    expect(state.baseId).toBe('beef-curry');
    expect(state.sideIds).toEqual(['ebi-tempura', 'chicken-katsu']);
  });

  it('enforces idempotent add and clean toggle/remove', () => {
    let state = builderReducer(initialBuilderState, {
      type: 'ADD_SIDE',
      sideId: 'nori-tempura',
    });
    const duplicate = builderReducer(state, {
      type: 'ADD_SIDE',
      sideId: 'nori-tempura',
    });
    expect(duplicate.sideIds).toEqual(['nori-tempura']);

    state = builderReducer(duplicate, {
      type: 'TOGGLE_SIDE',
      sideId: 'nori-tempura',
    });
    expect(state.sideIds).toEqual([]);
  });

  it('resets base and sides cleanly', () => {
    let state = builderReducer(initialBuilderState, {
      type: 'CHOOSE_BASE',
      baseId: 'niku',
    });
    state = builderReducer(state, {
      type: 'ADD_SIDE',
      sideId: 'chikuwa',
    });
    const reset = builderReducer(state, { type: 'RESET' });
    expect(reset).toEqual({ baseId: 'kake', sideIds: [] });
  });

  it('creates an independent canonical snapshot and returns null when base is null', () => {
    const emptyBase = builderReducer(initialBuilderState, {
      type: 'CHOOSE_BASE',
      baseId: null,
    });
    expect(createBuilderSnapshot(emptyBase)).toBeNull();

    let state = builderReducer(initialBuilderState, {
      type: 'ADD_SIDE',
      sideId: 'nori-tempura',
    });
    state = builderReducer(state, {
      type: 'ADD_SIDE',
      sideId: 'chicken-katsu',
    });

    const snapshot = createBuilderSnapshot(state);
    expect(snapshot).toEqual({
      baseId: 'kake',
      sideIds: ['chicken-katsu', 'nori-tempura'],
    });

    // Mutating snapshot does not mutate builder state
    snapshot!.sideIds.push('ebi-tempura');
    expect(state.sideIds).toEqual(['nori-tempura', 'chicken-katsu']);
  });
});
