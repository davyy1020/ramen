import { useDroppable } from '@dnd-kit/core';
import { X } from 'lucide-react';
import type { MenuItem } from '../data/menu';
import { DishVisual } from './DishVisual';
import { OverheadBowl } from './OverheadBowl';

export const BOWL_DROPPABLE_ID = 'bowl-tray';

interface BowlPreviewProps {
  baseItem: MenuItem | undefined;
  selectedSides: MenuItem[];
  onRemoveSide: (sideId: string) => void;
}

export function BowlPreview({
  baseItem,
  selectedSides,
  onRemoveSide,
}: BowlPreviewProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: BOWL_DROPPABLE_ID,
  });

  return (
    <div
      ref={setNodeRef}
      className={`v3-table-mat${isOver ? ' is-over' : ''}`}
      data-testid="bowl-droppable"
      aria-label="Meja makan kayu Jepang dengan mangkuk udon dan piring pendamping"
    >
      {/* Decorative Japanese bamboo chopsticks resting along right edge of the wooden mat */}
      <div className="v3-chopsticks" aria-hidden="true">
        <span className="v3-chopstick" />
        <span className="v3-chopstick" />
        <span className="v3-chopstick-rest" />
      </div>

      <div className="v3-table-scene">
        {/* Giant overhead stoneware bowl directly on the wooden table */}
        <div className="v3-table-bowl-area">
          {baseItem && baseItem.overheadPath ? (
            <div className="v3-table-bowl-anim" key={baseItem.id}>
              <OverheadBowl
                src={baseItem.overheadPath}
                alt={`Pratinjau overhead ${baseItem.name}`}
                cropScale={1.66}
              />
            </div>
          ) : (
            <div className="v3-table-empty-bowl">
              <span>Pilih udon dasar</span>
            </div>
          )}
          {baseItem ? (
            <span className="v3-table-bowl-tag" data-testid="preview-base-name">
              {baseItem.name}
            </span>
          ) : null}
        </div>

        {/* Integrated Japanese Ceramic Serving Plate (Kozara) for Tempura Sides */}
        <div className={`v3-kozara-plate${isOver ? ' is-over' : ''}`} aria-live="polite">
          <div className="v3-kozara-inner">
            <span className="v3-kozara-caption">
              {isOver
                ? 'Lepaskan di sini'
                : selectedSides.length === 0
                  ? 'Piring Tempura · Tarik ke sini'
                  : `Piring Tempura (${selectedSides.length})`}
            </span>

            {selectedSides.length === 0 ? (
              <div className="v3-kozara-empty">
                <span>Pilih pendamping favoritmu</span>
              </div>
            ) : (
              <div className="v3-kozara-items" data-testid="side-tray-grid">
                {selectedSides.map((side) => (
                  <div
                    key={side.id}
                    className="v3-plated-tempura"
                    data-testid={`tray-chip-${side.id}`}
                  >
                    <div className="v3-plated-visual">
                      <DishVisual
                        name={side.name}
                        imagePath={side.imagePath}
                        spriteCrop={side.spriteCrop}
                        alt={side.name}
                      />
                    </div>
                    <span className="v3-plated-name">{side.name}</span>
                    <button
                      type="button"
                      className="v3-plated-remove"
                      aria-label={`Hapus ${side.name} dari piring`}
                      onClick={() => onRemoveSide(side.id)}
                    >
                      <X size={12} aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
