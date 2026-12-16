import {
  bunnyBed,
  furnitureCollisionBoxes,
  roomBounds,
} from "../scene/room/layout";

export interface FloorPoint {
  x: number;
  z: number;
}

export const WALK_BOUNDS = {
  minX: roomBounds.minX + 0.5,
  maxX: roomBounds.maxX - 0.5,
  minZ: roomBounds.minZ + 0.5,
  maxZ: roomBounds.maxZ - 0.5,
};
const BODY_RADIUS = 0.27;
const GRID = 0.25;
const furniture = furnitureCollisionBoxes;
const bunnyLocation: FloorPoint = { ...bunnyBed };
export function setBunnyLocation(point: FloorPoint): void {
  bunnyLocation.x = point.x;
  bunnyLocation.z = point.z;
}
const bunnyBounds = { minX: -1.25, maxX: 2.5, minZ: 0.75, maxZ: 3.5 };

export function canBunnyWalk(point: FloorPoint, player: FloorPoint): boolean {
  if (!Number.isFinite(point.x) || !Number.isFinite(point.z)) return false;
  if (
    point.x < bunnyBounds.minX ||
    point.x > bunnyBounds.maxX ||
    point.z < bunnyBounds.minZ ||
    point.z > bunnyBounds.maxZ
  )
    return false;
  if (Math.hypot(point.x - player.x, point.z - player.z) < 0.58) return false;
  return !furniture.some(
    (box) =>
      point.x > box.minX - 0.18 &&
      point.x < box.maxX + 0.18 &&
      point.z > box.minZ - 0.18 &&
      point.z < box.maxZ + 0.18,
  );
}

export function bunnyFloorHeight(point: FloorPoint): number {
  const distance = Math.hypot(point.x - bunnyBed.x, point.z - bunnyBed.z);
  return 0.055 + 0.19 * Math.max(0, Math.min(1, (0.64 - distance) / 0.18));
}

export function canWalk(point: FloorPoint): boolean {
  if (!Number.isFinite(point.x) || !Number.isFinite(point.z)) return false;
  if (
    point.x < WALK_BOUNDS.minX ||
    point.x > WALK_BOUNDS.maxX ||
    point.z < WALK_BOUNDS.minZ ||
    point.z > WALK_BOUNDS.maxZ
  )
    return false;
  if (Math.hypot(point.x - bunnyLocation.x, point.z - bunnyLocation.z) < 0.56)
    return false;
  if (
    Math.hypot(point.x - bunnyBed.x, point.z - bunnyBed.z) <
    0.62 + BODY_RADIUS
  )
    return false;
  return !furniture.some(
    (box) =>
      point.x > box.minX - BODY_RADIUS &&
      point.x < box.maxX + BODY_RADIUS &&
      point.z > box.minZ - BODY_RADIUS &&
      point.z < box.maxZ + BODY_RADIUS,
  );
}

/** Small steps prevent a stalled frame from moving through a solid object. */
export function moveWithCollisions(
  position: FloorPoint,
  displacement: FloorPoint,
): FloorPoint {
  if (!Number.isFinite(displacement.x) || !Number.isFinite(displacement.z))
    return position;
  const distance = Math.hypot(displacement.x, displacement.z);
  const steps = Math.max(1, Math.ceil(Math.min(distance, 20) / 0.08));
  const next = { ...position };
  for (let step = 0; step < steps; step += 1) {
    const x = next.x + displacement.x / steps;
    const z = next.z + displacement.z / steps;
    if (canWalk({ x, z: next.z })) next.x = x;
    if (canWalk({ x: next.x, z })) next.z = z;
  }
  return next;
}

/** A small floor grid routes clicks around furniture instead of through it. */
export function findWalkPath(
  start: FloorPoint,
  destination: FloorPoint,
): FloorPoint[] {
  return findPath(start, destination, canWalk, WALK_BOUNDS);
}

export function findBunnyPath(
  start: FloorPoint,
  destination: FloorPoint,
  player: FloorPoint,
): FloorPoint[] {
  return findPath(
    start,
    destination,
    (point) => canBunnyWalk(point, player),
    bunnyBounds,
  );
}

function findPath(
  start: FloorPoint,
  destination: FloorPoint,
  walkable: (point: FloorPoint) => boolean,
  bounds: typeof WALK_BOUNDS,
): FloorPoint[] {
  if (!Number.isFinite(destination.x) || !Number.isFinite(destination.z))
    return [];
  const width = Math.round((bounds.maxX - bounds.minX) / GRID) + 1;
  const height = Math.round((bounds.maxZ - bounds.minZ) / GRID) + 1;
  const pointAt = (index: number): FloorPoint => ({
    x: bounds.minX + (index % width) * GRID,
    z: bounds.minZ + Math.floor(index / width) * GRID,
  });
  const valid = Array.from({ length: width * height }, (_, index) =>
    walkable(pointAt(index)),
  );
  function nearest(point: FloorPoint): number {
    let result = -1;
    let distance = Infinity;
    valid.forEach((allowed, index) => {
      if (!allowed) return;
      const candidate = pointAt(index);
      const squared =
        (candidate.x - point.x) ** 2 + (candidate.z - point.z) ** 2;
      if (squared < distance) {
        distance = squared;
        result = index;
      }
    });
    return result;
  }
  const from = nearest(start);
  const goal = nearest(destination);
  if (from < 0 || goal < 0 || from === goal) return [];
  const parent = new Map<number, number>([[from, -1]]);
  const queue = [from];
  const directions = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ];
  for (let cursor = 0; cursor < queue.length; cursor += 1) {
    const current = queue[cursor];
    if (current === undefined) break;
    if (current === goal) break;
    const col = current % width;
    const row = Math.floor(current / width);
    for (const direction of directions) {
      const dx = direction[0] ?? 0;
      const dz = direction[1] ?? 0;
      const nextCol = col + dx;
      const nextRow = row + dz;
      if (nextCol < 0 || nextCol >= width || nextRow < 0 || nextRow >= height)
        continue;
      const index = nextRow * width + nextCol;
      if (!valid[index] || parent.has(index)) continue;
      if (
        dx !== 0 &&
        dz !== 0 &&
        (!valid[row * width + nextCol] || !valid[nextRow * width + col])
      )
        continue;
      parent.set(index, current);
      queue.push(index);
    }
  }
  if (!parent.has(goal)) return [];
  const path: FloorPoint[] = [];
  let index = goal;
  while (index !== from && index >= 0) {
    path.unshift(pointAt(index));
    index = parent.get(index) ?? -1;
  }
  return path;
}
