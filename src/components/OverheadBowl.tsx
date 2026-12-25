import { useState } from 'react';
import { MasterCeramicRim } from './MasterCeramicRim';

interface OverheadBowlProps {
  src: string;
  alt: string;
  /** Optional dish ID to apply authentic broth glaze accents (e.g. crimson Beef Mala) */
  dishId?: string;
  /** Render the master blue-and-white ceramic rim (set false when an outer parent renders the single shared rim) */
  showCeramicRim?: boolean;
  className?: string;
  priority?: boolean;
  /** Zoom scale to crop strictly inside the edible broth & udon interior (eliminating old black rim) */
  cropScale?: number;
}

export function OverheadBowl({
  src,
  alt,
  dishId,
  showCeramicRim = true,
  className = '',
  priority = false,
  cropScale = 2.08,
}: OverheadBowlProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className={`overhead-bowl overhead-bowl-fallback ${className}`} role="img" aria-label={alt}>
        <span>{alt}</span>
      </div>
    );
  }

  const isMala = dishId === 'beef-mala';

  return (
    <div className={`overhead-bowl v11-master-bowl ${className}`}>
      {/* Edible broth & Sanuki udon interior clipped cleanly inside the ceramic rim */}
      <div className="v11-bowl-interior-clip">
        <img
          src={src}
          alt={alt}
          className="overhead-bowl-img"
          style={{ transform: `scale(${cropScale})` }}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          fetchPriority={priority ? 'high' : undefined}
          onError={() => setFailed(true)}
        />
        {isMala ? <div className="v11-mala-broth-glaze" aria-hidden="true" /> : null}
      </div>

      {/* Master Blue-and-White Ceramic Rim */}
      {showCeramicRim ? <MasterCeramicRim /> : null}
    </div>
  );
}
