import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
  gsap.registerPlugin(ScrollTrigger);
}

interface ManifestoScrubProps {
  reducedMotion: boolean;
}

const MANIFESTO_TEXT =
  'Kami tidak sekadar menyajikan mi. Kami menjaga ketulusan adonan segar, hangatnya kuah dashi, dan kerenyahan tempura — dari dapur terbuka, langsung ke mejamu.';

const MANIFESTO_WORDS = MANIFESTO_TEXT.split(' ');

export function ManifestoScrub({ reducedMotion }: ManifestoScrubProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const words = gsap.utils.toArray<HTMLElement>('.v16-word');
        if (words.length === 0) return;

        gsap.fromTo(
          words,
          { opacity: 0.16, y: 6 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.04,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 76%',
              end: 'bottom 58%',
              scrub: true,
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
      ref={sectionRef}
      className="v16-manifesto"
      data-testid="v16-manifesto"
      aria-label="Filosofi dapur Sanuki"
    >
      <div className="container v16-manifesto-inner">
        <span className="v16-manifesto-eyebrow">FILOSOFI DAPUR · SANUKI</span>
        <blockquote className="v16-manifesto-quote">
          {MANIFESTO_WORDS.map((word, idx) => (
            <span
              key={`${word}-${idx}`}
              className="v16-word"
              style={reducedMotion ? { opacity: 1, transform: 'none' } : undefined}
            >
              {word}
              {idx < MANIFESTO_WORDS.length - 1 ? ' ' : ''}
            </span>
          ))}
        </blockquote>
        <span className="v16-manifesto-caption">
          MARUGAME UDON INDONESIA · KONSEP INDEPENDEN
        </span>
      </div>
    </section>
  );
}
