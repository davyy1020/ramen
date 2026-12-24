import { useState } from 'react';
import type { SpriteCrop } from '../data/menu';

interface DishVisualProps {
  name: string;
  imagePath?: string;
  spriteCrop?: SpriteCrop;
  alt?: string;
  priority?: boolean;
  className?: string;
}

export function DishVisual({
  name,
  imagePath,
  spriteCrop,
  alt,
  priority = false,
  className = '',
}: DishVisualProps) {
  const [failed, setFailed] = useState(false);

  if (failed || (!imagePath && !spriteCrop)) {
    return (
      <div className={`dish-visual-fallback ${className}`} role="img" aria-label={alt ?? name}>
        <span>{name}</span>
        <small>Foto ilustratif tidak tersedia</small>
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
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        onError={() => setFailed(true)}
      />
    </div>
  );
}
