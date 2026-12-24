import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { assetUrl } from '../utils/assetUrl';

if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
  gsap.registerPlugin(ScrollTrigger);
}

interface CraftStoryProps {
  reducedMotion: boolean;
}

const CRAFT_CHAPTERS = [
  {
    step: '01',
    kanji: '麺',
    label: 'Udon Buatan Tangan',
    title: 'Adonan segar, tekstur kenyal',
    description:
      'Terinspirasi dari tradisi udon buatan tangan yang diolah segar untuk menghasilkan helai tebal, lembut, dan kenyal saat disajikan hangat.',
    imagePath: assetUrl('images/craft/handmade-udon.jpg'),
    imageAlt:
      'Ilustrasi konseptual tangan juru masak memotong adonan udon segar di atas meja kayu',
  },
  {
    step: '02',
    kanji: '汁',
    label: 'Kuah Dashi & Kari',
    title: 'Aroma hangat yang memeluk',
    description:
      'Dari kake dashi bening yang gurih bersih, kari Jepang yang pekat beraroma rempah, hingga kaldu ayam baitan yang menghangatkan.',
    imagePath: assetUrl('images/hero/niku-udon-concept.png'),
    imageAlt:
      'Ilustrasi konseptual mangkuk udon berkuah dashi hangat dengan uap lembut',
  },
  {
    step: '03',
    kanji: '天',
    label: 'Pendamping Tempura',
    title: 'Renyah di sisi mangkuk',
    description:
      'Lengkapi semangkuk udon dengan tempura goreng renyah seperti Ebi Tempura, Chicken Katsu, Kakiage, Nori Tempura, dan Chikuwa.',
    imagePath: assetUrl('images/ingredients/ingredient-atlas-concept.png'),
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
        const items = gsap.utils.toArray<HTMLElement>('.v3-story-chapter');
        gsap.fromTo(
          items,
          { y: 30, opacity: 0.15 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.14,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 78%',
              once: true,
            },
          },
        );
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
      className="v3-story-section"
      aria-labelledby="craft-heading"
    >
      <div className="container">
        <header className="v3-editorial-header">
          <span className="eyebrow">KISAH HIDANGAN</span>
          <h2 id="craft-heading" className="v3-display-h2">
            Dari adonan ke mangkuk.
          </h2>
          <p className="v3-editorial-lead">
            Kesederhanaan dapur udon Jepang: tiga elemen utama yang selalu diracik untuk
            dinikmati selagi hangat.
          </p>
        </header>

        <div className="v3-story-grid">
          {CRAFT_CHAPTERS.map((chapter) => (
            <article key={chapter.step} className="v3-story-chapter">
              <div className="v3-story-frame">
                <img
                  src={chapter.imagePath}
                  alt={chapter.imageAlt}
                  loading="lazy"
                  decoding="async"
                  width={800}
                  height={600}
                />
                <span className="v3-story-kanji" aria-hidden="true">
                  {chapter.kanji}
                </span>
              </div>
              <div className="v3-story-copy">
                <span className="v3-story-step">
                  {chapter.step} · {chapter.label}
                </span>
                <h3 className="v3-story-title">{chapter.title}</h3>
                <p className="v3-story-desc">{chapter.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
