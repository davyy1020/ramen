import { ExternalLink } from 'lucide-react';
import { OFFICIAL_LINKS } from '../data/menu';

export function PromotionsAndApp() {
  return (
    <section
      id="promotions"
      className="v5-promo-strip"
      aria-label="Promosi resmi dan aplikasi PoinMU"
    >
      <div className="container v5-promo-grid">
        <div className="v5-promo-block">
          <span className="eyebrow">PROMOSI RESMI</span>
          <h2 className="v5-promo-title">Promo terkini di kanal resmi.</h2>
          <p className="v5-promo-desc">
            Penawaran musiman dan syarat ketentuan mengikuti masing-masing outlet. Periksa
            halaman promosi resmi untuk informasi terbaru.
          </p>
          <a
            href={OFFICIAL_LINKS.promotions}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-editorial-outline btn-sm"
          >
            <span>Lihat promo terkini</span>
            <ExternalLink size={15} aria-hidden="true" />
          </a>
        </div>

        <div id="membership" className="v5-promo-block v5-promo-block--app">
          <span className="eyebrow">APLIKASI &amp; POINMU</span>
          <h2 className="v5-promo-title">Kumpulkan PoinMU &amp; kupon aplikasi.</h2>
          <p className="v5-promo-desc">
            Akses program loyalitas PoinMU, kupon eksklusif, daftar harga resmi per outlet,
            serta pemesanan melalui aplikasi resmi Marugame Udon Indonesia.
          </p>
          <a
            href={OFFICIAL_LINKS.app}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary btn-sm"
          >
            <span>Buka halaman aplikasi resmi</span>
            <ExternalLink size={15} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
