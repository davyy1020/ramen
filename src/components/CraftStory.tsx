import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
  gsap.registerPlugin(ScrollTrigger);
}

interface CraftStoryProps {
  reducedMotion: boolean;
}

const CRAFT_CHAPTERS = [
  {
    step: '01 · Udon Buatan Tangan',
    title: 'Adonan segar, tekstur kenyal',
    description:
      'Terinspirasi dari tradisi udon buatan tangan yang diolah segar setiap hari untuk menghasilkan helai tebal, lembut, dan kenyal saat disajikan hangat.',
    imagePath: '/images/craft/handmade-udon.jpg',
    imageAlt:
      'Ilustrasi konseptual tangan juru masak memotong adonan udon segar di atas meja kayu',
  },
  {
    step: '02 · Kuah Dashi & Kari',
    title: 'Aroma hangat yang memeluk',
    description:
      'Pilihan kuah kake dashi yang ringan dan bersih, kari Jepang yang pekat beraroma, hingga kaldu ayam baitan yang gurih dan menghangatkan.',
    imagePath: '/images/hero/niku-udon-concept.png',
    imageAlt:
      'Ilustrasi konseptual mangkuk udon berkuah dashi hangat dengan uap tipis',
  },
  {
    step: '03 · Pendamping Tempura',
    title: 'Renyah di sisi mangkuk',
    description:
      'Lengkapi semangkuk udon dengan pendamping tempura goreng renyah seperti Ebi Tempura, Chicken Katsu, Kakiage, Nori Tempura, dan Chikuwa.',
    imagePath: '/images/ingredients/ingredient-atlas-concept.png',
    imageAlt:
      'Ilustrasi konseptual ragam komponen udon, ebi tempura, dan chicken katsu',
  },
];

export function CraftStory({ reducedMotion }: CraftStoryProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const cards = gsap.utils.toArray<HTMLElement>('.craft-card');
        gsap.fromTo(
          cards,
          { y: 26, opacity: 0.2 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.12,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 80%',
              once: true,
            },
          },
        );
      });

      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const mediaImages = gsap.utils.toArray<HTMLElement>('.craft-media img');
        mediaImages.forEach((img) => {
          gsap.fromTo(
            img,
            { scale: 1.06, yPercent: -2 },
            {
              scale: 1,
              yPercent: 2,
              ease: 'none',
              scrollTrigger: {
                trigger: img.closest('.craft-card'),
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.5,
              },
            },
          );
        });
      });
    }, sectionRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, [reducedMotion]);

  return (
    <section
      id="craft"
      ref={sectionRef}
      className="section craft-section"
      aria-labelledby="craft-heading"
    >
      <div className="container">
        <div className="section-header">
          <span className="eyebrow">Kisah Hidangan</span>
          <h2 id="craft-heading" className="section-title">
            Dari adonan ke mangkuk.
          </h2>
          <p className="section-lead">
            Kenali harmoni udon, kuah hangat, dan pendamping tempura favoritmu dalam
            pengalaman makan khas Jepang yang bersahaja.
          </p>
        </div>

        <div className="craft-grid">
          {CRAFT_CHAPTERS.map((chapter) => (
            <article key={chapter.step} className="craft-card">
              <div className="craft-media">
                <img
                  src={chapter.imagePath}
                  alt={chapter.imageAlt}
                  loading="lazy"
                  decoding="async"
                  width={800}
                  height={600}
                />
              </div>
              <div className="craft-body">
                <span className="craft-step">{chapter.step}</span>
                <h3 className="craft-title">{chapter.title}</h3>
                <p className="craft-desc">{chapter.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
