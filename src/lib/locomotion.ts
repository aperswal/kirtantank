export const PLAYER_FLOOR = 0.07;
export const WALK_SPEED = 2.25;
export const RUN_SPEED = WALK_SPEED * 1.8;
const JUMP_VELOCITY = 4.7;
const GRAVITY = 13.5;

export interface JumpState {
  height: number;
  velocity: number;
  grounded: boolean;
}

export function groundedJump(): JumpState {
  return { height: PLAYER_FLOOR, velocity: 0, grounded: true };
}

/** A one-shot request only launches from the floor; holding never adds lift. */
export function advanceJump(
  state: JumpState,
  elapsed: number,
  requested: boolean,
): JumpState {
  const delta = Number.isFinite(elapsed)
    ? Math.max(0, Math.min(elapsed, 0.05))
    : 0;
  const launches = requested && state.grounded;
  if (state.grounded && !launches) return groundedJump();
  const velocity = launches ? JUMP_VELOCITY : state.velocity;
  const height =
    state.height + velocity * delta - 0.5 * GRAVITY * delta * delta;
  if (height <= PLAYER_FLOOR && !launches) return groundedJump();
  return { height, velocity: velocity - GRAVITY * delta, grounded: false };
}
