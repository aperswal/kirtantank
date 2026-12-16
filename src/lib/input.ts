/** Shared between keyboard navigation and the touch controls. Jump is consumed once. */
export interface MovementInput {
  x: number;
  z: number;
  jump: boolean;
  running: boolean;
}
