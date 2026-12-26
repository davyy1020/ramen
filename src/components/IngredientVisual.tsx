import { useId } from 'react';

interface IngredientVisualProps {
  id: string;
  name: string;
  pngSrc?: string;
  visualKind?: 'png' | 'garnish-svg' | 'sauce-svg';
  /** Decorative mode hides redundant alt/aria-label inside already-labeled buttons */
  decorative?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * V12 Upgraded Culinary Visual Renderer:
 * - Uses matte-choked overhead transparent PNGs for all 8 photographic cutouts.
 * - Renders organically shaded, studio-lit visuals for fine garnishes (glistening crinkled wakame
 *   fronds, hand-torn kizami nori shreds, airy golden tenkasu batter puffs, caramelized bawang
 *   sukiyaki slivers, seeded textured sesame & shichimi grains), translucent broth-clipped chili
 *   oil droplets (never opaque crayon lines), and creamy dipping sauce cup fills.
 */
export function IngredientVisual({
  id,
  name,
  pngSrc,
  visualKind = 'png',
  decorative = false,
  className = '',
  style,
}: IngredientVisualProps) {
  const uid = useId().replace(/:/g, '');
  const a11yProps = decorative
    ? { 'aria-hidden': true as const }
    : { role: 'img' as const, 'aria-label': name };

  if (visualKind === 'png' && pngSrc) {
    return (
      <img
        src={pngSrc}
        alt={decorative ? '' : name}
        aria-hidden={decorative ? true : undefined}
        className={className}
        style={style}
        width={160}
        height={160}
        draggable={false}
      />
    );
  }

  // Crispy irregular Japanese tenkasu (fried tempura batter puffs)
  if (id === 'demo-tenkasu') {
    const grad = `tenk-${uid}`;
    return (
      <svg viewBox="0 0 100 100" className={className} style={style} {...a11yProps}>
        <defs>
          <radialGradient id={grad} cx="35%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#FCE09A" />
            <stop offset="52%" stopColor="#E6B24E" />
            <stop offset="100%" stopColor="#B87A1F" />
          </radialGradient>
        </defs>
        <g fill={`url(#${grad})`} stroke="#9E6518" strokeWidth="0.7">
          <path d="M26 42 C24 34, 33 28, 40 31 C44 26, 53 28, 53 35 C59 35, 62 43, 55 48 C54 54, 44 56, 39 51 C31 53, 25 48, 26 42 Z" />
          <path d="M51 31 C56 24, 67 25, 70 33 C76 35, 76 46, 68 49 C62 54, 52 50, 51 43 Z" />
          <path d="M22 57 C25 50, 36 49, 41 56 C46 61, 41 72, 32 71 C24 72, 19 64, 22 57 Z" />
          <path d="M44 55 C51 49, 63 51, 66 59 C72 64, 67 74, 57 73 C48 75, 41 67, 44 55 Z" />
          <path d="M62 48 C69 44, 79 49, 78 58 C78 66, 69 69, 63 63 C59 58, 59 51, 62 48 Z" />
          <circle cx="38" cy="70" r="6.5" />
          <circle cx="52" cy="25" r="5.5" />
        </g>
        {/* Crisp fried air-pore highlights */}
        <g fill="#FFF5D4" fillOpacity="0.65">
          <circle cx="34" cy="36" r="2.1" />
          <circle cx="58" cy="32" r="2.2" />
          <circle cx="48" cy="58" r="2.4" />
          <circle cx="67" cy="54" r="1.9" />
          <circle cx="29" cy="59" r="1.8" />
        </g>
      </svg>
    );
  }

  // Glossy crinkled emerald wakame seaweed fronds (layered organic leaves, not a flat button!)
  if (id === 'demo-wakame') {
    const g1 = `wak1-${uid}`;
    const g2 = `wak2-${uid}`;
    return (
      <svg viewBox="0 0 100 100" className={className} style={style} {...a11yProps}>
        <defs>
          <linearGradient id={g1} x1="15%" y1="15%" x2="85%" y2="85%">
            <stop offset="0%" stopColor="#3B6944" />
            <stop offset="48%" stopColor="#1D4025" />
            <stop offset="100%" stopColor="#0E2614" />
          </linearGradient>
          <linearGradient id={g2} x1="20%" y1="10%" x2="80%" y2="90%">
            <stop offset="0%" stopColor="#52865A" />
            <stop offset="55%" stopColor="#26502F" />
            <stop offset="100%" stopColor="#142E1A" />
          </linearGradient>
        </defs>
        {/* Outer crinkled wakame ribbons */}
        <path
          d="M18 52 C14 39, 25 27, 37 29 C44 19, 61 19, 68 30 C80 30, 86 44, 79 56 C84 67, 74 79, 61 76 C51 85, 34 83, 28 72 C17 72, 13 61, 18 52 Z"
          fill={`url(#${g1})`}
        />
        {/* Inner ruffled overlapping kelp folds */}
        <path
          d="M27 48 C29 34, 45 27, 57 35 C68 35, 75 48, 67 59 C63 70, 46 74, 36 66 C26 63, 23 55, 27 48 Z"
          fill={`url(#${g2})`}
        />
        <path
          d="M34 39 C44 33, 57 38, 63 48 C56 54, 46 54, 38 59 C32 54, 30 45, 34 39 Z"
          fill="#2F5E38"
          fillOpacity="0.88"
        />
        {/* Translucent broth-wet leaf midribs & specular glints */}
        <path
          d="M28 58 C38 51, 52 45, 67 43"
          stroke="#102515"
          strokeWidth="2.1"
          strokeLinecap="round"
          fill="none"
          strokeOpacity="0.72"
        />
        <path
          d="M32 42 C41 36, 51 35, 58 40"
          stroke="#89BD8E"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
          strokeOpacity="0.58"
        />
        <path
          d="M46 61 C54 63, 62 60, 67 54"
          stroke="#7CB282"
          strokeWidth="1.7"
          strokeLinecap="round"
          fill="none"
          strokeOpacity="0.48"
        />
      </svg>
    );
  }

  // Glossy caramelized sliced sukiyaki onions (translucent amber-brown slivers)
  if (id === 'demo-bawang-sukiyaki') {
    const g = `baw-${uid}`;
    return (
      <svg viewBox="0 0 100 100" className={className} style={style} {...a11yProps}>
        <defs>
          <linearGradient id={g} x1="15%" y1="15%" x2="85%" y2="85%">
            <stop offset="0%" stopColor="#DEB078" />
            <stop offset="48%" stopColor="#A5642D" />
            <stop offset="100%" stopColor="#6B3812" />
          </linearGradient>
        </defs>
        <g fill="none" strokeLinecap="round">
          <path d="M18 46 C34 24, 65 25, 82 45" stroke={`url(#${g})`} strokeWidth="7.5" strokeOpacity="0.92" />
          <path d="M22 57 C40 37, 63 38, 79 59" stroke="#9B5A24" strokeWidth="7" strokeOpacity="0.88" />
          <path d="M19 67 C37 51, 61 52, 76 69" stroke="#7E4518" strokeWidth="6.2" strokeOpacity="0.9" />
          <path d="M29 38 C46 27, 63 29, 73 41" stroke="#F4D3A4" strokeWidth="2.2" strokeOpacity="0.72" />
          <path d="M28 53 C44 41, 61 42, 72 54" stroke="#EBC38E" strokeWidth="2" strokeOpacity="0.65" />
          <path d="M26 64 C42 54, 58 55, 69 65" stroke="#D8A367" strokeWidth="1.7" strokeOpacity="0.58" />
        </g>
      </svg>
    );
  }

  // Hand-torn irregular roasted kizami nori shreds (matte dark charcoal-green, never stiff parallel bars!)
  if (id === 'demo-nori-strips') {
    return (
      <svg viewBox="0 0 100 100" className={className} style={style} {...a11yProps}>
        <g fill="#19231D" stroke="#2D3E33" strokeWidth="0.6">
          <path d="M20 34 L63 24 L65 30 L21 40 Z" />
          <path d="M31 45 L79 34 L81 39 L33 51 Z" />
          <path d="M18 54 L66 62 L64 67 L17 59 Z" />
          <path d="M36 25 L68 58 L63 62 L32 29 Z" />
          <path d="M26 68 L74 52 L76 57 L28 74 Z" />
          <path d="M44 74 L82 67 L81 72 L43 79 Z" />
          <path d="M22 44 L54 41 L55 46 L23 49 Z" fill="#233128" />
        </g>
        {/* Subtle toasted nori sheen specks */}
        <g fill="#5B7463" fillOpacity="0.42">
          <circle cx="38" cy="34" r="1.1" />
          <circle cx="56" cy="43" r="1.2" />
          <circle cx="44" cy="60" r="1.1" />
          <circle cx="64" cy="57" r="1.0" />
        </g>
      </svg>
    );
  }

  // Deterministic seeded roasted white & black sesame scatter across open noodle area
  if (id === 'demo-sesame') {
    const whiteSeeds: Array<[number, number, number]> = [
      [22, 36, 24], [34, 24, -18], [48, 30, 42], [63, 26, -34], [76, 38, 15],
      [28, 52, -26], [42, 46, 18], [55, 42, -45], [68, 50, 30], [78, 58, -12],
      [33, 66, 36], [47, 62, -20], [58, 69, 14], [71, 70, -38], [39, 76, 22],
      [51, 53, -8], [61, 36, 52], [26, 43, -40],
    ];
    const blackSeeds: Array<[number, number, number]> = [
      [30, 33, -22], [53, 24, 34], [69, 34, 14], [46, 55, -28],
      [62, 58, 22], [38, 60, -14], [55, 74, 36], [73, 46, -30],
    ];
    return (
      <svg viewBox="0 0 100 100" className={className} style={style} {...a11yProps}>
        <g fill="#F4E2B8" stroke="#B69458" strokeWidth="0.45">
          {whiteSeeds.map(([x, y, a], i) => (
            <ellipse key={i} cx={x} cy={y} rx="2.3" ry="1.25" transform={`rotate(${a} ${x} ${y})`} />
          ))}
        </g>
        <g fill="#261F1A">
          {blackSeeds.map(([x, y, a], i) => (
            <ellipse key={i} cx={x} cy={y} rx="1.95" ry="1.05" transform={`rotate(${a} ${x} ${y})`} />
          ))}
        </g>
      </svg>
    );
  }

  // Deterministic seeded Shichimi Togarashi chili flakes & zest scatter
  if (id === 'demo-chili-powder') {
    const redFlakes: Array<[number, number, number]> = [
      [28, 34, 1.8], [41, 29, 1.4], [54, 33, 1.9], [66, 38, 1.6],
      [35, 47, 1.7], [48, 44, 1.5], [59, 49, 2.0], [72, 54, 1.5],
      [33, 61, 1.6], [46, 65, 1.8], [57, 63, 1.5], [66, 68, 1.7],
      [44, 54, 1.4], [52, 57, 1.9], [39, 38, 1.3],
    ];
    const orangePeel: Array<[number, number]> = [
      [33, 39], [50, 36], [62, 44], [42, 58], [55, 68], [68, 48], [47, 49],
    ];
    return (
      <svg viewBox="0 0 100 100" className={className} style={style} {...a11yProps}>
        <g fill="#B82118" fillOpacity="0.9">
          {redFlakes.map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} />
          ))}
        </g>
        <g fill="#DF6424" fillOpacity="0.88">
          {orangePeel.map(([x, y], i) => (
            <rect key={i} x={x} y={y} width="2.4" height="1.5" rx="0.6" transform={`rotate(${i * 37} ${x} ${y})`} />
          ))}
        </g>
        <g fill="#2A201B" fillOpacity="0.72">
          <circle cx="45" cy="40" r="1.1" />
          <circle cx="61" cy="55" r="1.1" />
          <circle cx="37" cy="54" r="1.0" />
        </g>
      </svg>
    );
  }

  // Translucent glistening Rayu Chili Oil droplets floating on broth (never thick red crayon lines!)
  if (id === 'demo-chili-oil') {
    const oilGrad = `rayu-${uid}`;
    const drops: Array<[number, number, number, number]> = [
      [22, 34, 6.2, 4.4], [37, 21, 5.2, 3.8], [64, 23, 6.8, 4.6], [79, 40, 5.8, 4.2],
      [21, 61, 6.4, 4.8], [39, 79, 5.4, 3.8], [67, 77, 6.2, 4.4], [79, 63, 4.8, 3.6],
      [48, 33, 4.2, 3.1], [54, 66, 4.6, 3.2], [29, 48, 3.6, 2.8], [72, 49, 3.9, 2.9],
    ];
    return (
      <svg viewBox="0 0 100 100" className={className} style={style} {...a11yProps}>
        <defs>
          <radialGradient id={oilGrad} cx="35%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#F4793B" stopOpacity="0.82" />
            <stop offset="55%" stopColor="#C92816" stopOpacity="0.76" />
            <stop offset="100%" stopColor="#8E120C" stopOpacity="0.28" />
          </radialGradient>
        </defs>
        <g>
          {drops.map(([cx, cy, rx, ry], idx) => (
            <g key={idx} transform={`rotate(${idx * 29} ${cx} ${cy})`}>
              <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${oilGrad})`} />
              <ellipse
                cx={cx - rx * 0.25}
                cy={cy - ry * 0.25}
                rx={rx * 0.24}
                ry={ry * 0.18}
                fill="#FFE4BA"
                fillOpacity="0.72"
              />
            </g>
          ))}
        </g>
      </svg>
    );
  }

  // Dipping Sauce Cup Interiors (Spicy Mayo, Tartar Mayo, Abura Sauce)
  if (id === 'demo-spicy-mayo') {
    const g = `smayo-${uid}`;
    return (
      <svg viewBox="0 0 100 100" className={className} style={style} {...a11yProps}>
        <defs>
          <radialGradient id={g} cx="38%" cy="34%" r="64%">
            <stop offset="0%" stopColor="#F9AE81" />
            <stop offset="58%" stopColor="#E56F3C" />
            <stop offset="100%" stopColor="#B84B1E" />
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="44" fill={`url(#${g})`} />
        <path d="M28 50 C36 32, 66 32, 70 50 C72 64, 44 74, 34 62 C29 56, 36 44, 50 45" fill="none" stroke="#FCC9A5" strokeWidth="3.2" strokeLinecap="round" strokeOpacity="0.65" />
        <g fill="#8F1D14" fillOpacity="0.72">
          <circle cx="38" cy="40" r="1.6" />
          <circle cx="60" cy="44" r="1.4" />
          <circle cx="52" cy="60" r="1.6" />
          <circle cx="42" cy="56" r="1.2" />
          <circle cx="64" cy="56" r="1.3" />
        </g>
      </svg>
    );
  }

  if (id === 'demo-tartar-mayo') {
    const g = `tmayo-${uid}`;
    return (
      <svg viewBox="0 0 100 100" className={className} style={style} {...a11yProps}>
        <defs>
          <radialGradient id={g} cx="38%" cy="34%" r="64%">
            <stop offset="0%" stopColor="#FFFDF5" />
            <stop offset="65%" stopColor="#F2E7CB" />
            <stop offset="100%" stopColor="#D6C69F" />
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="44" fill={`url(#${g})`} />
        <path d="M32 48 C40 34, 62 36, 66 50 C64 62, 46 68, 36 58" fill="none" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" strokeOpacity="0.72" />
        <g fill="#45713B" fillOpacity="0.82">
          <circle cx="38" cy="42" r="2.1" />
          <circle cx="58" cy="40" r="1.8" />
          <circle cx="48" cy="54" r="2.2" />
          <circle cx="62" cy="58" r="1.9" />
          <circle cx="36" cy="58" r="1.6" />
        </g>
        <g fill="#E3C167" fillOpacity="0.75">
          <circle cx="52" cy="44" r="2.2" />
          <circle cx="43" cy="62" r="2.0" />
        </g>
      </svg>
    );
  }

  // Abura Sauce (glossy dark-amber soy-sesame dipping sauce)
  const g = `abura-${uid}`;
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} {...a11yProps}>
      <defs>
        <radialGradient id={g} cx="36%" cy="32%" r="66%">
          <stop offset="0%" stopColor="#7E421F" />
          <stop offset="52%" stopColor="#4A210C" />
          <stop offset="100%" stopColor="#260F04" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="44" fill={`url(#${g})`} />
      <path d="M27 42 A 28 28 0 0 1 60 25" fill="none" stroke="#F4D8B2" strokeWidth="2.8" strokeLinecap="round" strokeOpacity="0.52" />
      <g fill="#E6C994" fillOpacity="0.75">
        <ellipse cx="44" cy="48" rx="2.2" ry="1.1" transform="rotate(24 44 48)" />
        <ellipse cx="58" cy="54" rx="2.1" ry="1.0" transform="rotate(-18 58 54)" />
        <ellipse cx="50" cy="62" rx="1.9" ry="1.0" transform="rotate(10 50 62)" />
      </g>
    </svg>
  );
}
