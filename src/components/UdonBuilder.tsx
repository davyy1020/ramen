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
import { BOWL_DROPPABLE_ID, BowlPreview } from './BowlPreview';
import { DishVisual } from './DishVisual';
import { IngredientOption } from './IngredientOption';
import { OverheadBowl } from './OverheadBowl';

interface UdonBuilderProps {
  onSaveCombination: (baseId: string, sideIds: string[]) => void;
  onOpenBag: (triggerEl: HTMLButtonElement | null) => void;
}

interface SavedReceiptSnapshot {
  base: MenuItem;
  sides: MenuItem[];
}

export function UdonBuilder({ onSaveCombination, onOpenBag }: UdonBuilderProps) {
  const [state, dispatch] = useReducer(builderReducer, initialBuilderState);
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [savedReceipt, setSavedReceipt] = useState<SavedReceiptSnapshot | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 180, tolerance: 8 },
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
      const sideItems = snapshot.sideIds
        .map((id) => getMenuItemById(id))
        .filter((item): item is MenuItem => Boolean(item));
      setSavedReceipt({ base: baseItem, sides: sideItems });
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
    <section id="build" className="v3-builder-band" aria-labelledby="builder-heading">
      <div className="container">
        <header className="v3-builder-header">
          <span className="v3-builder-eyebrow">MEJA RAKIT UDON · DEMO INTERAKTIF</span>
          <h2 id="builder-heading" className="v3-builder-title">
            Rakit udonmu.
          </h2>
          <p className="v3-builder-lead">
            Pilih kuah udon dasar lalu tarik atau ketuk tempura ke atas piring kayu.
          </p>

          {/* Minimal inline base selector pills — zero bulky dashboard sidebar */}
          <div className="v3-base-pills" role="radiogroup" aria-label="Pilihan udon dasar">
            {BUILDER_BASE_ITEMS.map((base) => {
              const isSelected = state.baseId === base.id;
              return (
                <button
                  key={base.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`v3-base-pill${isSelected ? ' is-selected' : ''}`}
                  onClick={() => {
                    dispatch({ type: 'CHOOSE_BASE', baseId: base.id });
                    setConfirmReset(false);
                  }}
                  data-testid={`base-option-${base.id}`}
                >
                  {isSelected ? <Check size={14} aria-hidden="true" /> : null}
                  <span>{base.name}</span>
                </button>
              );
            })}
          </div>
        </header>

        <DndContext
          sensors={sensors}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <div className="v3-dining-stage">
            {/* Left Ingredient Rack */}
            <div className="v3-ing-rack" aria-label="Pilihan pendamping kiri">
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

            {/* Center Wooden Dining Table */}
            <BowlPreview
              baseItem={selectedBase}
              selectedSides={selectedSides}
              onRemoveSide={(sideId) => {
                dispatch({ type: 'REMOVE_SIDE', sideId });
                setConfirmReset(false);
              }}
            />

            {/* Right Ingredient Rack */}
            <div className="v3-ing-rack" aria-label="Pilihan pendamping kanan">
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

          <DragOverlay dropAnimation={null}>
            {activeDragItem ? (
              <div className="v3-drag-ghost">
                <div className="v3-drag-ghost-img">
                  <DishVisual
                    name={activeDragItem.name}
                    imagePath={activeDragItem.imagePath}
                    spriteCrop={activeDragItem.spriteCrop}
                    alt={activeDragItem.name}
                  />
                </div>
                <span>{activeDragItem.name}</span>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>

        {/* Sleek Floating Meal Summary Bar */}
        <div className="v3-builder-bar">
          <div className="v3-builder-bar-info">
            <strong className="v3-builder-bar-name">
              {selectedBase ? selectedBase.name : 'Pilih udon dasar'}
              {selectedSides.length > 0 ? ` + ${selectedSides.length} pendamping` : ''}
            </strong>
            <span className="v3-builder-bar-meta">
              {selectedSides.length > 0
                ? `${selectedSides.map((s) => s.name).join(' · ')} — `
                : 'Tanpa pendamping tambahan — '}
              {OFFICIAL_PRICE_FALLBACK} (Demo konsep)
            </span>
          </div>

          <div className="v3-builder-bar-actions">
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

        {/* Post-Save Editorial Split Meal Summary Card */}
        {savedReceipt ? (
          <div
            className="saved-receipt-card"
            role="region"
            aria-label="Ringkasan racikan tersimpan (demo)"
            data-testid="saved-receipt-card"
          >
            <div className="saved-receipt-visual">
              <span className="saved-receipt-kicker">RACIKAN TERSIMPAN · DEMO LOKAL</span>
              <h3 className="saved-receipt-title">{savedReceipt.base.name}</h3>
              {savedReceipt.base.overheadPath ? (
                <div className="saved-receipt-bowl-v3">
                  <OverheadBowl
                    src={savedReceipt.base.overheadPath}
                    alt={`Ringkasan ${savedReceipt.base.name}`}
                    cropScale={1.58}
                  />
                </div>
              ) : null}
              <span className="saved-receipt-kicker">
                1 Mangkuk · {savedReceipt.sides.length} Pendamping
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
                    Demonstrasi lokal, bukan struk atau pemesanan resmi — harga cek di aplikasi resmi
                  </small>
                </div>
                <button
                  type="button"
                  className="icon-btn icon-btn-minimal"
                  aria-label="Tutup ringkasan racikan"
                  onClick={() => setSavedReceipt(null)}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>

              <ul className="saved-receipt-list">
                <li>
                  <span>{savedReceipt.base.name} (Udon Dasar)</span>
                  <span className="menu-card-price">1×</span>
                </li>
                {savedReceipt.sides.length > 0 ? (
                  savedReceipt.sides.map((side) => (
                    <li key={side.id}>
                      <span>+ {side.name}</span>
                      <span className="menu-card-price">Pendamping</span>
                    </li>
                  ))
                ) : (
                  <li style={{ color: 'var(--muted)', fontWeight: 500 }}>
                    <span>Tanpa pendamping tambahan</span>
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
