import { describe, expect, it } from "vitest";
import { sampleSine, samplingState } from "./signal";

describe("signal playground", () => {
  it("distinguishes reliable sampling, the exact Nyquist limit, and aliasing", () => {
    expect(samplingState(3, 24)).toBe("safe");
    expect(samplingState(3, 6)).toBe("limit");
    expect(samplingState(12, 6)).toBe("aliased");
  });
  it("samples a complete one-second window at evenly spaced times", () => {
    const points = sampleSine(1, 4);
    expect(points.map(({ x }) => x)).toEqual([0, 0.25, 0.5, 0.75, 1]);
    expect(points[1]?.y).toBeCloseTo(1);
    expect(points[3]?.y).toBeCloseTo(-1);
    expect(points[4]?.y).toBeCloseTo(0);
  });
  it("demonstrates indistinguishable sampled waves below the required rate", () => {
    const original = sampleSine(1, 6);
    const aliased = sampleSine(7, 6);
    original.forEach((point, index) =>
      expect(aliased[index]?.y).toBeCloseTo(point.y),
    );
  });
  it("shows how sampling a zero-phase sine at exactly Nyquist can lose the signal", () => {
    sampleSine(3, 6).forEach(({ y }) => expect(y).toBeCloseTo(0));
  });
  it("rejects invalid sample inputs before building an array", () => {
    expect(() => sampleSine(0, 10)).toThrow(RangeError);
    expect(() => sampleSine(1, 0)).toThrow(RangeError);
    expect(() => sampleSine(1, 3.5)).toThrow(RangeError);
    expect(() => sampleSine(1, 1001)).toThrow(RangeError);
    expect(() => samplingState(1, NaN)).toThrow(RangeError);
    expect(() => samplingState(-1, 6)).toThrow(RangeError);
  });
});
