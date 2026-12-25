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
import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import {
  BOWL_INGREDIENT_LAYOUTS,
  isPlateIngredient,
  type IngredientTab,
} from '../data/bowlLayout';
import {
  ALL_BUILDER_ITEMS,
  BUILDER_BASE_ITEMS,
  getBuilderIngredientById,
  getMenuItemById,
  type BuilderIngredientItem,
} from '../data/menu';
import {
  createBuilderSnapshot,
  initialBuilderState,
  type BuilderAction,
  type BuilderState,
} from '../state/builder';
import { assetUrl } from '../utils/assetUrl';
import { OFFICIAL_PRICE_FALLBACK } from '../utils/formatCurrency';
import { BOWL_DROPPABLE_ID, BowlPreview } from './BowlPreview';
import { IngredientOption } from './IngredientOption';
import { IngredientVisual } from './IngredientVisual';
import { MealSummaryModal, type SavedMealSnapshot } from './MealSummaryModal';
import { PLATE_DROPPABLE_ID, TempuraServingPlate } from './TempuraServingPlate';
import { UtensilChopsticks } from './UtensilChopsticks';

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
  item: BuilderIngredientItem;
  startX: number;
  startY: number;
  startW: number;
  targetX: number;
  targetY: number;
  targetW: number;
  targetRotate: number;
  fromDrag: boolean;
}

