import {
  BUILDER_BASE_IDS,
  BUILDER_DEMO_GARNISH_IDS,
  BUILDER_SIDE_IDS,
} from '../data/menu';

export interface BuilderState {
  baseId: string | null;
  sideIds: string[];
}

export type BuilderAction =
  | { type: 'CHOOSE_BASE'; baseId: string | null }
  | { type: 'ADD_SIDE'; sideId: string }
  | { type: 'REMOVE_SIDE'; sideId: string }
  | { type: 'TOGGLE_SIDE'; sideId: string }
  | { type: 'APPLY_PRESET'; baseId: string; sideIds: readonly string[] }
  | { type: 'RESTORE_STATE'; state: BuilderState }
  | { type: 'RESET'; defaultBaseId?: string | null };

const validBaseSet = new Set(BUILDER_BASE_IDS);
const validSideSet = new Set([...BUILDER_SIDE_IDS, ...BUILDER_DEMO_GARNISH_IDS]);

export const DEFAULT_BUILDER_BASE_ID = 'kake';

export const initialBuilderState: BuilderState = {
  baseId: DEFAULT_BUILDER_BASE_ID,
  sideIds: [],
};

export function isValidBuilderBase(id: string | null | undefined): id is string {
  return typeof id === 'string' && validBaseSet.has(id);
}

export function isValidBuilderSide(id: string | null | undefined): id is string {
  return typeof id === 'string' && validSideSet.has(id);
}

export function builderReducer(
  state: BuilderState,
  action: BuilderAction,
): BuilderState {
  switch (action.type) {
    case 'CHOOSE_BASE': {
      if (action.baseId === null) {
        return { ...state, baseId: null };
      }
      if (!isValidBuilderBase(action.baseId)) {
        return state;
      }
      if (state.baseId === action.baseId) {
        return state;
      }
      // Retain selected sides when switching base
      return {
        ...state,
        baseId: action.baseId,
      };
    }

    case 'ADD_SIDE': {
      if (!isValidBuilderSide(action.sideId)) {
        return state;
      }
      if (state.sideIds.includes(action.sideId)) {
        return state;
      }
      return {
        ...state,
        sideIds: [...state.sideIds, action.sideId],
      };
    }

    case 'REMOVE_SIDE': {
      if (!state.sideIds.includes(action.sideId)) {
        return state;
      }
      return {
        ...state,
        sideIds: state.sideIds.filter((id) => id !== action.sideId),
      };
    }

    case 'TOGGLE_SIDE': {
      if (!isValidBuilderSide(action.sideId)) {
        return state;
      }
      if (state.sideIds.includes(action.sideId)) {
        return {
          ...state,
          sideIds: state.sideIds.filter((id) => id !== action.sideId),
        };
      }
      return {
        ...state,
        sideIds: [...state.sideIds, action.sideId],
      };
    }

    case 'APPLY_PRESET': {
      if (!isValidBuilderBase(action.baseId)) return state;
      const validSides = Array.from(
        new Set(action.sideIds.filter((id) => isValidBuilderSide(id))),
      );
      return {
        baseId: action.baseId,
        sideIds: validSides,
      };
    }

    case 'RESTORE_STATE': {
      const safeBase =
        action.state.baseId === null
          ? null
          : isValidBuilderBase(action.state.baseId)
            ? action.state.baseId
            : DEFAULT_BUILDER_BASE_ID;
      const safeSides = Array.from(
        new Set(action.state.sideIds.filter((id) => isValidBuilderSide(id))),
      );
      return {
        baseId: safeBase,
        sideIds: safeSides,
      };
    }

    case 'RESET': {
      const nextBase =
        action.defaultBaseId === undefined
          ? DEFAULT_BUILDER_BASE_ID
          : action.defaultBaseId !== null && isValidBuilderBase(action.defaultBaseId)
            ? action.defaultBaseId
            : null;
      return {
        baseId: nextBase,
        sideIds: [],
      };
    }

    default:
      return state;
  }
}

export function createBuilderSnapshot(state: BuilderState): {
  baseId: string;
  sideIds: string[];
} | null {
  if (!isValidBuilderBase(state.baseId)) {
    return null;
  }
  const canonicalSides = Array.from(
    new Set(state.sideIds.filter((id) => isValidBuilderSide(id))),
  ).sort();
  return {
    baseId: state.baseId,
    sideIds: canonicalSides,
  };
}
