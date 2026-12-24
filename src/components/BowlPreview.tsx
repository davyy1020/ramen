import { useDroppable } from '@dnd-kit/core';
import { getMenuItemById } from '../data/menu';
import { AssembledMeal } from './AssembledMeal';

export const BOWL_DROPPABLE_ID = 'udon-bowl';

interface BowlPreviewProps {
  baseId: string | null;
  sideIds: readonly string[];
  reducedMotion: boolean;
  onRemoveSide: (sideId: string) => void;
}

export function BowlPreview({
  baseId,
  sideIds,
  reducedMotion,
  onRemoveSide,
}: BowlPreviewProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: BOWL_DROPPABLE_ID,
  });

  const baseItem = baseId ? getMenuItemById(baseId) : undefined;

  return (
    <div className={`v4-dining-table${isOver ? ' is-over' : ''}`}>
      {/* Decorative wooden chopsticks resting beside the bowl */}
      <div className="v4-chopsticks" aria-hidden="true">
        <span className="v4-chopstick" />
        <span className="v4-chopstick" />
        <span className="v4-chopstick-rest" />
      </div>

      {/* The udon bowl ITSELF is the droppable interactive food-composition target */}
      <div
        ref={setNodeRef}
        className={`v4-bowl-dropzone${isOver ? ' is-over' : ''}`}
        data-testid="bowl-droppable"
        aria-label={
          baseItem
            ? `Mangkuk ${baseItem.name}, lepaskan bahan ke dalam mangkuk`
            : 'Area mangkuk udon, lepaskan bahan di sini'
        }
      >
        <AssembledMeal
          baseId={baseId}
          sideIds={sideIds}
          size="lg"
          animated
          reducedMotion={reducedMotion}
          onRemoveSide={onRemoveSide}
        />

        {isOver ? (
          <div className="v4-bowl-drop-ring" aria-hidden="true" />
        ) : null}
      </div>

      <span className="v4-table-hint" data-testid="preview-base-name">
        {isOver
          ? 'Lepaskan untuk meletakkan di atas udon'
          : baseItem
            ? `${baseItem.name}${sideIds.length > 0 ? ` · ${sideIds.length} bahan di mangkuk (klik bahan untuk melepas)` : ' · Tarik atau klik bahan ke mangkuk'}`
            : 'Pilih udon dasar terlebih dahulu'}
      </span>
    </div>
  );
}
