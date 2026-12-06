import { describe, expect, it } from "vitest";
import { atmosphericScintillation } from "@/lib/night-sky";

const samples = (magnitude: number, height: number, seed = 42) =>
  Array.from({ length: 600 }, (_, i) => atmosphericScintillation(i / 120, seed, magnitude, height));
const range = (magnitude: number, height: number) => {
  const values = samples(magnitude, height).map((s) => s.intensity);
  return Math.max(...values) - Math.min(...values);
};

describe("Atmospheric scintillation", () => {
  it("never turns a star off; intensity stays within eight percent of its baseline", () => {
    for (const s of samples(1, 1)) {
      expect(s.intensity).toBeGreaterThanOrEqual(0.92);
      expect(s.intensity).toBeLessThanOrEqual(1.08);
    }
  });
  it("makes bright stars fluctuate more than faint stars", () => {
    expect(range(1, 0.8)).toBeGreaterThan(range(0.1, 0.8) * 8);
  });
  it("makes overhead stars fluctuate less than horizon stars", () => {
    expect(range(1, 1)).toBeGreaterThan(range(1, 0) * 4);
  });
  it("changes irregularly several times per second, independently for each star", () => {
    const values = samples(1, 1).map((s) => s.intensity);
    const reversals = values.reduce((count, value, i) => {
      const before = values[i - 1], after = values[i + 1];
      if (before === undefined || after === undefined) return count;
      return count + ((value - before) * (after - value) < 0 ? 1 : 0);
    }, 0);
    expect(reversals).toBeGreaterThan(25);
    expect(samples(1, 1, 42)).not.toEqual(samples(1, 1, 73));
  });
  it("occasionally disperses blue and amber light, strongest on bright low stars", () => {
    const low = samples(1, 1);
    expect(low.some((s) => s.color === "blue" && s.colorStrength > 0.05)).toBe(true);
    expect(low.some((s) => s.color === "amber" && s.colorStrength > 0.05)).toBe(true);
    expect(low.some((s) => s.colorStrength === 0)).toBe(true);
    expect(Math.max(...samples(0.1, 1).map((s) => s.colorStrength))).toBeLessThan(0.003);
    expect(Math.max(...samples(1, 0).map((s) => s.colorStrength))).toBeLessThanOrEqual(0.02);
  });
});