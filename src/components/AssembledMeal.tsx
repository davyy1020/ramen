import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { getMenuItemById, type MenuItem } from '../data/menu';
import { OverheadBowl } from './OverheadBowl';

export interface PlatedCoordinate {
  leftPct: number;
  topPct: number;
  widthPct: number;
  rotateDeg: number;
  zIndex: number;
}

/**
 * Calibrated normalized bowl-canvas coordinates so each transparent tempura
 * lands naturally on top of the handmade udon noodles while keeping broth & noodles visible.
 */
const BOWL_INGREDIENT_LAYOUTS: Readonly<Record<string, PlatedCoordinate>> = {
  'nori-tempura': { leftPct: 26, topPct: 29, widthPct: 25, rotateDeg: -16, zIndex: 2 },
  chikuwa: { leftPct: 50, topPct: 24, widthPct: 26, rotateDeg: -10, zIndex: 3 },
  'ebi-tempura': { leftPct: 71, topPct: 33, widthPct: 34, rotateDeg: 14, zIndex: 5 },
  'chicken-katsu': { leftPct: 33, topPct: 68, widthPct: 36, rotateDeg: -10, zIndex: 4 },
  'kakiage-tempura': { leftPct: 69, topPct: 67, widthPct: 30, rotateDeg: 8, zIndex: 6 },
};

interface AssembledMealProps {
  baseId: string | null;
  sideIds: readonly string[];
  size?: 'lg' | 'md' | 'sm';
  animated?: boolean;
  reducedMotion?: boolean;
  onRemoveSide?: (sideId: string) => void;
  className?: string;
}

export function AssembledMeal({
  baseId,
  sideIds,
  size = 'lg',
  animated = false,
  reducedMotion = false,
  onRemoveSide,
  className = '',
}: AssembledMealProps) {
  const baseItem = baseId ? getMenuItemById(baseId) : undefined;
  const sideItems = sideIds
    .map((id) => getMenuItemById(id))
    .filter((item): item is MenuItem => Boolean(item));

  const prevSidesRef = useRef<string[]>([...sideIds]);
  const layerRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    const prev = prevSidesRef.current;
    const newlyAdded = sideIds.filter((id) => !prev.includes(id));
    prevSidesRef.current = [...sideIds];

    if (!animated || reducedMotion || newlyAdded.length === 0) return;

    newlyAdded.forEach((id) => {
      const el = layerRefs.current[id];
      const layout = BOWL_INGREDIENT_LAYOUTS[id];
      if (!el || !layout) return;

      gsap.killTweensOf(el);
      gsap.fromTo(
        el,
        {
          scale: 1.24,
          y: -24,
          rotation: layout.rotateDeg - 12,
          opacity: 0.15,
        },
        {
          scale: 1,
          y: 0,
          rotation: layout.rotateDeg,
          opacity: 1,
          duration: 0.36,
          ease: 'power3.out',
        },
      );
    });
  }, [sideIds, animated, reducedMotion]);

  return (
    <div
      className={`assembled-meal assembled-meal--${size} ${className}`}
      data-testid={`assembled-meal-${size}`}
    >
      {/* Layer 2 & 3: Overhead dark ceramic bowl + base broth & handmade udon noodles */}
      {baseItem && baseItem.overheadPath ? (
        <div className="assembled-meal-base" key={baseItem.id}>
          <OverheadBowl
            src={baseItem.overheadPath}
            alt={`Komposisi ${baseItem.name}`}
            cropScale={1.66}
          />
        </div>
      ) : (
        <div className="assembled-meal-empty">
          <span>Pilih udon dasar</span>
        </div>
      )}

      {/* Layer 4 & 5: Transparent PNG ingredients plated directly onto the udon + contact shadows */}
      <div className="assembled-meal-layers" aria-label="Topping di dalam mangkuk">
        {sideItems.map((side) => {
          const layout = BOWL_INGREDIENT_LAYOUTS[side.id] ?? {
            leftPct: 50,
            topPct: 50,
            widthPct: 28,
            rotateDeg: 0,
            zIndex: 4,
          };
          const pngSrc = side.isolatedPngPath ?? side.imagePath;
          if (!pngSrc) return null;

          const commonStyle: React.CSSProperties = {
            left: `${layout.leftPct}%`,
            top: `${layout.topPct}%`,
            width: `${layout.widthPct}%`,
            zIndex: layout.zIndex,
            transform: `translate(-50%, -50%) rotate(${layout.rotateDeg}deg)`,
          };

          if (onRemoveSide) {
            return (
              <button
                key={side.id}
                ref={(node) => {
                  layerRefs.current[side.id] = node;
                }}
                type="button"
                className="assembled-ingredient assembled-ingredient--removable"
                style={commonStyle}
                onClick={() => onRemoveSide(side.id)}
                aria-label={`Hapus ${side.name} dari mangkuk`}
                title={`Klik untuk melepas ${side.name}`}
                data-testid={`bowl-ingredient-${side.id}`}
              >
                <img
                  src={pngSrc}
                  alt={side.name}
                  className="assembled-ingredient-img"
                  draggable={false}
                />
              </button>
            );
          }

          return (
            <div
              key={side.id}
              ref={(node) => {
                layerRefs.current[side.id] = node;
              }}
              className="assembled-ingredient"
              style={commonStyle}
              data-testid={`bowl-ingredient-${side.id}`}
            >
              <img
                src={pngSrc}
                alt={side.name}
                className="assembled-ingredient-img"
                draggable={false}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
