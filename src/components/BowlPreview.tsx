import { useDroppable } from '@dnd-kit/core';
import { X } from 'lucide-react';
import type { MenuItem } from '../data/menu';
import { DishVisual } from './DishVisual';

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
      className={`bowl-stage${isOver ? ' is-over' : ''}`}
      data-testid="bowl-droppable"
      aria-label="Area pratinjau mangkuk udon dan tray pendamping"
    >
      <div className="bowl-stage-header">
        <span className="bowl-stage-label">
          {isOver ? 'Lepaskan di sini untuk menambahkan pendamping' : 'Pratinjau Mangkuk & Tray'}
        </span>
        <span className="side-tray-count">
          {selectedSides.length} pendamping
        </span>
      </div>

      <div className="bowl-main-frame">
        {baseItem ? (
          <>
            <DishVisual
              name={baseItem.name}
              imagePath={baseItem.imagePath}
              spriteCrop={baseItem.spriteCrop}
              alt={`Pratinjau konseptual ${baseItem.name}`}
            />
            <span className="bowl-base-badge" data-testid="preview-base-name">
              Dasar: {baseItem.name}
            </span>
          </>
        ) : (
          <div className="bowl-empty-placeholder">
            <strong>Belum ada udon dasar dipilih</strong>
            <small>Pilih salah satu hidangan udon dasar di panel kiri untuk memulai.</small>
          </div>
        )}
      </div>

      <div className="side-tray" aria-live="polite">
        <div className="side-tray-head">
          <h3 className="side-tray-title">Tray Pendamping Tempura</h3>
          <span className="side-tray-count">
            {selectedSides.length} / 5 dipilih
          </span>
        </div>

        {selectedSides.length === 0 ? (
          <p className="side-tray-empty">
            Tarik pendamping ke area ini atau klik/tap item di sebelah kanan untuk meletakkannya di tray.
          </p>
        ) : (
          <div className="side-tray-grid" data-testid="side-tray-grid">
            {selectedSides.map((side) => (
              <div key={side.id} className="tray-chip" data-testid={`tray-chip-${side.id}`}>
                <button
                  type="button"
                  className="tray-chip-remove"
                  aria-label={`Hapus ${side.name} dari tray`}
                  onClick={() => onRemoveSide(side.id)}
                >
                  <X size={13} aria-hidden="true" />
                </button>
                <div className="tray-chip-visual">
                  <DishVisual
                    name={side.name}
                    imagePath={side.imagePath}
                    spriteCrop={side.spriteCrop}
                    alt={side.name}
                  />
                </div>
                <span className="tray-chip-name">{side.name}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
