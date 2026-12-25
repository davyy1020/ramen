import { useDraggable } from '@dnd-kit/core';
import { Check } from 'lucide-react';
import type { BuilderIngredientItem } from '../data/menu';
import { IngredientVisual } from './IngredientVisual';

interface IngredientOptionProps {
  item: BuilderIngredientItem;
  selected: boolean;
  onToggle: (id: string, sourceEl: HTMLElement | null) => void;
}

/**
 * V11 Authentic Wooden-Table Ingredient Selector:
 * Isolated food image sitting directly on the natural Hinoki tabletop (no box/card),
 * with crisp dark ink label and understated vermilion checkmark when selected.
 */
export function IngredientOption({ item, selected, onToggle }: IngredientOptionProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: item.id,
    data: { sideId: item.id },
  });

  return (
    <button
      ref={setNodeRef}
      type="button"
      className={`v11-ing-tile${selected ? ' is-selected' : ''}${isDragging ? ' is-dragging' : ''}`}
      onClick={(e) => onToggle(item.id, e.currentTarget)}
      data-testid={`side-option-${item.id}`}
      {...listeners}
      {...attributes}
      aria-pressed={selected}
    >
      <span className="v11-ing-thumb">
        <IngredientVisual
          id={item.id}
          name={item.name}
          pngSrc={item.isolatedPngPath ?? item.imagePath}
          visualKind={item.visualKind}
          className="v11-ing-img"
        />
      </span>

      <span className="v11-ing-label">
        <span>{item.name}</span>
        {selected ? <Check size={13} strokeWidth={3} className="v11-ing-tick" aria-hidden="true" /> : null}
      </span>
    </button>
  );
}
