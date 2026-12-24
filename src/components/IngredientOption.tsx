import { useDraggable } from '@dnd-kit/core';
import { Check, GripVertical, Plus } from 'lucide-react';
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
      className={`side-option${selected ? ' is-selected' : ''}${isDragging ? ' is-dragging' : ''}`}
      onClick={() => onToggle(item.id)}
      data-testid={`side-option-${item.id}`}
      {...listeners}
      {...attributes}
      aria-pressed={selected}
    >
      <div className="option-thumb">
        <DishVisual
          name={item.name}
          imagePath={item.imagePath}
          spriteCrop={item.spriteCrop}
          alt={item.name}
        />
      </div>

      <div className="option-meta">
        <span className="option-name">{item.name}</span>
        <span className="option-desc">{item.description}</span>
      </div>

      <span className={`option-status ${selected ? 'is-side-active' : 'is-idle'}`}>
        {selected ? (
          <>
            <Check size={14} aria-hidden="true" />
            <span>Dipilih</span>
          </>
        ) : (
          <>
            <Plus size={14} aria-hidden="true" />
            <span>Tambah</span>
            <GripVertical size={13} aria-hidden="true" />
          </>
        )}
      </span>
    </button>
  );
}
