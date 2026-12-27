import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronDown, ChevronUp, ExternalLink, Plus, Search, X } from 'lucide-react';
import {
  HERO_SLIDES,
  filterMenuItems,
  getCategoryDisplayLabel,
  LOCAL_CATEGORIES,
  MENU_ITEMS,
  OFFICIAL_EXTRA_CATEGORIES,
  OFFICIAL_LINKS,
  type MenuFilterCategory,
} from '../data/menu';
import { assetUrl } from '../utils/assetUrl';
import { OFFICIAL_PRICE_FALLBACK } from '../utils/formatCurrency';
import { MenuCard } from './MenuCard';
import { OverheadBowl } from './OverheadBowl';

if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
  gsap.registerPlugin(ScrollTrigger);
}

interface MenuExplorerProps {
  reducedMotion: boolean;
  onAddMenu: (menuId: string) => void;
  externalSearchRequest?: { query: string; nonce: number } | null;
}

const FILTER_TABS: MenuFilterCategory[] = ['Semua', ...LOCAL_CATEGORIES];

interface FilmstripCardData {
  id: string;
  index: string;
  tag: string;
  title: string;
  description: string;
  accentBg: string;
  officialUrl: string;
  menuIdToSave: string;
  kind: 'bowl' | 'photo';
  imagePath: string;
  imageAlt: string;
}

const FILMSTRIP_CARDS: readonly FilmstripCardData[] = [
  ...HERO_SLIDES.map((slide, idx) => ({
    id: slide.id,
    index: String(idx + 1).padStart(2, '0'),
    tag: slide.categoryTag,
    title: slide.headline,
    description: slide.subcopy,
    accentBg: `radial-gradient(circle at 65% 28%, ${slide.accentHue} 0%, #1d1512 88%)`,
    officialUrl: slide.item.officialUrl,
    menuIdToSave: slide.item.id,
    kind: 'bowl' as const,
    imagePath: slide.overheadPath,
    imageAlt: slide.imageAlt,
  })),
  {
    id: 'aneka-tempura-renyah',
    index: '06',
    tag: 'GORENGAN HANGAT · PENDAMPING',
    title: 'Aneka Tempura Renyah',
    description:
      'Ebi Tempura, Chicken Katsu, dan Kakiage digoreng hangat serta disajikan terpisah agar kerenyahannya terjaga.',
    accentBg: 'radial-gradient(circle at 65% 28%, #8F5B1E 0%, #1d1512 88%)',
    officialUrl: OFFICIAL_LINKS.tempura,
    menuIdToSave: 'ebi-tempura',
    kind: 'photo',
    imagePath: assetUrl('images/craft/crispy-tempura-editorial.jpg'),
    imageAlt:
      'Aneka tempura renyah keemasan termasuk Ebi Tempura, Kakiage, dan Chicken Katsu di atas piring saji',
  },
];

