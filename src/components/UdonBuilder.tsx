import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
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
import { BOWL_INGREDIENT_LAYOUTS } from '../data/bowlLayout';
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

interface FlyingItemState {
  key: string;
  sideId: string;
  src: string;
  name: string;
  startX: number;
  startY: number;
  startW: number;
  targetX: number;
  targetY: number;
  targetW: number;
  targetRotate: number;
  fromDrag: boolean;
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
  const [flyingItems, setFlyingItems] = useState<FlyingItemState[]>([]);

  const bowlContainerRef = useRef<HTMLDivElement | null>(null);
  const flyingNodeRefs = useRef<Record<string, HTMLDivElement | null>>({});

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

  const inFlightSideIds = new Set(flyingItems.map((f) => f.sideId));

  /**
   * Launches a physical 3-phase GSAP flight (pickup -> arc travel -> settle)
   * from a source screen rect into the exact normalized bowl coordinate.
   */
  const launchIngredientFlight = useCallback(
    (sideId: string, sourceRect: { left: number; top: number; width: number; height: number } | null, fromDrag: boolean) => {
      const item = getMenuItemById(sideId);
      const pngSrc = item?.isolatedPngPath ?? item?.imagePath;
      const bowlEl = bowlContainerRef.current;
      const layout = BOWL_INGREDIENT_LAYOUTS[sideId];

      // Always commit state immediately so UI/tests stay synchronized;
      // inFlightSideIds hides the persistent layer until the flying PNG lands!
      dispatch({ type: 'ADD_SIDE', sideId });
      setConfirmReset(false);

      if (reducedMotion || !item || !pngSrc || !bowlEl || !layout || !sourceRect) {
        return;
      }

      const bowlRect = bowlEl.getBoundingClientRect();
      if (bowlRect.width <= 0 || sourceRect.width <= 0) {
        return;
      }

      const startX = sourceRect.left + sourceRect.width / 2;
      const startY = sourceRect.top + sourceRect.height / 2;
      const targetX = bowlRect.left + (layout.leftPct / 100) * bowlRect.width;
      const targetY = bowlRect.top + (layout.topPct / 100) * bowlRect.height;
      const targetW = (layout.widthPct / 100) * bowlRect.width;

      const flight: FlyingItemState = {
        key: `${sideId}-${Date.now()}`,
        sideId,
        src: pngSrc,
        name: item.name,
        startX,
        startY,
        startW: Math.min(sourceRect.width, 96),
        targetX,
        targetY,
        targetW,
        targetRotate: layout.rotateDeg,
        fromDrag,
      };

      setFlyingItems((prev) => [...prev.filter((f) => f.sideId !== sideId), flight]);
    },
    [reducedMotion],
  );

  useEffect(() => {
    if (flyingItems.length === 0) return;

    const activeTimelines: gsap.core.Timeline[] = [];

    flyingItems.forEach((flight) => {
      const node = flyingNodeRefs.current[flight.key];
      if (!node || node.dataset.animating === 'true') return;
      node.dataset.animating = 'true';

      const dx = flight.targetX - flight.startX;
      const dy = flight.targetY - flight.startY;
      const scaleRatio = flight.targetW / Math.max(flight.startW, 1);

      const tl = gsap.timeline({
        onComplete: () => {
          setFlyingItems((prev) => prev.filter((f) => f.key !== flight.key));
        },
      });

      if (flight.fromDrag) {
        // Released inside bowl -> smooth controlled glide & settle onto noodles
        tl.fromTo(
          node,
          { x: 0, y: 0, scale: 1.12, rotation: -6 },
          {
            x: dx,
            y: dy,
            scale: scaleRatio,
            rotation: flight.targetRotate,
            duration: 0.28,
            ease: 'power3.out',
          },
        );
      } else {
        // Click/Tap -> 3-phase physical choreography: Pickup (100ms) -> Travel (320ms) -> Land (110ms)
        tl.to(node, {
          y: -16,
          scale: 1.15,
          rotation: -8,
          duration: 0.1,
          ease: 'power2.out',
        })
          .to(node, {
            x: dx,
            y: dy - 10,
            scale: scaleRatio * 1.06,
            rotation: flight.targetRotate + 4,
            duration: 0.32,
            ease: 'power3.inOut',
          })
          .to(node, {
            y: dy,
            scale: scaleRatio,
            rotation: flight.targetRotate,
            duration: 0.12,
            ease: 'power2.out',
          });
      }

      activeTimelines.push(tl);
    });

    return () => {
      activeTimelines.forEach((tl) => tl.kill());
    };
  }, [flyingItems]);

