import { afterEach, describe, expect, it } from "vitest";
import {
  bunnyFloorHeight,
  canBunnyWalk,
  canWalk,
  findBunnyPath,
  findWalkPath,
  moveWithCollisions,
  setBunnyLocation,
  WALK_BOUNDS,
} from "./movement";
import { bunnyBed } from "../scene/room/layout";

afterEach(() => {
  setBunnyLocation(bunnyBed);
});

describe("room navigation", () => {
  it("keeps the character inside the floor even after a long frame", () => {
    const result = moveWithCollisions({ x: 0, z: 1 }, { x: 40, z: 40 });
    expect(result.x).toBeLessThanOrEqual(WALK_BOUNDS.maxX);
    expect(result.z).toBeLessThanOrEqual(WALK_BOUNDS.maxZ);
    expect(canWalk(result)).toBe(true);
  });

  it("slides along furniture without walking into it", () => {
    const result = moveWithCollisions({ x: -4, z: -2.8 }, { x: -0.4, z: 0.18 });
    expect(result.x).toBeGreaterThanOrEqual(-4.105);
    expect(result.z).toBeGreaterThan(-2.8);
    expect(canWalk(result)).toBe(true);
  });

  it("routes a floor click around the bunny instead of through it", () => {
    const path = findWalkPath({ x: 0.2, z: 2.65 }, { x: 2.25, z: 1.5 });
    expect(path.length).toBeGreaterThan(0);
    expect(path.every(canWalk)).toBe(true);
    expect(path.some((point) => point.z < bunnyBed.z - 0.89)).toBe(true);
    const last = path.at(-1);
    expect(last).toEqual({ x: 2.25, z: 1.5 });
  });

  it("finds a safe destination when the click lands inside furniture", () => {
    const path = findWalkPath({ x: 0, z: 1 }, { x: -4, z: -3 });
    expect(path.length).toBeGreaterThan(0);
    expect(path.every(canWalk)).toBe(true);
  });

  it("can follow each route without becoming trapped at an obstacle corner", () => {
    const approaches = [
      { x: -2.6, z: 2.1 }, // bedside sleep interaction
      { x: -2.85, z: -1.95 }, // chair inside the corner L desk
      { x: -3, z: -2.65 }, // signal equipment on rear bench
      { x: 3.4, z: -2.6 }, // kitchen between counter and island
      { x: 2.05, z: 2.75 }, // side table approached from front, clear of bunny nook
      { x: 2.2, z: 1.2 }, // television console, approached from left
      { x: 3.6, z: 2.75 }, // clear aisle in front of the sofa
    ];
    for (const destination of approaches) {
      let position = { x: 0, z: 1 };
      const path = findWalkPath(position, destination);
      expect(
        path.length,
        `Route to ${destination.x}, ${destination.z}`,
      ).toBeGreaterThan(0);
      expect(
        Math.hypot(
          (path.at(-1)?.x ?? 100) - destination.x,
          (path.at(-1)?.z ?? 100) - destination.z,
        ),
      ).toBeLessThan(0.3);
      for (const point of path) {
        for (let frame = 0; frame < 50; frame += 1) {
          const x = point.x - position.x;
          const z = point.z - position.z;
          const distance = Math.hypot(x, z);
          if (distance < 0.04) break;
          const step = Math.min(2.25 / 60, distance);
          position = moveWithCollisions(position, {
            x: (x / distance) * step,
            z: (z / distance) * step,
          });
          expect(canWalk(position)).toBe(true);
        }
        expect(
          Math.hypot(point.x - position.x, point.z - position.z),
        ).toBeLessThan(0.04);
      }
    }
  });

  it("rejects non-finite coordinates", () => {
    expect(canWalk({ x: NaN, z: 0 })).toBe(false);
    expect(findWalkPath({ x: 0, z: 0 }, { x: Infinity, z: 2 })).toEqual([]);
    expect(moveWithCollisions({ x: 0, z: 0 }, { x: NaN, z: 1 })).toEqual({
      x: 0,
      z: 0,
    });
  });
});

describe("bunny roaming", () => {
  it("can leave its bed while avoiding the character and furniture", () => {
    const player = { x: 1, z: 2.5 };
    const path = findBunnyPath(bunnyBed, { x: -0.75, z: 1.5 }, player);
    expect(path.length).toBeGreaterThan(5);
    expect(path.every((point) => canBunnyWalk(point, player))).toBe(true);
    expect(
      path.every(
        (point) => Math.hypot(point.x - player.x, point.z - player.z) >= 0.58,
      ),
    ).toBe(true);
  });

  it("keeps roaming inside its floor area and off the lounge furniture", () => {
    const player = { x: 0, z: 1 };
    expect(canBunnyWalk(bunnyBed, player)).toBe(true);
    expect(canBunnyWalk({ x: 3.4, z: 2.8 }, player)).toBe(false);
    expect(canBunnyWalk({ x: 0, z: -1 }, player)).toBe(false);
    expect(canBunnyWalk({ x: 0, z: 1 }, player)).toBe(false);
  });

  it("prevents the character from walking into the roaming bunny", () => {
    expect(canWalk({ x: 0.5, z: 2.5 })).toBe(true);
    setBunnyLocation({ x: 0.5, z: 2.5 });
    expect(canWalk({ x: 0.5, z: 2.5 })).toBe(false);
    expect(canWalk({ x: -0.2, z: 2.5 })).toBe(true);
  });

  it("sets the bunny on the cushion at home and on the floor away from it", () => {
    expect(bunnyFloorHeight(bunnyBed)).toBeCloseTo(0.245);
    expect(bunnyFloorHeight({ x: 0, z: 2.75 })).toBeCloseTo(0.055);
  });
});