export function MenuExplorer({
  reducedMotion,
  onAddMenu,
  externalSearchRequest,
}: MenuExplorerProps) {
  const [selectedCategory, setSelectedCategory] = useState<MenuFilterCategory>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [catalogueExpanded, setCatalogueExpanded] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const filmstripPinRef = useRef<HTMLDivElement | null>(null);
  const filmstripViewportRef = useRef<HTMLDivElement | null>(null);
  const filmstripTrackRef = useRef<HTMLDivElement | null>(null);
  const filmstripFillRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const catalogueRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const prevFilterSigRef = useRef(`${selectedCategory}|${catalogueExpanded}`);

  useEffect(() => {
    if (!externalSearchRequest) return;
    setSelectedCategory('Semua');
    setSearchQuery(externalSearchRequest.query);
    if (!externalSearchRequest.query) {
      setCatalogueExpanded(true);
    }
  }, [externalSearchRequest]);

  // V16 GoMore Pinned Horizontal Filmstrip Gallery (Desktop >= 1024px) + Catalogue Wave Reveal
  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const headerChildren = sectionRef.current?.querySelectorAll('.v12-menu-header > *');
        if (headerChildren && headerChildren.length > 0) {
          gsap.fromTo(
            headerChildren,
            { y: 26, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.68,
              stagger: 0.08,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: '.v12-menu-header',
                start: 'top 86%',
                once: true,
              },
            },
          );
        }

        const initialCards = gridRef.current?.querySelectorAll('.v3-menu-item');
        if (initialCards && initialCards.length > 0) {
          gsap.fromTo(
            initialCards,
            { y: 28, opacity: 0, scale: 0.97 },
            {
              y: 0,
              opacity: 1,
              scale: 1,
              duration: 0.56,
              stagger: 0.055,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: gridRef.current,
                start: 'top 96%',
                once: true,
              },
            },
          );
        }
      });

      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const pinEl = filmstripPinRef.current;
        const viewportEl = filmstripViewportRef.current;
        const trackEl = filmstripTrackRef.current;
        if (!pinEl || !viewportEl || !trackEl) return;

        const getScrollDistance = () =>
          Math.max(0, trackEl.scrollWidth - viewportEl.clientWidth + 64);

        const hTween = gsap.to(trackEl, {
          x: () => -getScrollDistance(),
          ease: 'none',
          scrollTrigger: {
            trigger: pinEl,
            start: 'top top',
            end: () => `+=${Math.max(600, getScrollDistance())}`,
            pin: true,
            scrub: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (filmstripFillRef.current) {
                filmstripFillRef.current.style.transform = `scaleX(${self.progress.toFixed(4)})`;
              }
            },
          },
        });

        // Subtle continuous bowl tilt/spin inside each card as the filmstrip glides horizontally
        const bowlWraps = gsap.utils.toArray<HTMLElement>('.v16-filmstrip-bowl');
        bowlWraps.forEach((bowl, i) => {
          const dir = i % 2 === 0 ? 1 : -1;
          gsap.fromTo(
            bowl,
            { rotation: -12 * dir },
            {
              rotation: 12 * dir,
              ease: 'none',
              scrollTrigger: {
                trigger: bowl,
                containerAnimation: hTween,
                start: 'left right',
                end: 'right left',
                scrub: true,
              },
            },
          );
        });
      });
    }, sectionRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, [reducedMotion]);

  // Snappy wave stagger whenever user switches category filter or expands catalogue
  useEffect(() => {
    const sig = `${selectedCategory}|${catalogueExpanded}`;
    if (prevFilterSigRef.current === sig) return;
    prevFilterSigRef.current = sig;
    if (reducedMotion || !gridRef.current) return;
    const cards = gridRef.current.querySelectorAll('.v3-menu-item');
    if (cards.length === 0) return;
    const tween = gsap.fromTo(
      cards,
      { y: 18, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.4,
        stagger: 0.035,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        overwrite: true,
      },
    );
    return () => {
      tween.kill();
    };
  }, [selectedCategory, catalogueExpanded, reducedMotion]);

  const filteredItems = useMemo(
    () => filterMenuItems(MENU_ITEMS, selectedCategory, searchQuery),
    [selectedCategory, searchQuery],
  );

  const isFilteringOrSearching =
    selectedCategory !== 'Semua' || searchQuery.trim().length > 0;
  // On initial collapsed "Semua" view, showcase photorealistic items first so the opening 6 cards
  // are visually appetizing; all 32 verified items remain intact when expanded, filtered, or searched.
  const visibleItems = useMemo(() => {
    if (catalogueExpanded || isFilteringOrSearching) return filteredItems;
    const withPhotos = filteredItems.filter((item) => item.hasDedicatedPhoto && item.overheadPath);
    const otherPhotos = filteredItems.filter((item) => item.hasDedicatedPhoto && !item.overheadPath);
    const textOnly = filteredItems.filter((item) => !item.hasDedicatedPhoto);
    return [...withPhotos, ...otherPhotos, ...textOnly].slice(0, 6);
  }, [catalogueExpanded, filteredItems, isFilteringOrSearching]);

  const jumpToSearch = () => {
    setCatalogueExpanded(true);
    requestAnimationFrame(() => {
      if (typeof searchInputRef.current?.scrollIntoView === 'function') {
        searchInputRef.current.scrollIntoView({
          behavior: reducedMotion ? 'auto' : 'smooth',
          block: 'center',
        });
      }
      searchInputRef.current?.focus({ preventScroll: true });
    });
  };

  const jumpToAllMenu = () => {
    setSelectedCategory('Semua');
    setSearchQuery('');
    setCatalogueExpanded(true);
    requestAnimationFrame(() => {
      if (typeof catalogueRef.current?.scrollIntoView === 'function') {
        catalogueRef.current.scrollIntoView({
          behavior: reducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    });
  };

  return (
    <section id="menu" ref={sectionRef} className="v3-menu-section" aria-labelledby="menu-heading">
      {/* Part 1: GoMore "Lima rasa, satu dapur." Pinned Horizontal Filmstrip Gallery */}
      <div
        ref={filmstripPinRef}
        className="v16-filmstrip-section"
        data-testid="v16-horizontal-filmstrip"
      >
        <div className="container v16-filmstrip-header v12-menu-header">
          <div>
            <span className="eyebrow">MENU PILIHAN · GALERI HORIZONTAL</span>
            <h2 id="menu-heading" className="v3-display-h2 v16-filmstrip-heading">
              Enam sajian, <em>satu dapur.</em>
            </h2>
          </div>

          <div className="v16-filmstrip-head-right">
            <p className="v16-filmstrip-sub">
              Geser atau gulir ke bawah untuk menelusuri seluruh sajian khas, lalu buka katalog{' '}
              {MENU_ITEMS.length} menu terverifikasi.
            </p>
            <div className="v12-menu-shortcuts">
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={jumpToSearch}
                data-testid="menu-shortcut-search"
              >
                <Search size={15} aria-hidden="true" />
                <span>Cari menu</span>
              </button>
              <button
                type="button"
                className="btn btn-editorial-outline btn-sm"
                onClick={jumpToAllMenu}
                data-testid="menu-shortcut-all"
              >
                <span>Lihat semua {MENU_ITEMS.length} menu</span>
              </button>
            </div>
          </div>
        </div>

        <div ref={filmstripViewportRef} className="v16-filmstrip-viewport">
          <div ref={filmstripTrackRef} className="v16-filmstrip-track">
            {FILMSTRIP_CARDS.map((card) => (
              <article
                key={card.id}
                className="v16-filmstrip-card"
                style={{ background: card.accentBg }}
              >
                <div className="v16-filmstrip-card-media">
                  {card.kind === 'bowl' ? (
                    <div className="v16-filmstrip-bowl">
                      <OverheadBowl
                        src={card.imagePath}
                        dishId={card.id}
                        alt={card.imageAlt}
                      />
                    </div>
                  ) : (
                    <img
                      src={card.imagePath}
                      alt={card.imageAlt}
                      className="v16-filmstrip-photo"
                      loading="lazy"
                      decoding="async"
                      width={720}
                      height={540}
                    />
                  )}
                </div>

                <div className="v16-filmstrip-card-body">
                  <div className="v16-filmstrip-meta">
                    <span className="v16-filmstrip-idx">{card.index} / 06</span>
                    <span className="v16-filmstrip-tag">{card.tag}</span>
                  </div>
                  <h3 className="v16-filmstrip-title">{card.title}</h3>
                  <p className="v16-filmstrip-desc">{card.description}</p>

                  <div className="v16-filmstrip-actions">
                    <button
                      type="button"
                      className="btn v11-btn-ivory btn-sm"
                      onClick={() => onAddMenu(card.menuIdToSave)}
                    >
                      <Plus size={15} aria-hidden="true" />
                      <span>Simpan pilihan</span>
                    </button>
                    <a
                      href={card.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn v11-btn-ivory-ghost btn-sm"
                    >
                      <span>Info Resmi</span>
                      <ExternalLink size={13} aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="container v16-filmstrip-foot" aria-hidden="true">
          <div className="v16-filmstrip-progress-track">
            <div ref={filmstripFillRef} className="v16-filmstrip-progress-fill" />
          </div>
          <span className="v16-filmstrip-hint">01 — 06 · GULIR UNTUK MENJELAJAH</span>
        </div>
        <div className="container v17-filmstrip-mobile-hint" aria-hidden="true">
          <span>Geser kartu ke samping →</span>
        </div>
      </div>

      {/* Part 2: Verified Menu Subset & Searchable Explorer */}
      <div ref={catalogueRef} className="container v3-catalogue-wrap">
        <div className="v3-catalogue-head">
          <div>
            <span className="eyebrow">DAFTAR MENU TERVERIFIKASI ({MENU_ITEMS.length} ITEM)</span>
            <h3 className="v3-catalogue-title">Udon, Nasi, &amp; Tempura</h3>
          </div>
          <a
            href={OFFICIAL_LINKS.menus}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-editorial-outline btn-sm"
          >
            <span>Lihat daftar penuh di situs resmi</span>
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
                  {getCategoryDisplayLabel(category)}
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
              ref={searchInputRef}
              id="menu-search-input"
              type="search"
              className="search-input"
              placeholder="Cari menu (Katsu, Curry, Ebi, Nasi)..."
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
            {selectedCategory !== 'Semua'
              ? ` · ${getCategoryDisplayLabel(selectedCategory)}`
              : ''}
            {searchQuery.trim() ? ` · "${searchQuery.trim()}"` : ''}
          </span>
          <span>{OFFICIAL_PRICE_FALLBACK} · visual konseptual</span>
        </div>

        {filteredItems.length > 0 ? (
          <>
            <div ref={gridRef} className="v3-menu-list" data-testid="menu-grid">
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
                      <span>Ringkas daftar</span>
                      <ChevronUp size={16} aria-hidden="true" />
                    </>
                  ) : (
                    <>
                      <span>Lihat semua {filteredItems.length} menu</span>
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
              pada kategori {getCategoryDisplayLabel(selectedCategory)}.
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
              <span>Buka daftar menu resmi</span>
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
                <strong>{cat.displayName}</strong>
                <span>{cat.note}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
