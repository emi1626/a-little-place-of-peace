export const AWAKENING_DURATION = 6;
export const AWAKENING_REVEAL = 1.6;

/** Wave arrival uses physical screen distance, not the order stars were generated. */
export function awakeningDelay(x: number, y: number, width: number, height: number) {
  const distance = Math.hypot((x - 0.5) * width, (y - 0.5) * height);
  const farthest = Math.hypot(width / 2, height / 2);
  return 1 + Math.min(1, distance / Math.max(1, farthest)) * (AWAKENING_DURATION - AWAKENING_REVEAL - 1);
}

export function awakeningStars(count: number) {
  let seed = 731;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const columns = Math.ceil(Math.sqrt(count));
  const rows = Math.ceil(count / columns);
  return Array.from({ length: count }, (_, index) => ({
    x: (index % columns + 0.12 + random() * 0.76) / columns,
    y: (Math.floor(index / columns) + 0.12 + random() * 0.76) / rows,
    radius: 0.45 + random() ** 3 * 1.15,
    strength: 0.25 + random() * 0.5,
    light: 0,
  }));
}