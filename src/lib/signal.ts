export interface SignalPoint {
  x: number;
  y: number;
}
export type SamplingState = "safe" | "limit" | "aliased";

export function samplingState(
  frequency: number,
  sampleRate: number,
): SamplingState {
  if (
    !Number.isFinite(frequency) ||
    !Number.isFinite(sampleRate) ||
    frequency <= 0 ||
    sampleRate <= 0
  ) {
    throw new RangeError(
      "Frequency and sample rate must be positive, finite numbers.",
    );
  }
  return sampleRate > 2 * frequency
    ? "safe"
    : sampleRate === 2 * frequency
      ? "limit"
      : "aliased";
}

export function sampleSine(
  frequency: number,
  intervals: number,
): SignalPoint[] {
  if (
    !Number.isFinite(frequency) ||
    frequency <= 0 ||
    !Number.isInteger(intervals) ||
    intervals < 1 ||
    intervals > 1000
  ) {
    throw new RangeError(
      "Use a positive frequency and between 1 and 1000 sample intervals.",
    );
  }
  return Array.from({ length: intervals + 1 }, (_, index) => {
    const x = index / intervals;
    return { x, y: Math.sin(2 * Math.PI * frequency * x) };
  });
}
