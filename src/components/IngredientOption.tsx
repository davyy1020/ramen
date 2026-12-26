import { useDraggable } from '@dnd-kit/core';
import { Check } from 'lucide-react';
import { getIngredientDestinationLabel } from '../data/bowlLayout';
import type { BuilderIngredientItem } from '../data/menu';
import { IngredientVisual } from './IngredientVisual';

interface IngredientOptionProps {
  item: BuilderIngredientItem;
  selected: boolean;
  onToggle: (id: string, sourceEl: HTMLElement | null) => void;
}

/**
 * V12 Accessible Wooden-Table Ingredient Selector:
 * - Isolated food visual sits cleanly on the Hinoki table (no heavy card boxes).
 * - Visual inside button is `decorative` (alt="") so screen readers announce the
 *   item name ONCE ("Ebi Tempura") instead of duplicated ("Ebi Tempura Ebi Tempura").
 * - Shows subtle checkmark badge + destination cue when active.
 */
export function IngredientOption({ item, selected, onToggle }: IngredientOptionProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: item.id,
    data: { sideId: item.id },
  });

  const destLabel = getIngredientDestinationLabel(item.id);
  const a11yLabel = selected
    ? `${item.name}, terpilih (${destLabel}). Ketuk untuk melepas.`
    : `${item.name} (${destLabel}). Ketuk atau tarik untuk menambahkan.`;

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
      aria-label={a11yLabel}
    >
      <span className="v11-ing-thumb" aria-hidden="true">
        <IngredientVisual
          id={item.id}
          name={item.name}
          pngSrc={item.isolatedPngPath ?? item.imagePath}
          visualKind={item.visualKind}
          decorative
          className="v11-ing-img"
        />
        {selected ? (
          <span className="v12-ing-selected-badge">
            <Check size={11} strokeWidth={3.2} />
          </span>
        ) : null}
      </span>

      <span className="v11-ing-label" aria-hidden="true">
        <span>{item.name}</span>
      </span>
    </button>
  );
}
