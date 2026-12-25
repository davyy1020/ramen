import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { ArrowRight, Check, ShoppingBag, X } from 'lucide-react';
import { isPlateIngredient } from '../data/bowlLayout';
import { getBuilderIngredientById } from '../data/menu';
import { OFFICIAL_PRICE_FALLBACK } from '../utils/formatCurrency';
import { AssembledMeal } from './AssembledMeal';
import { TempuraServingPlate } from './TempuraServingPlate';

export interface SavedMealSnapshot {
  baseId: string;
  baseName: string;
  sideIds: string[];
  sideNames: string[];
  originRect: { left: number; top: number; width: number; height: number } | null;
}

interface MealSummaryModalProps {
  meal: SavedMealSnapshot | null;
  reducedMotion: boolean;
  onClose: () => void;
  onOpenBag: (triggerEl: HTMLButtonElement | null) => void;
  onExploreMenu: () => void;
}

export function MealSummaryModal({
  meal,
  reducedMotion,
  onClose,
  onOpenBag,
  onExploreMenu,
}: MealSummaryModalProps) {
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const bowlSlotRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!meal) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const cardEl = cardRef.current;
    const bowlEl = bowlSlotRef.current;
    const backdropEl = backdropRef.current;

    if (!reducedMotion && cardEl && bowlEl && backdropEl) {
      const ctx = gsap.context(() => {
        gsap.fromTo(backdropEl, { opacity: 0 }, { opacity: 1, duration: 0.28, ease: 'power2.out' });
        gsap.fromTo(
          cardEl,
          { opacity: 0, scale: 0.94, y: 18 },
          { opacity: 1, scale: 1, y: 0, duration: 0.48, ease: 'power3.out' },
        );

        if (meal.originRect && meal.originRect.width > 0) {
          const destRect = bowlEl.getBoundingClientRect();
          if (destRect.width > 0) {
            const dx =
              meal.originRect.left +
              meal.originRect.width / 2 -
              (destRect.left + destRect.width / 2);
            const dy =
              meal.originRect.top +
              meal.originRect.height / 2 -
              (destRect.top + destRect.height / 2);
            const scaleFrom = meal.originRect.width / destRect.width;

            gsap.fromTo(
              bowlEl,
              { x: dx, y: dy, scale: scaleFrom, rotation: -6 },
              { x: 0, y: 0, scale: 1, rotation: 0, duration: 0.68, ease: 'power3.inOut' },
            );
          }
        }

        const listItems = cardEl.querySelectorAll('[data-summary-stagger]');
        gsap.fromTo(
          listItems,
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.36, stagger: 0.05, delay: 0.22, ease: 'power2.out' },
        );
      });

      return () => {
        ctx.revert();
        document.body.style.overflow = prevOverflow;
        window.removeEventListener('keydown', onKeyDown);
      };
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [meal, reducedMotion, onClose]);

  if (!meal || typeof document === 'undefined') return null;

  const plateSideIds = meal.sideIds.filter((id) => isPlateIngredient(id));

  return createPortal(
    <div
      ref={backdropRef}
      className="v6-summary-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={cardRef}
        className="v6-summary-stage"
        role="dialog"
        aria-modal="true"
        aria-labelledby="v6-summary-heading"
        data-testid="saved-receipt-card"
      >
        {/* Left Crimson Editorial Stage with Shared Blue-and-White Bowl + Physical Tempura Plate */}
        <div className="v6-summary-left">
          <span className="saved-receipt-kicker">RACIKAN TERSIMPAN · DEMO LOKAL</span>
          <h3 id="v6-summary-heading" className="v6-summary-dish">
            {meal.baseName}
          </h3>

          <div className={`v11-summary-visual-row${plateSideIds.length > 0 ? ' has-plate' : ''}`}>
            <div ref={bowlSlotRef} className="v6-summary-bowl-slot">
              <AssembledMeal
                baseId={meal.baseId}
                sideIds={meal.sideIds}
                size="md"
                reducedMotion={reducedMotion}
              />
            </div>

            {plateSideIds.length > 0 ? (
              <div className="v11-summary-plate-slot">
                <TempuraServingPlate plateSideIds={plateSideIds} interactive={false} />
              </div>
            ) : null}
          </div>

          <span className="saved-receipt-kicker">
            1 Mangkuk · {meal.sideIds.length} Bahan Terpilih
          </span>
          <span className="saved-receipt-check" aria-hidden="true">
            <Check size={20} strokeWidth={3} />
          </span>
        </div>

        {/* Right Washi Editorial Menu Ticket */}
        <div className="v6-summary-right">
          <div className="v5-summary-top">
            <div>
              <span className="eyebrow" style={{ marginBottom: 4 }}>
                RINGKASAN PILIHANMU
              </span>
              <p className="v5-summary-note">
                Snapshot tersimpan lokal di browser ini · bukan transaksi resmi
              </p>
            </div>
            <button
              ref={closeBtnRef}
              type="button"
              className="icon-btn icon-btn-minimal"
              aria-label="Tutup ringkasan dan kembali ke meja rakit"
              onClick={onClose}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <ul className="v5-summary-list">
            <li data-summary-stagger>
              <span>{meal.baseName}</span>
              <span>Udon Dasar</span>
            </li>
            {meal.sideIds.length > 0 ? (
              meal.sideIds.map((id) => {
                const item = getBuilderIngredientById(id);
                const label = item?.name ?? id;
                return (
                  <li key={id} data-summary-stagger>
                    <span>+ {label}</span>
                    <span>{isPlateIngredient(id) ? 'Piring tempura' : 'Di mangkuk'}</span>
                  </li>
                );
              })
            ) : (
              <li className="is-muted" data-summary-stagger>
                <span>Tanpa bahan tambahan</span>
                <span>—</span>
              </li>
            )}
          </ul>

          <p className="v5-summary-note" data-summary-stagger>
            {OFFICIAL_PRICE_FALLBACK}
          </p>

          <div className="saved-receipt-actions" data-summary-stagger>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={(e) => {
                onClose();
                onOpenBag(e.currentTarget);
              }}
            >
              <ShoppingBag size={16} aria-hidden="true" />
              <span>Buka Bag Demo</span>
            </button>
            <button
              type="button"
              className="btn btn-editorial-outline btn-sm"
              onClick={onExploreMenu}
            >
              <span>Jelajahi Menu</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
