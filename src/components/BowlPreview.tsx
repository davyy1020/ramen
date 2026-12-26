import { useDroppable } from '@dnd-kit/core';
import type { ResolvedMealLayout } from '../data/bowlLayout';
import { getMenuItemById } from '../data/menu';
import { AssembledMeal } from './AssembledMeal';

export const BOWL_DROPPABLE_ID = 'udon-bowl';

interface BowlPreviewProps {
  baseId: string | null;
  sideIds: readonly string[];
  resolvedLayout: ResolvedMealLayout;
  inFlightSideIds: ReadonlySet<string>;
  bowlHiddenByScroll: boolean;
  reducedMotion: boolean;
  bowlContainerRef: React.RefObject<HTMLDivElement | null>;
  onRemoveSide: (sideId: string) => void;
  compact?: boolean;
}

export function BowlPreview({
  baseId,
  sideIds,
  resolvedLayout,
  inFlightSideIds,
  bowlHiddenByScroll,
  reducedMotion,
  bowlContainerRef,
  onRemoveSide,
  compact = false,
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
    <div className={`v11-center-bowl-col${compact ? ' is-compact' : ''}`}>
      <div
        ref={setCombinedRef}
        className={`v11-bowl-dropzone${isOver ? ' is-over' : ''}`}
        style={{ visibility: bowlHiddenByScroll ? 'hidden' : 'visible' }}
        data-testid="bowl-droppable"
        aria-label={
          baseItem
            ? `Mangkuk keramik ${baseItem.name}, lepaskan bahan ke dalam mangkuk`
            : 'Mangkuk udon, lepaskan bahan di sini'
        }
      >
        <AssembledMeal
          baseId={baseId}
          sideIds={sideIds}
          resolvedLayout={resolvedLayout}
          inFlightSideIds={inFlightSideIds}
          size="lg"
          animated
          reducedMotion={reducedMotion}
          onRemoveSide={onRemoveSide}
        />

        {isOver ? <div className="v4-bowl-drop-ring" aria-hidden="true" /> : null}
      </div>

      {!compact ? (
        <span className="v11-bowl-caption" data-testid="preview-base-name">
          {isOver
            ? 'Lepaskan ke dalam mangkuk'
            : baseItem
              ? `${baseItem.name} · ketuk bahan atau buka Pilihanmu untuk melepas`
              : 'Pilih udon dasar'}
        </span>
      ) : null}
    </div>
  );
}
