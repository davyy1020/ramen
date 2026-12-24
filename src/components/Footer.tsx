import { ExternalLink, Phone } from 'lucide-react';
import { DATASET_META, OFFICIAL_LINKS } from '../data/menu';
import { OFFICIAL_HOTLINE, OFFICIAL_HOTLINE_HREF } from '../data/outlets';

export function Footer() {
  return (
    <footer className="v3-footer">
      {/* Original minimalist Japanese editorial sun-disc & sweeping udon-stroke artwork */}
      <svg
        className="v3-footer-art"
        viewBox="0 0 1200 280"
        fill="none"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden="true"
      >
        <circle cx="980" cy="185" r="120" fill="#B51E23" opacity="0.22" />
        <path
          d="M-40 245 C 210 190, 420 265, 680 215 C 880 175, 1040 230, 1240 195"
          stroke="#F4E9D5"
          strokeOpacity="0.14"
          strokeWidth="2.5"
        />
        <path
          d="M-40 265 C 230 215, 450 280, 710 235 C 910 200, 1060 250, 1240 220"
          stroke="#B51E23"
          strokeOpacity="0.4"
          strokeWidth="2"
        />
      </svg>

      <div className="container v3-footer-inner">
        <div className="v3-footer-grid">
          <div className="v3-footer-brand">
            <span className="v3-footer-eyebrow">UNOFFICIAL EDITORIAL REDESIGN CONCEPT</span>
            <h2 className="v3-footer-wordmark">Marugame Udon</h2>
            <p className="v3-footer-desc">
              Eksplorasi desain editorial Jepang dan meja rakit udon interaktif untuk
              portofolio. Seluruh harga, ketersediaan menu, promo, dan pemesanan resmi
              mengikuti situs serta aplikasi resmi Marugame Udon Indonesia.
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
                <a href="#visit">Outlet Terverifikasi</a>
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
            Subset data menu diverifikasi: {DATASET_META.verifiedDate} · Visual bersifat
            konseptual
          </span>
        </div>
      </div>
    </footer>
  );
}
