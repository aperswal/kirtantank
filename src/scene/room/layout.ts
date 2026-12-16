/** Metre-scale apartment layout shared by rendering, navigation and hotspots. */
export const roomBounds = { minX: -5.5, maxX: 5.5, minZ: -4, maxZ: 4.5 };
export const furnitureCollisionBoxes = [
  { minX: -5.15, maxX: -2.3, minZ: -3.825, maxZ: -3.075 }, // L bench rear
  { minX: -5.125, maxX: -4.375, minZ: -3.075, maxZ: -1.2 }, // L bench return
  { minX: -4.1, maxX: -3.43, minZ: -2.25, maxZ: -1.65 }, // desk chair
  { minX: 1.58, maxX: 4.75, minZ: -4, maxZ: -3.02 }, // kitchen counter
  { minX: 4.25, maxX: 5.0, minZ: -2.7, maxZ: -1.9 }, // fridge
  { minX: 2.36, maxX: 3.69, minZ: -2.03, maxZ: -1.21 }, // preparation island
  { minX: 1.61, maxX: 2.49, minZ: 3.25, maxZ: 3.85 }, // contact side table
  { minX: -4.93, maxX: -3.07, minZ: 0.89, maxZ: 3.27 }, // bed
  { minX: -5.27, maxX: -4.53, minZ: 3.43, maxZ: 4.17 }, // bedroom floor plant
  { minX: -5.38, maxX: -4.92, minZ: 0.925, maxZ: 1.475 }, // bedside table
  { minX: 2.6, maxX: 5, minZ: 3.1, maxZ: 4 }, // sofa
  { minX: 2.85, maxX: 4.35, minZ: 1.6, maxZ: 2.4 }, // coffee table
  { minX: 2.575, maxX: 4.825, minZ: 0.425, maxZ: 0.875 }, // television console
];
export const sectionAnchors: Record<string, [number, number, number]> = {
  signal: [-3, 1.2, -3.42],
  work: [-4.7, 1.2, -1.95],
  kitchen: [3.6, 1.4, -3.28],
  books: [-5, 2.55, -2.1],
  contact: [1.95, 1.1, 3.59],
};
export const bedSurface = {
  center: [-4, 0.72, 2.1] as [number, number, number],
  width: 1.8,
  length: 2.3,
};
export const sleepEndpoints = {
  head: [-4, 0.84, 1.25] as [number, number, number],
  feet: [-4, 0.76, 2.85] as [number, number, number],
};
export const bunnyBed = { x: 0.5, z: 3.5 };

export const bedInteraction = {
  approach: { x: -2.6, z: 2.1 },
  sleepFoot: [-4, 0.82, 2.85] as [number, number, number],
};
