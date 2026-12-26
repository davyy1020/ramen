import { useEffect, useRef, useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { NAV_SECTIONS, type NavSectionId } from '../hooks/useSectionNavigation';

interface HeaderProps {
  activeSection: NavSectionId;
  bagCount: number;
  onOpenBag: (triggerEl: HTMLButtonElement | null) => void;
}

export function Header({ activeSection, bagCount, onOpenBag }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const bagBtnRef = useRef<HTMLButtonElement | null>(null);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!mobileOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const handleCloseMobile = () => {
    setMobileOpen(false);
    menuBtnRef.current?.focus();
  };

  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <a href="#home" className="brand-link" aria-label="Marugame Udon Indonesia — Konsep Independen">
            <span className="brand-seal" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 12C4 16.5 7.5 19.5 12 19.5C16.5 19.5 20 16.5 20 12H4Z"
                  fill="currentColor"
                />
                <path
                  d="M8 4.5V10M12 3.5V10M16 4.5V10"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span className="brand-text-wrap">
              <span className="brand-wordmark">Marugame Udon</span>
              <span className="brand-sub">Konsep Independen</span>
            </span>
          </a>

          <nav className="desktop-nav" aria-label="Navigasi utama">
            {NAV_SECTIONS.map((section) => {
              const isActive = activeSection === section.id;
              return (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className={`nav-link${isActive ? ' is-active' : ''}`}
                  aria-current={isActive ? 'location' : undefined}
                >
                  {section.label}
                </a>
              );
            })}
          </nav>

          <div className="header-actions">
            <button
              ref={bagBtnRef}
              type="button"
              className="bag-trigger"
              onClick={() => onOpenBag(bagBtnRef.current)}
              aria-label={`Lihat simpanan, ${bagCount} item tersimpan`}
              data-testid="header-simpanan-btn"
            >
              <ShoppingBag size={18} aria-hidden="true" />
              <span className="bag-label">Simpanan</span>
              <span className="bag-count-badge" data-testid="header-bag-count">
                {bagCount}
              </span>
            </button>

            <button
              ref={menuBtnRef}
              type="button"
              className="mobile-menu-btn"
              aria-label="Buka menu navigasi"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {mobileOpen ? (
        <div
          className="mobile-nav-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleCloseMobile();
          }}
        >
          <div
            id="mobile-nav-drawer"
            className="mobile-nav-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi ponsel"
          >
            <div className="mobile-nav-header">
              <strong>Navigasi</strong>
              <button
                ref={closeBtnRef}
                type="button"
                className="icon-btn"
                aria-label="Tutup menu navigasi"
                onClick={handleCloseMobile}
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <nav className="mobile-nav-links" aria-label="Navigasi ponsel">
              {NAV_SECTIONS.map((section) => {
                const isActive = activeSection === section.id;
                return (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className={`nav-link${isActive ? ' is-active' : ''}`}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={() => setMobileOpen(false)}
                  >
                    <span>{section.label}</span>
                    {isActive ? <small>Aktif</small> : null}
                  </a>
                );
              })}
            </nav>

            <p className="mobile-nav-note">
              Konsep independen · simulasi lokal. Bukan situs resmi Marugame Udon Indonesia.
            </p>
          </div>
        </div>
      ) : null}
    </>
  );
}
