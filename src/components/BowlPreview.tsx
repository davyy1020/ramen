import { useDroppable } from '@dnd-kit/core';
import { getMenuItemById } from '../data/menu';
import { assetUrl } from '../utils/assetUrl';
import { AssembledMeal } from './AssembledMeal';
import { UtensilChopsticks } from './UtensilChopsticks';

export const BOWL_DROPPABLE_ID = 'udon-bowl';

interface BowlPreviewProps {
  baseId: string | null;
  sideIds: readonly string[];
  inFlightSideIds: ReadonlySet<string>;
  bowlHiddenByScroll: boolean;
  reducedMotion: boolean;
  bowlContainerRef: React.RefObject<HTMLDivElement | null>;
  onRemoveSide: (sideId: string) => void;
}

export function BowlPreview({
  baseId,
  sideIds,
  inFlightSideIds,
  bowlHiddenByScroll,
  reducedMotion,
  bowlContainerRef,
  onRemoveSide,
}: BowlPreviewProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: BOWL_DROPPABLE_ID,
  });

  const baseItem = baseId ? getMenuItemById(baseId) : undefined;

  const setCombinedRef = (node: HTMLDivElement | null) => {
    setNodeRef(node);
    (bowlContainerRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
  };

  return (
    <div
      className={`v5-dining-table${isOver ? ' is-over' : ''}`}
      style={{
        backgroundImage: `url(${assetUrl('images/texture/hinoki-tabletop.jpg')})`,
      }}
    >
      {/* Original cedar & vermilion chopsticks resting beside the bowl (hidden during scroll handoff) */}
      <div
        className="v6-table-utensil"
        style={{ visibility: bowlHiddenByScroll ? 'hidden' : 'visible' }}
        aria-hidden="true"
      >
        <UtensilChopsticks />
      </div>

      {/* The udon bowl ITSELF is the droppable interactive food-composition target */}
      <div
        ref={setCombinedRef}
        className={`v4-bowl-dropzone${isOver ? ' is-over' : ''}`}
        style={{ visibility: bowlHiddenByScroll ? 'hidden' : 'visible' }}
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
          inFlightSideIds={inFlightSideIds}
          size="lg"
          animated
          reducedMotion={reducedMotion}
          onRemoveSide={onRemoveSide}
        />

        {isOver ? <div className="v4-bowl-drop-ring" aria-hidden="true" /> : null}
      </div>

      <span className="v4-table-hint" data-testid="preview-base-name">
        {isOver
          ? 'Lepaskan untuk meletakkan di atas udon'
          : baseItem
            ? `${baseItem.name}${sideIds.length > 0 ? ` · ${sideIds.length} bahan (klik di mangkuk untuk melepas)` : ' · Tarik atau klik bahan ke mangkuk'}`
            : 'Pilih udon dasar terlebih dahulu'}
      </span>
    </div>
  );
}
