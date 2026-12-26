import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useDroppable } from '@dnd-kit/core';
import type { ResolvedSlot } from '../data/bowlLayout';
import { getBuilderIngredientById } from '../data/menu';

export const PLATE_DROPPABLE_ID = 'tempura-plate';

interface TempuraServingPlateProps {
  plateSlots: readonly ResolvedSlot[];
  plateCount: number;
  inFlightSideIds?: ReadonlySet<string>;
  interactive?: boolean;
  animated?: boolean;
  reducedMotion?: boolean;
  plateRef?: React.RefObject<HTMLDivElement | null>;
  secondaryPlateRef?: React.RefObject<HTMLDivElement | null>;
  onRemoveSide?: (sideId: string) => void;
  compact?: boolean;
  className?: string;
}

/**
 * V12 Physical White Ceramic Tempura Serving Plate(s) (Torizara):
 * - Automatically displays 1 oval ceramic plate for 0–3 tempura items and 2 adjacent unified
 *   ceramic plates (2+2 or 3+2) when 4–5 tempura items are selected so every shrimp tail,
 *   katsu slice, and nori sheet stays >= 85% unobstructed.
 * - Uses strict 3-layer Anchor / Pose / Motion DOM separation (ZERO double-centering!).
 */
export function TempuraServingPlate({
  plateSlots,
  plateCount,
  inFlightSideIds,
  interactive = true,
  animated = false,
  reducedMotion = false,
  plateRef,
  secondaryPlateRef,
  onRemoveSide,
  compact = false,
  className = '',
}: TempuraServingPlateProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: PLATE_DROPPABLE_ID,
    disabled: !interactive,
  });

  const visibleSlots = plateSlots.filter((slot) => !inFlightSideIds?.has(slot.id));
  const prevIdsRef = useRef<string[]>(visibleSlots.map((s) => s.id));
  const motionRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    const currentIds = visibleSlots.map((s) => s.id);
    const prev = prevIdsRef.current;
    const newlyLanded = currentIds.filter((id) => !prev.includes(id));
    prevIdsRef.current = currentIds;

    if (!animated || reducedMotion || newlyLanded.length === 0) return;

    newlyLanded.forEach((id) => {
      const motionEl = motionRefs.current[id];
      if (!motionEl) return;
      gsap.killTweensOf(motionEl);
      // Animate ONLY motion child from small vertical drop to x=0, y=0, scale=1, rotation=0
      gsap.fromTo(
        motionEl,
        { x: 0, y: -9, scale: 1.03, rotation: 0 },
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
      scale: 0.86,
      opacity: 0,
      duration: 0.16,
      ease: 'power2.in',
      onComplete: () => onRemoveSide(sideId),
    });
  };

  const renderSinglePlate = (plateIndex: number) => {
    const slotsForPlate = visibleSlots.filter((s) => s.plateIndex === plateIndex);
    const isPrimary = plateIndex === 0;

    return (
      <div
        key={plateIndex}
        ref={(node) => {
          if (isPrimary) {
            if (plateRef) {
              (plateRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
            }
          } else if (secondaryPlateRef) {
            (secondaryPlateRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
          }
        }}
        className={`v11-tempura-plate${plateCount > 1 ? ' is-paired' : ''}${slotsForPlate.length > 0 ? ' has-items' : ''}`}
        data-plate-index={plateIndex}
      >
        {/* White glazed oval ceramic dish + thin caramel rim + folded tempura parchment paper */}
        <div className="v11-plate-ceramic" aria-hidden="true">
          <div className="v11-plate-well">
            <div className="v11-plate-parchment" />
          </div>
        </div>

        <div className="v11-plate-items" aria-label={`Tempura di piring ${plateIndex + 1}`}>
          {slotsForPlate.length === 0 && interactive && isPrimary ? (
            <span className="v11-plate-empty-hint">Piring Tempura</span>
          ) : null}

          {slotsForPlate.map((slot) => {
            const item = getBuilderIngredientById(slot.id);
            const pngSrc = item?.isolatedPngPath ?? item?.imagePath;
            if (!item || !pngSrc) return null;

            return (
              <div
                key={slot.id}
                className="ingredient-anchor"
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
                  {interactive && onRemoveSide ? (
                    <button
                      ref={(node) => {
                        motionRefs.current[slot.id] = node;
                      }}
                      type="button"
                      className="ingredient-motion v11-plate-tempura-btn"
                      onClick={() => handleAnimatedRemove(slot.id)}
                      aria-label={`Hapus ${item.name} dari piring`}
                      title={`Ketuk untuk melepas ${item.name}`}
                      data-testid={`plate-ingredient-${slot.id}`}
                    >
                      <img
                        src={pngSrc}
                        alt=""
                        aria-hidden="true"
                        className="v11-plate-tempura-img"
                        style={compact ? undefined : { filter: slot.contactShadow }}
                        width={160}
                        height={160}
                        draggable={false}
                      />
                    </button>
                  ) : (
                    <div
                      ref={(node) => {
                        motionRefs.current[slot.id] = node;
                      }}
                      className="ingredient-motion"
                      data-testid={`plate-ingredient-${slot.id}`}
                    >
                      <img
                        src={pngSrc}
                        alt={item.name}
                        className="v11-plate-tempura-img"
                        style={compact ? undefined : { filter: slot.contactShadow }}
                        width={160}
                        height={160}
                        draggable={false}
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div
      ref={setNodeRef}
      className={`v12-plate-group${plateCount > 1 ? ' is-dual' : ''}${isOver ? ' is-over' : ''}${compact ? ' is-compact' : ''} ${className}`}
      data-testid={interactive ? 'tempura-plate-droppable' : 'summary-tempura-plate'}
      aria-label={`Piring keramik tempura, ${visibleSlots.length} lauk disajikan`}
    >
      {Array.from({ length: Math.max(1, plateCount) }, (_, idx) => renderSinglePlate(idx))}
    </div>
  );
}
