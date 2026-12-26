import { ExternalLink, Plus } from 'lucide-react';
import { getCategoryDisplayLabel, type MenuItem } from '../data/menu';
import { DishVisual } from './DishVisual';
import { OverheadBowl } from './OverheadBowl';

interface MenuCardProps {
  item: MenuItem;
  onAddToBag: (menuId: string) => void;
}

export function MenuCard({ item, onAddToBag }: MenuCardProps) {
  const categoryLabel = getCategoryDisplayLabel(item.category);
  const useMasterBowlThumb = Boolean(item.overheadPath);

  return (
    <article className="v3-menu-item" data-testid={`menu-card-${item.id}`}>
      <div className="v3-menu-item-thumb">
        {useMasterBowlThumb && item.overheadPath ? (
          <OverheadBowl
            src={item.overheadPath}
            dishId={item.id}
            alt={`Ilustrasi konseptual ${item.name}`}
            showCeramicRim
          />
        ) : (
          <DishVisual
            name={item.name}
            category={categoryLabel}
            imagePath={item.imagePath}
            spriteCrop={item.spriteCrop}
            alt={
              item.hasDedicatedPhoto
                ? `Ilustrasi konseptual ${item.name}`
                : `${item.name} — visual khusus belum tersedia`
            }
          />
        )}
      </div>

      <div className="v3-menu-item-body">
        <div className="v3-menu-item-top">
          <span className="v3-menu-item-cat">{categoryLabel}</span>
          {!item.hasDedicatedPhoto ? (
            <span className="v12-card-photo-note">Foto di situs resmi</span>
          ) : null}
        </div>
        <h4 className="v3-menu-item-title">{item.name}</h4>
        <p className="v3-menu-item-desc">{item.description}</p>

        <div className="v3-menu-item-actions">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onAddToBag(item.id)}
          >
            <Plus size={15} aria-hidden="true" />
            <span>Simpan</span>
          </button>

          <a
            href={item.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="v3-text-link"
            aria-label={`Cek ${item.name} di situs resmi Marugame Udon`}
          >
            <span>Info Resmi</span>
            <ExternalLink size={13} aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  );
}
