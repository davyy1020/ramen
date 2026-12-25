interface UtensilChopsticksProps {
  className?: string;
}

/**
 * Original minimal Japanese dark-cedar & vermilion-lacquer chopsticks visual
 * used across Hero utensil-driven reveals, Scroll bowl handoff, and Builder tabletop.
 */
export function UtensilChopsticks({ className = '' }: UtensilChopsticksProps) {
  return (
    <div className={`v6-utensil ${className}`} aria-hidden="true">
      <svg
        viewBox="0 0 44 360"
        fill="none"
        className="v6-utensil-svg"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="woodStickA" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6D4120" />
            <stop offset="45%" stopColor="#8F5B32" />
            <stop offset="100%" stopColor="#43240F" />
          </linearGradient>
          <linearGradient id="woodStickB" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#5C3418" />
            <stop offset="50%" stopColor="#7C4D27" />
            <stop offset="100%" stopColor="#381D0B" />
          </linearGradient>
        </defs>
        {/* Left chopstick */}
        <path d="M11 8 L17 8 L15.5 350 C15.4 353 12.6 353 12.5 350 Z" fill="url(#woodStickA)" />
        <rect x="11" y="8" width="6" height="44" rx="2" fill="#9E1B20" />
        <rect x="11.2" y="52" width="5.6" height="4" fill="#D8B37C" />
        {/* Right chopstick */}
        <path d="M27 8 L33 8 L31.5 350 C31.4 353 28.6 353 28.5 350 Z" fill="url(#woodStickB)" />
        <rect x="27" y="8" width="6" height="44" rx="2" fill="#85181B" />
        <rect x="27.2" y="52" width="5.6" height="4" fill="#D8B37C" />
      </svg>
    </div>
  );
}
