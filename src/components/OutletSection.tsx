import { useMemo, useState } from 'react';
import { ExternalLink, MapPin } from 'lucide-react';
import { OFFICIAL_LINKS } from '../data/menu';
import {
  OUTLET_AREAS,
  VERIFIED_OUTLETS,
  type OutletAreaFilter,
} from '../data/outlets';
import { assetUrl } from '../utils/assetUrl';

export function OutletSection() {
  const [selectedArea, setSelectedArea] = useState<OutletAreaFilter>('Semua');

  const filteredOutlets = useMemo(() => {
    if (selectedArea === 'Semua') return VERIFIED_OUTLETS;
    return VERIFIED_OUTLETS.filter((o) => o.area === selectedArea);
  }, [selectedArea]);

  return (
    <section id="visit" className="v3-visit-section" aria-labelledby="visit-heading">
      <div className="v3-visit-split">
        {/* Left Dark Lacquer Editorial Column */}
        <div className="v3-visit-panel">
          <div className="v3-visit-panel-inner">
            <span className="v3-visit-eyebrow">KUNJUNGI OUTLET</span>
            <h2 id="visit-heading" className="v3-visit-title">
              Cari outlet terdekat.
            </h2>
            <p className="v3-visit-lead">
              Periksa halaman locator resmi untuk mencari seluruh cabang Marugame Udon di
              Indonesia beserta jam operasional terkini.
            </p>

            {/* Primary nationwide CTA placed prominently BEFORE Jakarta examples */}
            <div className="v12-visit-primary-cta">
              <a
                href={OFFICIAL_LINKS.stores}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
                data-testid="outlet-nationwide-cta"
              >
                <MapPin size={16} aria-hidden="true" />
                <span>Cari outlet di seluruh Indonesia</span>
                <ExternalLink size={15} aria-hidden="true" />
              </a>
            </div>

            <div className="v12-jakarta-subhead">
              <h3 className="v12-jakarta-title">Pilihan outlet di Jakarta</h3>
              <div className="v3-visit-filters" role="group" aria-label="Filter wilayah outlet Jakarta">
                {OUTLET_AREAS.map((area) => {
                  const isActive = selectedArea === area;
                  return (
                    <button
                      key={area}
                      type="button"
                      className={`v3-visit-pill${isActive ? ' is-active' : ''}`}
                      aria-pressed={isActive}
                      onClick={() => setSelectedArea(area)}
                    >
                      {area}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="v3-outlet-list">
              {filteredOutlets.map((outlet) => (
                <article key={outlet.id} className="v3-outlet-row">
                  <div>
                    <span className="v3-outlet-area">{outlet.area}</span>
                    <h4 className="v3-outlet-name">{outlet.name}</h4>
                    <p className="v3-outlet-addr">{outlet.address}</p>
                  </div>
                  <a
                    href={outlet.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="v3-outlet-link"
                    aria-label={`Buka halaman pencarian outlet resmi untuk ${outlet.name}`}
                  >
                    <span>Locator resmi</span>
                    <ExternalLink size={13} aria-hidden="true" />
                  </a>
                </article>
              ))}
            </div>
          </div>
        </div>

        {/* Right Full-Bleed Atmospheric Restaurant Visual */}
        <div className="v3-visit-media">
          <img
            src={assetUrl('images/craft/outlet-atmosphere.jpg')}
            alt="Ilustrasi konseptual suasana interior dapur terbuka restoran udon Jepang"
            loading="lazy"
            decoding="async"
            width={1200}
            height={800}
          />
          <span className="v3-visit-media-note">
            Ilustrasi suasana interior konseptual · Bukan foto cabang resmi
          </span>
        </div>
      </div>
    </section>
  );
}
