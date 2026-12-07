import { describe, expect, it } from "vitest";
import { stellarBreath, stellarPeriod } from "@/lib/night-sky";

// 60 seconds sampled ten times per second.
const samples = (magnitude: number, seed = 42) =>
  Array.from({ length: 600 }, (_, i) => stellarBreath(i / 10, seed, magnitude));
const swing = (values: number[]) => (Math.max(...values) - Math.min(...values)) / (Math.max(...values) + Math.min(...values)) * 2;

describe("Slow stellar light variation", () => {
  it("gives every star its own cycle of 10 to 25 seconds", () => {
    const periods = Array.from({ length: 200 }, (_, i) => stellarPeriod(i * 37.3 + 1));
    for (const p of periods) { expect(p).toBeGreaterThanOrEqual(10); expect(p).toBeLessThanOrEqual(25); }
    expect(new Set(periods.map((p) => p.toFixed(2))).size).toBeGreaterThan(150);
    expect(samples(1, 42)).not.toEqual(samples(1, 73));
  });
  it("changes slowly: no more than a few reversals per minute", () => {
    const values = samples(1).map((s) => s.core);
    const reversals = values.reduce((count, value, i) => {
      const before = values[i - 1], after = values[i + 1];
      if (before === undefined || after === undefined) return count;
      return count + ((value - before) * (after - value) < 0 ? 1 : 0);
    }, 0);
    expect(reversals).toBeLessThanOrEqual(14);
    expect(reversals).toBeGreaterThanOrEqual(4);
  });
  it("never turns a star off and leaves headroom below full brightness", () => {
    for (const m of [0, 0.5, 1]) for (const s of samples(m)) {
      expect(s.core).toBeGreaterThan(0.6);
      expect(s.core).toBeLessThan(1);
      expect(s.halo).toBeGreaterThan(0.3);
      expect(s.halo).toBeLessThan(1);
    }
  });
  it("is clearly more than a 3-6% variation, even on faint stars", () => {
    expect(swing(samples(0).map((s) => s.core))).toBeGreaterThan(0.12);
    expect(swing(samples(1).map((s) => s.core))).toBeGreaterThan(0.25);
  });
  it("makes faint stars vary less than bright ones", () => {
    expect(swing(samples(0).map((s) => s.core))).toBeLessThan(swing(samples(1).map((s) => s.core)));
  });
  it("makes the halo of a bright star change more than its core, swelling and receding", () => {
    const bright = samples(1);
    expect(swing(bright.map((s) => s.halo))).toBeGreaterThan(swing(bright.map((s) => s.core)) * 1.5);
    expect(Math.max(...bright.map((s) => s.haloScale))).toBeGreaterThan(1.12);
    expect(Math.min(...bright.map((s) => s.haloScale))).toBeLessThan(0.88);
  });
});
