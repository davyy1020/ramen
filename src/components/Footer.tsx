import { ExternalLink, Phone } from 'lucide-react';
import { DATASET_META, OFFICIAL_LINKS } from '../data/menu';
import { OFFICIAL_HOTLINE, OFFICIAL_HOTLINE_HREF } from '../data/outlets';

export function Footer() {
  return (
    <footer className="site-footer">
      {/* Original minimalist ceramic rim & looping udon line motif */}
      <svg
        className="footer-motif"
        viewBox="0 0 320 220"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M20 130C20 185 82 212 160 212C238 212 300 185 300 130H20Z"
          stroke="#FFF9F0"
          strokeWidth="3"
        />
        <path
          d="M72 20C96 58 68 88 94 126M126 12C150 52 122 86 148 126M180 12C204 52 176 86 202 126M234 20C258 58 230 88 256 126"
          stroke="#B51E23"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>

      <div className="container">
        <div className="footer-grid">
          <div>
            <h2 className="footer-heading" style={{ fontSize: '1.45rem' }}>
              Marugame Udon Indonesia
            </h2>
            <p
              style={{
                margin: '0 0 16px',
                maxWidth: '46ch',
                fontSize: '0.9rem',
                color: 'rgba(255, 249, 240, 0.8)',
              }}
            >
              Prototipe eksplorasi desain editorial dan studio rakit udon interaktif.
              Seluruh informasi resmi, harga, ketersediaan menu, promo, dan transaksi
              mengikuti situs serta aplikasi resmi Marugame Udon Indonesia.
            </p>
            <a
              href={OFFICIAL_HOTLINE_HREF}
              className="btn btn-secondary btn-sm"
              style={{ display: 'inline-flex' }}
            >
              <Phone size={15} aria-hidden="true" />
              <span>Hotline Resmi: {OFFICIAL_HOTLINE}</span>
            </a>
          </div>

          <div>
            <h3 className="footer-heading">Jelajah Halaman</h3>
            <ul className="footer-links">
              <li>
                <a href="#home">Beranda</a>
              </li>
              <li>
                <a href="#craft">Kisah Hidangan</a>
              </li>
              <li>
                <a href="#build">Rakit Udon (Demo)</a>
              </li>
              <li>
                <a href="#menu">Katalog Menu</a>
              </li>
              <li>
                <a href="#visit">Outlet Terverifikasi</a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Tautan Resmi Marugame</h3>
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
