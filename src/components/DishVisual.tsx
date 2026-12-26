import { useState } from 'react';
import type { SpriteCrop } from '../data/menu';

interface DishVisualProps {
  name: string;
  category?: string;
  imagePath?: string;
  spriteCrop?: SpriteCrop;
  alt?: string;
  priority?: boolean;
  className?: string;
}

export function DishVisual({
  name,
  category,
  imagePath,
  spriteCrop,
  alt,
  priority = false,
  className = '',
}: DishVisualProps) {
  const [failed, setFailed] = useState(false);

  if (failed || (!imagePath && !spriteCrop)) {
    return (
      <div
        className={`dish-visual-fallback v12-honest-tile ${className}`}
        role="img"
        aria-label={alt ?? `${name} — visual khusus belum tersedia`}
      >
        <span className="v12-honest-cat">{category ?? 'Menu'}</span>
        <strong className="v12-honest-name">{name}</strong>
        <small className="v12-honest-note">Foto resmi</small>
      </div>
    );
  }

  if (spriteCrop) {
    return (
      <div
        className={`dish-visual-box ${className}`}
        role="img"
        aria-label={alt ?? `Ilustrasi konseptual ${name}`}
      >
        <div
          className="dish-visual-sprite"
          style={{
            backgroundImage: `url(${spriteCrop.src})`,
            backgroundSize: spriteCrop.backgroundSize,
            backgroundPosition: spriteCrop.backgroundPosition,
          }}
        />
      </div>
    );
  }

  return (
    <div className={`dish-visual-box ${className}`}>
      <img
        src={imagePath}
        alt={alt ?? `Ilustrasi konseptual ${name}`}
        className="dish-visual-img"
        width={128}
        height={128}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        onError={() => setFailed(true)}
      />
    </div>
  );
}
