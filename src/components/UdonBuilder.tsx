import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Maximize2,
  RotateCcw,
  Sparkles,
  Undo2,
  X,
} from 'lucide-react';
import {
  getIngredientDestinationLabel,
  resolveMealLayout,
  type IngredientTab,
  type ResolvedSlot,
} from '../data/bowlLayout';
import {
  ALL_BUILDER_ITEMS,
  BUILDER_BASE_ITEMS,
  BUILDER_DEMO_PRESET,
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
import { AssembledMeal } from './AssembledMeal';
import { BOWL_DROPPABLE_ID, BowlPreview, type BowlLandingPulse } from './BowlPreview';
import { IngredientOption } from './IngredientOption';
import { IngredientVisual } from './IngredientVisual';
import { MealSummaryModal, type SavedMealSnapshot } from './MealSummaryModal';
import { SAUCE_CUP_DROPPABLE_ID, SauceCupTray } from './SauceCupTray';
import { PLATE_DROPPABLE_ID, TempuraServingPlate } from './TempuraServingPlate';
import { UtensilChopsticks } from './UtensilChopsticks';

export interface BuilderEntryPrompt {
  kind: 'base-applied' | 'confirm-switch' | 'choose-base';
  requestedBaseId: string | null;
  requestedLabel: string;
}

interface UdonBuilderProps {
  builderState: BuilderState;
  dispatchBuilder: React.Dispatch<BuilderAction>;
  builderBowlRef: React.RefObject<HTMLDivElement | null>;
  bowlHiddenByScroll: boolean;
  reducedMotion: boolean;
  entryPrompt: BuilderEntryPrompt | null;
  onDismissEntryPrompt: () => void;
  onSummaryOpenChange: (open: boolean) => void;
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
  targetZone: 'bowl' | 'plate' | 'sauceCup';
  slotCx: number;
  slotCy: number;
}

if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
  gsap.registerPlugin(ScrollTrigger);
}

const BUILDER_TABS: Array<{ id: IngredientTab; label: string }> = [
  { id: 'tempura', label: 'Tempura' },
  { id: 'topping', label: 'Topping' },
  { id: 'garnish', label: 'Garnish' },
  { id: 'saus', label: 'Saus' },
];

const ID_DND_ANNOUNCEMENTS: Announcements = {
  onDragStart({ active }) {
    const name = getBuilderIngredientById(String(active.id))?.name ?? String(active.id);
    return `Mengangkat ${name}. Arahkan ke mangkuk atau piring lalu lepaskan.`;
  },
  onDragOver({ active, over }) {
    const name = getBuilderIngredientById(String(active.id))?.name ?? String(active.id);
    if (!over) return `${name} berada di luar area meja.`;
    if (over.id === PLATE_DROPPABLE_ID) return `${name} di atas piring tempura.`;
    if (over.id === SAUCE_CUP_DROPPABLE_ID) return `${name} di atas wadah saus.`;
    return `${name} di atas mangkuk udon.`;
  },
  onDragEnd({ active, over }) {
    const name = getBuilderIngredientById(String(active.id))?.name ?? String(active.id);
    if (!over) return `Pemindahan ${name} dibatalkan.`;
    return `${name} diletakkan ke racikan.`;
  },
  onDragCancel({ active }) {
    const name = getBuilderIngredientById(String(active.id))?.name ?? String(active.id);
    return `Pemindahan ${name} dibatalkan.`;
  },
};

