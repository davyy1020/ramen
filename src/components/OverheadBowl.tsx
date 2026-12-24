import { useState } from 'react';

interface OverheadBowlProps {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  /** Zoom scale to crop the circular ceramic bowl cleanly from its square studio frame */
  cropScale?: number;
}

export function OverheadBowl({
  src,
  alt,
  className = '',
  priority = false,
  cropScale = 1.62,
}: OverheadBowlProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className={`overhead-bowl overhead-bowl-fallback ${className}`} role="img" aria-label={alt}>
        <span>{alt}</span>
      </div>
    );
  }

  return (
    <div className={`overhead-bowl ${className}`}>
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
    </div>
  );
}
