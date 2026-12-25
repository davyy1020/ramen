import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronDown, ChevronUp, ExternalLink, Plus, Search, X } from 'lucide-react';
import {
  FEATURED_DISHES,
  filterMenuItems,
  LOCAL_CATEGORIES,
  MENU_ITEMS,
  OFFICIAL_EXTRA_CATEGORIES,
  OFFICIAL_LINKS,
  type MenuFilterCategory,
} from '../data/menu';
import { OFFICIAL_PRICE_FALLBACK } from '../utils/formatCurrency';
import { MenuCard } from './MenuCard';
import { OverheadBowl } from './OverheadBowl';

if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
  gsap.registerPlugin(ScrollTrigger);
}

interface MenuExplorerProps {
  reducedMotion: boolean;
  onAddMenu: (menuId: string) => void;
}

const FILTER_TABS: MenuFilterCategory[] = ['Semua', ...LOCAL_CATEGORIES];

export function MenuExplorer({ reducedMotion, onAddMenu }: MenuExplorerProps) {
  const [selectedCategory, setSelectedCategory] = useState<MenuFilterCategory>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [catalogueExpanded, setCatalogueExpanded] = useState(false);
  const spreadRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (reducedMotion || !spreadRef.current) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const rows = gsap.utils.toArray<HTMLElement>('.v3-featured-spread');
        rows.forEach((row) => {
          const copy = row.querySelector('.v3-spread-copy');
          const bowl = row.querySelector('.v3-spread-bowl-wrap');

          if (copy) {
            gsap.fromTo(
              copy,
              { y: 28, opacity: 0.15 },
              {
                y: 0,
                opacity: 1,
                duration: 0.7,
                ease: 'power2.out',
                scrollTrigger: {
                  trigger: row,
                  start: 'top 82%',
                  once: true,
                },
              },
            );
          }

          if (bowl) {
            gsap.fromTo(
              bowl,
              { rotate: -10, scale: 0.92 },
              {
                rotate: 6,
                scale: 1.02,
                ease: 'none',
                scrollTrigger: {
                  trigger: row,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 0.6,
                },
              },
            );
          }
        });
      });
    }, spreadRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, [reducedMotion]);

  const filteredItems = useMemo(
    () => filterMenuItems(MENU_ITEMS, selectedCategory, searchQuery),
    [selectedCategory, searchQuery],
  );

  const isFilteringOrSearching =
    selectedCategory !== 'Semua' || searchQuery.trim().length > 0;
  const visibleItems =
    catalogueExpanded || isFilteringOrSearching
      ? filteredItems
      : filteredItems.slice(0, 6);

  return (
    <section id="menu" className="v3-menu-section" aria-labelledby="menu-heading">
      <div className="container">
        <header className="v3-editorial-header">
          <span className="eyebrow">MENU PILIHAN</span>
          <h2 id="menu-heading" className="v3-display-h2">
            Temukan rasamu.
          </h2>
          <p className="v3-editorial-lead">
            Tiga karakter kuah khas Marugame Udon, diikuti katalog lengkap terverifikasi
            per 24 Desember 2026.
          </p>
        </header>
      </div>

      {/* Part 1: Full-Bleed Editorial Dish Spreads (No boxed cards!) */}
      <div ref={spreadRef} className="v3-featured-list" aria-label="Pilihan menu unggulan">
        {FEATURED_DISHES.map((featured, index) => (
          <article
            key={featured.item.id}
            className={`v3-featured-spread v5-campaign v5-campaign--${featured.item.id}${index % 2 === 1 ? ' is-reversed' : ''}`}
          >
            <div className="container v3-spread-grid">
              <div className="v3-spread-visual">
                <div className="v3-spread-bowl-wrap">
                  <OverheadBowl
                    src={featured.overheadPath}
                    alt={`Foto studio overhead konseptual ${featured.item.name}`}
                    cropScale={1.66}
                  />
                </div>
              </div>

              <div className="v3-spread-copy">
                <span className="v3-spread-index">
                  {featured.number} / {featured.tag}
                </span>
                <h3 className="v3-spread-title">{featured.item.name}</h3>
                <p className="v3-spread-desc">{featured.item.description}</p>
                <p className="v3-spread-pairing">{featured.pairingHint}</p>
                <span className="v3-spread-price">{OFFICIAL_PRICE_FALLBACK}</span>

                <div className="v3-spread-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => onAddMenu(featured.item.id)}
                  >
                    <Plus size={17} aria-hidden="true" />
                    <span>Simpan ke Bag</span>
                  </button>
                  <a
                    href={featured.item.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-editorial-outline"
                  >
                    <span>Info Resmi</span>
                    <ExternalLink size={15} aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Part 2: Secondary Searchable Editorial Catalogue */}
      <div className="container v3-catalogue-wrap">
        <div className="v3-catalogue-head">
          <div>
            <span className="eyebrow">KATALOG LENGKAP TERVERIFIKASI</span>
            <h3 className="v3-catalogue-title">Udon, Nasi Jepang, &amp; Tempura</h3>
          </div>
          <a
            href={OFFICIAL_LINKS.menus}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-editorial-outline btn-sm"
          >
            <span>Lihat semua di situs resmi</span>
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        </div>

        <div className="v3-catalogue-toolbar" role="region" aria-label="Filter dan pencarian menu">
          <div className="v3-filter-tabs" role="group" aria-label="Filter kategori menu">
            {FILTER_TABS.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  className={`v3-filter-tab${isActive ? ' is-active' : ''}`}
                  aria-pressed={isActive}
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="search-box">
            <Search size={16} className="search-icon" aria-hidden="true" />
            <label htmlFor="menu-search-input" className="skip-link">
              Cari menu
            </label>
            <input
              id="menu-search-input"
              type="search"
              className="search-input"
              placeholder="Cari menu (Curry, Ebi, Rice)..."
              aria-label="Cari menu"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery ? (
              <button
                type="button"
                className="search-clear"
                aria-label="Hapus pencarian"
                onClick={() => setSearchQuery('')}
              >
                <X size={16} aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>

        <div className="catalogue-status" aria-live="polite">
          <span>
            Menampilkan <strong>{visibleItems.length}</strong>
            {visibleItems.length < filteredItems.length
              ? ` dari ${filteredItems.length} menu cocok (${MENU_ITEMS.length} total terverifikasi)`
              : ` dari ${MENU_ITEMS.length} menu terverifikasi`}
            {selectedCategory !== 'Semua' ? ` · ${selectedCategory}` : ''}
            {searchQuery.trim() ? ` · "${searchQuery.trim()}"` : ''}
          </span>
          <span>Visual katalog bersifat konseptual</span>
        </div>

        {filteredItems.length > 0 ? (
          <>
            <div className="v3-menu-list" data-testid="menu-grid">
              {visibleItems.map((item) => (
                <MenuCard key={item.id} item={item} onAddToBag={onAddMenu} />
              ))}
            </div>

            {!isFilteringOrSearching && filteredItems.length > 6 ? (
              <div className="v4-catalogue-expand">
                <button
                  type="button"
                  className="btn btn-editorial-outline"
                  aria-expanded={catalogueExpanded}
                  onClick={() => setCatalogueExpanded((prev) => !prev)}
                >
                  {catalogueExpanded ? (
                    <>
                      <span>Ringkas Katalog</span>
                      <ChevronUp size={16} aria-hidden="true" />
                    </>
                  ) : (
                    <>
                      <span>Lihat Semua {filteredItems.length} Menu Terverifikasi</span>
                      <ChevronDown size={16} aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
            ) : null}
          </>
        ) : (
          <div className="menu-empty" role="status">
            <strong>Menu tidak ditemukan</strong>
            <p className="section-lead">
              Tidak ada hidangan yang cocok dengan kata kunci &ldquo;{searchQuery.trim()}&rdquo;
              pada kategori {selectedCategory}.
            </p>
            <button
              type="button"
              className="btn btn-editorial-outline btn-sm"
              onClick={() => {
                setSelectedCategory('Semua');
                setSearchQuery('');
              }}
            >
              Reset filter &amp; pencarian
            </button>
          </div>
        )}

        {/* Part 3: Remaining Official Categories */}
        <div className="v3-official-cats">
          <div className="v3-official-cats-head">
            <h4>Kategori Lainnya di Kanal Resmi</h4>
            <a
              href={OFFICIAL_LINKS.menus}
              target="_blank"
              rel="noopener noreferrer"
              className="v3-text-link"
            >
              <span>Buka katalog resmi</span>
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          </div>
          <div className="v3-official-cats-strip">
            {OFFICIAL_EXTRA_CATEGORIES.map((cat) => (
              <a
                key={cat.name}
                href={cat.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="v3-official-cat-item"
              >
                <strong>{cat.name}</strong>
                <span>{cat.note}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