const ID_DND_SCREEN_READER = {
  draggable:
    'Untuk memindahkan bahan dengan keyboard, tekan Spasi atau Enter, atau ketuk langsung tombol bahan untuk menambahkannya.',
};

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
      // Short crisp drag-release settle (160ms, no bounce)
      tl.fromTo(
        node,
        { x: 0, y: 0, scale: 1.03, rotation: -3 },
        {
          x: dx,
          y: dy,
          scale: scaleRatio,
          rotation: flight.targetRotate,
          duration: 0.17,
          ease: 'power3.out',
        },
      );
    } else {
      // Click/tap smooth flight + 10px landing settle (380ms total, zero cartoon bounce)
      tl.fromTo(
        node,
        { x: 0, y: 0, scale: 1.0, rotation: 0 },
        {
          x: dx,
          y: dy - 10,
          scale: scaleRatio * 1.03,
          rotation: flight.targetRotate,
          duration: 0.27,
          ease: 'power3.inOut',
        },
      ).to(node, {
        y: dy,
        scale: scaleRatio,
        duration: 0.11,
        ease: 'power2.out',
      });
    }

    return () => {
      tl.kill();
    };
  }, [flight]);

  return (
    <div
      className="v5-flying-anchor"
      style={{
        left: `${flight.startX}px`,
        top: `${flight.startY}px`,
        width: `${flight.startW}px`,
      }}
    >
      <div ref={nodeRef} className="v5-flying-motion">
        <IngredientVisual
          id={flight.item.id}
          name={flight.item.name}
          pngSrc={flight.item.isolatedPngPath ?? flight.item.imagePath}
          visualKind={flight.item.visualKind}
          decorative
          className="v5-flying-png"
        />
      </div>
    </div>
  );
}

