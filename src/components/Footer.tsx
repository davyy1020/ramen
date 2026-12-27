import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ExternalLink, Phone } from 'lucide-react';
import { DATASET_META, OFFICIAL_LINKS } from '../data/menu';
import { OFFICIAL_HOTLINE, OFFICIAL_HOTLINE_HREF } from '../data/outlets';
import { assetUrl } from '../utils/assetUrl';

if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
  gsap.registerPlugin(ScrollTrigger);
}

interface FooterProps {
  reducedMotion?: boolean;
}

export function Footer({ reducedMotion = false }: FooterProps) {
  const footerRef = useRef<HTMLElement | null>(null);
  const wave1Ref = useRef<SVGPathElement | null>(null);
  const wave2Ref = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    if (reducedMotion || !footerRef.current) return;
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const bgImg = footerRef.current?.querySelector<HTMLElement>('.v5-footer-art-img');
        if (bgImg) {
          gsap.fromTo(
            bgImg,
            { scale: 1.1, yPercent: -8 },
            {
              scale: 1.02,
              yPercent: 4,
              ease: 'none',
              scrollTrigger: {
                trigger: footerRef.current,
                start: 'top bottom',
                end: 'bottom bottom',
                scrub: 0.6,
              },
            },
          );
        }

        [wave1Ref.current, wave2Ref.current].forEach((path, i) => {
          if (!path || typeof path.getTotalLength !== 'function') return;
          const len = path.getTotalLength();
          if (len > 0) {
            gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
            gsap.to(path, {
              strokeDashoffset: 0,
              duration: 1.25,
              delay: i * 0.12,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: footerRef.current,
                start: 'top 86%',
                once: true,
              },
            });
          }
        });

        const cols = footerRef.current?.querySelectorAll('.v3-footer-grid > *');
        if (cols && cols.length > 0) {
          gsap.fromTo(
            cols,
            { y: 28, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.72,
              stagger: 0.11,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: '.v3-footer-grid',
                start: 'top 90%',
                once: true,
              },
            },
          );
        }

        const monument = footerRef.current?.querySelector<HTMLElement>('.v16-footer-monument');
        if (monument) {
          gsap.fromTo(
            monument,
            { yPercent: 42, opacity: 0.12 },
            {
              yPercent: 0,
              opacity: 0.92,
              ease: 'none',
              scrollTrigger: {
                trigger: footerRef.current,
                start: 'top 90%',
                end: 'bottom bottom',
                scrub: 0.55,
              },
            },
          );
        }
      });
    }, footerRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, [reducedMotion]);

  return (
    <footer ref={footerRef} className="v5-footer v11-sunset-footer v12-footer">
      {/* Warm dusk coastal & wheat horizon + self-drawing ivory-gold coastal wave echoing Hero udon strand */}
      <div className="v5-footer-art-wrap" aria-hidden="true">
        <img
          src={assetUrl('images/texture/footer-wheat-craft-art.jpg')}
          alt=""
          className="v5-footer-art-img"
          width={1440}
          height={810}
          loading="lazy"
          decoding="async"
        />
        <div className="v11-sunset-glow" />
        <svg
          className="v12-footer-wave-svg"
          viewBox="0 0 1440 120"
          fill="none"
          preserveAspectRatio="none"
        >
          <path
            ref={wave1Ref}
            d="M0 78 C 220 34, 480 96, 760 58 C 1020 24, 1240 82, 1440 46"
            stroke="#FFF3DA"
            strokeOpacity="0.34"
            strokeWidth="2"
          />
          <path
            ref={wave2Ref}
            d="M0 84 C 240 42, 500 102, 780 66 C 1040 32, 1260 88, 1440 52"
            stroke="#C39451"
            strokeOpacity="0.44"
            strokeWidth="1.2"
          />
        </svg>
        <div className="v11-footer-scrim v12-footer-scrim" />
      </div>

      <div className="container v3-footer-inner">
        <div className="v3-footer-grid">
          <div className="v3-footer-brand">
            <span className="v3-footer-eyebrow">KONSEP INDEPENDEN · SIMULASI</span>
            <h2 className="v5-footer-wordmark">Marugame Udon</h2>
            <p className="v3-footer-desc">
              Eksplorasi desain kuliner Jepang “Dari dapur ke meja” untuk portofolio. Harga,
              ketersediaan menu, promo, dan transaksi resmi mengikuti situs serta aplikasi resmi
              Marugame Udon Indonesia.
            </p>
            <a href={OFFICIAL_HOTLINE_HREF} className="btn btn-secondary btn-sm">
              <Phone size={15} aria-hidden="true" />
              <span>Hotline Resmi: {OFFICIAL_HOTLINE}</span>
            </a>
          </div>

          <div>
            <h3 className="footer-heading">Jelajah</h3>
            <ul className="footer-links">
              <li>
                <a href="#home">Kedai &amp; Dapur Terbuka</a>
              </li>
              <li>
                <a href="#featured-bowls">Sajian Unggulan</a>
              </li>
              <li>
                <a href="#build">Rakit Udon (Simulasi)</a>
              </li>
              <li>
                <a href="#menu">Menu &amp; Pencarian</a>
              </li>
              <li>
                <a href="#visit">Pilihan Outlet Jakarta</a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Kanal Resmi</h3>
            <ul className="footer-links">
              <li>
                <a href={OFFICIAL_LINKS.home} target="_blank" rel="noopener noreferrer">
                  <span>Situs Resmi</span>
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              </li>
              <li>
                <a href={OFFICIAL_LINKS.menus} target="_blank" rel="noopener noreferrer">
                  <span>Daftar Menu Resmi</span>
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              </li>
              <li>
                <a href={OFFICIAL_LINKS.promotions} target="_blank" rel="noopener noreferrer">
                  <span>Promosi Terkini</span>
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              </li>
              <li>
                <a href={OFFICIAL_LINKS.stores} target="_blank" rel="noopener noreferrer">
                  <span>Cari Outlet Seluruh Indonesia</span>
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              </li>
              <li>
                <a href={OFFICIAL_LINKS.app} target="_blank" rel="noopener noreferrer">
                  <span>Aplikasi &amp; PoinMU</span>
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              </li>
              <li>
                <a href={OFFICIAL_LINKS.about} target="_blank" rel="noopener noreferrer">
                  <span>Tentang Marugame</span>
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="footer-disclaimer">
            Konsep independen · simulasi lokal untuk portofolio. Bukan situs resmi Marugame Udon.
          </div>
          <span>
            Sumber subset menu: marugameudon.co.id (verifikasi {DATASET_META.verifiedDate}) ·
            Seluruh fotografi bersifat ilustrasi konseptual
          </span>
        </div>
      </div>

      {/* GoMore Architectural Edge-to-Edge Monument Wordmark */}
      <div className="v16-footer-monument-wrap" aria-hidden="true">
        <span className="v16-footer-monument">MARUGAME UDON</span>
      </div>
    </footer>
  );
}
