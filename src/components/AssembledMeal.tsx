import { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { resolveMealLayout, type LayoutMode, type ResolvedMealLayout } from '../data/bowlLayout';
import { getBuilderIngredientById, getMenuItemById } from '../data/menu';
import { IngredientVisual } from './IngredientVisual';
import { MasterCeramicRim } from './MasterCeramicRim';
import { OverheadBowl } from './OverheadBowl';

interface AssembledMealProps {
  baseId: string | null;
  sideIds: readonly string[];
  /** Optional pre-resolved layout shared with parent (guarantees 100% identical coordinates) */
  resolvedLayout?: ResolvedMealLayout;
  layoutMode?: LayoutMode;
  inFlightSideIds?: ReadonlySet<string>;
  /** When false, renders interior only (used when outer parent owns the single MasterCeramicRim) */
  showCeramicRim?: boolean;
  size?: 'lg' | 'md' | 'sm';
  animated?: boolean;
  reducedMotion?: boolean;
  onRemoveSide?: (sideId: string) => void;
  className?: string;
}

/**
 * V12 Reusable Layered Assembled Bowl:
 * - Uses pure deterministic resolveMealLayout() so every view (Builder, Scroll Handoff,
 *   Meal Summary, Simpanan thumbnail) renders identical non-colliding ingredient slots.
 * - Strict 3-layer DOM separation:
 *   .ingredient-anchor  -> left/top/width + translate(-50%, -50%) ONLY (never animated by GSAP!)
 *   .ingredient-pose    -> rotate(angleDeg) ONLY
 *   .ingredient-motion  -> animated by GSAP from delta -> x:0, y:0, scale:1, rotation:0
 *   Completely eliminates the V11 double-centering translation drift.
 */
export function AssembledMeal({
  baseId,
  sideIds,
  resolvedLayout,
  layoutMode = 'desktop',
  inFlightSideIds,
  showCeramicRim = true,
  size = 'lg',
  animated = false,
  reducedMotion = false,
  onRemoveSide,
  className = '',
}: AssembledMealProps) {
  const baseItem = baseId ? getMenuItemById(baseId) : undefined;
  const computedLayout = useMemo(
    () => resolvedLayout ?? resolveMealLayout(baseId, sideIds, layoutMode),
    [resolvedLayout, baseId, sideIds, layoutMode],
  );

  const visibleSlots = computedLayout.bowlSlots.filter(
    (slot) => !inFlightSideIds?.has(slot.id),
  );

  const bowlRecoilRef = useRef<HTMLDivElement | null>(null);
  const baseAnimRef = useRef<HTMLDivElement | null>(null);
  const prevBaseRef = useRef<string | null>(baseId);
  const prevVisibleRef = useRef<string[]>(visibleSlots.map((s) => s.id));
  const motionRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    const prevBase = prevBaseRef.current;
    prevBaseRef.current = baseId;
    if (!animated || reducedMotion || !baseId || prevBase === baseId || !baseAnimRef.current) {
      return;
    }
    gsap.killTweensOf(baseAnimRef.current);
    gsap.fromTo(
      baseAnimRef.current,
      { rotation: -7, scale: 0.96, opacity: 0.72 },
      { rotation: 0, scale: 1, opacity: 1, duration: 0.38, ease: 'power3.out' },
    );
  }, [baseId, animated, reducedMotion]);

  useEffect(() => {
    const currentVisible = visibleSlots.map((s) => s.id);
    const prev = prevVisibleRef.current;
    const newlyLanded = currentVisible.filter((id) => !prev.includes(id));
    prevVisibleRef.current = currentVisible;

    if (!animated || reducedMotion || newlyLanded.length === 0) return;

    // Gentle tactile bowl settle without heavy bounce
    if (bowlRecoilRef.current) {
      gsap.killTweensOf(bowlRecoilRef.current);
      gsap.fromTo(
        bowlRecoilRef.current,
        { scale: 0.992, y: 1.5, rotation: newlyLanded.length % 2 === 0 ? -0.7 : 0.7 },
        { scale: 1, y: 0, rotation: 0, duration: 0.2, ease: 'power2.out' },
      );
    }

    // Animate ONLY .ingredient-motion child from small vertical drop to exact identity transform!
    newlyLanded.forEach((id) => {
      const motionEl = motionRefs.current[id];
      if (!motionEl) return;

      gsap.killTweensOf(motionEl);
      gsap.fromTo(
        motionEl,
        { x: 0, y: -10, scale: 1.03, rotation: 0 },
        { x: 0, y: 0, scale: 1, rotation: 0, duration: 0.17, ease: 'power2.out' },
      );
    });
  }, [visibleSlots, animated, reducedMotion]);

  const handleAnimatedRemove = (sideId: string) => {
    if (!onRemoveSide) return;
    const motionEl = motionRefs.current[sideId];
    if (!motionEl || reducedMotion) {
      onRemoveSide(sideId);
      return;
    }
    gsap.killTweensOf(motionEl);
    gsap.to(motionEl, {
      y: -12,
      scale: 0.84,
      opacity: 0,
      duration: 0.16,
      ease: 'power2.in',
      onComplete: () => onRemoveSide(sideId),
    });
  };

  return (
    <div
      ref={bowlRecoilRef}
      className={`assembled-meal assembled-meal--${size} ${className}`}
      data-testid={`assembled-meal-${size}`}
    >
      {/* Layer 1 & 2: Individually Calibrated Broth + Sanuki Udon Base Interior */}
      {baseItem && baseItem.overheadPath ? (
        <div ref={baseAnimRef} className="assembled-meal-base">
          <OverheadBowl
            src={baseItem.overheadPath}
            alt={`Komposisi ${baseItem.name}`}
            dishId={baseItem.id}
            showCeramicRim={false}
            priority={size === 'lg'}
          />
        </div>
      ) : (
        <div className="assembled-meal-empty">
          <span>Pilih udon dasar</span>
        </div>
      )}

      {/* Layer 3 & 4: Toppings, Garnishes & Translucent Chili Oil strictly inside edible bowl */}
      <div className="assembled-meal-layers v11-interior-layers-clip" aria-label="Bahan di dalam mangkuk">
        {visibleSlots.map((slot) => {
          const item = getBuilderIngredientById(slot.id);
          if (!item) return null;

          const visualStyle: React.CSSProperties | undefined =
            size === 'sm' || slot.contactShadow === 'none'
              ? undefined
              : { filter: slot.contactShadow };

          const isChiliOil = slot.id === 'demo-chili-oil';
          const canClickRemove = Boolean(onRemoveSide) && !slot.isScatter;

          return (
            <div
              key={slot.id}
              className={`ingredient-anchor${slot.isScatter ? ' is-scatter' : ''}${isChiliOil ? ' is-chili-oil' : ''}`}
              style={{
                left: `${slot.cx}%`,
                top: `${slot.cy}%`,
                width: `${slot.widthPct}%`,
                zIndex: slot.zIndex,
              }}
              data-slot-cx={slot.cx}
              data-slot-cy={slot.cy}
            >
              <div
                className="ingredient-pose"
                style={{ transform: `rotate(${slot.rotateDeg}deg)` }}
              >
                {canClickRemove ? (
                  <button
                    ref={(node) => {
                      motionRefs.current[slot.id] = node;
                    }}
                    type="button"
                    className="ingredient-motion assembled-ingredient-btn"
                    onClick={() => handleAnimatedRemove(slot.id)}
                    aria-label={`Hapus ${item.name} dari mangkuk`}
                    title={`Ketuk untuk melepas ${item.name}`}
                    data-testid={`bowl-ingredient-${slot.id}`}
                  >
                    <IngredientVisual
                      id={item.id}
                      name={item.name}
                      pngSrc={item.isolatedPngPath ?? item.imagePath}
                      visualKind={item.visualKind}
                      decorative
                      className="assembled-ingredient-img"
                      style={visualStyle}
                    />
                  </button>
                ) : (
                  <div
                    ref={(node) => {
                      motionRefs.current[slot.id] = node;
                    }}
                    className="ingredient-motion"
                    data-testid={`bowl-ingredient-${slot.id}`}
                  >
                    <IngredientVisual
                      id={item.id}
                      name={item.name}
                      pngSrc={item.isolatedPngPath ?? item.imagePath}
                      visualKind={item.visualKind}
                      decorative={Boolean(onRemoveSide)}
                      className="assembled-ingredient-img"
                      style={visualStyle}
                    />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Master Blue-and-White Ceramic Rim framing every layer cleanly */}
      {showCeramicRim ? <MasterCeramicRim /> : null}
    </div>
  );
}
