import { useDroppable } from '@dnd-kit/core';
import type { ResolvedSlot } from '../data/bowlLayout';
import { getBuilderIngredientById } from '../data/menu';
import { IngredientVisual } from './IngredientVisual';

export const SAUCE_CUP_DROPPABLE_ID = 'sauce-cup-tray';

interface SauceCupTrayProps {
  sauceCupSlots: readonly ResolvedSlot[];
  inFlightSideIds?: ReadonlySet<string>;
  interactive?: boolean;
  trayRef?: React.RefObject<HTMLDivElement | null>;
  onRemoveSide?: (sideId: string) => void;
  compact?: boolean;
}

/**
 * V12 Miniature Glazed Ceramic Dipping Sauce Cups (Kozara):
 * Thick sauces (Spicy Mayo, Tartar Mayo, Abura Sauce) are presented in dedicated
 * ceramic dipping dishes with crisp labels beside the serving plate — never drawn
 * as overlapping crayon lines across the egg inside the udon bowl.
 */
export function SauceCupTray({
  sauceCupSlots,
  inFlightSideIds,
  interactive = true,
  trayRef,
  onRemoveSide,
  compact = false,
}: SauceCupTrayProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: SAUCE_CUP_DROPPABLE_ID,
    disabled: !interactive,
  });

  const visibleSlots = sauceCupSlots.filter((slot) => !inFlightSideIds?.has(slot.id));
  if (visibleSlots.length === 0 && !interactive) {
    return null;
  }

  const setCombinedRef = (node: HTMLDivElement | null) => {
    setNodeRef(node);
    if (trayRef) {
      (trayRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
    }
  };

  return (
    <div
      ref={setCombinedRef}
      className={`v12-sauce-tray${isOver ? ' is-over' : ''}${compact ? ' is-compact' : ''}${visibleSlots.length === 0 ? ' is-empty' : ''}`}
      data-testid={interactive ? 'sauce-tray-droppable' : 'summary-sauce-tray'}
      aria-label={`Wadah cocol saus, ${visibleSlots.length} saus disajikan`}
    >
      {visibleSlots.map((slot) => {
        const item = getBuilderIngredientById(slot.id);
        if (!item) return null;

        const shortLabel = item.name.replace(' Sauce', '').replace(' Mayo', ' Mayo');

        if (interactive && onRemoveSide) {
          return (
            <button
              key={slot.id}
              type="button"
              className="v12-sauce-cup v12-sauce-cup--removable"
              onClick={() => onRemoveSide(slot.id)}
              aria-label={`Hapus ${item.name} dari wadah saus`}
              title={`Ketuk untuk melepas ${item.name}`}
              data-testid={`sauce-ingredient-${slot.id}`}
            >
              <span className="v12-kozara-dish">
                <IngredientVisual
                  id={item.id}
                  name={item.name}
                  visualKind={item.visualKind}
                  decorative
                  className="v12-kozara-fill"
                />
              </span>
              <span className="v12-sauce-cup-label">{shortLabel}</span>
            </button>
          );
        }

        return (
          <div
            key={slot.id}
            className="v12-sauce-cup"
            data-testid={`sauce-ingredient-${slot.id}`}
          >
            <span className="v12-kozara-dish">
              <IngredientVisual
                id={item.id}
                name={item.name}
                visualKind={item.visualKind}
                decorative
                className="v12-kozara-fill"
              />
            </span>
            <span className="v12-sauce-cup-label">{shortLabel}</span>
          </div>
        );
      })}
    </div>
  );
}
