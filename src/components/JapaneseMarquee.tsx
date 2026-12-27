import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
  gsap.registerPlugin(ScrollTrigger);
}

interface JapaneseMarqueeProps {
  items: readonly string[];
  variant?: 'lacquer' | 'washi';
  reverse?: boolean;
  reducedMotion: boolean;
}

/**
 * V15 Editorial Japanese Culinary Marquee Ribbon:
 * - Breaks section monotony between Builder -> Menu -> Craft Story.
 * - Smoothly reacts to scroll velocity & direction via GSAP timeScale while remaining
 *   accessible (aria-hidden decorative band) and completely paused under reduced motion.
 */
export function JapaneseMarquee({
  items,
  variant = 'lacquer',
  reverse = false,
  reducedMotion,
}: JapaneseMarqueeProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const wrapEl = wrapRef.current;
    const trackEl = trackRef.current;
    if (reducedMotion || !wrapEl || !trackEl || typeof window.matchMedia !== 'function') {
      return;
    }

    const baseDir = reverse ? -1 : 1;
    let speedResetTween: gsap.core.Tween | null = null;

    const loopTween = gsap.fromTo(
      trackEl,
      { xPercent: reverse ? -50 : 0 },
      {
        xPercent: reverse ? 0 : -50,
        duration: 28,
        ease: 'none',
        repeat: -1,
      },
    );

    // Pause automatically when off-screen for lean CPU/GPU usage
    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          const vis = entries[0]?.isIntersecting ?? true;
          if (vis) loopTween.play();
          else loopTween.pause();
        },
        { threshold: 0.01 },
      );
      io.observe(wrapEl);
    }

    // Velocity surge synchronized with user scroll speed
    const st = ScrollTrigger.create({
      trigger: wrapEl,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => {
        const vel = self.getVelocity();
        const boost = Math.max(-2.6, Math.min(2.6, vel / 900));
        const targetScale = Math.max(0.45, Math.min(3.2, 1 + Math.abs(boost) * 1.15));
        const signed = (vel < -40 ? -1 : 1) * baseDir;

        if (speedResetTween) speedResetTween.kill();
        loopTween.timeScale(targetScale * signed);
        speedResetTween = gsap.to(loopTween, {
          timeScale: 1,
          duration: 0.75,
          ease: 'power2.out',
          overwrite: true,
        });
      },
    });

    return () => {
      if (speedResetTween) speedResetTween.kill();
      st.kill();
      io?.disconnect();
      loopTween.kill();
    };
  }, [reducedMotion, reverse]);

  const phraseBlock = (keyPrefix: string) => (
    <div className="v15-marquee-group" key={keyPrefix}>
      {items.map((text, idx) => (
        <span className="v15-marquee-item" key={`${keyPrefix}-${idx}`}>
          <span>{text}</span>
          <span className="v15-marquee-sep" aria-hidden="true">
            ✦
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <div
      ref={wrapRef}
      className={`v15-marquee v15-marquee--${variant}`}
      aria-hidden="true"
      data-testid={`japanese-marquee-${variant}`}
    >
      <div ref={trackRef} className="v15-marquee-track">
        {phraseBlock('a')}
        {phraseBlock('b')}
      </div>
    </div>
  );
}
