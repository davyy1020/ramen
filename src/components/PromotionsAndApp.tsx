import { ExternalLink, Gift, Smartphone } from 'lucide-react';
import { OFFICIAL_LINKS } from '../data/menu';

export function PromotionsAndApp() {
  return (
    <section
      id="promotions"
      className="section"
      aria-label="Promosi resmi dan keanggotaan PoinMU"
    >
      <div className="container promo-app-grid">
        {/* Promotions */}
        <article className="editorial-panel editorial-panel-light">
          <div>
            <span className="eyebrow">
              <Gift size={14} aria-hidden="true" />
              <span>Promosi Resmi</span>
            </span>
            <h2 className="section-title">Promo terkini langsung dari kanal resmi.</h2>
            <p className="section-lead">
              Penawaran musiman, paket hemat, dan syarat ketentuan dapat berubah
              sewaktu-waktu mengikuti masing-masing outlet. Kunjungi halaman promosi resmi
              Marugame Udon Indonesia untuk informasi yang paling akurat.
            </p>
          </div>

          <div>
            <a
              href={OFFICIAL_LINKS.promotions}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              <span>Lihat promo terkini</span>
              <ExternalLink size={16} aria-hidden="true" />
            </a>
          </div>
        </article>

        {/* Membership PoinMU */}
        <article id="membership" className="editorial-panel editorial-panel-red">
          <div>
            <span className="eyebrow">
              <Smartphone size={14} aria-hidden="true" />
              <span>Aplikasi &amp; PoinMU</span>
            </span>
            <h2 className="section-title">Kumpulkan PoinMU.</h2>
            <p className="section-lead">
              Jelajahi program loyalitas PoinMU, kupon eksklusif aplikasi, serta fitur
              pemesanan resmi melalui aplikasi Marugame Udon Indonesia.
            </p>
            <ul className="benefit-list" style={{ marginTop: 16 }}>
              <li>Kumpulkan dan tukarkan PoinMU sesuai ketentuan resmi.</li>
              <li>Akses kupon khusus pengguna aplikasi.</li>
              <li>Cek harga menu dan pemesanan langsung di kanal resmi.</li>
            </ul>
          </div>

          <div>
            <a
              href={OFFICIAL_LINKS.app}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
            >
              <span>Buka halaman aplikasi resmi</span>
              <ExternalLink size={16} aria-hidden="true" />
            </a>
          </div>
        </article>
      </div>
    </section>
  );
}
