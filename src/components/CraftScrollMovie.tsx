import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown } from 'lucide-react';
import { smoothScrollToElement, smoothScrollToY } from '../hooks/useSmoothScroll';
import { assetUrl } from '../utils/assetUrl';

if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
  gsap.registerPlugin(ScrollTrigger);
}

interface CraftScrollMovieProps {
  reducedMotion: boolean;
}

const TOTAL_FRAMES = 72;
const MAX_DEPTH_M = 12.0;

type DecodedFrame = ImageBitmap | HTMLImageElement;

function isBitmap(source: DecodedFrame): source is ImageBitmap {
  return typeof ImageBitmap !== 'undefined' && source instanceof ImageBitmap;
}

function getFrameDims(source: DecodedFrame): { w: number; h: number } {
  if (isBitmap(source)) {
    return { w: source.width, h: source.height };
  }
  return { w: source.naturalWidth, h: source.naturalHeight };
}

function frameSrc(index0: number): string {
  const num = String(Math.min(TOTAL_FRAMES, Math.max(1, index0 + 1))).padStart(3, '0');
  return assetUrl(`images/kedai-walkthrough/frame_${num}.webp`);
}

function buildLoadOrder(total: number): number[] {
  const seen = new Set<number>();
  const order: number[] = [];
  const push = (i: number) => {
    if (i >= 0 && i < total && !seen.has(i)) {
      seen.add(i);
      order.push(i);
    }
  };
  // Instant opening + ending + strided key frames for responsive rough scrubbing
  push(0);
  push(total - 1);
  for (let i = 4; i < total; i += 4) push(i);
  for (let i = 2; i < total; i += 4) push(i);
  for (let i = 0; i < total; i += 1) push(i);
  return order;
}

function hasSaveDataPreference(): boolean {
  if (typeof navigator === 'undefined') return false;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return Boolean(conn?.saveData);
}

interface WalkthroughChapter {
  code: string;
  label: string;
  depth: string;
  align: 'left' | 'right';
  title: string;
  description: string;
  fadeInStart: number;
  solidStart: number;
  solidEnd: number;
  fadeOutEnd: number;
  jumpP: number;
  mobileFrameIdx: number;
  mobileAlt: string;
}

const CHAPTERS: readonly WalkthroughChapter[] = [
  {
    code: '01',
    label: 'KEDAI',
    depth: '0.0m',
    align: 'left',
    title: 'Masuk ke kedai udon Jepang.',
    description:
      'Gulir ke bawah untuk melangkah masuk melewati noren menuju konter kayu hinoki dan dapur terbuka.',
    fadeInStart: 0.0,
    solidStart: 0.0,
    solidEnd: 0.14,
    fadeOutEnd: 0.19,
    jumpP: 0.0,
    mobileFrameIdx: 0,
    mobileAlt: 'Fasad luar kedai Marugame Udon Jepang malam hari dengan lentera chouchin dan tirai noren',
  },
  {
    code: '02',
    label: 'NOREN',
    depth: '3.0m',
    align: 'right',
    title: 'Noren tersibak, cahaya lentera menyambut.',
    description:
      'Hangatnya cahaya shoji dan uap kaldu mulai terlihat begitu melewati ambang pintu kayu.',
    fadeInStart: 0.21,
    solidStart: 0.23,
    solidEnd: 0.44,
    fadeOutEnd: 0.49,
    jumpP: 0.25,
    mobileFrameIdx: 26,
    mobileAlt: 'Tirai noren indigo dan merah terbuka memperlihatkan ruang makan kayu hinoki yang hangat',
  },
  {
    code: '03',
    label: 'KONTER',
    depth: '7.5m',
    align: 'left',
    title: 'Kayu hinoki hangat di tepi dapur terbuka.',
    description:
      'Deretan bangku kayu, lampu gantung temaram, dan papan kifuda menghadap langsung ke dapur.',
    fadeInStart: 0.51,
    solidStart: 0.54,
    solidEnd: 0.74,
    fadeOutEnd: 0.79,
    jumpP: 0.62,
    mobileFrameIdx: 48,
    mobileAlt: 'Lorong meja konter kayu hinoki panjang dengan lampu gantung dan panel shoji',
  },
  {
    code: '04',
    label: 'DAPUR',
    depth: '12.0m',
    align: 'right',
    title: 'Uap kaldu mengepul, udon diracik segar.',
    description:
      'Periuk tembaga mendidih hangat, siap menyajikan mangkuk udon pilihanmu di bawah ini.',
    fadeInStart: 0.81,
    solidStart: 0.84,
    solidEnd: 1.0,
    fadeOutEnd: 1.0,
    jumpP: 0.98,
    mobileFrameIdx: 71,
    mobileAlt: 'Dapur terbuka dengan dua periuk perebus udon tembaga mengepulkan uap hangat',
  },
];

