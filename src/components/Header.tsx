import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { NAV_SECTIONS, type NavSectionId } from '../hooks/useSectionNavigation';

interface HeaderProps {
  activeSection: NavSectionId;
  bagCount: number;
  reducedMotion?: boolean;
  onOpenBag: (triggerEl: HTMLButtonElement | null) => void;
}

export function Header({
  activeSection,
  bagCount,
  reducedMotion = false,
  onOpenBag,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const bagBtnRef = useRef<HTMLButtonElement | null>(null);
  const badgeRef = useRef<HTMLSpanElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const prevBagCountRef = useRef(bagCount);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  // V15 GPU Scroll Progress Indicator pinned neatly along bottom edge of sticky header
  useEffect(() => {
    const bar = progressBarRef.current;
    if (!bar) return;

    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      const doc = document.documentElement;
      const scrollable = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.max(0, Math.min(1, window.scrollY / scrollable));
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Elastic micro-bounce on Simpanan badge whenever a new item is added
  useEffect(() => {
    const prev = prevBagCountRef.current;
    prevBagCountRef.current = bagCount;
    if (reducedMotion || bagCount <= prev) return;
    if (badgeRef.current) {
      gsap.fromTo(
        badgeRef.current,
        { scale: 1.45 },
        { scale: 1, duration: 0.42, ease: 'back.out(2.4)', overwrite: true },
      );
    }
    if (bagBtnRef.current) {
      gsap.fromTo(
        bagBtnRef.current,
        { scale: 1.05 },
        { scale: 1, duration: 0.34, ease: 'power3.out', overwrite: true },
      );
    }
  }, [bagCount, reducedMotion]);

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
              <span ref={badgeRef} className="bag-count-badge" data-testid="header-bag-count">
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
        <div className="v15-scroll-progress-track" aria-hidden="true">
          <div
            ref={progressBarRef}
            className="v15-scroll-progress-bar"
            data-testid="scroll-progress-bar"
          />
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
