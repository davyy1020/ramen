import { useCallback, useEffect, useRef, useState } from 'react';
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
import { Check, RotateCcw, ShoppingBag } from 'lucide-react';
import { BOWL_INGREDIENT_LAYOUTS } from '../data/bowlLayout';
import {
  BUILDER_BASE_ITEMS,
  BUILDER_DEMO_GARNISH_ITEMS,
  BUILDER_SIDE_ITEMS,
  getBuilderIngredientById,
  getMenuItemById,
  type MenuItem,
} from '../data/menu';
import {
  createBuilderSnapshot,
  initialBuilderState,
  type BuilderAction,
  type BuilderState,
} from '../state/builder';
import { OFFICIAL_PRICE_FALLBACK } from '../utils/formatCurrency';
import { BOWL_DROPPABLE_ID, BowlPreview } from './BowlPreview';
import { IngredientOption } from './IngredientOption';
import { MealSummaryModal, type SavedMealSnapshot } from './MealSummaryModal';

interface UdonBuilderProps {
  builderState: BuilderState;
  dispatchBuilder: React.Dispatch<BuilderAction>;
  builderBowlRef: React.RefObject<HTMLDivElement | null>;
  bowlHiddenByScroll: boolean;
  reducedMotion: boolean;
  onSaveCombination: (baseId: string, sideIds: string[]) => void;
  onOpenBag: (triggerEl: HTMLButtonElement | null) => void;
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

function FlyingIngredientSprite({
  flight,
  onDone,
}: {
  flight: FlyingItemState;
  onDone: (key: string) => void;
}) {
  const nodeRef = useRef<HTMLDivElement | null>(null);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    const node = nodeRef.current;
    if (!node) {
      onDoneRef.current(flight.key);
      return;
    }

    const dx = flight.targetX - flight.startX;
    const dy = flight.targetY - flight.startY;
    const scaleRatio = flight.targetW / Math.max(flight.startW, 1);

    const tl = gsap.timeline({
      onComplete: () => {
        onDoneRef.current(flight.key);
      },
    });

    if (flight.fromDrag) {
      tl.fromTo(
        node,
        { xPercent: -50, yPercent: -50, x: 0, y: 0, scale: 1.12, rotation: -6 },
        {
          xPercent: -50,
          yPercent: -50,
          x: dx,
          y: dy,
          scale: scaleRatio,
          rotation: flight.targetRotate,
          duration: 0.28,
          ease: 'power3.out',
        },
      );
    } else {
      tl.fromTo(
        node,
        { xPercent: -50, yPercent: -50, x: 0, y: 0, scale: 1, rotation: 0 },
        {
          xPercent: -50,
          yPercent: -50,
          y: -16,
          scale: 1.15,
          rotation: -8,
          duration: 0.1,
          ease: 'power2.out',
        },
      )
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

    return () => {
      tl.kill();
    };
  }, [flight]);

  return (
    <div
      ref={nodeRef}
      className="v5-flying-item"
      style={{
        left: `${flight.startX}px`,
        top: `${flight.startY}px`,
        width: `${flight.startW}px`,
      }}
    >
      <img src={flight.src} alt="" className="v5-flying-png" draggable={false} />
    </div>
  );
}

