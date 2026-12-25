import { useId } from 'react';

interface MasterCeramicRimProps {
  className?: string;
}

/**
 * V11 Master Reusable Japanese Blue-and-White Ceramic Udon Bowl Rim:
 * - White glazed ceramic rim with subtle radial stoneware shading
 * - Deep cobalt blue (#183665) hand-painted intersecting double-line X-crosses & crescent strokes
 * - Thin warm caramel-brown ceramic lip (#9A5E31)
 * - Transparent circular interior aperture (r=38.5%) so ANY udon food interior renders cleanly inside
 *   the exact same ceramic vessel with zero rim split during transitions.
 */
export function MasterCeramicRim({ className = '' }: MasterCeramicRimProps) {
  const uid = useId().replace(/:/g, '');
  const maskId = `ceramic-hole-${uid}`;
  const glazeId = `ceramic-glaze-${uid}`;
  const lipId = `ceramic-lip-${uid}`;

  // 6 repeating cobalt blue brush sections around the 360-degree inner rim
  const angles = [0, 60, 120, 180, 240, 300];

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
          {/* Transparent center aperture revealing broth & handmade Sanuki noodles */}
          <circle cx="100" cy="100" r="75.5" fill="black" />
        </mask>

        <radialGradient id={glazeId} cx="42%" cy="38%" r="60%">
          <stop offset="68%" stopColor="#EBE3D5" />
          <stop offset="78%" stopColor="#FAF6EE" />
          <stop offset="93%" stopColor="#EFE7D8" />
          <stop offset="100%" stopColor="#CBBBA3" />
        </radialGradient>

        <linearGradient id={lipId} x1="15%" y1="15%" x2="85%" y2="85%">
          <stop offset="0%" stopColor="#C48752" />
          <stop offset="50%" stopColor="#8F5428" />
          <stop offset="100%" stopColor="#623415" />
        </linearGradient>
      </defs>

      <g mask={`url(#${maskId})`}>
        {/* White glazed ceramic rim body */}
        <circle cx="100" cy="100" r="99" fill={`url(#${glazeId})`} />

        {/* Subtle hand-painted cobalt inner rim line */}
        <circle
          cx="100"
          cy="100"
          r="77.5"
          fill="none"
          stroke="#183665"
          strokeWidth="1.2"
          strokeOpacity="0.65"
        />

        {/* Repeating hand-painted cobalt blue intersecting double-line & crescent brush motifs */}
        {angles.map((deg) => (
          <g key={deg} transform={`rotate(${deg} 100 100)`}>
            {/* Intersecting double-line brush cross (# / X motif) */}
            <g stroke="#183665" strokeLinecap="round" strokeOpacity="0.88">
              <path d="M90 12 L103 24" strokeWidth="1.9" />
              <path d="M94 9 L107 21" strokeWidth="1.5" />
              <path d="M106 11 L92 23" strokeWidth="1.9" />
              <path d="M102 8 L88 20" strokeWidth="1.5" />
            </g>
            {/* Alternating sweeping cobalt blue crescent brush stroke */}
            <path
              d="M128 19 C139 24, 148 31, 154 40 C145 36, 136 30, 127 25 Z"
              fill="#1E427A"
              fillOpacity="0.86"
            />
          </g>
        ))}

        {/* Thin warm caramel-brown ceramic outer rim lip */}
        <circle
          cx="100"
          cy="100"
          r="97.8"
          fill="none"
          stroke={`url(#${lipId})`}
          strokeWidth="3.4"
        />

        {/* Subtle upper-left studio specular highlight on ceramic rim */}
        <path
          d="M 28 70 A 78 78 0 0 1 118 14"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeOpacity="0.5"
        />
      </g>

      {/* Soft inner ceramic ambient occlusion shadow onto broth edge */}
      <circle
        cx="100"
        cy="100"
        r="75.5"
        fill="none"
        stroke="rgba(35, 22, 12, 0.32)"
        strokeWidth="3.2"
      />
    </svg>
  );
}
