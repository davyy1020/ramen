interface IngredientVisualProps {
  id: string;
  name: string;
  pngSrc?: string;
  visualKind?: 'png' | 'garnish-svg' | 'sauce-svg';
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Renders either the isolated matte-choked transparent PNG cutout OR a realistic
 * organic culinary SVG layer for fine garnishes (Tenkasu, Wakame, Sesame, Chili, Nori)
 * and clipped irregular sauce drizzles (Spicy Mayo, Tartar, Abura, Chili Oil).
 */
export function IngredientVisual({
  id,
  name,
  pngSrc,
  visualKind = 'png',
  className = '',
  style,
}: IngredientVisualProps) {
  if (visualKind === 'png' && pngSrc) {
    return (
      <img
        src={pngSrc}
        alt={name}
        className={className}
        style={style}
        draggable={false}
      />
    );
  }

  if (id === 'demo-tenkasu') {
    return (
      <svg viewBox="0 0 100 100" className={className} style={style} aria-label={name}>
        <g fill="#E5B552" stroke="#C98F2C" strokeWidth="1.2">
          <circle cx="34" cy="34" r="9" />
          <circle cx="48" cy="28" r="7.5" />
          <circle cx="62" cy="35" r="8.5" />
          <circle cx="40" cy="48" r="10" />
          <circle cx="56" cy="47" r="9.5" />
          <circle cx="70" cy="50" r="7" />
          <circle cx="32" cy="60" r="8" />
          <circle cx="47" cy="64" r="9" />
          <circle cx="62" cy="63" r="8" />
          <circle cx="52" cy="39" r="6" fill="#F2CA74" />
          <circle cx="44" cy="56" r="5.5" fill="#F2CA74" />
        </g>
      </svg>
    );
  }

  if (id === 'demo-wakame') {
    return (
      <svg viewBox="0 0 100 100" className={className} style={style} aria-label={name}>
        <path
          d="M20 42 C28 24, 52 20, 66 32 C78 40, 84 56, 70 68 C58 78, 34 80, 22 66 C14 58, 16 48, 20 42 Z"
          fill="#23452C"
        />
        <path
          d="M28 46 C38 30, 56 30, 66 44 C72 52, 62 66, 46 66 C34 66, 24 56, 28 46 Z"
          fill="#315C3B"
        />
        <path
          d="M36 42 C44 38, 56 42, 60 52"
          stroke="#4D7E57"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
    );
  }

  if (id === 'demo-bawang-sukiyaki') {
    return (
      <svg viewBox="0 0 100 100" className={className} style={style} aria-label={name}>
        <g fill="none" strokeLinecap="round">
          <path d="M22 44 C36 26, 62 28, 78 44" stroke="#9C602B" strokeWidth="7" />
          <path d="M26 54 C42 38, 64 40, 76 58" stroke="#B77B42" strokeWidth="6.5" />
          <path d="M20 62 C38 50, 60 54, 74 68" stroke="#854D1E" strokeWidth="6" />
          <path d="M30 48 C46 34, 62 36, 72 48" stroke="#D49E66" strokeWidth="2.5" />
        </g>
      </svg>
    );
  }

  if (id === 'demo-sesame') {
    return (
      <svg viewBox="0 0 100 100" className={className} style={style} aria-label={name}>
        <g fill="#F0DFB8">
          <ellipse cx="28" cy="34" rx="3.2" ry="1.8" transform="rotate(24 28 34)" />
          <ellipse cx="46" cy="28" rx="3.2" ry="1.8" transform="rotate(-18 46 28)" />
          <ellipse cx="64" cy="36" rx="3.2" ry="1.8" transform="rotate(42 64 36)" />
          <ellipse cx="38" cy="52" rx="3.2" ry="1.8" transform="rotate(-32 38 52)" />
          <ellipse cx="56" cy="48" rx="3.2" ry="1.8" transform="rotate(12 56 48)" />
          <ellipse cx="72" cy="58" rx="3.2" ry="1.8" transform="rotate(-40 72 58)" />
          <ellipse cx="44" cy="68" rx="3.2" ry="1.8" transform="rotate(28 44 68)" />
          <ellipse cx="60" cy="70" rx="3.2" ry="1.8" transform="rotate(-12 60 70)" />
        </g>
        <g fill="#2E2620">
          <ellipse cx="36" cy="40" rx="2.6" ry="1.4" transform="rotate(-22 36 40)" />
          <ellipse cx="54" cy="36" rx="2.6" ry="1.4" transform="rotate(34 54 36)" />
          <ellipse cx="66" cy="50" rx="2.6" ry="1.4" transform="rotate(14 66 50)" />
          <ellipse cx="48" cy="60" rx="2.6" ry="1.4" transform="rotate(-28 48 60)" />
        </g>
      </svg>
    );
  }

  if (id === 'demo-chili-powder') {
    return (
      <svg viewBox="0 0 100 100" className={className} style={style} aria-label={name}>
        <g fill="#C62A1E">
          <circle cx="34" cy="36" r="3" />
          <circle cx="48" cy="32" r="2.4" />
          <circle cx="62" cy="40" r="3.2" />
          <circle cx="42" cy="48" r="2.8" />
          <circle cx="56" cy="50" r="3.4" />
          <circle cx="68" cy="56" r="2.5" />
          <circle cx="38" cy="62" r="2.6" />
          <circle cx="52" cy="66" r="3" />
        </g>
        <g fill="#E8652B">
          <circle cx="40" cy="40" r="2" />
          <circle cx="54" cy="42" r="2.2" />
          <circle cx="60" cy="60" r="2" />
          <circle cx="46" cy="58" r="1.8" />
        </g>
      </svg>
    );
  }

  if (id === 'demo-nori-strips') {
    return (
      <svg viewBox="0 0 100 100" className={className} style={style} aria-label={name}>
        <g fill="#1D2721" stroke="#314137" strokeWidth="0.8">
          <rect x="24" y="30" width="46" height="5" rx="1" transform="rotate(18 47 32)" />
          <rect x="28" y="42" width="48" height="5" rx="1" transform="rotate(-14 52 44)" />
          <rect x="22" y="54" width="46" height="5" rx="1" transform="rotate(8 45 56)" />
          <rect x="30" y="64" width="44" height="5" rx="1" transform="rotate(-22 52 66)" />
        </g>
      </svg>
    );
  }

  if (id === 'demo-spicy-mayo') {
    return (
      <svg viewBox="0 0 140 100" className={className} style={style} aria-label={name}>
        <path
          d="M16 42 C32 24, 48 64, 66 36 C82 14, 96 68, 124 44"
          fill="none"
          stroke="#E97543"
          strokeWidth="8"
          strokeLinecap="round"
          strokeOpacity="0.92"
        />
        <path
          d="M22 60 C44 42, 64 78, 86 52 C102 36, 114 66, 126 58"
          fill="none"
          stroke="#F59B6D"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeOpacity="0.85"
        />
      </svg>
    );
  }

  if (id === 'demo-tartar-mayo') {
    return (
      <svg viewBox="0 0 140 100" className={className} style={style} aria-label={name}>
        <path
          d="M20 46 C40 24, 58 68, 80 42 C98 22, 112 64, 124 46"
          fill="none"
          stroke="#F7EED6"
          strokeWidth="9"
          strokeLinecap="round"
          strokeOpacity="0.92"
        />
        <g fill="#4F7A44">
          <circle cx="42" cy="40" r="2" />
          <circle cx="68" cy="52" r="2" />
          <circle cx="94" cy="36" r="2" />
          <circle cx="110" cy="48" r="1.8" />
        </g>
      </svg>
    );
  }

  if (id === 'demo-abura-sauce') {
    return (
      <svg viewBox="0 0 140 100" className={className} style={style} aria-label={name}>
        <path
          d="M24 52 C44 26, 94 24, 114 52 C102 74, 44 76, 24 52 Z"
          fill="#4A210E"
          fillOpacity="0.42"
        />
        <path
          d="M32 48 C56 32, 86 64, 110 46"
          fill="none"
          stroke="#6A3316"
          strokeWidth="6"
          strokeLinecap="round"
          strokeOpacity="0.72"
        />
      </svg>
    );
  }

  // Default: Rayu Chili Oil swirl
  return (
    <svg viewBox="0 0 140 100" className={className} style={style} aria-label={name}>
      <path
        d="M22 44 C46 22, 68 72, 96 42 C108 30, 120 48, 124 56"
        fill="none"
        stroke="#C42117"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeOpacity="0.82"
      />
      <circle cx="38" cy="64" r="5" fill="#C42117" fillOpacity="0.72" />
      <circle cx="84" cy="68" r="4" fill="#D93624" fillOpacity="0.76" />
      <circle cx="108" cy="34" r="3.5" fill="#C42117" fillOpacity="0.74" />
    </svg>
  );
}
