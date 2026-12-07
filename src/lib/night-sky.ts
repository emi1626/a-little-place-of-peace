export function meteorVelocity(side: "left" | "right", speed: number) {
  return { vx: side === "left" ? speed : -speed, vy: speed * 0.34 };
}

/** Life drain per frame so a meteor fully crosses to the opposite edge (plus its tail) before fading. */
export function meteorDecay(side: "left" | "right", startX: number, width: number, speed: number) {
  const distance = (side === "left" ? width - startX : startX) + speed * 14;
  return speed / Math.max(distance, 1);
}

/** Number of dust grains emitted for a pointer segment; short, sparse trails stay out of the way of reading. */
export function stardustEmission(distance: number, compact: boolean) {
  if (!Number.isFinite(distance) || distance < 2) return 0;
  return Math.min(compact ? 2 : 4, Math.max(1, Math.floor(distance / 9)));
}

/** A quick, quiet fade: never brighter than 32% opacity and fully gone at the end of life. */
export function stardustOpacity(life: number) {
  const remaining = Math.max(0, Math.min(1, life));
  return remaining * remaining * 0.32;
}

const fraction = (value: number) => value - Math.floor(value);

/** Each star's own slow cycle length, in seconds. */
export function stellarPeriod(seed: number) {
  return 10 + fraction(seed * 0.6180339887) * 15;
}

/**
 * Slow, calm light variation, independent per star (own period and phase), never off.
 * Baselines sit below full brightness so rises are as visible as dips; the halo of
 * bright stars swells and recedes more than the core.
 */
export function stellarBreath(seconds: number, seed: number, magnitude: number) {
  const brightness = Math.max(0, Math.min(1, magnitude));
  const period = stellarPeriod(seed);
  const phase = fraction(seed * 0.3719) * Math.PI * 2;
  const main = Math.sin((seconds / period) * Math.PI * 2 + phase);
  // A slower companion wave keeps consecutive cycles from looking identical.
  const drift = Math.sin((seconds / (period * 2.618)) * Math.PI * 2 + phase * 2.3);
  const wave = main * 0.85 + drift * 0.15;
  return {
    core: 0.82 * (1 + (0.09 + brightness * 0.09) * wave),
    halo: 0.68 * (1 + 0.42 * wave),
    haloScale: 1 + 0.22 * brightness * wave,
  };
}
