import { describe, expect, it } from "vitest";
import { AWAKENING_DURATION, AWAKENING_REVEAL, awakeningDelay, awakeningStars } from "@/lib/universe-awakening";

describe("Universe awakening", () => {
  it("awakens outward from the central star rather than all at once", () => {
    expect(awakeningDelay(0.5, 0.5, 1200, 800)).toBe(1);
    expect(awakeningDelay(0.6, 0.5, 1200, 800)).toBeLessThan(awakeningDelay(0.9, 0.5, 1200, 800));
    expect(awakeningDelay(0.1, 0.5, 1200, 800)).toBeCloseTo(awakeningDelay(0.9, 0.5, 1200, 800));
  });
  it("slows the awakening without advancing to another chapter", () => {
    expect(AWAKENING_DURATION).toBeGreaterThan(4);
    expect(AWAKENING_REVEAL).toBeGreaterThan(0.85);
    expect(awakeningDelay(0, 0, 390, 844) + AWAKENING_REVEAL).toBeCloseTo(AWAKENING_DURATION);
  });
  it("starts every star dormant at stable positions", () => {
    const stars = awakeningStars(120);
    expect(stars).toEqual(awakeningStars(120));
    expect(stars).toHaveLength(120);
    expect(stars.every((star) => star.light === 0 && star.x > 0 && star.x < 1 && star.y > 0 && star.y < 1)).toBe(true);
  });
});