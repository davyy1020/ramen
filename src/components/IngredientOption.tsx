import { useDraggable } from '@dnd-kit/core';
import { Check } from 'lucide-react';
import type { MenuItem } from '../data/menu';

interface IngredientOptionProps {
  item: MenuItem;
  selected: boolean;
  onToggle: (id: string, sourceEl: HTMLElement | null) => void;
}

export function IngredientOption({ item, selected, onToggle }: IngredientOptionProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: item.id,
    data: { sideId: item.id },
  });

  const pngSrc = item.isolatedPngPath ?? item.imagePath;

  return (
    <button
      ref={setNodeRef}
      type="button"
      className={`v4-ing-item${selected ? ' is-selected' : ''}${isDragging ? ' is-dragging' : ''}`}
      onClick={(e) => onToggle(item.id, e.currentTarget)}
      data-testid={`side-option-${item.id}`}
      {...listeners}
      {...attributes}
      aria-pressed={selected}
    >
      <span className="v4-ing-disc">
        {pngSrc ? (
          <img
            src={pngSrc}
            alt={item.name}
            className="v4-ing-png"
            draggable={false}
          />
        ) : null}
        {selected ? (
          <span className="v4-ing-check" aria-hidden="true">
            <Check size={13} strokeWidth={3} />
          </span>
        ) : null}
      </span>

      <span className="v4-ing-name">{item.name}</span>
    </button>
  );
}
