import { useState } from 'react';
import { MasterCeramicRim } from './MasterCeramicRim';

export interface DishBowlCalibration {
  cropScale: number;
  txPct: number;
  tyPct: number;
}

/**
 * Individually calibrated inner-aperture scale and center offset for every 1024x1024
 * overhead bowl photograph (measured from actual dark stoneware rim boundaries)
 * so ZERO legacy black bowl rim appears inside the master blue-and-white ceramic rim,
 * even at 200% zoom across Hero, Builder, MenuExplorer, Summary, and Simpanan.
 */
const DISH_BOWL_CALIBRATION: Readonly<Record<string, DishBowlCalibration>> = {
  niku: { cropScale: 2.18, txPct: -0.2, tyPct: -0.4 },
  'beef-curry': { cropScale: 2.13, txPct: 0.1, tyPct: -0.2 },
  'spicy-tori-baitan': { cropScale: 2.04, txPct: -0.3, tyPct: -0.8 },
  'tori-baitan': { cropScale: 2.14, txPct: 0, tyPct: -0.4 },
  'chicken-katsu-curry': { cropScale: 1.98, txPct: 0, tyPct: 0 },
  kake: { cropScale: 1.98, txPct: 0.1, tyPct: -0.2 },
};

const DEFAULT_CALIBRATION: DishBowlCalibration = {
  cropScale: 2.14,
  txPct: 0,
  tyPct: -0.3,
};

interface OverheadBowlProps {
  src: string;
  alt: string;
  /** Dish ID used to look up individually calibrated inner-circle crop & center offset */
  dishId?: string;
  /** Render the master blue-and-white ceramic rim (false when parent renders single shared rim) */
  showCeramicRim?: boolean;
  className?: string;
  priority?: boolean;
  /** Optional manual override (defaults to calibrated DISH_BOWL_CALIBRATION[dishId]) */
  cropScale?: number;
}

export function OverheadBowl({
  src,
  alt,
  dishId,
  showCeramicRim = true,
  className = '',
  priority = false,
  cropScale,
}: OverheadBowlProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className={`overhead-bowl v11-master-bowl overhead-bowl-fallback ${className}`} role="img" aria-label={alt}>
        <div className="v11-bowl-interior-clip v12-bowl-fallback-inner">
          <span>{alt || 'Visual udon tidak tersedia'}</span>
        </div>
        {showCeramicRim ? <MasterCeramicRim /> : null}
      </div>
    );
  }

  const cal = (dishId ? DISH_BOWL_CALIBRATION[dishId] : undefined) ?? DEFAULT_CALIBRATION;
  const resolvedScale = cropScale ?? cal.cropScale;

  return (
    <div className={`overhead-bowl v11-master-bowl ${className}`}>
      <div className="v11-bowl-interior-clip">
        <img
          src={src}
          alt={alt}
          className="overhead-bowl-img"
          style={{
            transform: `translate(${cal.txPct}%, ${cal.tyPct}%) scale(${resolvedScale})`,
          }}
          width={512}
          height={512}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          fetchPriority={priority ? 'high' : undefined}
          onError={() => setFailed(true)}
        />
      </div>

      {showCeramicRim ? <MasterCeramicRim /> : null}
    </div>
  );
}
