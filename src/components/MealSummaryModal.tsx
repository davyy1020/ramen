import { useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { Check, ShoppingBag, X } from 'lucide-react';
import { getIngredientDestinationLabel, resolveMealLayout } from '../data/bowlLayout';
import { getBuilderIngredientById } from '../data/menu';
import { OFFICIAL_PRICE_FALLBACK } from '../utils/formatCurrency';
import { AssembledMeal } from './AssembledMeal';
import { SauceCupTray } from './SauceCupTray';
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
}

/**
 * V12 Overflow-Safe Meal Summary Dialog:
 * - Fits cleanly inside 100dvh (with svh/vh & safe-area fallbacks) for 0, 1, 8, and ALL 18 items
 *   across both desktop (1440x900) and mobile (390x844, 360x740).
 * - Right pane uses strict 3-row grid (`auto minmax(0, 1fr) auto`): close button stays pinned at top,
 *   long ingredient list scrolls internally (`min-height: 0; overflow-y: auto`), and action buttons
 *   (`Lihat simpanan`, `Kembali meracik`) stay 100% visible inside the viewport.
 * - Full focus trap, Escape close, and exact scroll preservation.
 */
export function MealSummaryModal({
  meal,
  reducedMotion,
  onClose,
  onOpenBag,
}: MealSummaryModalProps) {
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const bowlSlotRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const resolvedLayout = useMemo(
    () => (meal ? resolveMealLayout(meal.baseId, meal.sideIds, 'summary') : null),
    [meal],
  );

  useEffect(() => {
    if (!meal) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && cardRef.current) {
        const focusables = cardRef.current.querySelectorAll<HTMLElement>(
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
    window.addEventListener('keydown', onKeyDown);

    const cardEl = cardRef.current;
    const bowlEl = bowlSlotRef.current;
    const backdropEl = backdropRef.current;

    if (!reducedMotion && cardEl && bowlEl && backdropEl) {
      const ctx = gsap.context(() => {
        gsap.fromTo(backdropEl, { opacity: 0 }, { opacity: 1, duration: 0.24, ease: 'power2.out' });
        gsap.fromTo(
          cardEl,
          { opacity: 0, scale: 0.95, y: 18 },
          { opacity: 1, scale: 1, y: 0, duration: 0.42, ease: 'power3.out' },
        );

        const rows = cardEl.querySelectorAll('.v5-summary-list li');
        if (rows.length > 0) {
          gsap.fromTo(
            rows,
            { y: 12, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.36, stagger: 0.045, ease: 'power2.out', delay: 0.16 },
          );
        }

        const stamp = cardEl.querySelector('.v15-hanko-stamp');
        if (stamp) {
          gsap.fromTo(
            stamp,
            { scale: 1.9, opacity: 0, rotation: -22 },
            { scale: 1, opacity: 1, rotation: -8, duration: 0.34, ease: 'power3.in', delay: 0.24 },
          );
        }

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
            const scaleFrom = Math.min(1.5, Math.max(0.7, meal.originRect.width / destRect.width));

            gsap.fromTo(
              bowlEl,
              { x: dx, y: dy, scale: scaleFrom, rotation: -4 },
              { x: 0, y: 0, scale: 1, rotation: 0, duration: 0.56, ease: 'power3.inOut' },
            );
          }
        }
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

  if (!meal || !resolvedLayout || typeof document === 'undefined') return null;

  const hasPlate = resolvedLayout.plateSlots.length > 0;
  const hasSauces = resolvedLayout.sauceCupSlots.length > 0;

  return createPortal(
    <div
      ref={backdropRef}
      className="v6-summary-backdrop v12-summary-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={cardRef}
        className="v6-summary-stage v12-summary-stage"
        role="dialog"
        aria-modal="true"
        aria-labelledby="v6-summary-heading"
        data-testid="saved-receipt-card"
      >
        {/* Left Crimson Visual Preview (Bowl + 1-2 Tempura Plates + Ceramic Sauce Cups) */}
        <div className="v6-summary-left v12-summary-left">
          <div className="v12-summary-left-top">
            <span className="saved-receipt-kicker">RACIKAN TERSIMPAN · SIMULASI LOKAL</span>
            <h3 id="v6-summary-heading" className="v6-summary-dish">
              {meal.baseName}
            </h3>
          </div>

          <div
            className={`v11-summary-visual-row v12-summary-visual-row${hasPlate ? ' has-plate' : ''}${resolvedLayout.plateCount > 1 ? ' has-dual-plate' : ''}`}
          >
            <div ref={bowlSlotRef} className="v6-summary-bowl-slot v12-summary-bowl-slot">
              <AssembledMeal
                baseId={meal.baseId}
                sideIds={meal.sideIds}
                resolvedLayout={resolvedLayout}
                size="md"
                reducedMotion={reducedMotion}
              />
            </div>

            {hasPlate ? (
              <div className="v11-summary-plate-slot v12-summary-plate-slot">
                <TempuraServingPlate
                  plateSlots={resolvedLayout.plateSlots}
                  plateCount={resolvedLayout.plateCount}
                  interactive={false}
                  compact
                />
              </div>
            ) : null}
          </div>

          {hasSauces ? (
            <SauceCupTray
              sauceCupSlots={resolvedLayout.sauceCupSlots}
              interactive={false}
              compact
            />
          ) : null}

          <div className="v12-summary-left-foot">
            <span className="saved-receipt-kicker">
              1 Mangkuk · {meal.sideIds.length} Bahan Terpilih
            </span>
            <span className="v12-summary-check-inline" aria-hidden="true">
              <Check size={16} strokeWidth={3} />
            </span>
          </div>
        </div>

        {/* Right Overflow-Proof Grid: Pinned Header | Scrollable List (minmax(0,1fr)) | Pinned Footer */}
        <div className="v6-summary-right v12-summary-right">
          <div className="v5-summary-top v12-summary-header">
            <div className="v15-summary-head-group">
              <span className="eyebrow" style={{ marginBottom: 4 }}>
                RINGKASAN RACIKANMU
              </span>
              <p className="v5-summary-note">
                Tersimpan di perangkat ini. Pesanan belum dikirim.
              </p>
            </div>
            <span className="v15-hanko-stamp" aria-hidden="true">
              TERSIMPAN
            </span>
            <button
              ref={closeBtnRef}
              type="button"
              className="icon-btn icon-btn-minimal"
              aria-label="Tutup ringkasan dan kembali meracik"
              onClick={onClose}
              data-testid="summary-close-btn"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <div className="v12-summary-scroll-body" tabIndex={0} aria-label="Daftar bahan terpilih">
            <ul className="v5-summary-list">
              <li>
                <span>{meal.baseName}</span>
                <span>Udon Dasar</span>
              </li>
              {meal.sideIds.length > 0 ? (
                meal.sideIds.map((id) => {
                  const item = getBuilderIngredientById(id);
                  const slot = resolvedLayout.allSlotsById[id];
                  const label = item?.name ?? id;
                  const dest = slot?.destinationLabel ?? getIngredientDestinationLabel(id);
                  return (
                    <li key={id}>
                      <span>+ {label}</span>
                      <span>{dest}</span>
                    </li>
                  );
                })
              ) : (
                <li className="is-muted">
                  <span>Tanpa bahan tambahan</span>
                  <span>—</span>
                </li>
              )}
            </ul>
          </div>

          <div className="v12-summary-footer">
            <p className="v5-summary-note">{OFFICIAL_PRICE_FALLBACK}</p>
            <div className="saved-receipt-actions">
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={(e) => {
                  onClose();
                  onOpenBag(e.currentTarget);
                }}
                data-testid="summary-open-simpanan-btn"
              >
                <ShoppingBag size={16} aria-hidden="true" />
                <span>Lihat simpanan</span>
              </button>
              <button
                type="button"
                className="btn btn-editorial-outline btn-sm"
                onClick={onClose}
                data-testid="summary-back-builder-btn"
              >
                <span>Kembali meracik</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
