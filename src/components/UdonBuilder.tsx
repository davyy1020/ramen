import { useReducer, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { ArrowRight, Check, RotateCcw, ShoppingBag, X } from 'lucide-react';
import {
  BUILDER_BASE_ITEMS,
  BUILDER_SIDE_ITEMS,
  getMenuItemById,
  type MenuItem,
} from '../data/menu';
import {
  builderReducer,
  createBuilderSnapshot,
  initialBuilderState,
} from '../state/builder';
import { OFFICIAL_PRICE_FALLBACK } from '../utils/formatCurrency';
import { AssembledMeal } from './AssembledMeal';
import { BOWL_DROPPABLE_ID, BowlPreview } from './BowlPreview';
import { IngredientOption } from './IngredientOption';

interface UdonBuilderProps {
  reducedMotion: boolean;
  onSaveCombination: (baseId: string, sideIds: string[]) => void;
  onOpenBag: (triggerEl: HTMLButtonElement | null) => void;
}

interface SavedMealSnapshot {
  baseId: string;
  baseName: string;
  sideIds: string[];
  sideNames: string[];
}

export function UdonBuilder({
  reducedMotion,
  onSaveCombination,
  onOpenBag,
}: UdonBuilderProps) {
  const [state, dispatch] = useReducer(builderReducer, initialBuilderState);
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [savedMeal, setSavedMeal] = useState<SavedMealSnapshot | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 160, tolerance: 8 },
    }),
    useSensor(KeyboardSensor),
  );

  const selectedBase = state.baseId ? getMenuItemById(state.baseId) : undefined;
  const selectedSides = state.sideIds
    .map((id) => getMenuItemById(id))
    .filter((item): item is MenuItem => Boolean(item));
  const activeDragItem = activeDragId ? getMenuItemById(activeDragId) : undefined;

  const leftSides = BUILDER_SIDE_ITEMS.slice(0, 3);
  const rightSides = BUILDER_SIDE_ITEMS.slice(3);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveDragId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const draggedId = String(event.active.id);
    setActiveDragId(null);

    if (event.over && event.over.id === BOWL_DROPPABLE_ID) {
      dispatch({ type: 'ADD_SIDE', sideId: draggedId });
      setConfirmReset(false);
    }
  };

  const handleDragCancel = () => {
    setActiveDragId(null);
  };

  const handleSave = () => {
    const snapshot = createBuilderSnapshot(state);
    if (!snapshot) return;
    onSaveCombination(snapshot.baseId, snapshot.sideIds);
    const baseItem = getMenuItemById(snapshot.baseId);
    if (baseItem) {
      const sideNames = snapshot.sideIds
        .map((id) => getMenuItemById(id)?.name)
        .filter((name): name is string => Boolean(name));
      setSavedMeal({
        baseId: snapshot.baseId,
        baseName: baseItem.name,
        sideIds: [...snapshot.sideIds],
        sideNames,
      });
    }
    setConfirmReset(false);
  };

  const handleResetClick = () => {
    if (state.sideIds.length > 0 && !confirmReset) {
      setConfirmReset(true);
      return;
    }
    dispatch({ type: 'RESET' });
    setConfirmReset(false);
  };

  return (
    <section id="build" className="v4-builder-band" aria-labelledby="builder-heading">
      <div className="container v4-builder-container">
        <header className="v4-builder-header">
          <div className="v4-builder-title-row">
            <div>
              <span className="v4-builder-eyebrow">MEJA RAKIT UDON · DEMO KONSEP</span>
              <h2 id="builder-heading" className="v4-builder-title">
                Rakit udonmu.
              </h2>
            </div>

            {/* Compact inline base pills so the entire builder fits on 1 desktop screen */}
            <div className="v4-base-pills" role="radiogroup" aria-label="Pilihan udon dasar">
              {BUILDER_BASE_ITEMS.map((base) => {
                const isSelected = state.baseId === base.id;
                return (
                  <button
                    key={base.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className={`v4-base-pill${isSelected ? ' is-selected' : ''}`}
                    onClick={() => {
                      dispatch({ type: 'CHOOSE_BASE', baseId: base.id });
                      setConfirmReset(false);
                    }}
                    data-testid={`base-option-${base.id}`}
                  >
                    {isSelected ? <Check size={13} aria-hidden="true" /> : null}
                    <span>{base.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </header>

        <DndContext
          sensors={sensors}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <div className="v4-dining-stage">
            {/* Left Floating Transparent Ingredients */}
            <div className="v4-ing-column" aria-label="Pilihan bahan kiri">
              {leftSides.map((side) => (
                <IngredientOption
                  key={side.id}
                  item={side}
                  selected={state.sideIds.includes(side.id)}
                  onToggle={(sideId) => {
                    dispatch({ type: 'TOGGLE_SIDE', sideId });
                    setConfirmReset(false);
                  }}
                />
              ))}
            </div>

            {/* Center Wooden Dining Table + Interactive Droppable Udon Bowl */}
            <BowlPreview
              baseId={state.baseId}
              sideIds={state.sideIds}
              reducedMotion={reducedMotion}
              onRemoveSide={(sideId) => {
                dispatch({ type: 'REMOVE_SIDE', sideId });
                setConfirmReset(false);
              }}
            />

            {/* Right Floating Transparent Ingredients */}
            <div className="v4-ing-column" aria-label="Pilihan bahan kanan">
              {rightSides.map((side) => (
                <IngredientOption
                  key={side.id}
                  item={side}
                  selected={state.sideIds.includes(side.id)}
                  onToggle={(sideId) => {
                    dispatch({ type: 'TOGGLE_SIDE', sideId });
                    setConfirmReset(false);
                  }}
                />
              ))}
            </div>
          </div>

          {/* DragOverlay renders the EXACT isolated transparent PNG lifting off the table */}
          <DragOverlay dropAnimation={null}>
            {activeDragItem && (activeDragItem.isolatedPngPath ?? activeDragItem.imagePath) ? (
              <div className="v4-drag-overlay">
                <img
                  src={activeDragItem.isolatedPngPath ?? activeDragItem.imagePath}
                  alt={activeDragItem.name}
                  className="v4-drag-overlay-png"
                  draggable={false}
                />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>

        {/* Compact Summary Action Bar — visible within 1 desktop screen */}
        <div className="v4-builder-footer-bar">
          <div className="v4-builder-summary">
            <strong className="v4-builder-summary-name">
              {selectedBase ? selectedBase.name : 'Pilih udon dasar'}
              {selectedSides.length > 0 ? ` + ${selectedSides.length} bahan` : ''}
            </strong>
            <span className="v4-builder-summary-meta">
              {selectedSides.length > 0
                ? `${selectedSides.map((s) => s.name).join(', ')} · `
                : ''}
              {OFFICIAL_PRICE_FALLBACK} (Demo lokal)
            </span>
          </div>

          <div className="v4-builder-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleResetClick}
              disabled={state.baseId === initialBuilderState.baseId && state.sideIds.length === 0}
              data-testid="builder-reset-btn"
            >
              <RotateCcw size={15} aria-hidden="true" />
              <span>{confirmReset ? 'Konfirmasi Reset?' : 'Reset'}</span>
            </button>

            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSave}
              disabled={!selectedBase}
              data-testid="builder-save-btn"
            >
              <ShoppingBag size={17} aria-hidden="true" />
              <span>Simpan ke Bag</span>
            </button>
          </div>
        </div>

        {/* Visual Meal Summary — Renders the EXACT immutable assembled meal snapshot! */}
        {savedMeal ? (
          <div
            className="saved-receipt-card"
            role="region"
            aria-label="Ringkasan racikan tersimpan (demo)"
            data-testid="saved-receipt-card"
          >
            <div className="saved-receipt-visual">
              <span className="saved-receipt-kicker">RACIKAN TERSIMPAN · DEMO LOKAL</span>
              <h3 className="saved-receipt-title">{savedMeal.baseName}</h3>
              <div className="saved-receipt-bowl-v4">
                <AssembledMeal
                  baseId={savedMeal.baseId}
                  sideIds={savedMeal.sideIds}
                  size="md"
                  reducedMotion={reducedMotion}
                />
              </div>
              <span className="saved-receipt-kicker">
                1 Mangkuk · {savedMeal.sideIds.length} Bahan Terpasang
              </span>
              <span className="saved-receipt-check" aria-hidden="true">
                <Check size={20} strokeWidth={3} />
              </span>
            </div>

            <div className="saved-receipt-details">
              <div className="saved-receipt-head">
                <div>
                  <h4 className="saved-receipt-heading">Ringkasan Pilihanmu</h4>
                  <small className="saved-receipt-disclaimer">
                    Snapshot racikan lokal, bukan transaksi resmi — harga cek di aplikasi resmi
                  </small>
                </div>
                <button
                  type="button"
                  className="icon-btn icon-btn-minimal"
                  aria-label="Tutup ringkasan racikan"
                  onClick={() => setSavedMeal(null)}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>

              <ul className="saved-receipt-list">
                <li>
                  <span>{savedMeal.baseName} (Udon Dasar)</span>
                  <span className="menu-card-price">1×</span>
                </li>
                {savedMeal.sideNames.length > 0 ? (
                  savedMeal.sideNames.map((name) => (
                    <li key={name}>
                      <span>+ {name}</span>
                      <span className="menu-card-price">Di mangkuk</span>
                    </li>
                  ))
                ) : (
                  <li style={{ color: 'var(--muted)', fontWeight: 500 }}>
                    <span>Tanpa bahan tambahan</span>
                    <span>—</span>
                  </li>
                )}
              </ul>

              <div className="saved-receipt-actions">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={(e) => onOpenBag(e.currentTarget)}
                >
                  <ShoppingBag size={16} aria-hidden="true" />
                  <span>Buka Bag Demo</span>
                </button>
                <a href="#menu" className="btn btn-editorial-outline btn-sm">
                  <span>Jelajahi Menu</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
