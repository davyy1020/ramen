import { ExternalLink, Plus } from 'lucide-react';
import type { MenuItem } from '../data/menu';
import { formatPriceIdr } from '../utils/formatCurrency';
import { DishVisual } from './DishVisual';

interface MenuCardProps {
  item: MenuItem;
  onAddToBag: (menuId: string) => void;
}

export function MenuCard({ item, onAddToBag }: MenuCardProps) {
  return (
    <article className="v3-menu-item" data-testid={`menu-card-${item.id}`}>
      <div className="v3-menu-item-thumb">
        <DishVisual
          name={item.name}
          imagePath={item.overheadPath ?? item.imagePath}
          spriteCrop={item.spriteCrop}
          alt={`Ilustrasi konseptual ${item.name}`}
        />
      </div>

      <div className="v3-menu-item-body">
        <div className="v3-menu-item-top">
          <span className="v3-menu-item-cat">{item.category}</span>
          <span className="v3-menu-item-price">{formatPriceIdr(item.priceIdr)}</span>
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
