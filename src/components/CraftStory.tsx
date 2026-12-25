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
    step: '01 · ADONAN SEGAR',
    title: 'Diolah segar setiap hari, kenyal di setiap suapan.',
    description:
      'Terinspirasi dari tradisi udon buatan tangan Sanuki: adonan gandum yang diuleni dan dipotong tebal menghasilkan tekstur lembut di luar, kenyal di dalam saat disantap hangat.',
    imagePath: assetUrl('images/craft/handmade-udon.jpg'),
    imageAlt:
      'Ilustrasi konseptual tangan juru masak memotong adonan udon segar di atas meja kayu',
  },
  {
    step: '02 · KUAH HANGAT',
    title: 'Dashi bening, kari rempah, hingga kaldu ayam.',
    description:
      'Setiap mangkuk berpijak pada karakter kuah yang jelas: kake dashi yang ringan dan bersih, kari Jepang yang pekat aromatik, serta tori baitan yang gurih menghangatkan.',
    imagePath: assetUrl('images/hero/niku-udon-concept.png'),
    imageAlt:
      'Ilustrasi konseptual semangkuk udon berkuah dashi hangat dengan uap lembut',
  },
  {
    step: '03 · PENDAMPING TEMPURA',
    title: 'Kontras renyah di sisi mangkuk.',
    description:
      'Ebi Tempura, Chicken Katsu, Kakiage, Nori Tempura, dan Chikuwa menghadirkan tekstur renyah keemasan yang melengkapi kelembutan mie udon.',
    imagePath: assetUrl('images/craft/crispy-tempura-editorial.jpg'),
    imageAlt:
      'Ilustrasi konseptual aneka tempura renyah keemasan termasuk Ebi Tempura, Kakiage, dan Chicken Katsu di atas piring keramik gelap',
  },
];

export function CraftStory({ reducedMotion }: CraftStoryProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const rows = gsap.utils.toArray<HTMLElement>('.v5-story-row');
        rows.forEach((row) => {
          gsap.fromTo(
            row,
            { y: 26, opacity: 0.18 },
            {
              y: 0,
              opacity: 1,
              duration: 0.65,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: row,
                start: 'top 84%',
                once: true,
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
      className="v5-story-section"
      aria-labelledby="craft-heading"
    >
      <div className="container">
        <header className="v3-editorial-header">
          <span className="eyebrow">KISAH HIDANGAN</span>
          <h2 id="craft-heading" className="v3-display-h2">
            Dari adonan ke mangkuk.
          </h2>
          <p className="v3-editorial-lead">
            Kesederhanaan dapur udon Jepang — tiga elemen yang diracik untuk dinikmati
            selagi hangat. Seluruh fotografi di bawah bersifat ilustrasi konseptual.
          </p>
        </header>

        <div className="v5-story-flow">
          {CRAFT_CHAPTERS.map((chapter, idx) => (
            <article
              key={chapter.step}
              className={`v5-story-row${idx % 2 === 1 ? ' is-reversed' : ''}`}
            >
              <div className="v5-story-media">
                <img
                  src={chapter.imagePath}
                  alt={chapter.imageAlt}
                  loading="lazy"
                  decoding="async"
                  width={960}
                  height={640}
                />
              </div>
              <div className="v5-story-copy">
                <span className="v3-story-step">{chapter.step}</span>
                <h3 className="v5-story-title">{chapter.title}</h3>
                <p className="v5-story-desc">{chapter.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