  const handleToggleSide = (sideId: string, sourceEl: HTMLElement | null) => {
    if (state.sideIds.includes(sideId)) {
      dispatch({ type: 'REMOVE_SIDE', sideId });
      setFlyingItems((prev) => prev.filter((f) => f.sideId !== sideId));
      setConfirmReset(false);
      return;
    }
    const rect = sourceEl ? sourceEl.getBoundingClientRect() : null;
    launchIngredientFlight(sideId, rect, false);
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveDragId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const draggedId = String(event.active.id);
    setActiveDragId(null);

    if (event.over && event.over.id === BOWL_DROPPABLE_ID) {
      if (state.sideIds.includes(draggedId)) return;
      const translated = event.active.rect.current.translated;
      launchIngredientFlight(draggedId, translated ?? null, true);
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
    setFlyingItems([]);
    setConfirmReset(false);
  };

  return (
    <section id="build" className="v4-builder-band" aria-labelledby="builder-heading">
      <div className="container v4-builder-container">
        <header className="v4-builder-header">
          <div className="v4-builder-title-row">
            <div>
              <span className="v4-builder-eyebrow">MEJA RAKIT UDON · DEMO VISUAL NONRESMI</span>
              <h2 id="builder-heading" className="v4-builder-title">
                Rakit udonmu.
              </h2>
            </div>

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
            <div className="v4-ing-column" aria-label="Pilihan bahan kiri">
              {leftSides.map((side) => (
                <IngredientOption
                  key={side.id}
                  item={side}
                  selected={state.sideIds.includes(side.id)}
                  onToggle={handleToggleSide}
                />
              ))}
            </div>

            <BowlPreview
              baseId={state.baseId}
              sideIds={state.sideIds}
              inFlightSideIds={inFlightSideIds}
              reducedMotion={reducedMotion}
              bowlContainerRef={bowlContainerRef}
              onRemoveSide={(sideId) => {
                dispatch({ type: 'REMOVE_SIDE', sideId });
                setConfirmReset(false);
              }}
            />

            <div className="v4-ing-column" aria-label="Pilihan bahan kanan">
              {rightSides.map((side) => (
                <IngredientOption
                  key={side.id}
                  item={side}
                  selected={state.sideIds.includes(side.id)}
                  onToggle={handleToggleSide}
                />
              ))}
            </div>
          </div>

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

        {/* Flying Ingredient Portal — Physical movement from selector/release point into bowl */}
        {typeof document !== 'undefined' && flyingItems.length > 0
          ? createPortal(
              <div className="v5-flight-layer" aria-hidden="true">
                {flyingItems.map((flight) => (
                  <div
                    key={flight.key}
                    ref={(node) => {
                      flyingNodeRefs.current[flight.key] = node;
                    }}
                    className="v5-flying-item"
                    style={{
                      left: `${flight.startX}px`,
                      top: `${flight.startY}px`,
                      width: `${flight.startW}px`,
                    }}
                  >
                    <img src={flight.src} alt="" className="v5-flying-png" draggable={false} />
                  </div>
                ))}
              </div>,
              document.body,
            )
          : null}

        {/* Compact Summary Action Bar */}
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
              {OFFICIAL_PRICE_FALLBACK} (Demo visual lokal)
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

        {/* V5 Editorial Menu-Spread Meal Summary (Immutable snapshot) */}
        {savedMeal ? (
          <div
            className="v5-summary-spread"
            role="region"
            aria-label="Ringkasan racikan tersimpan (demo)"
            data-testid="saved-receipt-card"
          >
            <div className="v5-summary-visual">
              <div className="v5-summary-bowl">
                <AssembledMeal
                  baseId={savedMeal.baseId}
                  sideIds={savedMeal.sideIds}
                  size="md"
                  reducedMotion={reducedMotion}
                />
              </div>
            </div>

            <div className="v5-summary-body">
              <div className="v5-summary-top">
                <div>
                  <span className="eyebrow" style={{ marginBottom: 6 }}>
                    RACIKAN TERSIMPAN · DEMO LOKAL
                  </span>
                  <h3 className="v5-summary-title">{savedMeal.baseName}</h3>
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

              <ul className="v5-summary-list">
                <li>
                  <span>{savedMeal.baseName}</span>
                  <span>Udon Dasar</span>
                </li>
                {savedMeal.sideNames.length > 0 ? (
                  savedMeal.sideNames.map((name) => (
                    <li key={name}>
                      <span>+ {name}</span>
                      <span>Di mangkuk</span>
                    </li>
                  ))
                ) : (
                  <li className="is-muted">
                    <span>Tanpa bahan tambahan</span>
                    <span>—</span>
                  </li>
                )}
              </ul>

              <p className="v5-summary-note">
                Snapshot racikan tersimpan lokal di browser ini · {OFFICIAL_PRICE_FALLBACK}
              </p>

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