export function UdonBuilder({
  builderState: state,
  dispatchBuilder: dispatch,
  builderBowlRef,
  bowlHiddenByScroll,
  reducedMotion,
  entryPrompt,
  onDismissEntryPrompt,
  onSummaryOpenChange,
  onSaveCombination,
  onOpenBag,
}: UdonBuilderProps) {
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [savedMeal, setSavedMeal] = useState<SavedMealSnapshot | null>(null);
  const [flyingItems, setFlyingItems] = useState<FlyingItemState[]>([]);
  const [activeTab, setActiveTab] = useState<IngredientTab>('tempura');
  const [selectionListOpen, setSelectionListOpen] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [undoSnapshot, setUndoSnapshot] = useState<{
    label: string;
    state: BuilderState;
  } | null>(null);
  const [liveStatus, setLiveStatus] = useState('');
  const [bowlPulse, setBowlPulse] = useState<BowlLandingPulse | null>(null);

  const builderSectionRef = useRef<HTMLElement | null>(null);
  const primaryPlateRef = useRef<HTMLDivElement | null>(null);
  const secondaryPlateRef = useRef<HTMLDivElement | null>(null);
  const sauceTrayRef = useRef<HTMLDivElement | null>(null);
  const saveBtnRef = useRef<HTMLButtonElement | null>(null);
  const zoomBtnRef = useRef<HTMLButtonElement | null>(null);
  const zoomCloseBtnRef = useRef<HTMLButtonElement | null>(null);

  // V15 ScrollTrigger choreographed entrance for Builder table controls & right serving vessels
  useEffect(() => {
    if (reducedMotion || !builderSectionRef.current) return;
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          '.v12-builder-left',
          { y: 34, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.72,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: builderSectionRef.current,
              start: 'top 78%',
              once: true,
            },
          },
        );
        gsap.fromTo(
          '.v12-table-right',
          { x: 32, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.76,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: builderSectionRef.current,
              start: 'top 76%',
              once: true,
            },
          },
        );
      });
    }, builderSectionRef);
    return () => {
      ctx.revert();
      mm.revert();
    };
  }, [reducedMotion]);

  const triggerVesselImpact = useCallback(
    (zone: 'bowl' | 'plate' | 'sauceCup', cx: number, cy: number) => {
      if (reducedMotion) return;
      if (zone === 'bowl') {
        setBowlPulse({ nonce: Date.now() + Math.random(), cx, cy });
        return;
      }
      const targetEl =
        zone === 'sauceCup' ? sauceTrayRef.current : primaryPlateRef.current;
      if (targetEl) {
        gsap.fromTo(
          targetEl,
          { scale: 0.965 },
          { scale: 1, duration: 0.26, ease: 'back.out(2.2)', overwrite: true },
        );
      }
    },
    [reducedMotion],
  );

  // Sync summary modal state upward so App can set `inert` and hide overlapping toasts
  useEffect(() => {
    onSummaryOpenChange(Boolean(savedMeal) || zoomOpen);
  }, [savedMeal, zoomOpen, onSummaryOpenChange]);

  // Cancel active flights cleanly on window resize so sprites never land at stale coords
  useEffect(() => {
    const onResize = () => setFlyingItems([]);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Keyboard Escape handling for mobile zoomed preview dialog
  useEffect(() => {
    if (!zoomOpen) return;
    zoomCloseBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setZoomOpen(false);
        requestAnimationFrame(() => zoomBtnRef.current?.focus());
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomOpen]);

  const handleFlightDone = useCallback(
    (flightKey: string) => {
      setFlyingItems((prev) => {
        const landed = prev.find((f) => f.key === flightKey);
        if (landed) {
          triggerVesselImpact(landed.targetZone, landed.slotCx, landed.slotCy);
        }
        return prev.filter((f) => f.key !== flightKey);
      });
    },
    [triggerVesselImpact],
  );

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 160, tolerance: 8 },
    }),
    useSensor(KeyboardSensor),
  );

  // Single authoritative layout computed by pure resolveMealLayout()
  const resolvedLayout = useMemo(
    () => resolveMealLayout(state.baseId, state.sideIds, 'desktop'),
    [state.baseId, state.sideIds],
  );

  const selectedBase = state.baseId ? getMenuItemById(state.baseId) : undefined;
  const activeDragItem = activeDragId ? getBuilderIngredientById(activeDragId) : undefined;
  const tabItems = ALL_BUILDER_ITEMS.filter((item) => item.builderTab === activeTab);
  const inFlightSideIds = useMemo(
    () => new Set(flyingItems.map((f) => f.sideId)),
    [flyingItems],
  );

  const resolveFlightTarget = useCallback(
    (slot: ResolvedSlot) => {
      if (slot.target === 'sauceCup') {
        const tray = sauceTrayRef.current ?? primaryPlateRef.current;
        if (!tray) return null;
        const rect = tray.getBoundingClientRect();
        if (rect.width <= 0) return null;
        return {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
          w: Math.min(54, rect.width * 0.45),
        };
      }

      if (slot.target === 'plate') {
        const plateEl =
          slot.plateIndex === 1 && secondaryPlateRef.current
            ? secondaryPlateRef.current
            : primaryPlateRef.current;
        if (!plateEl) return null;
        const inner = plateEl.querySelector('.v11-plate-items') ?? plateEl;
        const rect = inner.getBoundingClientRect();
        if (rect.width <= 0) return null;
        return {
          x: rect.left + (slot.cx / 100) * rect.width,
          y: rect.top + (slot.cy / 100) * rect.height,
          w: (slot.widthPct / 100) * rect.width,
        };
      }

      // Bowl target — measure inside `.v11-interior-layers-clip` so landing matches exact edible circle!
      const bowlRoot = builderBowlRef.current;
      if (!bowlRoot) return null;
      const interior = bowlRoot.querySelector('.v11-interior-layers-clip') ?? bowlRoot;
      const rect = interior.getBoundingClientRect();
      if (rect.width <= 0) return null;
      return {
        x: rect.left + (slot.cx / 100) * rect.width,
        y: rect.top + (slot.cy / 100) * rect.height,
        w: (slot.widthPct / 100) * rect.width,
      };
    },
    [builderBowlRef],
  );

  const launchIngredientFlight = useCallback(
    (
      sideId: string,
      sourceRect: { left: number; top: number; width: number; height: number } | null,
      fromDrag: boolean,
    ) => {
      const item = getBuilderIngredientById(sideId);
      if (!item) return;

      // Predict exact post-addition layout BEFORE animating so flight lands dead-center on final slot
      const nextSideIds = state.sideIds.includes(sideId)
        ? state.sideIds
        : [...state.sideIds, sideId];
      const nextLayout = resolveMealLayout(state.baseId, nextSideIds, 'desktop');
      const slot = nextLayout.allSlotsById[sideId];

      dispatch({ type: 'ADD_SIDE', sideId });
      setUndoSnapshot(null);

      const destLabel = slot?.destinationLabel ?? getIngredientDestinationLabel(sideId);
      const destLower = destLabel.toLowerCase();
      const destPhrase = destLower.startsWith('di ') ? destLower : `di ${destLower}`;
      setLiveStatus(`${item.name} ditaruh ${destPhrase}.`);

      if (reducedMotion || !slot || !sourceRect || sourceRect.width <= 0) {
        if (slot) {
          triggerVesselImpact(slot.target, slot.cx, slot.cy);
        }
        return;
      }

      const target = resolveFlightTarget(slot);
      if (!target) {
        triggerVesselImpact(slot.target, slot.cx, slot.cy);
        return;
      }

      const flight: FlyingItemState = {
        key: `${sideId}-${Date.now()}`,
        sideId,
        item,
        startX: sourceRect.left + sourceRect.width / 2,
        startY: sourceRect.top + sourceRect.height / 2,
        startW: Math.min(sourceRect.width, 76),
        targetX: target.x,
        targetY: target.y,
        targetW: target.w,
        targetRotate: slot.rotateDeg,
        fromDrag,
        targetZone: slot.target,
        slotCx: slot.cx,
        slotCy: slot.cy,
      };

      setFlyingItems((prev) => [...prev.filter((f) => f.sideId !== sideId), flight]);
    },
    [dispatch, reducedMotion, resolveFlightTarget, state.baseId, state.sideIds, triggerVesselImpact],
  );

  const handleRemoveSide = useCallback(
    (sideId: string) => {
      const item = getBuilderIngredientById(sideId);
      dispatch({ type: 'REMOVE_SIDE', sideId });
      setFlyingItems((prev) => prev.filter((f) => f.sideId !== sideId));
      setUndoSnapshot(null);
      if (item) {
        setLiveStatus(`${item.name} dilepas dari racikan.`);
      }
    },
    [dispatch],
  );

  const handleToggleSide = (sideId: string, sourceEl: HTMLElement | null) => {
    if (state.sideIds.includes(sideId)) {
      handleRemoveSide(sideId);
      return;
    }
    const thumb = sourceEl?.querySelector('.v11-ing-thumb') ?? sourceEl;
    const rect = thumb ? thumb.getBoundingClientRect() : null;
    launchIngredientFlight(sideId, rect, false);
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveDragId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const draggedId = String(event.active.id);
    setActiveDragId(null);

    const overId = event.over?.id;
    if (
      overId === BOWL_DROPPABLE_ID ||
      overId === PLATE_DROPPABLE_ID ||
      overId === SAUCE_CUP_DROPPABLE_ID
    ) {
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
    // Cancel any flying sprites cleanly so final static meal renders completely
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
    setUndoSnapshot(null);
  };

  const handleCloseSummary = useCallback(() => {
    setSavedMeal(null);
    requestAnimationFrame(() => {
      saveBtnRef.current?.focus();
    });
  }, []);

  const handleResetClick = () => {
    if (state.baseId === initialBuilderState.baseId && state.sideIds.length === 0) return;
    const prevState: BuilderState = {
      baseId: state.baseId,
      sideIds: [...state.sideIds],
    };
    dispatch({ type: 'RESET' });
    setFlyingItems([]);
    setUndoSnapshot({ label: 'Racikan dikosongkan.', state: prevState });
    setLiveStatus('Racikan dikosongkan. Pilih Batalkan untuk mengembalikan.');
  };

  const handleApplyPreset = () => {
    const prevState: BuilderState = {
      baseId: state.baseId,
      sideIds: [...state.sideIds],
    };
    dispatch({
      type: 'APPLY_PRESET',
      baseId: BUILDER_DEMO_PRESET.baseId,
      sideIds: BUILDER_DEMO_PRESET.sideIds,
    });
    setFlyingItems([]);
    setUndoSnapshot({
      label: 'Kombinasi Kake + Daun Bawang + Tenkasu + Ebi diterapkan.',
      state: prevState,
    });
    setLiveStatus('Kombinasi contoh diterapkan.');
  };

  const handleUndo = () => {
    if (!undoSnapshot) return;
    dispatch({ type: 'RESTORE_STATE', state: undoSnapshot.state });
    setUndoSnapshot(null);
    setLiveStatus('Perubahan dibatalkan.');
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const curIdx = BUILDER_TABS.findIndex((t) => t.id === activeTab);
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setActiveTab(BUILDER_TABS[(curIdx + 1) % BUILDER_TABS.length].id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setActiveTab(BUILDER_TABS[(curIdx - 1 + BUILDER_TABS.length) % BUILDER_TABS.length].id);
    }
  };

  const selectedItemsDetail = useMemo(
    () =>
      state.sideIds
        .map((id) => {
          const item = getBuilderIngredientById(id);
          const slot = resolvedLayout.allSlotsById[id];
          if (!item) return null;
          return {
            id,
            name: item.name,
            destination: slot?.destinationLabel ?? getIngredientDestinationLabel(id),
          };
        })
        .filter((x): x is { id: string; name: string; destination: string } => Boolean(x)),
    [resolvedLayout.allSlotsById, state.sideIds],
  );

  const isChooseBasePrompt = entryPrompt?.kind === 'choose-base';

  return (
    <section
      id="build"
      ref={builderSectionRef}
      className="v11-builder-table v12-builder-table"
      aria-labelledby="builder-heading"
      style={{
        backgroundImage: `url(${assetUrl('images/texture/hinoki-tabletop.jpg')})`,
      }}
    >
      {/* Top-right folded Indigo Seigaiha fabric napkin in one corner */}
      <div className="v11-indigo-napkin" aria-hidden="true">
        <svg viewBox="0 0 220 140" fill="none" className="v11-napkin-svg">
          <defs>
            <pattern id="seigaihaNapkin" width="26" height="16" patternUnits="userSpaceOnUse">
              <path
                d="M0 16 A13 13 0 0 1 26 16 M4 16 A9 9 0 0 1 22 16 M8 16 A5 5 0 0 1 18 16"
                stroke="#E6D5B4"
                strokeWidth="0.9"
                strokeOpacity="0.26"
                fill="none"
              />
            </pattern>
          </defs>
          <polygon points="34,0 220,0 220,132" fill="#20395B" />
          <polygon points="34,0 220,0 220,132" fill="url(#seigaihaNapkin)" />
          <line x1="34" y1="0" x2="220" y2="132" stroke="#13253E" strokeWidth="2.5" strokeOpacity="0.45" />
        </svg>
      </div>

      {/* Screen-reader polite status announcements */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveStatus}
      </div>

      <DndContext
        sensors={sensors}
        accessibility={{
          announcements: ID_DND_ANNOUNCEMENTS,
          screenReaderInstructions: ID_DND_SCREEN_READER,
        }}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <div className="container v11-dining-grid v12-dining-grid">
          {/* VISUAL STAGE: On desktop, display:contents places bowl in center col & plate/sauces in right col.
              On mobile (<=960px), collapses into ONE sticky side-by-side preview of Bowl + Plate + Sauces! */}
          <div className="v12-stage-visuals">
            <div className="v12-mobile-preview-bar">
              <span className="v12-mobile-preview-title">
                {selectedBase ? selectedBase.name : 'Pilih udon dasar'}
                {state.sideIds.length > 0 ? ` · ${state.sideIds.length} bahan` : ''}
              </span>
              <button
                ref={zoomBtnRef}
                type="button"
                className="v12-zoom-btn"
                onClick={() => setZoomOpen(true)}
                aria-label="Perbesar pratinjau hidangan"
                data-testid="mobile-zoom-preview-btn"
              >
                <Maximize2 size={14} aria-hidden="true" />
                <span>Perbesar</span>
              </button>
            </div>

            <div className="v12-stage-vessels">
              <BowlPreview
                baseId={state.baseId}
                sideIds={state.sideIds}
                resolvedLayout={resolvedLayout}
                inFlightSideIds={inFlightSideIds}
                bowlHiddenByScroll={bowlHiddenByScroll || Boolean(savedMeal)}
                reducedMotion={reducedMotion}
                bowlContainerRef={builderBowlRef}
                landingPulse={bowlPulse}
                onRemoveSide={handleRemoveSide}
              />

              <div className="v11-table-right v12-table-right">
                <TempuraServingPlate
                  plateSlots={resolvedLayout.plateSlots}
                  plateCount={resolvedLayout.plateCount}
                  inFlightSideIds={inFlightSideIds}
                  interactive
                  animated
                  reducedMotion={reducedMotion}
                  plateRef={primaryPlateRef}
                  secondaryPlateRef={secondaryPlateRef}
                  onRemoveSide={handleRemoveSide}
                />

                <SauceCupTray
                  sauceCupSlots={resolvedLayout.sauceCupSlots}
                  inFlightSideIds={inFlightSideIds}
                  interactive
                  trayRef={sauceTrayRef}
                  onRemoveSide={handleRemoveSide}
                />

                {/* Wooden red-tipped chopsticks resting on ceramic hashioki */}
                <div className="v11-table-chopsticks" aria-hidden="true">
                  <div className="v11-hashioki" />
                  <div className="v11-horizontal-utensil">
                    <UtensilChopsticks />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* LEFT CONTROLS: Calm translucent surface on Hinoki wood for crisp >=4.5:1 legibility */}
          <div className="v11-builder-left v12-builder-left">
            <header className="v11-builder-head">
              <h2 id="builder-heading" className="v11-builder-title">
                Rakit udonmu
              </h2>
              <p className="v11-builder-sub">
                Ketuk atau tarik bahan. Tempura disajikan di piring, saus pekat di wadah cocol.{' '}
                <span className="v11-demo-tag">Simulasi lokal nonresmi</span>
              </p>
            </header>

            {/* Contextual Hero -> Builder Synchronization Banner */}
            {entryPrompt ? (
              <div
                className={`v12-entry-banner${isChooseBasePrompt ? ' is-highlight' : ''}`}
                role="status"
                data-testid="builder-entry-banner"
              >
                {entryPrompt.kind === 'confirm-switch' && entryPrompt.requestedBaseId ? (
                  <>
                    <p>
                      Kamu sedang meracik <strong>{selectedBase?.name ?? 'Udon'}</strong> (
                      {state.sideIds.length} bahan).
                    </p>
                    <div className="v12-entry-banner-actions">
                      <button
                        type="button"
                        className="v12-chip-btn"
                        onClick={onDismissEntryPrompt}
                      >
                        Lanjutkan racikan
                      </button>
                      <button
                        type="button"
                        className="v12-chip-btn is-accent"
                        onClick={() => {
                          dispatch({
                            type: 'CHOOSE_BASE',
                            baseId: entryPrompt.requestedBaseId,
                          });
                          onDismissEntryPrompt();
                        }}
                      >
                        Ganti dasar ke {entryPrompt.requestedLabel}
                      </button>
                    </div>
                  </>
                ) : entryPrompt.kind === 'choose-base' ? (
                  <div className="v12-entry-banner-row">
                    <p>
                      <strong>{entryPrompt.requestedLabel}</strong> belum tersedia sebagai dasar
                      racikan. Pilih salah satu dari 4 dasar udon di bawah:
                    </p>
                    <button
                      type="button"
                      className="v12-banner-close"
                      aria-label="Tutup informasi"
                      onClick={onDismissEntryPrompt}
                    >
                      <X size={15} aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <div className="v12-entry-banner-row">
                    <p>
                      Mulai dari <strong>{entryPrompt.requestedLabel}</strong>. Tambahkan topping
                      atau tempura sesuai selera.
                    </p>
                    <button
                      type="button"
                      className="v12-banner-close"
                      aria-label="Tutup informasi"
                      onClick={onDismissEntryPrompt}
                    >
                      <X size={15} aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            ) : null}

            {/* Compact Base Selector Pills */}
            <div
              className={`v11-base-pills${isChooseBasePrompt ? ' is-attention' : ''}`}
              role="radiogroup"
              aria-label="Pilihan udon dasar"
            >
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
                      setUndoSnapshot(null);
                      if (entryPrompt) onDismissEntryPrompt();
                    }}
                    data-testid={`base-option-${base.id}`}
                  >
                    {isSelected ? <Check size={12} aria-hidden="true" /> : null}
                    <span>{base.name.replace(' Udon', '')}</span>
                  </button>
                );
              })}
            </div>

            {/* Category Tabs + Cross-Category "Pilihanmu (n)" Toggle */}
            <div className="v12-tabs-bar">
              <div
                className="v11-ing-tabs"
                role="tablist"
                aria-label="Kategori bahan rakit udon"
                onKeyDown={handleTabKeyDown}
              >
                {BUILDER_TABS.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      tabIndex={isActive ? 0 : -1}
                      className={`v11-ing-tab${isActive ? ' is-active' : ''}`}
                      onClick={() => setActiveTab(tab.id)}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                className={`v12-selected-pill${selectionListOpen ? ' is-open' : ''}`}
                aria-expanded={selectionListOpen}
                aria-controls="builder-selected-list"
                onClick={() => setSelectionListOpen((open) => !open)}
                data-testid="builder-pilihanmu-toggle"
              >
                <span>Pilihanmu ({state.sideIds.length})</span>
                {selectionListOpen ? (
                  <ChevronUp size={14} aria-hidden="true" />
                ) : (
                  <ChevronDown size={14} aria-hidden="true" />
                )}
              </button>
            </div>

            {/* Cross-Category Selected Ingredients List (accessible removal even for fine scatter/oil items) */}
            {selectionListOpen ? (
              <div
                id="builder-selected-list"
                className="v12-selected-drawer"
                data-testid="builder-selected-drawer"
              >
                {selectedItemsDetail.length === 0 ? (
                  <p className="v12-selected-empty">
                    Belum ada bahan tambahan. Pilih dari tab Tempura, Topping, Garnish, atau Saus.
                  </p>
                ) : (
                  <ul className="v12-selected-ul">
                    {selectedItemsDetail.map((entry) => (
                      <li key={entry.id}>
                        <div className="v12-selected-meta">
                          <strong>{entry.name}</strong>
                          <span>{entry.destination}</span>
                        </div>
                        <button
                          type="button"
                          className="v12-selected-remove"
                          onClick={() => handleRemoveSide(entry.id)}
                          aria-label={`Hapus ${entry.name}`}
                          data-testid={`pilihanmu-remove-${entry.id}`}
                        >
                          <X size={14} aria-hidden="true" />
                          <span>Hapus</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : null}

            {/* Isolated Ingredient Options Directly on the Calm Hinoki Surface */}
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

            {/* Undoable Demo Preset Shortcut + Undo Bar */}
            {undoSnapshot ? (
              <div className="v12-undo-bar" role="status" data-testid="builder-undo-bar">
                <span>{undoSnapshot.label}</span>
                <button type="button" className="v12-undo-btn" onClick={handleUndo}>
                  <Undo2 size={14} aria-hidden="true" />
                  <span>Batalkan</span>
                </button>
              </div>
            ) : state.sideIds.length === 0 ? (
              <button
                type="button"
                className="v12-preset-link"
                onClick={handleApplyPreset}
                data-testid="builder-preset-btn"
              >
                <Sparkles size={14} aria-hidden="true" />
                <span>{BUILDER_DEMO_PRESET.label}</span>
              </button>
            ) : null}

            {/* Save + Reset Action Row */}
            <div className="v11-builder-actions">
              <button
                ref={saveBtnRef}
                type="button"
                className="btn btn-primary v11-save-btn"
                onClick={handleSave}
                disabled={!selectedBase}
                data-testid="builder-save-btn"
              >
                <span>Simpan racikan</span>
                <ArrowRight size={17} aria-hidden="true" />
              </button>

              <button
                type="button"
                className="btn v11-reset-btn"
                onClick={handleResetClick}
                disabled={
                  state.baseId === initialBuilderState.baseId && state.sideIds.length === 0
                }
                data-testid="builder-reset-btn"
              >
                <RotateCcw size={15} aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>

            <p className="v11-price-note">
              {selectedBase ? selectedBase.name : 'Udon'}
              {state.sideIds.length > 0 ? ` · ${state.sideIds.length} bahan dipilih` : ''} ·{' '}
              {OFFICIAL_PRICE_FALLBACK}
            </p>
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
                decorative
                className="v4-drag-overlay-png"
              />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Single-Copy Flying Ingredient Portal */}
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

      {/* Mobile Full-Size Preview Zoom Sheet */}
      {typeof document !== 'undefined' && zoomOpen
        ? createPortal(
            <div
              className="v12-zoom-backdrop"
              role="presentation"
              onClick={(e) => {
                if (e.target === e.currentTarget) {
                  setZoomOpen(false);
                  requestAnimationFrame(() => zoomBtnRef.current?.focus());
                }
              }}
            >
              <div
                className="v12-zoom-dialog"
                role="dialog"
                aria-modal="true"
                aria-label="Pratinjau racikan diperbesar"
              >
                <div className="v12-zoom-head">
                  <strong>{selectedBase?.name ?? 'Racikanmu'}</strong>
                  <button
                    ref={zoomCloseBtnRef}
                    type="button"
                    className="icon-btn"
                    aria-label="Tutup pratinjau"
                    onClick={() => {
                      setZoomOpen(false);
                      requestAnimationFrame(() => zoomBtnRef.current?.focus());
                    }}
                  >
                    <X size={18} aria-hidden="true" />
                  </button>
                </div>
                <div className="v12-zoom-body">
                  <div className="v12-zoom-bowl">
                    <AssembledMeal
                      baseId={state.baseId}
                      sideIds={state.sideIds}
                      resolvedLayout={resolvedLayout}
                      size="md"
                      reducedMotion={reducedMotion}
                    />
                  </div>
                  {resolvedLayout.plateSlots.length > 0 ? (
                    <TempuraServingPlate
                      plateSlots={resolvedLayout.plateSlots}
                      plateCount={resolvedLayout.plateCount}
                      interactive={false}
                      compact
                    />
                  ) : null}
                  {resolvedLayout.sauceCupSlots.length > 0 ? (
                    <SauceCupTray
                      sauceCupSlots={resolvedLayout.sauceCupSlots}
                      interactive={false}
                      compact
                    />
                  ) : null}
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}

      {/* V12 Overflow-Safe Shared-Element Meal Summary Modal */}
      <MealSummaryModal
        meal={savedMeal}
        reducedMotion={reducedMotion}
        onClose={handleCloseSummary}
        onOpenBag={onOpenBag}
      />
    </section>
  );
}
