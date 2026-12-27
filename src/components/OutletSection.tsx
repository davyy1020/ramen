import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ExternalLink, MapPin } from 'lucide-react';
import { OFFICIAL_LINKS } from '../data/menu';
import {
  OUTLET_AREAS,
  VERIFIED_OUTLETS,
  type OutletAreaFilter,
} from '../data/outlets';
import { assetUrl } from '../utils/assetUrl';

if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
  gsap.registerPlugin(ScrollTrigger);
}

interface OutletSectionProps {
  reducedMotion?: boolean;
}

export function OutletSection({ reducedMotion = false }: OutletSectionProps) {
  const [selectedArea, setSelectedArea] = useState<OutletAreaFilter>('Semua');
  const sectionRef = useRef<HTMLElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const prevAreaRef = useRef<OutletAreaFilter>(selectedArea);

  const filteredOutlets = useMemo(() => {
    if (selectedArea === 'Semua') return VERIFIED_OUTLETS;
    return VERIFIED_OUTLETS.filter((o) => o.area === selectedArea);
  }, [selectedArea]);

  // V15 ScrollTrigger split reveal: staggered lacquer panel + curtain-reveal parallax kitchen visual
  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const panelParts = sectionRef.current?.querySelectorAll(
          '.v3-visit-eyebrow, .v3-visit-title, .v3-visit-lead, .v12-visit-primary-cta, .v12-jakarta-subhead',
        );
        if (panelParts && panelParts.length > 0) {
          gsap.fromTo(
            panelParts,
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.68,
              stagger: 0.075,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: '.v3-visit-panel',
                start: 'top 82%',
                once: true,
              },
            },
          );
        }

        const outletRows = listRef.current?.querySelectorAll('.v3-outlet-row');
        if (outletRows && outletRows.length > 0) {
          gsap.fromTo(
            outletRows,
            { x: -18, opacity: 0 },
            {
              x: 0,
              opacity: 1,
              duration: 0.56,
              stagger: 0.07,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: listRef.current,
                start: 'top 96%',
                once: true,
              },
            },
          );
        }

        const mediaBox = sectionRef.current?.querySelector<HTMLElement>('.v3-visit-media');
        const mediaImg = sectionRef.current?.querySelector<HTMLElement>('.v3-visit-media img');
        if (mediaBox) {
          gsap.fromTo(
            mediaBox,
            { clipPath: 'inset(0% 0% 0% 14%)' },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              duration: 0.95,
              ease: 'power3.out',
              clearProps: 'clipPath',
              scrollTrigger: {
                trigger: mediaBox,
                start: 'top 84%',
                once: true,
              },
            },
          );
        }
        if (mediaImg) {
          gsap.fromTo(
            mediaImg,
            { scale: 1.15, yPercent: -6 },
            {
              scale: 1.02,
              yPercent: 6,
              ease: 'none',
              scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.6,
              },
            },
          );
        }
      });
    }, sectionRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, [reducedMotion]);

  // Smooth cascade when user switches Jakarta area pills
  useEffect(() => {
    if (prevAreaRef.current === selectedArea) return;
    prevAreaRef.current = selectedArea;
    if (reducedMotion || !listRef.current) return;
    const rows = listRef.current.querySelectorAll('.v3-outlet-row');
    if (rows.length === 0) return;
    const tween = gsap.fromTo(
      rows,
      { y: 12, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.36, stagger: 0.05, ease: 'power2.out', clearProps: 'transform,opacity' },
    );
    return () => {
      tween.kill();
    };
  }, [selectedArea, reducedMotion]);

  return (
    <section id="visit" ref={sectionRef} className="v3-visit-section" aria-labelledby="visit-heading">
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

            <div ref={listRef} className="v3-outlet-list">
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
