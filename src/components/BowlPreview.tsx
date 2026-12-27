import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useDroppable } from '@dnd-kit/core';
import type { ResolvedMealLayout } from '../data/bowlLayout';
import { getMenuItemById } from '../data/menu';
import { AssembledMeal } from './AssembledMeal';

export const BOWL_DROPPABLE_ID = 'udon-bowl';

export interface BowlLandingPulse {
  nonce: number;
  cx: number;
  cy: number;
}

interface BowlPreviewProps {
  baseId: string | null;
  sideIds: readonly string[];
  resolvedLayout: ResolvedMealLayout;
  inFlightSideIds: ReadonlySet<string>;
  bowlHiddenByScroll: boolean;
  reducedMotion: boolean;
  bowlContainerRef: React.RefObject<HTMLDivElement | null>;
  landingPulse?: BowlLandingPulse | null;
  onRemoveSide: (sideId: string) => void;
  compact?: boolean;
}

export function BowlPreview({
  baseId,
  sideIds,
  resolvedLayout,
  inFlightSideIds,
  bowlHiddenByScroll,
  reducedMotion,
  bowlContainerRef,
  landingPulse,
  onRemoveSide,
  compact = false,
}: BowlPreviewProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: BOWL_DROPPABLE_ID,
  });

  const physicsRef = useRef<HTMLDivElement | null>(null);
  const prevBaseRef = useRef(baseId);
  const lastPulseNonceRef = useRef<number | null>(null);
  const baseItem = baseId ? getMenuItemById(baseId) : undefined;

  // V15 Animated Base Udon Spin-Swap (16deg culinary turn + scale pulse) when user switches base
  useEffect(() => {
    const prev = prevBaseRef.current;
    prevBaseRef.current = baseId;
    if (reducedMotion || !prev || !baseId || prev === baseId || !physicsRef.current) return;

    const tl = gsap.timeline();
    tl.fromTo(
      physicsRef.current,
      { rotation: -16, scale: 0.94 },
      { rotation: 0, scale: 1, duration: 0.44, ease: 'power3.out', overwrite: true },
    );
    return () => {
      tl.kill();
    };
  }, [baseId, reducedMotion]);

  // V15 Tactile Physical Bowl Recoil when an ingredient lands inside the broth
  useEffect(() => {
    if (
      reducedMotion ||
      !landingPulse ||
      landingPulse.nonce === lastPulseNonceRef.current ||
      !physicsRef.current
    ) {
      return;
    }
    lastPulseNonceRef.current = landingPulse.nonce;

    const dir = landingPulse.cx >= 50 ? 1 : -1;
    const tl = gsap.timeline();
    tl.to(physicsRef.current, {
      scale: 0.978,
      rotation: 1.5 * dir,
      duration: 0.085,
      ease: 'power2.out',
      overwrite: true,
    })
      .to(physicsRef.current, {
        scale: 1.008,
        rotation: -0.6 * dir,
        duration: 0.11,
        ease: 'power2.out',
      })
      .to(physicsRef.current, {
        scale: 1,
        rotation: 0,
        duration: 0.14,
        ease: 'power2.out',
      });
    return () => {
      tl.kill();
    };
  }, [landingPulse, reducedMotion]);

  const setCombinedRef = (node: HTMLDivElement | null) => {
    setNodeRef(node);
    (bowlContainerRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
  };

  return (
    <div className={`v11-center-bowl-col${compact ? ' is-compact' : ''}`}>
      <div
        ref={setCombinedRef}
        className={`v11-bowl-dropzone${isOver ? ' is-over' : ''}`}
        style={{ visibility: bowlHiddenByScroll ? 'hidden' : 'visible' }}
        data-testid="bowl-droppable"
        aria-label={
          baseItem
            ? `Mangkuk keramik ${baseItem.name}, lepaskan bahan ke dalam mangkuk`
            : 'Mangkuk udon, lepaskan bahan di sini'
        }
      >
        <div ref={physicsRef} className="v15-bowl-physics">
          <AssembledMeal
            baseId={baseId}
            sideIds={sideIds}
            resolvedLayout={resolvedLayout}
            inFlightSideIds={inFlightSideIds}
            size="lg"
            animated
            reducedMotion={reducedMotion}
            onRemoveSide={onRemoveSide}
          />

          {/* Translucent concentric broth ripple ring expanding from ingredient landing point */}
          {!reducedMotion && landingPulse ? (
            <span
              key={landingPulse.nonce}
              className="v15-broth-ripple"
              style={{
                left: `${landingPulse.cx}%`,
                top: `${landingPulse.cy}%`,
              }}
              aria-hidden="true"
            />
          ) : null}
        </div>

        {isOver ? <div className="v4-bowl-drop-ring" aria-hidden="true" /> : null}
      </div>

      {!compact ? (
        <span className="v11-bowl-caption" data-testid="preview-base-name">
          {isOver
            ? 'Lepaskan ke dalam mangkuk'
            : baseItem
              ? `${baseItem.name} · ketuk bahan atau buka Pilihanmu untuk melepas`
              : 'Pilih udon dasar'}
        </span>
      ) : null}
    </div>
  );
}
