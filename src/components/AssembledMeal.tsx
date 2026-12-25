import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { BOWL_INGREDIENT_LAYOUTS, isPlateIngredient } from '../data/bowlLayout';
import {
  getBuilderIngredientById,
  getMenuItemById,
  type BuilderIngredientItem,
} from '../data/menu';
import { IngredientVisual } from './IngredientVisual';
import { MasterCeramicRim } from './MasterCeramicRim';
import { OverheadBowl } from './OverheadBowl';

interface AssembledMealProps {
  baseId: string | null;
  sideIds: readonly string[];
  inFlightSideIds?: ReadonlySet<string>;
  /** When false, renders interior only (used when outer parent owns the single MasterCeramicRim) */
  showCeramicRim?: boolean;
  size?: 'lg' | 'md' | 'sm';
  animated?: boolean;
  reducedMotion?: boolean;
  onRemoveSide?: (sideId: string) => void;
  className?: string;
}

export function AssembledMeal({
  baseId,
  sideIds,
  inFlightSideIds,
  showCeramicRim = true,
  size = 'lg',
  animated = false,
  reducedMotion = false,
  onRemoveSide,
  className = '',
}: AssembledMealProps) {
  const baseItem = baseId ? getMenuItemById(baseId) : undefined;
  // Only render bowl-targeted items inside the udon bowl (Tempura routes to the Physical Ceramic Plate!)
  const bowlItems = sideIds
    .filter((id) => !isPlateIngredient(id) && !inFlightSideIds?.has(id))
    .map((id) => getBuilderIngredientById(id))
    .filter((item): item is BuilderIngredientItem => Boolean(item));

  const bowlRecoilRef = useRef<HTMLDivElement | null>(null);
  const baseAnimRef = useRef<HTMLDivElement | null>(null);
  const prevBaseRef = useRef<string | null>(baseId);
  const prevVisibleRef = useRef<string[]>(bowlItems.map((s) => s.id));
  const layerRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    const prevBase = prevBaseRef.current;
    prevBaseRef.current = baseId;
    if (!animated || reducedMotion || !baseId || prevBase === baseId || !baseAnimRef.current) {
      return;
    }
    gsap.killTweensOf(baseAnimRef.current);
    gsap.fromTo(
      baseAnimRef.current,
      { rotation: -12, scale: 0.94, opacity: 0.55 },
      { rotation: 0, scale: 1, opacity: 1, duration: 0.44, ease: 'power3.out' },
    );
  }, [baseId, animated, reducedMotion]);

  useEffect(() => {
    const currentVisible = bowlItems.map((s) => s.id);
    const prev = prevVisibleRef.current;
    const newlyLanded = currentVisible.filter((id) => !prev.includes(id));
    prevVisibleRef.current = currentVisible;

    if (!animated || reducedMotion || newlyLanded.length === 0) return;

    if (bowlRecoilRef.current) {
      gsap.killTweensOf(bowlRecoilRef.current);
      gsap.fromTo(
        bowlRecoilRef.current,
        { scale: 0.986, y: 2.5, rotation: newlyLanded.length % 2 === 0 ? -1.2 : 1.2 },
        { scale: 1, y: 0, rotation: 0, duration: 0.22, ease: 'power2.out' },
      );
    }

    newlyLanded.forEach((id) => {
      const el = layerRefs.current[id];
      const layout = BOWL_INGREDIENT_LAYOUTS[id];
      if (!el || !layout) return;

      gsap.killTweensOf(el);
      gsap.fromTo(
        el,
        { xPercent: -50, yPercent: -50, scale: 1.07, y: -4, rotation: layout.rotateDeg },
        { xPercent: -50, yPercent: -50, scale: 1, y: 0, rotation: layout.rotateDeg, duration: 0.18, ease: 'power2.out' },
      );
    });
  }, [bowlItems, animated, reducedMotion]);

  const handleAnimatedRemove = (sideId: string) => {
    if (!onRemoveSide) return;
    const el = layerRefs.current[sideId];
    if (!el || reducedMotion) {
      onRemoveSide(sideId);
      return;
    }
    gsap.killTweensOf(el);
    gsap.to(el, {
      scale: 0.72,
      y: -14,
      opacity: 0,
      duration: 0.18,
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
      {/* Layer 1 & 2: Broth + Sanuki Udon Base Interior (clipped cleanly inside ceramic rim) */}
      {baseItem && baseItem.overheadPath ? (
        <div ref={baseAnimRef} className="assembled-meal-base">
          <OverheadBowl
            src={baseItem.overheadPath}
            alt={`Komposisi ${baseItem.name}`}
            dishId={baseItem.id}
            showCeramicRim={false}
            cropScale={2.08}
          />
        </div>
      ) : (
        <div className="assembled-meal-empty">
          <span>Pilih udon dasar</span>
        </div>
      )}

      {/* Layer 3 & 4: Toppings, Garnishes & Clipped Sauce Layers strictly inside edible bowl interior */}
      <div className="assembled-meal-layers v11-interior-layers-clip" aria-label="Bahan di dalam mangkuk">
        {bowlItems.map((side) => {
          const layout = BOWL_INGREDIENT_LAYOUTS[side.id] ?? {
            target: 'bowl' as const,
            leftPct: 50,
            topPct: 50,
            widthPct: 24,
            rotateDeg: 0,
            zIndex: 4,
            contactShadow: 'drop-shadow(3px 6px 8px rgba(18, 10, 6, 0.45))',
          };

          const commonStyle: React.CSSProperties = {
            left: `${layout.leftPct}%`,
            top: `${layout.topPct}%`,
            width: `${layout.widthPct}%`,
            zIndex: layout.zIndex,
            transform: `translate(-50%, -50%) rotate(${layout.rotateDeg}deg)`,
          };

          const visualStyle: React.CSSProperties | undefined =
            size === 'sm' || layout.contactShadow === 'none'
              ? undefined
              : { filter: layout.contactShadow };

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
                onClick={() => handleAnimatedRemove(side.id)}
                aria-label={`Hapus ${side.name} dari mangkuk`}
                title={`Klik untuk melepas ${side.name}`}
                data-testid={`bowl-ingredient-${side.id}`}
              >
                <IngredientVisual
                  id={side.id}
                  name={side.name}
                  pngSrc={side.isolatedPngPath ?? side.imagePath}
                  visualKind={side.visualKind}
                  className="assembled-ingredient-img"
                  style={visualStyle}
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
              <IngredientVisual
                id={side.id}
                name={side.name}
                pngSrc={side.isolatedPngPath ?? side.imagePath}
                visualKind={side.visualKind}
                className="assembled-ingredient-img"
                style={visualStyle}
              />
            </div>
          );
        })}
      </div>

      {/* Master Blue-and-White Ceramic Rim on top so every ingredient is authentically framed inside */}
      {showCeramicRim ? <MasterCeramicRim /> : null}
    </div>
  );
}
