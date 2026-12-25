import { ExternalLink, Phone } from 'lucide-react';
import { DATASET_META, OFFICIAL_LINKS } from '../data/menu';
import { OFFICIAL_HOTLINE, OFFICIAL_HOTLINE_HREF } from '../data/outlets';
import { assetUrl } from '../utils/assetUrl';

export function Footer() {
  return (
    <footer className="v5-footer v11-sunset-footer">
      {/* Original Japanese sunset udon restaurant panorama + swaying blank noren curtains */}
      <div className="v5-footer-art-wrap" aria-hidden="true">
        <img
          src={assetUrl('images/texture/footer-wheat-craft-art.jpg')}
          alt=""
          className="v5-footer-art-img"
          loading="lazy"
          decoding="async"
        />
        <div className="v11-sunset-glow" />
        {/* Architectural wooden eave & blank indigo/vermilion noren curtains silhouette */}
        <svg
          className="v11-footer-noren-svg"
          viewBox="0 0 1440 220"
          fill="none"
          preserveAspectRatio="xMidYMax slice"
        >
          <rect x="0" y="0" width="1440" height="10" fill="#2B1810" fillOpacity="0.7" />
          <g className="v11-noren-panels" opacity="0.82">
            <rect x="860" y="10" width="112" height="104" rx="2" fill="#183665" />
            <rect x="980" y="10" width="112" height="104" rx="2" fill="#B71926" />
            <rect x="1100" y="10" width="112" height="104" rx="2" fill="#183665" />
            <rect x="1220" y="10" width="112" height="104" rx="2" fill="#B71926" />
          </g>
        </svg>
        <div className="v11-footer-scrim" />
      </div>

      <div className="container v3-footer-inner">
        <div className="v3-footer-grid">
          <div className="v3-footer-brand">
            <span className="v3-footer-eyebrow">UNOFFICIAL EDITORIAL CONCEPT</span>
            <h2 className="v5-footer-wordmark">Marugame Udon</h2>
            <p className="v3-footer-desc">
              Eksplorasi desain kuliner Jepang dan meja rakit udon interaktif untuk
              portofolio. Harga, ketersediaan menu, promo, dan transaksi resmi mengikuti
              situs serta aplikasi resmi Marugame Udon Indonesia.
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
                <a href="#home">Beranda</a>
              </li>
              <li>
                <a href="#build">Rakit Udon (Demo)</a>
              </li>
              <li>
                <a href="#menu">Menu &amp; Katalog</a>
              </li>
              <li>
                <a href="#craft">Kisah Hidangan</a>
              </li>
              <li>
                <a href="#visit">Outlet Jakarta</a>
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
                  <span>Daftar Menu Lengkap</span>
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
                  <span>Pencarian Outlet</span>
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
            Konsep redesign independen untuk portofolio. Bukan situs resmi Marugame Udon.
          </div>
          <span>
            Subset data diverifikasi: {DATASET_META.verifiedDate} · Visual bersifat
            konseptual
          </span>
        </div>
      </div>
    </footer>
  );
}
