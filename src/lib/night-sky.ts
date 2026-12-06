export function meteorVelocity(side: "left" | "right", speed: number) {
  return { vx: side === "left" ? speed : -speed, vy: speed * 0.34 };
}

/** Life drain per frame so a meteor fully crosses to the opposite edge (plus its tail) before fading. */
export function meteorDecay(side: "left" | "right", startX: number, width: number, speed: number) {
  const distance = (side === "left" ? width - startX : startX) + speed * 14;
  return speed / Math.max(distance, 1);
}

/** Smooth, deterministic turbulence; independent seeds avoid synchronized blinking. */
function turbulence(seconds: number, frequency: number, seed: number) {
  const tick = seconds * frequency;
  const index = Math.floor(tick);
  const fraction = tick - index;
  const sample = (n: number) => {
    const value = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453;
    return (value - Math.floor(value)) * 2 - 1;
  };
  const blend = fraction * fraction * (3 - 2 * fraction);
  return sample(index) * (1 - blend) + sample(index + 1) * blend;
}

export function atmosphericScintillation(seconds: number, seed: number, magnitude: number, height: number) {
  const brightness = Math.max(0, Math.min(1, magnitude));
  const horizon = Math.max(0, Math.min(1, height)) ** 2;
  const amplitude = (0.006 + brightness ** 2 * 0.074) * (0.22 + horizon * 0.78);
  const noise = turbulence(seconds, 9 + (seed % 7), seed) * 0.72
    + turbulence(seconds, 19 + (seed % 11), seed + 137) * 0.28;
  const chromatic = turbulence(seconds, 12 + (seed % 5), seed + 431);
  // Only the strongest turbulence moments disperse appreciable colour.
  const dispersion = Math.max(0, Math.abs(chromatic) - 0.55) / 0.45;
  return {
    intensity: 1 + amplitude * noise,
    color: chromatic < 0 ? "blue" as const : "amber" as const,
    colorStrength: dispersion * brightness ** 2 * (0.02 + horizon * 0.2),
  };
}