function computeCaptionState(p: number, ch: WalkthroughChapter): { opacity: number; y: number } {
  if (p < ch.fadeInStart) {
    return { opacity: 0, y: 18 };
  }
  if (p < ch.solidStart) {
    const t = (p - ch.fadeInStart) / Math.max(0.0001, ch.solidStart - ch.fadeInStart);
    return { opacity: t, y: (1 - t) * 18 };
  }
  if (p <= ch.solidEnd) {
    return { opacity: 1, y: 0 };
  }
  if (p < ch.fadeOutEnd) {
    const t = (p - ch.solidEnd) / Math.max(0.0001, ch.fadeOutEnd - ch.solidEnd);
    return { opacity: 1 - t, y: -t * 14 };
  }
  return { opacity: 0, y: -14 };
}

const RULER_TICKS = Array.from({ length: 37 }, (_, i) => i);

export function CraftScrollMovie({ reducedMotion }: CraftScrollMovieProps) {
  const wrapperRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const hudFillRef = useRef<HTMLDivElement | null>(null);
  const hudTabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const captionRefs = useRef<Array<HTMLElement | null>>([]);
  const rulerStripRef = useRef<HTMLDivElement | null>(null);
  const depthValRef = useRef<HTMLSpanElement | null>(null);
  const activeChapterRef = useRef(0);

  const framesRef = useRef<Array<DecodedFrame | null>>(
    Array.from({ length: TOTAL_FRAMES }, () => null),
  );
  const currentFrameRef = useRef(0);
  const rafDrawRef = useRef(0);

  const [posterHidden, setPosterHidden] = useState(false);

  const drawCoverFrame = useCallback((requestedIndex: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let ctx = ctxRef.current;
    if (!ctx) {
      ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctxRef.current = ctx;
    }

    const frames = framesRef.current;
    let source = frames[requestedIndex];
    if (!source) {
      for (let d = 1; d < TOTAL_FRAMES; d += 1) {
        if (requestedIndex - d >= 0 && frames[requestedIndex - d]) {
          source = frames[requestedIndex - d];
          break;
        }
        if (requestedIndex + d < TOTAL_FRAMES && frames[requestedIndex + d]) {
          source = frames[requestedIndex + d];
          break;
        }
      }
    }
    if (!source) return;
    const { w: nw, h: nh } = getFrameDims(source);
    if (!nw || !nh) return;

    const cw = canvas.width;
    const ch = canvas.height;
    if (!cw || !ch) return;

    const imgRatio = nw / nh;
    const canvasRatio = cw / ch;
    let drawW = cw;
    let drawH = ch;
    let offsetX = 0;
    let offsetY = 0;

    if (canvasRatio > imgRatio) {
      drawW = cw;
      drawH = cw / imgRatio;
      offsetY = (ch - drawH) * 0.5;
    } else {
      drawH = ch;
      drawW = ch * imgRatio;
      offsetX = (cw - drawW) * 0.5;
    }

    ctx.drawImage(source, offsetX, offsetY, drawW, drawH);
  }, []);

  const scheduleDraw = useCallback(
    (frameIdx: number) => {
      currentFrameRef.current = frameIdx;
      if (rafDrawRef.current) return;
      rafDrawRef.current = window.requestAnimationFrame(() => {
        rafDrawRef.current = 0;
        drawCoverFrame(currentFrameRef.current);
      });
    },
    [drawCoverFrame],
  );

  // Sync exact stage height + crisp DPR canvas + GPU-decoded ImageBitmap preloader
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function' ||
      reducedMotion ||
      hasSaveDataPreference()
    ) {
      return;
    }

    const mq = window.matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)');
    if (!mq.matches) return;

    let cancelled = false;
    const order = buildLoadOrder(TOTAL_FRAMES);
    const canvas = canvasRef.current;

    const syncStageAndCanvas = () => {
      if (!stageRef.current || !canvas) return;
      const headerH = document.querySelector<HTMLElement>('.site-header')?.offsetHeight ?? 76;
      const stageH = Math.max(480, window.innerHeight - headerH);
      stageRef.current.style.height = `${stageH}px`;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = stageRef.current.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nextW = Math.round(rect.width * dpr);
      const nextH = Math.round(rect.height * dpr);
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
        if (ctxRef.current) {
          ctxRef.current.imageSmoothingEnabled = true;
          ctxRef.current.imageSmoothingQuality = 'high';
        }
      }
      drawCoverFrame(currentFrameRef.current);
    };

    syncStageAndCanvas();
    window.addEventListener('resize', syncStageAndCanvas, { passive: true });

    const loadOne = (idx: number) =>
      new Promise<void>((resolve) => {
        if (cancelled || framesRef.current[idx]) {
          resolve();
          return;
        }
        const img = new Image();
        img.decoding = 'async';
        img.onload = async () => {
          if (cancelled) {
            resolve();
            return;
          }
          let decoded: DecodedFrame = img;
          if (typeof createImageBitmap === 'function') {
            try {
              const bmp = await createImageBitmap(img);
              if (cancelled) {
                bmp.close();
                resolve();
                return;
              }
              decoded = bmp;
            } catch {
              decoded = img;
            }
          }
          framesRef.current[idx] = decoded;
          if (idx === 0) {
            drawCoverFrame(0);
            setPosterHidden(true);
          } else if (idx === currentFrameRef.current) {
            scheduleDraw(idx);
          }
          resolve();
        };
        img.onerror = () => resolve();
        img.src = frameSrc(idx);
      });

    const runBatches = async () => {
      await loadOne(0);
      const rest = order.slice(1);
      const BATCH_SIZE = 8;
      for (let i = 0; i < rest.length; i += BATCH_SIZE) {
        if (cancelled) return;
        const batch = rest.slice(i, i + BATCH_SIZE);
        await Promise.all(batch.map((idx) => loadOne(idx)));
      }
    };

    void runBatches();

    const framesSnapshot = framesRef.current;
    return () => {
      cancelled = true;
      window.removeEventListener('resize', syncStageAndCanvas);
      if (rafDrawRef.current) {
        window.cancelAnimationFrame(rafDrawRef.current);
        rafDrawRef.current = 0;
      }
      for (let i = 0; i < framesSnapshot.length; i += 1) {
        const entry = framesSnapshot[i];
        if (entry && isBitmap(entry)) {
          entry.close();
        }
        framesSnapshot[i] = null;
      }
      ctxRef.current = null;
    };
  }, [drawCoverFrame, reducedMotion, scheduleDraw]);

  // Zero-lag, zero-re-render ScrollTrigger 1:1 3D Walkthrough Engine
  useEffect(() => {
    if (reducedMotion || !stageRef.current) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const applyActiveHudTab = (nextIdx: number) => {
          if (activeChapterRef.current === nextIdx) return;
          activeChapterRef.current = nextIdx;
          CHAPTERS.forEach((_, idx) => {
            const btn = hudTabRefs.current[idx];
            if (!btn) return;
            const isActive = idx === nextIdx;
            btn.classList.toggle('is-active', isActive);
            if (isActive) {
              btn.setAttribute('aria-current', 'step');
            } else {
              btn.removeAttribute('aria-current');
            }
          });
        };

        const syncVisuals = (p: number) => {
          const targetFrame = Math.min(
            TOTAL_FRAMES - 1,
            Math.max(0, Math.round(p * (TOTAL_FRAMES - 1))),
          );
          scheduleDraw(targetFrame);

          let activeIdx = 0;
          let bestOpacity = -1;
          CHAPTERS.forEach((ch, idx) => {
            const cap = captionRefs.current[idx];
            const state = computeCaptionState(p, ch);
            if (cap) {
              cap.style.opacity = state.opacity.toFixed(3);
              cap.style.transform = `translate3d(0, ${state.y.toFixed(1)}px, 0)`;
              cap.setAttribute('aria-hidden', state.opacity < 0.05 && idx !== 0 ? 'true' : 'false');
            }
            if (state.opacity > bestOpacity) {
              bestOpacity = state.opacity;
              activeIdx = idx;
            }
          });

          if (bestOpacity < 0.05) {
            if (p < 0.21) activeIdx = 0;
            else if (p < 0.51) activeIdx = 1;
            else if (p < 0.81) activeIdx = 2;
            else activeIdx = 3;
          }
          applyActiveHudTab(activeIdx);

          if (hudFillRef.current) {
            hudFillRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
          }
          if (rulerStripRef.current) {
            const shiftPx = -p * 180;
            rulerStripRef.current.style.transform = `translate3d(0, ${shiftPx.toFixed(1)}px, 0)`;
          }
          if (depthValRef.current) {
            depthValRef.current.textContent = `${(p * MAX_DEPTH_M).toFixed(1)}m`;
          }
        };

        const getHeaderOffset = () =>
          document.querySelector<HTMLElement>('.site-header')?.offsetHeight ?? 76;

        const st = ScrollTrigger.create({
          trigger: stageRef.current,
          start: () => `top ${getHeaderOffset()}px`,
          end: '+=185%',
          pin: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            syncVisuals(self.progress);
          },
        });

        stRef.current = st;
        syncVisuals(st.progress);
      });
    }, wrapperRef);

    return () => {
      stRef.current = null;
      ctx.revert();
      mm.revert();
    };
  }, [reducedMotion, scheduleDraw]);

  const jumpToChapter = useCallback((idx: number) => {
    const ch = CHAPTERS[idx];
    if (!ch) return;
    const st = stRef.current;
    if (!st) {
      smoothScrollToElement(`craft-scene-${idx + 1}`, 0.72);
      return;
    }
    const destY = st.start + (st.end - st.start) * ch.jumpP;
    smoothScrollToY(destY, 0.75);
  }, []);

  const openingChapter = CHAPTERS[0];
  const mobileSubChapters = CHAPTERS.slice(1);

  return (
    <section
      id="home"
      ref={wrapperRef}
      className="v16-craft-movie v17-opening-movie v18-walkthrough-movie"
      data-testid="v16-craft-movie"
      aria-labelledby="craft-heading"
    >
      <div className="sr-only">
        <h2 id="craft-heading">
          Masuk ke kedai udon dan dapur terbuka Marugame — konsep independen
        </h2>
      </div>

      {/* Desktop Full-Viewport Pinned 3D Architectural Cycles Walkthrough Canvas */}
      <div ref={stageRef} className="v16-movie-desktop">
        <img
          src={frameSrc(0)}
          alt={openingChapter.mobileAlt}
          className={`v18-walkthrough-poster${posterHidden ? ' is-hidden' : ''}`}
          loading="eager"
          decoding="sync"
          fetchPriority="high"
          width={1920}
          height={1080}
        />
        <canvas
          ref={canvasRef}
          className="v18-walkthrough-canvas"
          aria-hidden="true"
          data-testid="kedai-walkthrough-canvas"
        />

        <div className="v18-walkthrough-scrim" aria-hidden="true" />

        {CHAPTERS.map((ch, idx) => (
          <article
            key={ch.code}
            ref={(el) => {
              captionRefs.current[idx] = el;
            }}
            className={`v18-walkthrough-caption is-${ch.align}`}
            style={{ opacity: idx === 0 ? 1 : 0 }}
            aria-hidden={idx !== 0}
          >
            <span className="v16-movie-kicker">
              {ch.code} · {ch.label} · {ch.depth}
            </span>
            <h3 className="v16-movie-title">{ch.title}</h3>
            <p className="v16-movie-desc">{ch.description}</p>

            {idx === 0 ? (
              <div className="v17-movie-actions">
                <button
                  type="button"
                  className="btn v11-btn-ivory btn-sm"
                  onClick={() => smoothScrollToElement('featured-bowls', 0.8)}
                  data-testid="kedai-skip-cta"
                >
                  <span>Langsung ke Sajian &amp; Rakit</span>
                  <ArrowDown size={15} aria-hidden="true" />
                </button>
                <span className="v17-scroll-cue" aria-hidden="true">
                  Gulir untuk melangkah masuk ↓
                </span>
              </div>
            ) : null}
          </article>
        ))}

        {/* Right-Edge Architectural Depth Telemetry Ruler */}
        <div className="v16-movie-ruler" aria-hidden="true">
          <div className="v16-ruler-readout">
            <span className="v16-ruler-label">JARAK</span>
            <span ref={depthValRef} className="v16-ruler-temp">
              0.0m
            </span>
          </div>
          <div className="v16-ruler-window">
            <div ref={rulerStripRef} className="v16-ruler-strip">
              {RULER_TICKS.map((t) => (
                <span
                  key={t}
                  className={`v16-ruler-tick${t % 4 === 0 ? ' is-major' : ''}`}
                />
              ))}
            </div>
            <span className="v16-ruler-pointer" />
          </div>
        </div>

        {/* Bottom 4-Chapter Interactive HUD Scrubber Bar */}
        <nav className="v16-movie-hud" aria-label="Bab masuk kedai dan dapur">
          <div className="v16-hud-bar" aria-hidden="true">
            <div ref={hudFillRef} className="v16-hud-fill" />
          </div>
          <div className="v16-hud-tabs v18-hud-tabs-4">
            {CHAPTERS.map((ch, idx) => (
              <button
                key={ch.code}
                ref={(el) => {
                  hudTabRefs.current[idx] = el;
                }}
                type="button"
                className={`v16-hud-tab${idx === 0 ? ' is-active' : ''}`}
                aria-current={idx === 0 ? 'step' : undefined}
                onClick={() => jumpToChapter(idx)}
              >
                <span className="v16-hud-code">{ch.code}</span>
                <span className="v16-hud-label">{ch.label}</span>
              </button>
            ))}
          </div>
        </nav>
      </div>

      {/* Mobile & Reduced-Motion Lightweight Full-HD Stills (only 4 images!) */}
      <div className="v16-movie-mobile">
        <div className="v17-mobile-kedai-hero">
          <img
            src={frameSrc(openingChapter.mobileFrameIdx)}
            alt={openingChapter.mobileAlt}
            className="v17-mobile-kedai-bg"
            loading="eager"
            decoding="sync"
            width={1920}
            height={1080}
          />
          <div className="v17-mobile-kedai-scrim" aria-hidden="true" />
          <div className="v17-mobile-kedai-copy">
            <span className="v16-movie-kicker">
              {openingChapter.code} · {openingChapter.label} · {openingChapter.depth}
            </span>
            <h3 className="v17-mobile-kedai-title">{openingChapter.title}</h3>
            <p className="v17-mobile-kedai-desc">
              Geser kartu di bawah untuk menelusuri kedai dari noren hingga dapur terbuka.
            </p>
            <button
              type="button"
              className="btn v11-btn-ivory btn-sm"
              onClick={() => smoothScrollToElement('featured-bowls', 0.75)}
            >
              <span>Langsung ke Sajian &amp; Rakit</span>
              <ArrowDown size={15} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="container v17-mobile-kedai-rail-wrap">
          <div className="v17-mobile-kedai-rail-head">
            <span className="eyebrow">MENELUSURI KEDAI</span>
            <span className="v17-mobile-swipe-hint">Geser →</span>
          </div>
          <div className="v17-mobile-kedai-rail">
            {mobileSubChapters.map((ch, idx) => (
              <article
                key={ch.code}
                id={`craft-scene-${idx + 2}`}
                className="v17-mobile-kedai-card"
              >
                <div className="v16-mobile-scene-media">
                  <img
                    src={frameSrc(ch.mobileFrameIdx)}
                    alt={ch.mobileAlt}
                    loading="lazy"
                    decoding="async"
                    width={1920}
                    height={1080}
                  />
                  <span className="v16-mobile-temp-pill">{ch.depth}</span>
                </div>
                <div className="v16-mobile-scene-copy">
                  <span className="v3-story-step">
                    {ch.code} · {ch.label}
                  </span>
                  <h4 className="v17-mobile-card-title">{ch.title}</h4>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
