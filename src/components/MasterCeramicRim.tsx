import { useId } from 'react';

interface MasterCeramicRimProps {
  className?: string;
}

/**
 * V12 Master Handcrafted Japanese Ceramic Udon Bowl Rim:
 * - Warm ivory stoneware glaze with realistic inner wall depth gradient & subtle glaze speckles
 * - Organic asymmetrical cobalt blue (#1B3B6B) hand-painted brush strokes (never mechanical identical copies)
 * - Thin toasted caramel-brown stoneware lip (#8E5327) with upper-left softbox specular reflection
 * - Transparent inner aperture (r=75.2) so calibrated food photography sits naturally inside one vessel
 */
export function MasterCeramicRim({ className = '' }: MasterCeramicRimProps) {
  const uid = useId().replace(/:/g, '');
  const maskId = `ceramic-hole-${uid}`;
  const glazeId = `ceramic-glaze-${uid}`;
  const innerWallId = `ceramic-inner-${uid}`;
  const lipId = `ceramic-lip-${uid}`;

  // Organic slight angular & stroke variations around the rim so brushwork looks hand-painted
  const motifAngles = [
    { deg: -4, scale: 1.0, op: 0.86 },
    { deg: 58, scale: 0.96, op: 0.8 },
    { deg: 121, scale: 1.03, op: 0.88 },
    { deg: 179, scale: 0.97, op: 0.82 },
    { deg: 242, scale: 1.01, op: 0.85 },
    { deg: 301, scale: 0.98, op: 0.78 },
  ];

  return (
    <svg
      viewBox="0 0 200 200"
      className={`v11-ceramic-rim-svg ${className}`}
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <mask id={maskId}>
          <rect width="200" height="200" fill="white" />
          <circle cx="100" cy="100" r="75.2" fill="black" />
        </mask>

        {/* Warm ivory porcelain glaze lit softly from upper-left */}
        <radialGradient id={glazeId} cx="36%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#FDFBF6" />
          <stop offset="62%" stopColor="#F5EFE4" />
          <stop offset="82%" stopColor="#EAE0CF" />
          <stop offset="94%" stopColor="#D7C8B1" />
          <stop offset="100%" stopColor="#BEA98D" />
        </radialGradient>

        {/* Curved interior bowl wall drop-off shadow for authentic ceramic thickness */}
        <radialGradient id={innerWallId} cx="46%" cy="44%" r="54%">
          <stop offset="68%" stopColor="rgba(34, 21, 10, 0)" />
          <stop offset="88%" stopColor="rgba(42, 26, 13, 0.14)" />
          <stop offset="97%" stopColor="rgba(26, 14, 7, 0.34)" />
          <stop offset="100%" stopColor="rgba(20, 10, 4, 0.48)" />
        </radialGradient>

        <linearGradient id={lipId} x1="14%" y1="12%" x2="88%" y2="88%">
          <stop offset="0%" stopColor="#B87A45" />
          <stop offset="38%" stopColor="#8E5327" />
          <stop offset="76%" stopColor="#6D3B18" />
          <stop offset="100%" stopColor="#4F280E" />
        </linearGradient>
      </defs>

      <g mask={`url(#${maskId})`}>
        {/* Porcelain body */}
        <circle cx="100" cy="100" r="99" fill={`url(#${glazeId})`} />

        {/* Subtle organic stoneware flecking under glaze */}
        <g fill="#7A654E" fillOpacity="0.14">
          <circle cx="48" cy="36" r="0.9" />
          <circle cx="164" cy="68" r="0.8" />
          <circle cx="152" cy="164" r="1.1" />
          <circle cx="34" cy="138" r="0.8" />
          <circle cx="94" cy="186" r="0.9" />
          <circle cx="118" cy="15" r="0.7" />
        </g>

        {/* Hand-drawn inner cobalt ink ring (slightly broken organic weight) */}
        <circle
          cx="100"
          cy="100"
          r="77.4"
          fill="none"
          stroke="#1B3B6B"
          strokeWidth="1.1"
          strokeOpacity="0.54"
          strokeDasharray="110 3 160 2 140 3"
        />

        {/* Hand-painted asymmetrical cobalt blue brush crosses & sweeping crescents */}
        {motifAngles.map(({ deg, scale, op }) => (
          <g key={deg} transform={`rotate(${deg} 100 100)`} opacity={op}>
            <g
              transform={`translate(100 16) scale(${scale}) translate(-100 -16)`}
              stroke="#1B3B6B"
              strokeLinecap="round"
            >
              <path d="M90.5 12.2 Q96.5 17.6 102.5 23.2" strokeWidth="1.85" fill="none" />
              <path d="M94.2 9.2 Q100.5 14.8 106.4 20.6" strokeWidth="1.35" fill="none" />
              <path d="M105.6 11.4 Q98.8 17.1 92.2 22.8" strokeWidth="1.95" fill="none" />
              <path d="M101.8 8.6 Q95.2 14.3 88.8 19.6" strokeWidth="1.25" fill="none" />
            </g>
            {/* Tapered sumi-cobalt brush crescent */}
            <path
              d="M128 19.5 C138.5 23.8, 147.8 30.8, 153.2 39.4 C144.6 35.6, 136.4 30.2, 127.4 25.1 C126.4 23.2, 126.8 20.6, 128 19.5 Z"
              fill="#20457D"
              fillOpacity="0.82"
            />
          </g>
        ))}

        {/* Fine warm caramel stoneware outer rim lip */}
        <circle
          cx="100"
          cy="100"
          r="97.8"
          fill="none"
          stroke={`url(#${lipId})`}
          strokeWidth="3.1"
        />

        {/* Soft upper-left studio softbox glaze reflection */}
        <path
          d="M 25 76 A 79 79 0 0 1 124 14"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeOpacity="0.56"
        />
        <path
          d="M 18 96 A 84 84 0 0 1 82 14"
          fill="none"
          stroke="#FFFDF9"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeOpacity="0.4"
        />
      </g>

      {/* Curved inner stoneware depth shadow falling onto broth rim */}
      <circle cx="100" cy="100" r="75.2" fill={`url(#${innerWallId})`} />
      <circle
        cx="100"
        cy="100"
        r="75.2"
        fill="none"
        stroke="rgba(32, 18, 8, 0.34)"
        strokeWidth="2.4"
      />
    </svg>
  );
}
