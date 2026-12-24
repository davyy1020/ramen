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
import { ArrowRight, Check, Info, RotateCcw, ShoppingBag, X } from 'lucide-react';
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
  const [mobileTab, setMobileTab] = useState<'base' | 'sides'>('sides');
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
    <section id="build" className="section builder-section" aria-labelledby="builder-heading">
      <div className="container">
        <div className="section-header">
          <span className="eyebrow">Studio Interaktif · Demo</span>
          <h2 id="builder-heading" className="section-title">
            Rakit udonmu.
          </h2>
          <p className="section-lead">
            Pilih udon dasar lalu tarik atau ketuk pendamping tempura ke tray. Simpan
            kombinasi favoritmu ke bag lokal sebagai inspirasi pesanan di outlet.
          </p>
        </div>

        <div className="builder-shell">
          <div className="builder-top-bar">
            <span className="builder-demo-pill">
              <Info size={15} aria-hidden="true" />
              <span>
                Konsep demo — kombinasi &amp; ketersediaan mengikuti menu resmi outlet
              </span>
            </span>
            <span className="builder-top-status">
              Status: {selectedBase ? selectedBase.name : 'Pilih udon dasar'} +{' '}
              {selectedSides.length} pendamping
            </span>
          </div>

          <div className="builder-mobile-tabs" role="tablist" aria-label="Panel rakit udon">
            <button
              type="button"
              role="tab"
              aria-selected={mobileTab === 'base'}
              className={`builder-tab-btn${mobileTab === 'base' ? ' is-active' : ''}`}
              onClick={() => setMobileTab('base')}
            >
              1. Udon Dasar
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobileTab === 'sides'}
              className={`builder-tab-btn${mobileTab === 'sides' ? ' is-active' : ''}`}
              onClick={() => setMobileTab('sides')}
            >
              2. Pendamping ({selectedSides.length})
            </button>
          </div>

          <DndContext
            sensors={sensors}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragCancel={handleDragCancel}
          >
            <div className="builder-grid">
              {/* Left panel: Base Udon */}
              <div
                className={`builder-panel builder-panel-base${mobileTab !== 'base' ? ' is-mobile-hidden' : ''}`}
              >
                <h3 className="builder-panel-title">
                  <span>1. Pilih Udon Dasar</span>
                </h3>
                <p className="builder-panel-hint">
                  Mengganti udon dasar tidak menghapus pendamping yang sudah dipilih.
                </p>

                <div className="base-list" role="radiogroup" aria-label="Pilihan udon dasar">
                  {BUILDER_BASE_ITEMS.map((base) => {
                    const isSelected = state.baseId === base.id;
                    return (
                      <button
                        key={base.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        className={`base-option${isSelected ? ' is-selected' : ''}`}
                        onClick={() => {
                          dispatch({ type: 'CHOOSE_BASE', baseId: base.id });
                          setConfirmReset(false);
                        }}
                        data-testid={`base-option-${base.id}`}
                      >
                        <div className="option-thumb">
                          <DishVisual
                            name={base.name}
                            imagePath={base.imagePath}
                            spriteCrop={base.spriteCrop}
                            alt={base.name}
                          />
                        </div>
                        <div className="option-meta">
                          <span className="option-name">{base.name}</span>
                          <span className="option-desc">{base.description}</span>
                        </div>
                        <span
                          className={`option-status ${isSelected ? 'is-base-active' : 'is-idle'}`}
                        >
                          {isSelected ? (
                            <>
                              <Check size={14} aria-hidden="true" />
                              <span>Aktif</span>
                            </>
                          ) : (
                            <span>Pilih</span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Center panel: Bowl + Side Tray */}
              <BowlPreview
                baseItem={selectedBase}
                selectedSides={selectedSides}
                onRemoveSide={(sideId) => {
                  dispatch({ type: 'REMOVE_SIDE', sideId });
                  setConfirmReset(false);
                }}
              />

              {/* Right panel: Pendamping Tempura */}
              <div
                className={`builder-panel builder-panel-sides${mobileTab !== 'sides' ? ' is-mobile-hidden' : ''}`}
              >
                <h3 className="builder-panel-title">
                  <span>2. Pilih Pendamping</span>
                </h3>
                <p className="builder-panel-hint">
                  Tarik ke mangkuk/tray, atau klik/Enter untuk tambah &amp; hapus.
                </p>

                <div className="side-list">
                  {BUILDER_SIDE_ITEMS.map((side) => (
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
            </div>

            <DragOverlay dropAnimation={null}>
              {activeDragItem ? (
                <div className="drag-ghost">
                  <div className="option-thumb">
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

          <div className="builder-summary-bar">
            <div className="builder-summary-info">
              <h3 className="builder-summary-title">
                {selectedBase ? selectedBase.name : 'Belum ada udon dasar'}
                {selectedSides.length > 0
                  ? ` + ${selectedSides.length} pendamping`
                  : ' (tanpa pendamping)'}
              </h3>
              <p className="builder-summary-meta">
                {selectedSides.length > 0
                  ? `Pendamping: ${selectedSides.map((s) => s.name).join(', ')} · `
                  : ''}
                {OFFICIAL_PRICE_FALLBACK}
              </p>
            </div>

            <div className="builder-summary-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleResetClick}
                disabled={state.baseId === initialBuilderState.baseId && state.sideIds.length === 0}
                data-testid="builder-reset-btn"
              >
                <RotateCcw size={16} aria-hidden="true" />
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

          {savedReceipt ? (
            <div
              className="saved-receipt-card"
              role="region"
              aria-label="Ringkasan racikan tersimpan (demo)"
              data-testid="saved-receipt-card"
            >
              <div className="saved-receipt-visual">
                <span className="saved-receipt-kicker">
                  Racikan Tersimpan · Demo Lokal
                </span>
                <h3 className="saved-receipt-title">
                  {savedReceipt.base.name}
                </h3>
                <div className="saved-receipt-bowl">
                  <DishVisual
                    name={savedReceipt.base.name}
                    imagePath={savedReceipt.base.imagePath}
                    spriteCrop={savedReceipt.base.spriteCrop}
                    alt={`Ringkasan ${savedReceipt.base.name}`}
                  />
                </div>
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
                    <h4 className="builder-summary-title" style={{ margin: 0 }}>
                      Ringkasan Pilihanmu
                    </h4>
                    <small style={{ color: 'var(--muted)' }}>
                      Bukan struk atau transaksi resmi — harga cek di aplikasi resmi
                    </small>
                  </div>
                  <button
                    type="button"
                    className="icon-btn"
                    style={{ minWidth: 38, minHeight: 38 }}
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
                  <a href="#menu" className="btn btn-secondary btn-sm">
                    <span>Jelajahi Menu</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
