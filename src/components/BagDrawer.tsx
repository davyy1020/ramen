import { useEffect, useRef } from 'react';
import { ExternalLink, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { isPlateIngredient, isSauceCupIngredient } from '../data/bowlLayout';
import { getBuilderIngredientById, getMenuItemById, OFFICIAL_LINKS } from '../data/menu';
import {
  getCartCount,
  getCartSubtotal,
  type CartLine,
  type CartState,
} from '../state/cart';
import { formatPriceIdr, OFFICIAL_PRICE_FALLBACK } from '../utils/formatCurrency';
import { AssembledMeal } from './AssembledMeal';

interface BagDrawerProps {
  open: boolean;
  cart: CartState;
  onClose: () => void;
  onIncrement: (lineId: string) => void;
  onDecrement: (lineId: string) => void;
  onRemove: (lineId: string) => void;
  onClear: () => void;
}

function getLineDisplayTitle(line: CartLine): string {
  if (line.kind === 'custom' && line.baseId) {
    const base = getMenuItemById(line.baseId);
    return base ? `Racikan ${base.name}` : 'Racikan Udon';
  }
  if (line.kind === 'menu' && line.menuId) {
    const item = getMenuItemById(line.menuId);
    return item ? item.name : 'Item Menu';
  }
  return 'Item';
}

export function BagDrawer({
  open,
  cart,
  onClose,
  onIncrement,
  onDecrement,
  onRemove,
  onClear,
}: BagDrawerProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const totalCount = getCartCount(cart);
  const subtotal = getCartSubtotal(cart);

  return (
    <div
      className="drawer-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        className="drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bag-drawer-title"
        data-testid="bag-drawer"
      >
        <div className="drawer-header">
          <div>
            <h2 id="bag-drawer-title" className="drawer-title">
              Simpanan ({totalCount})
            </h2>
            <small style={{ color: 'var(--muted)' }}>
              Tersimpan di perangkat ini · Pesanan belum dikirim
            </small>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="icon-btn"
            aria-label="Tutup simpanan"
            onClick={onClose}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="drawer-body">
          <div className="drawer-notice">
            Tersimpan lokal di browser ini (konsep independen · simulasi). Pilihan tidak otomatis
            berpindah ke aplikasi resmi; harga dan pemesanan mengikuti kanal resmi Marugame Udon
            Indonesia.
          </div>

          {cart.lines.length === 0 ? (
            <div className="drawer-empty" data-testid="bag-empty-state">
              <ShoppingBag size={36} color="var(--muted)" aria-hidden="true" />
              <strong>Simpanan masih kosong</strong>
              <p className="section-lead" style={{ fontSize: '0.9rem' }}>
                Mulai merakit udon favoritmu atau simpan hidangan dari daftar menu.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
                <a href="#build" className="btn btn-primary btn-sm" onClick={onClose}>
                  Rakit Udonmu
                </a>
                <a href="#menu" className="btn btn-secondary btn-sm" onClick={onClose}>
                  Lihat Menu
                </a>
              </div>
            </div>
          ) : (
            cart.lines.map((line) => {
              const title = getLineDisplayTitle(line);
              const sideIds = line.sideIds ?? [];
              const sideNames = sideIds
                .map((id) => getBuilderIngredientById(id)?.name)
                .filter((name): name is string => Boolean(name));
              const plateCount = sideIds.filter((id) => isPlateIngredient(id)).length;
              const sauceCount = sideIds.filter((id) => isSauceCupIngredient(id)).length;

              return (
                <article key={line.id} className="bag-line" data-testid={`bag-line-${line.id}`}>
                  <div className="bag-line-top">
                    <div className="bag-line-lead">
                      {line.kind === 'custom' && line.baseId ? (
                        <div className="bag-line-meal-thumb">
                          <AssembledMeal
                            baseId={line.baseId}
                            sideIds={sideIds}
                            layoutMode="thumbnail"
                            size="sm"
                          />
                        </div>
                      ) : null}
                      <div>
                        <span className="bag-line-kind">
                          {line.kind === 'custom' ? 'Racikanmu (Simulasi)' : 'Menu Pilihan'}
                        </span>
                        <h3 className="bag-line-title">{title}</h3>
                        {plateCount > 0 || sauceCount > 0 ? (
                          <span className="v12-bag-companion-meta">
                            {[
                              plateCount > 0 ? `${plateCount} lauk di piring` : null,
                              sauceCount > 0 ? `${sauceCount} saus cocol` : null,
                            ]
                              .filter(Boolean)
                              .join(' · ')}
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="icon-btn"
                      style={{ minWidth: 44, minHeight: 44 }}
                      aria-label={`Hapus ${title}`}
                      onClick={() => onRemove(line.id)}
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>

                  {line.kind === 'custom' ? (
                    <p className="bag-sides-inline">
                      {sideNames.length > 0
                        ? `Tambahan: ${sideNames.join(', ')}`
                        : 'Tanpa bahan tambahan'}
                    </p>
                  ) : null}

                  <div className="bag-line-controls">
                    <div className="qty-stepper" role="group" aria-label={`Jumlah ${title}`}>
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label={`Kurangi jumlah ${title}`}
                        onClick={() => onDecrement(line.id)}
                      >
                        <Minus size={15} aria-hidden="true" />
                      </button>
                      <span className="qty-value" data-testid={`qty-${line.id}`}>
                        {line.qty}
                      </span>
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label={`Tambah jumlah ${title}`}
                        onClick={() => onIncrement(line.id)}
                      >
                        <Plus size={15} aria-hidden="true" />
                      </button>
                    </div>

                    <span className="menu-card-price">{OFFICIAL_PRICE_FALLBACK}</span>
                  </div>
                </article>
              );
            })
          )}
        </div>

        <div className="drawer-footer">
          <div className="drawer-total-row">
            <strong>Ringkasan ({totalCount} item)</strong>
            <span className="menu-card-price">
              {subtotal === null ? OFFICIAL_PRICE_FALLBACK : formatPriceIdr(subtotal)}
            </span>
          </div>

          <a
            href={OFFICIAL_LINKS.app}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
            style={{ width: '100%' }}
          >
            <span>Buka aplikasi resmi</span>
            <ExternalLink size={16} aria-hidden="true" />
          </a>
          <p className="v12-drawer-out-note">
            Tautan menuju marugameudon.co.id · pilihan di atas tidak otomatis berpindah ke aplikasi.
          </p>

          {cart.lines.length > 0 ? (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ width: '100%' }}
              onClick={onClear}
            >
              Kosongkan simpanan
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