const BUILDER_TABS: Array<{ id: IngredientTab; label: string }> = [
  { id: 'tempura', label: 'Tempura' },
  { id: 'topping', label: 'Topping' },
  { id: 'garnish', label: 'Garnish' },
  { id: 'saus', label: 'Saus' },
];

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
          scale: 1.14,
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
      <IngredientVisual
        id={flight.item.id}
        name={flight.item.name}
        pngSrc={flight.item.isolatedPngPath ?? flight.item.imagePath}
        visualKind={flight.item.visualKind}
        className="v5-flying-png"
      />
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
  const [activeTab, setActiveTab] = useState<IngredientTab>('tempura');

  const plateContainerRef = useRef<HTMLDivElement | null>(null);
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
  const activeDragItem = activeDragId ? getBuilderIngredientById(activeDragId) : undefined;
  const tabItems = ALL_BUILDER_ITEMS.filter((item) => item.builderTab === activeTab);
  const plateSideIds = state.sideIds.filter((id) => isPlateIngredient(id));
  const inFlightSideIds = new Set(flyingItems.map((f) => f.sideId));

  const launchIngredientFlight = useCallback(
    (
      sideId: string,
      sourceRect: { left: number; top: number; width: number; height: number } | null,
      fromDrag: boolean,
    ) => {
      const item = getBuilderIngredientById(sideId);
      const layout = BOWL_INGREDIENT_LAYOUTS[sideId];

      dispatch({ type: 'ADD_SIDE', sideId });
      setConfirmReset(false);

      if (reducedMotion || !item || !layout || !sourceRect) {
        return;
      }

      const targetContainer =
        layout.target === 'plate' ? plateContainerRef.current : builderBowlRef.current;
      if (!targetContainer) return;

      const targetRect = targetContainer.getBoundingClientRect();
      if (targetRect.width <= 0 || sourceRect.width <= 0) return;

      const startX = sourceRect.left + sourceRect.width / 2;
      const startY = sourceRect.top + sourceRect.height / 2;
      const targetX = targetRect.left + (layout.leftPct / 100) * targetRect.width;
      const targetY = targetRect.top + (layout.topPct / 100) * targetRect.height;
      const targetW = (layout.widthPct / 100) * targetRect.width;

      const flight: FlyingItemState = {
        key: `${sideId}-${Date.now()}`,
        sideId,
        item,
        startX,
        startY,
        startW: Math.min(sourceRect.width, 84),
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

    const overId = event.over?.id;
    if (overId === BOWL_DROPPABLE_ID || overId === PLATE_DROPPABLE_ID) {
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
    <section
      id="build"
      className="v11-builder-table"
      aria-labelledby="builder-heading"
      style={{
        backgroundImage: `url(${assetUrl('images/texture/hinoki-tabletop.jpg')})`,
      }}
    >
      {/* Top-right Indigo Japanese Fabric Napkin with embroidered wheat motif */}
      <div className="v11-indigo-napkin" aria-hidden="true">
        <svg viewBox="0 0 220 140" fill="none" className="v11-napkin-svg">
          <polygon points="30,0 220,0 220,130" fill="#183665" />
          <g stroke="#E6D5B4" strokeWidth="1.6" strokeOpacity="0.65" fill="#E6D5B4" fillOpacity="0.65">
            <path d="M126 62 Q156 38 192 14" fill="none" />
            <ellipse cx="146" cy="46" rx="7" ry="2.6" transform="rotate(-38 146 46)" />
            <ellipse cx="164" cy="34" rx="6.5" ry="2.4" transform="rotate(-38 164 34)" />
            <ellipse cx="180" cy="22" rx="5.5" ry="2.2" transform="rotate(-38 180 22)" />
            <ellipse cx="154" cy="54" rx="6.5" ry="2.4" transform="rotate(8 154 54)" />
            <ellipse cx="172" cy="42" rx="6" ry="2.3" transform="rotate(8 172 42)" />
          </g>
        </svg>
      </div>

      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <div className="container v11-dining-grid">
          {/* LEFT 33%: Rakit udonmu editorial controls directly on the Hinoki table */}
          <div className="v11-builder-left">
            <header className="v11-builder-head">
              <h2 id="builder-heading" className="v11-builder-title">
                Rakit udonmu
              </h2>
              <p className="v11-builder-sub">
                Pilih bahan untuk melengkapi{' '}
                <strong>{selectedBase ? selectedBase.name : 'Udon'}</strong>.{' '}
                <span className="v11-demo-tag">Simulasi visual nonresmi</span>
              </p>
            </header>

            {/* Compact Base Selector Pills */}
            <div className="v11-base-pills" role="radiogroup" aria-label="Pilihan udon dasar">
              {BUILDER_BASE_ITEMS.map((base) => {
                const isSelected = state.baseId === base.id;
                return (
                  <button
                    key={base.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className={`v11-base-pill${isSelected ? ' is-selected' : ''}`}
                    onClick={() => {
                      dispatch({ type: 'CHOOSE_BASE', baseId: base.id });
                      setConfirmReset(false);
                    }}
                    data-testid={`base-option-${base.id}`}
                  >
                    {isSelected ? <Check size={12} aria-hidden="true" /> : null}
                    <span>{base.name.replace(' Udon', '')}</span>
                  </button>
                );
              })}
            </div>

            {/* 4 Clean Editorial Tabs: Tempura | Topping | Garnish | Saus */}
            <div className="v11-ing-tabs" role="tablist" aria-label="Kategori bahan rakit udon">
              {BUILDER_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`v11-ing-tab${isActive ? ' is-active' : ''}`}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Isolated Ingredient Options Directly on the Wooden Surface */}
            <div className="v11-ing-grid" aria-label={`Daftar ${activeTab}`}>
              {tabItems.map((item) => (
                <IngredientOption
                  key={item.id}
                  item={item}
                  selected={state.sideIds.includes(item.id)}
                  onToggle={handleToggleSide}
                />
              ))}
            </div>

            {/* Compact Save + Reset Action Row */}
            <div className="v11-builder-actions">
              <button
                ref={saveBtnRef}
                type="button"
                className="btn btn-primary v11-save-btn"
                onClick={handleSave}
                disabled={!selectedBase}
                data-testid="builder-save-btn"
              >
                <span>Simpan ke Bag</span>
                <ArrowRight size={17} aria-hidden="true" />
              </button>

              <button
                type="button"
                className="btn v11-reset-btn"
                onClick={handleResetClick}
                disabled={state.baseId === initialBuilderState.baseId && state.sideIds.length === 0}
                data-testid="builder-reset-btn"
              >
                <RotateCcw size={15} aria-hidden="true" />
                <span>{confirmReset ? 'Yakin Reset?' : 'Reset'}</span>
              </button>
            </div>

            <p className="v11-price-note">
              {state.sideIds.length > 0
                ? `${state.sideIds.length} bahan dipilih · `
                : ''}
              {OFFICIAL_PRICE_FALLBACK}
            </p>
          </div>

          {/* CENTER 43%: Large Master Blue-and-White Ceramic Udon Bowl */}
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

          {/* RIGHT 24%: Physical White Ceramic Tempura Serving Plate + Chopsticks on Ceramic Rest */}
          <div className="v11-table-right">
            <TempuraServingPlate
              plateSideIds={plateSideIds}
              inFlightSideIds={inFlightSideIds}
              interactive
              plateRef={plateContainerRef}
              onRemoveSide={(sideId) => {
                dispatch({ type: 'REMOVE_SIDE', sideId });
                setConfirmReset(false);
              }}
            />

            {/* Wooden Chopsticks resting horizontally on a white ceramic chopstick rest (hashioki) */}
            <div className="v11-table-chopsticks" aria-hidden="true">
              <div className="v11-hashioki" />
              <div className="v11-horizontal-utensil">
                <UtensilChopsticks />
              </div>
            </div>
          </div>
        </div>

        <DragOverlay dropAnimation={null}>
          {activeDragItem ? (
            <div className="v4-drag-overlay">
              <IngredientVisual
                id={activeDragItem.id}
                name={activeDragItem.name}
                pngSrc={activeDragItem.isolatedPngPath ?? activeDragItem.imagePath}
                visualKind={activeDragItem.visualKind}
                className="v4-drag-overlay-png"
              />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Flying Ingredient Portal */}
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

      {/* V11 Shared-Element Meal Summary Modal (Bowl + Physical Tempura Plate!) */}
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
