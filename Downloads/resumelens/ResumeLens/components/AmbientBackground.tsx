const TINTS = ["ivory", "sky", "sage", "ivory"] as const; // last panel clones the first so the loop is seamless

export function AmbientBackground() {
  return (
    <div aria-hidden="true" className="rl-ambient">
      <div className="rl-strip">
        {TINTS.map((tint, i) => (
          <div key={i} className={`rl-panel-bg rl-tint-${tint}`}>
            <i className="rl-sheet rl-sheet-a" />
            <i className="rl-sheet rl-sheet-b" />
          </div>
        ))}
      </div>
      <div className="rl-glow" />
      <div className="rl-grain absolute inset-0" />
    </div>
  );
}
