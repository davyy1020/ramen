import { useDroppable } from '@dnd-kit/core';
import { BOWL_INGREDIENT_LAYOUTS } from '../data/bowlLayout';
import { getBuilderIngredientById, type BuilderIngredientItem } from '../data/menu';

export const PLATE_DROPPABLE_ID = 'tempura-plate';

interface TempuraServingPlateProps {
  plateSideIds: readonly string[];
  inFlightSideIds?: ReadonlySet<string>;
  interactive?: boolean;
  plateRef?: React.RefObject<HTMLDivElement | null>;
  onRemoveSide?: (sideId: string) => void;
  className?: string;
}

/**
 * V11 Physical White Ceramic Tempura Serving Plate (Torizara):
 * Oval white glazed ceramic plate with caramel rim + crisp folded tempura parchment liner.
 * Functions as a genuine visual serving plate and droppable target (`tempura-plate`).
 */
export function TempuraServingPlate({
  plateSideIds,
  inFlightSideIds,
  interactive = true,
  plateRef,
  onRemoveSide,
  className = '',
}: TempuraServingPlateProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: PLATE_DROPPABLE_ID,
    disabled: !interactive,
  });

  const setCombinedRef = (node: HTMLDivElement | null) => {
    setNodeRef(node);
    if (plateRef) {
      (plateRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
    }
  };

  const visibleItems = plateSideIds
    .filter((id) => !inFlightSideIds?.has(id))
    .map((id) => getBuilderIngredientById(id))
    .filter((item): item is BuilderIngredientItem => Boolean(item));

  return (
    <div
      ref={setCombinedRef}
      className={`v11-tempura-plate${isOver ? ' is-over' : ''}${visibleItems.length > 0 ? ' has-items' : ''} ${className}`}
      data-testid={interactive ? 'tempura-plate-droppable' : 'summary-tempura-plate'}
      aria-label={`Piring keramik tempura, ${visibleItems.length} tempura disajikan`}
    >
      {/* White glazed oval ceramic dish + thin caramel rim + folded tempura parchment paper */}
      <div className="v11-plate-ceramic" aria-hidden="true">
        <div className="v11-plate-well">
          <div className="v11-plate-parchment" />
        </div>
      </div>

      {/* Plated transparent PNG tempura items */}
      <div className="v11-plate-items" aria-label="Tempura di atas piring">
        {visibleItems.length === 0 && interactive ? (
          <span className="v11-plate-empty-hint">Piring Tempura</span>
        ) : null}

        {visibleItems.map((item) => {
          const layout = BOWL_INGREDIENT_LAYOUTS[item.id] ?? {
            leftPct: 50,
            topPct: 50,
            widthPct: 56,
            rotateDeg: 0,
            zIndex: 4,
            contactShadow: 'drop-shadow(4px 7px 9px rgba(32, 20, 10, 0.34))',
          };
          const pngSrc = item.isolatedPngPath ?? item.imagePath;
          if (!pngSrc) return null;

          const style: React.CSSProperties = {
            left: `${layout.leftPct}%`,
            top: `${layout.topPct}%`,
            width: `${layout.widthPct}%`,
            zIndex: layout.zIndex,
            transform: `translate(-50%, -50%) rotate(${layout.rotateDeg}deg)`,
          };

          if (interactive && onRemoveSide) {
            return (
              <button
                key={item.id}
                type="button"
                className="v11-plate-tempura-item v11-plate-tempura-item--removable"
                style={style}
                onClick={() => onRemoveSide(item.id)}
                aria-label={`Hapus ${item.name} dari piring`}
                title={`Klik untuk melepas ${item.name}`}
                data-testid={`plate-ingredient-${item.id}`}
              >
                <img
                  src={pngSrc}
                  alt={item.name}
                  className="v11-plate-tempura-img"
                  style={{ filter: layout.contactShadow }}
                  draggable={false}
                />
              </button>
            );
          }

          return (
            <div
              key={item.id}
              className="v11-plate-tempura-item"
              style={style}
              data-testid={`plate-ingredient-${item.id}`}
            >
              <img
                src={pngSrc}
                alt={item.name}
                className="v11-plate-tempura-img"
                style={{ filter: layout.contactShadow }}
                draggable={false}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
