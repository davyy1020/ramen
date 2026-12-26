import { ExternalLink, Phone } from 'lucide-react';
import { DATASET_META, OFFICIAL_LINKS } from '../data/menu';
import { OFFICIAL_HOTLINE, OFFICIAL_HOTLINE_HREF } from '../data/outlets';
import { assetUrl } from '../utils/assetUrl';

export function Footer() {
  return (
    <footer className="v5-footer v11-sunset-footer v12-footer">
      {/* Warm dusk coastal & wheat horizon + subtle single ivory-gold coastal wave echoing Hero udon strand */}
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
        {/* Single delicate ivory-gold coastal wave echoing "Dari dapur ke meja" udon strand */}
        <svg
          className="v12-footer-wave-svg"
          viewBox="0 0 1440 120"
          fill="none"
          preserveAspectRatio="none"
        >
          <path
            d="M0 78 C 220 34, 480 96, 760 58 C 1020 24, 1240 82, 1440 46"
            stroke="#FFF3DA"
            strokeOpacity="0.32"
            strokeWidth="2"
          />
          <path
            d="M0 84 C 240 42, 500 102, 780 66 C 1040 32, 1260 88, 1440 52"
            stroke="#C39451"
            strokeOpacity="0.4"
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
                <a href="#home">Beranda</a>
              </li>
              <li>
                <a href="#build">Rakit Udon (Simulasi)</a>
              </li>
              <li>
                <a href="#menu">Menu &amp; Pencarian</a>
              </li>
              <li>
                <a href="#craft">Kisah Dapur</a>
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
    </footer>
  );
}
