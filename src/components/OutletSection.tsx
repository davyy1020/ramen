import { useMemo, useState } from 'react';
import { ExternalLink, MapPin } from 'lucide-react';
import { OFFICIAL_LINKS } from '../data/menu';
import {
  OUTLET_AREAS,
  VERIFIED_OUTLETS,
  type OutletAreaFilter,
} from '../data/outlets';

export function OutletSection() {
  const [selectedArea, setSelectedArea] = useState<OutletAreaFilter>('Semua');

  const filteredOutlets = useMemo(() => {
    if (selectedArea === 'Semua') return VERIFIED_OUTLETS;
    return VERIFIED_OUTLETS.filter((o) => o.area === selectedArea);
  }, [selectedArea]);

  return (
    <section id="visit" className="section craft-section" aria-labelledby="visit-heading">
      <div className="container">
        <div className="visit-banner">
          <div>
            <span className="eyebrow">Kunjungi Outlet</span>
            <h2 id="visit-heading" className="section-title">
              Temukan Marugame terdekat.
            </h2>
            <p className="section-lead">
              Berikut beberapa contoh lokasi outlet terverifikasi di Jakarta. Untuk daftar
              lengkap seluruh Indonesia dan jam operasional terkini, periksa halaman locator
              resmi.
            </p>
          </div>
          <a
            href={OFFICIAL_LINKS.stores}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
          >
            <span>Lihat semua outlet resmi</span>
            <ExternalLink size={16} aria-hidden="true" />
          </a>
        </div>

        <div className="visit-grid">
          <div className="visit-visual">
            <img
              src="/images/craft/outlet-atmosphere.jpg"
              alt="Ilustrasi konseptual suasana interior restoran udon Jepang dengan meja kayu hangat dan dapur terbuka"
              loading="lazy"
              decoding="async"
              width={960}
              height={600}
            />
            <div className="visit-visual-caption">
              <span>Ilustrasi suasana interior konseptual (bukan foto outlet resmi)</span>
              <span>Data lokasi: 24 Des 2026</span>
            </div>
          </div>

          <div>
            <div className="filter-pills" role="group" aria-label="Filter wilayah outlet">
              {OUTLET_AREAS.map((area) => {
                const isActive = selectedArea === area;
                return (
                  <button
                    key={area}
                    type="button"
                    className={`filter-pill${isActive ? ' is-active' : ''}`}
                    aria-pressed={isActive}
                    onClick={() => setSelectedArea(area)}
                  >
                    {area}
                  </button>
                );
              })}
            </div>

            <div className="outlet-list">
              {filteredOutlets.map((outlet) => (
                <article key={outlet.id} className="outlet-card">
                  <span className="outlet-area-tag">{outlet.area}</span>
                  <h3 className="outlet-name">{outlet.name}</h3>
                  <p className="outlet-addr">{outlet.address}</p>
                  <a
                    href={outlet.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-ghost btn-sm"
                    style={{ alignSelf: 'flex-start', paddingInline: 0 }}
                  >
                    <MapPin size={15} aria-hidden="true" />
                    <span>Cek detail di locator resmi</span>
                    <ExternalLink size={14} aria-hidden="true" />
                  </a>
                </article>
              ))}
            </div>

            <div style={{ marginTop: 22 }}>
              <a
                href={OFFICIAL_LINKS.stores}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                <span>Lihat semua outlet resmi</span>
                <ExternalLink size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
