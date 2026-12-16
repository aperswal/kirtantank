import { describe, expect, it } from "vitest";
import {
  advanceJump,
  groundedJump,
  PLAYER_FLOOR,
  RUN_SPEED,
  WALK_SPEED,
} from "./locomotion";
import { canWalk, moveWithCollisions } from "./movement";

describe("character locomotion", () => {
  it("launches, reaches a natural apex and lands exactly on the floor", () => {
    let state = advanceJump(groundedJump(), 1 / 60, true);
    expect(state.grounded).toBe(false);
    expect(state.velocity).toBeGreaterThan(0);
    let peak = state.height;
    let falling = false;
    for (let frame = 0; frame < 90; frame += 1) {
      state = advanceJump(state, 1 / 60, false);
      peak = Math.max(peak, state.height);
      falling ||= state.velocity < 0;
      expect(state.height).toBeGreaterThanOrEqual(PLAYER_FLOOR);
    }
    expect(peak - PLAYER_FLOOR).toBeGreaterThan(0.75);
    expect(peak - PLAYER_FLOOR).toBeLessThan(0.9);
    expect(falling).toBe(true);
    expect(state).toEqual(groundedJump());
  });

  it("ignores a second jump while airborne", () => {
    const airborne = advanceJump(groundedJump(), 0.05, true);
    expect(advanceJump(airborne, 0.05, true)).toEqual(
      advanceJump(airborne, 0.05, false),
    );
  });

  it("clamps delayed frames and leaves the grounded character stationary", () => {
    const airborne = advanceJump(groundedJump(), 1 / 60, true);
    expect(advanceJump(airborne, 100, false)).toEqual(
      advanceJump(airborne, 0.05, false),
    );
    expect(advanceJump(groundedJump(), 100, false)).toEqual(groundedJump());
    expect(advanceJump(groundedJump(), NaN, false)).toEqual(groundedJump());
  });

  it("runs 80 percent faster while retaining collision checks at long steps", () => {
    const start = { x: 0, z: 1 };
    const walk = moveWithCollisions(start, { x: WALK_SPEED * 0.05, z: 0 });
    const run = moveWithCollisions(start, { x: RUN_SPEED * 0.05, z: 0 });
    expect(run.x / walk.x).toBeCloseTo(1.8);
    const atBench = moveWithCollisions(
      { x: -3, z: -2.75 },
      { x: -RUN_SPEED, z: 0 },
    );
    expect(canWalk(atBench)).toBe(true);
    expect(atBench.x).toBeGreaterThanOrEqual(-4.105);
  });
});
