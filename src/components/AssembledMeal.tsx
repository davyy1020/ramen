import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { BOWL_INGREDIENT_LAYOUTS } from '../data/bowlLayout';
import { getBuilderIngredientById, getMenuItemById, type MenuItem } from '../data/menu';
import { OverheadBowl } from './OverheadBowl';

interface AssembledMealProps {
  baseId: string | null;
  sideIds: readonly string[];
  /** Ingredient IDs currently mid-flight in the flying overlay (hidden here until landing to avoid duplicates) */
  inFlightSideIds?: ReadonlySet<string>;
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
  size = 'lg',
  animated = false,
  reducedMotion = false,
  onRemoveSide,
  className = '',
}: AssembledMealProps) {
  const baseItem = baseId ? getMenuItemById(baseId) : undefined;
  const sideItems = sideIds
    .filter((id) => !inFlightSideIds?.has(id))
    .map((id) => getBuilderIngredientById(id))
    .filter((item): item is MenuItem => Boolean(item));

  const bowlRecoilRef = useRef<HTMLDivElement | null>(null);
  const baseAnimRef = useRef<HTMLDivElement | null>(null);
  const prevBaseRef = useRef<string | null>(baseId);
  const prevVisibleRef = useRef<string[]>(sideItems.map((s) => s.id));
  const layerRefs = useRef<Record<string, HTMLElement | null>>({});

  // V8 Animated Builder Base Changes (rotates & scales bowl smoothly while preserving toppings)
  useEffect(() => {
    const prevBase = prevBaseRef.current;
    prevBaseRef.current = baseId;
    if (!animated || reducedMotion || !baseId || prevBase === baseId || !baseAnimRef.current) {
      return;
    }
    gsap.killTweensOf(baseAnimRef.current);
    gsap.fromTo(
      baseAnimRef.current,
      { rotation: -14, scale: 0.93, opacity: 0.55 },
      { rotation: 0, scale: 1, opacity: 1, duration: 0.44, ease: 'power3.out' },
    );
  }, [baseId, animated, reducedMotion]);

  useEffect(() => {
    const currentVisible = sideItems.map((s) => s.id);
    const prev = prevVisibleRef.current;
    const newlyLanded = currentVisible.filter((id) => !prev.includes(id));
    prevVisibleRef.current = currentVisible;

    if (!animated || reducedMotion || newlyLanded.length === 0) return;

    // V8 Subtle Physical Bowl Recoil when an ingredient lands on the noodles
    if (bowlRecoilRef.current) {
      gsap.killTweensOf(bowlRecoilRef.current);
      gsap.fromTo(
        bowlRecoilRef.current,
        { scale: 0.985, y: 3, rotation: newlyLanded.length % 2 === 0 ? -1.4 : 1.4 },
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
        {
          xPercent: -50,
          yPercent: -50,
          scale: 1.07,
          y: -5,
          rotation: layout.rotateDeg,
        },
        {
          xPercent: -50,
          yPercent: -50,
          scale: 1,
          y: 0,
          rotation: layout.rotateDeg,
          duration: 0.16,
          ease: 'power2.out',
        },
      );
    });
  }, [sideItems, animated, reducedMotion]);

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
      {/* Layer 1 & 2: Overhead stoneware bowl + base broth & handmade udon noodles */}
      {baseItem && baseItem.overheadPath ? (
        <div ref={baseAnimRef} className="assembled-meal-base">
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

      {/* Layer 3 & 4: Clean de-fringed transparent PNG ingredients + realistic contact shadows */}
      <div className="assembled-meal-layers" aria-label="Bahan di dalam mangkuk">
        {sideItems.map((side) => {
          const layout = BOWL_INGREDIENT_LAYOUTS[side.id] ?? {
            leftPct: 50,
            topPct: 50,
            widthPct: 24,
            rotateDeg: 0,
            zIndex: 4,
            contactShadow: 'drop-shadow(3px 7px 10px rgba(18, 10, 6, 0.48))',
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

          const imgStyle: React.CSSProperties | undefined =
            size === 'sm' ? undefined : { filter: layout.contactShadow };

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
                <img
                  src={pngSrc}
                  alt={side.name}
                  className="assembled-ingredient-img"
                  style={imgStyle}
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
                style={imgStyle}
                draggable={false}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
