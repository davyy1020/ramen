import { useDraggable } from '@dnd-kit/core';
import { Check } from 'lucide-react';
import type { MenuItem } from '../data/menu';
import { DishVisual } from './DishVisual';

interface IngredientOptionProps {
  item: MenuItem;
  selected: boolean;
  onToggle: (id: string) => void;
}

export function IngredientOption({ item, selected, onToggle }: IngredientOptionProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: item.id,
    data: { sideId: item.id },
  });

  return (
    <button
      ref={setNodeRef}
      type="button"
      className={`v3-ing-token${selected ? ' is-selected' : ''}${isDragging ? ' is-dragging' : ''}`}
      onClick={() => onToggle(item.id)}
      data-testid={`side-option-${item.id}`}
      {...listeners}
      {...attributes}
      aria-pressed={selected}
    >
      <span className="v3-ing-plate">
        <span className="v3-ing-visual">
          <DishVisual
            name={item.name}
            imagePath={item.imagePath}
            spriteCrop={item.spriteCrop}
            alt={item.name}
          />
        </span>
        {selected ? (
          <span className="v3-ing-check" aria-hidden="true">
            <Check size={14} strokeWidth={3} />
          </span>
        ) : null}
      </span>

      <span className="v3-ing-label">{item.name}</span>
      <span className="v3-ing-state">{selected ? 'Di piring' : 'Tarik / Tap'}</span>
    </button>
  );
}
