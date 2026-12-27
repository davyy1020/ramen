interface NorenCurtainOverlayProps {
  /** Normalized scroll handoff progress (0..1) from Hero into Hinoki Table */
  progress: number;
  visible: boolean;
}

/**
 * GoMore-inspired subtle Japanese Noren curtain reveal:
 * Appears softly at the upper viewport edge during 12%..48% of the Hero -> Builder journey,
 * parting left & right to usher the 3D bowl down onto the Hinoki dining table while keeping
 * the center reading & food area completely unobstructed.
 */
export function NorenCurtainOverlay({ progress, visible }: NorenCurtainOverlayProps) {
  if (!visible) return null;

  // Bell curve visibility peaking around 0.18..0.28 then smoothly parting outward before Builder landing
  const enter = Math.max(0, Math.min(1, (progress - 0.08) / 0.12));
  const exit = Math.max(0, Math.min(1, 1 - (progress - 0.34) / 0.18));
  const opacity = Number((enter * exit * 0.88).toFixed(3));
  if (opacity <= 0.01) return null;

  const partT = Math.max(0, Math.min(1, (progress - 0.1) / 0.34));
  const easedPart = partT * partT * (3 - 2 * partT);
  // Start slightly parted so center reading lane stays completely clear, then sweep cleanly outward
  const shiftPct = 14 + easedPart * 78;

  return (
    <div
      className="v13-noren-portal"
      style={{ opacity }}
      aria-hidden="true"
      data-testid="noren-curtain-overlay"
    >
      <div className="v13-noren-rod" />
      <div
        className="v13-noren-wing v13-noren-wing--left"
        style={{ transform: `translate3d(-${shiftPct.toFixed(2)}%, 0, 0)` }}
      >
        <div className="v13-noren-panel is-indigo">
          <span className="v13-noren-crest" />
        </div>
        <div className="v13-noren-panel is-crimson" />
      </div>

      <div
        className="v13-noren-wing v13-noren-wing--right"
        style={{ transform: `translate3d(${shiftPct.toFixed(2)}%, 0, 0)` }}
      >
        <div className="v13-noren-panel is-crimson" />
        <div className="v13-noren-panel is-indigo">
          <span className="v13-noren-crest" />
        </div>
      </div>
    </div>
  );
}
