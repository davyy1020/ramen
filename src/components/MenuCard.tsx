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
    <article className="menu-card" data-testid={`menu-card-${item.id}`}>
      <div className="menu-card-media">
        <DishVisual
          name={item.name}
          imagePath={item.imagePath}
          spriteCrop={item.spriteCrop}
          alt={`Ilustrasi konseptual ${item.name}`}
        />
        <span className="menu-card-cat">{item.category}</span>
      </div>

      <div className="menu-card-body">
        <h3 className="menu-card-title">{item.name}</h3>
        <p className="menu-card-desc">{item.description}</p>
        <span className="menu-card-price">{formatPriceIdr(item.priceIdr)}</span>

        <div className="menu-card-actions">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onAddToBag(item.id)}
          >
            <Plus size={16} aria-hidden="true" />
            <span>Simpan ke Bag</span>
          </button>

          <a
            href={item.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary btn-sm"
            aria-label={`Cek ${item.name} di situs resmi Marugame Udon`}
          >
            <span>Info Resmi</span>
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  );
}
