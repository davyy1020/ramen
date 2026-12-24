import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ExternalLink, Plus, Search, X } from 'lucide-react';

if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
  gsap.registerPlugin(ScrollTrigger);
}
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

interface MenuExplorerProps {
  reducedMotion: boolean;
  onAddMenu: (menuId: string) => void;
}

const FILTER_TABS: MenuFilterCategory[] = ['Semua', ...LOCAL_CATEGORIES];

export function MenuExplorer({ reducedMotion, onAddMenu }: MenuExplorerProps) {
  const [selectedCategory, setSelectedCategory] = useState<MenuFilterCategory>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const featuredRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (reducedMotion || !featuredRef.current) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const rows = gsap.utils.toArray<HTMLElement>('.featured-row');
        rows.forEach((row) => {
          gsap.fromTo(
            row,
            { y: 28, opacity: 0.2 },
            {
              y: 0,
              opacity: 1,
              duration: 0.6,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: row,
                start: 'top 84%',
                once: true,
              },
            },
          );
        });
      });
    }, featuredRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, [reducedMotion]);

  const filteredItems = useMemo(
    () => filterMenuItems(MENU_ITEMS, selectedCategory, searchQuery),
    [selectedCategory, searchQuery],
  );

  return (
    <section id="menu" className="section" aria-labelledby="menu-heading">
      <div className="container">
        <div className="section-header">
          <span className="eyebrow">Jelajah Rasa</span>
          <h2 id="menu-heading" className="section-title">
            Temukan rasamu.
          </h2>
          <p className="section-lead">
            Dari udon berkuah hangat, nasi Jepang, hingga tempura renyah. Dataset ini
            merupakan subset menu terverifikasi per 24 Desember 2026; seluruh visual
            bersifat konseptual.
          </p>
        </div>

        {/* Part 1: 3 Featured Editorial Dishes */}
        <div ref={featuredRef} className="featured-list" aria-label="Pilihan menu unggulan">
          {FEATURED_DISHES.map((featured, index) => (
            <article
              key={featured.item.id}
              className={`featured-row${index % 2 === 1 ? ' is-reversed' : ''}`}
            >
              <div className="featured-media">
                <img
                  src={featured.item.imagePath}
                  alt={`Ilustrasi konseptual ${featured.item.name}`}
                  loading="lazy"
                  decoding="async"
                  width={960}
                  height={600}
                />
              </div>

              <div className="featured-content">
                <span className="featured-number">
                  {featured.number} · {featured.tag}
                </span>
                <h3 className="featured-name">{featured.item.name}</h3>
                <p className="featured-desc">{featured.item.description}</p>
                <p className="featured-pairing">{featured.pairingHint}</p>
                <span className="menu-card-price">{OFFICIAL_PRICE_FALLBACK}</span>

                <div className="featured-actions">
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
                    className="btn btn-secondary"
                  >
                    <span>Cek di Situs Resmi</span>
                    <ExternalLink size={15} aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Part 2: Filter & Search Catalogue */}
        <div className="catalogue-toolbar" role="region" aria-label="Filter dan pencarian menu">
          <div className="filter-pills" role="group" aria-label="Filter kategori menu">
            {FILTER_TABS.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  className={`filter-pill${isActive ? ' is-active' : ''}`}
                  aria-pressed={isActive}
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="search-box">
            <Search size={17} className="search-icon" aria-hidden="true" />
            <label htmlFor="menu-search-input" className="skip-link">
              Cari menu
            </label>
            <input
              id="menu-search-input"
              type="search"
              className="search-input"
              placeholder="Cari menu (misal: Curry, Ebi, Rice)..."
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
            Menampilkan <strong>{filteredItems.length}</strong> dari {MENU_ITEMS.length} menu
            terverifikasi
            {selectedCategory !== 'Semua' ? ` · Kategori ${selectedCategory}` : ''}
            {searchQuery.trim() ? ` · Kata kunci "${searchQuery.trim()}"` : ''}
          </span>
          <a
            href={OFFICIAL_LINKS.menus}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost btn-sm"
          >
            <span>Lihat semua menu resmi</span>
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        </div>

        {filteredItems.length > 0 ? (
          <div className="menu-grid" data-testid="menu-grid">
            {filteredItems.map((item) => (
              <MenuCard key={item.id} item={item} onAddToBag={onAddMenu} />
            ))}
          </div>
        ) : (
          <div className="menu-empty" role="status">
            <strong>Menu tidak ditemukan</strong>
            <p className="section-lead">
              Tidak ada hidangan yang cocok dengan kata kunci "{searchQuery.trim()}" pada kategori{' '}
              {selectedCategory}.
            </p>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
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
        <div className="official-extra-cats">
          <div className="official-extra-header">
            <div>
              <h3 className="builder-panel-title">Kategori Lainnya di Situs Resmi</h3>
              <p className="builder-panel-hint">
                Akses kategori tambahan secara langsung melalui halaman menu resmi Marugame Udon
                Indonesia.
              </p>
            </div>
            <a
              href={OFFICIAL_LINKS.menus}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-dark btn-sm"
            >
              <span>Buka Katalog Resmi</span>
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          </div>

          <div className="official-extra-grid">
            {OFFICIAL_EXTRA_CATEGORIES.map((cat) => (
              <a
                key={cat.name}
                href={cat.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="official-cat-link"
              >
                <span className="official-cat-name">
                  <span>{cat.name}</span>
                  <ExternalLink size={14} aria-hidden="true" />
                </span>
                <span className="official-cat-note">{cat.note}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