export function UdonBuilder({
  builderState: state,
  dispatchBuilder: dispatch,
  builderBowlRef,
  bowlHiddenByScroll,
  reducedMotion,
  onSaveCombination,
  onOpenBag,
}: UdonBuilderProps) {
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [savedMeal, setSavedMeal] = useState<SavedMealSnapshot | null>(null);
  const [flyingItems, setFlyingItems] = useState<FlyingItemState[]>([]);
  const [ingCategory, setIngCategory] = useState<'tempura' | 'garnish'>('tempura');

  const saveBtnRef = useRef<HTMLButtonElement | null>(null);

  const handleFlightDone = useCallback((flightKey: string) => {
    setFlyingItems((prev) => prev.filter((f) => f.key !== flightKey));
  }, []);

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
    .map((id) => getBuilderIngredientById(id))
    .filter((item): item is MenuItem => Boolean(item));
  const activeDragItem = activeDragId ? getBuilderIngredientById(activeDragId) : undefined;

  const displayedItems =
    ingCategory === 'tempura' ? BUILDER_SIDE_ITEMS : BUILDER_DEMO_GARNISH_ITEMS;
  const splitIdx = Math.ceil(displayedItems.length / 2);
  const leftSides = displayedItems.slice(0, splitIdx);
  const rightSides = displayedItems.slice(splitIdx);
  const inFlightSideIds = new Set(flyingItems.map((f) => f.sideId));

  const launchIngredientFlight = useCallback(
    (
      sideId: string,
      sourceRect: { left: number; top: number; width: number; height: number } | null,
      fromDrag: boolean,
    ) => {
      const item = getBuilderIngredientById(sideId);
      const pngSrc = item?.isolatedPngPath ?? item?.imagePath;
      const bowlEl = builderBowlRef.current;
      const layout = BOWL_INGREDIENT_LAYOUTS[sideId];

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
    [builderBowlRef, dispatch, reducedMotion],
  );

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
    setFlyingItems([]);
    onSaveCombination(snapshot.baseId, snapshot.sideIds);
    const baseItem = getMenuItemById(snapshot.baseId);
    if (baseItem) {
      const sideNames = snapshot.sideIds
        .map((id) => getBuilderIngredientById(id)?.name)
        .filter((name): name is string => Boolean(name));
      const rect = builderBowlRef.current?.getBoundingClientRect();
      setSavedMeal({
        baseId: snapshot.baseId,
        baseName: baseItem.name,
        sideIds: [...snapshot.sideIds],
        sideNames,
        originRect: rect
          ? { left: rect.left, top: rect.top, width: rect.width, height: rect.height }
          : null,
      });
    }
    setConfirmReset(false);
  };

  const handleCloseSummary = useCallback(() => {
    setSavedMeal(null);
    requestAnimationFrame(() => {
      saveBtnRef.current?.focus();
    });
  }, []);

  const handleExploreMenuFromSummary = useCallback(() => {
    setSavedMeal(null);
    requestAnimationFrame(() => {
      const menuEl = document.getElementById('menu');
      menuEl?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  }, [reducedMotion]);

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
          <div className="v8-ing-category-tabs" role="tablist" aria-label="Kategori bahan rakit udon">
            <button
              type="button"
              role="tab"
              aria-selected={ingCategory === 'tempura'}
              className={`v8-ing-cat-btn${ingCategory === 'tempura' ? ' is-active' : ''}`}
              onClick={() => setIngCategory('tempura')}
            >
              Tempura Terverifikasi (5)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={ingCategory === 'garnish'}
              className={`v8-ing-cat-btn${ingCategory === 'garnish' ? ' is-active' : ''}`}
              onClick={() => setIngCategory('garnish')}
            >
              Garnish Ilustratif Demo (3)
            </button>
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
              bowlHiddenByScroll={bowlHiddenByScroll || Boolean(savedMeal)}
              reducedMotion={reducedMotion}
              bowlContainerRef={builderBowlRef}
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

        {/* Flying Ingredient Portal — Each sprite owns its independent GSAP lifecycle */}
        {typeof document !== 'undefined' && flyingItems.length > 0
          ? createPortal(
              <div className="v5-flight-layer" aria-hidden="true">
                {flyingItems.map((flight) => (
                  <FlyingIngredientSprite
                    key={flight.key}
                    flight={flight}
                    onDone={handleFlightDone}
                  />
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
              ref={saveBtnRef}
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
      </div>

      {/* V6 Shared-Element Meal Summary Transformation Overlay (zero page push!) */}
      <MealSummaryModal
        meal={savedMeal}
        reducedMotion={reducedMotion}
        onClose={handleCloseSummary}
        onOpenBag={onOpenBag}
        onExploreMenu={handleExploreMenuFromSummary}
      />
    </section>
  );
}
