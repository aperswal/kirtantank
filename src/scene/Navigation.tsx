import { useEffect, useRef, type ComponentRef, type RefObject } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Group, MathUtils, Vector3 } from "three";
import {
  findWalkPath,
  moveWithCollisions,
  type FloorPoint,
} from "../lib/movement";
import type { MovementInput } from "../lib/input";
import {
  advanceJump,
  groundedJump,
  PLAYER_FLOOR,
  RUN_SPEED,
  WALK_SPEED,
} from "../lib/locomotion";
import { roomBounds } from "./room/layout";

export interface NavigationProps {
  resetKey: number;
  playerRef: RefObject<Group | null>;
  walking: RefObject<boolean>;
  inputRef: RefObject<MovementInput>;
  blocked?: boolean;
}

const overview = { position: [12, 11, 14], target: [0, 1, 0.25] } as const;
const navigationKeys = new Set([
  "w",
  "a",
  "s",
  "d",
  "arrowup",
  "arrowleft",
  "arrowdown",
  "arrowright",
]);
const motionPreference =
  typeof window === "undefined"
    ? null
    : window.matchMedia("(prefers-reduced-motion: reduce)");
let pendingWalk: { destination: FloorPoint; onArrive?: () => void } | null =
  null;

/** Commands use the same collision-safe route as floor clicks. New input cancels arrival. */
export function requestWalk(
  destination: FloorPoint,
  onArrive?: () => void,
): void {
  pendingWalk = { destination, onArrive };
}

function focusBlocksMovement(): boolean {
  const active = document.activeElement;
  return (
    active instanceof HTMLElement &&
    Boolean(
      active.closest(
        'input, textarea, select, [contenteditable="true"], [role="dialog"], [role="menu"], .room-popover',
      ),
    )
  );
}

export function Navigation({
  resetKey,
  playerRef,
  walking,
  inputRef,
  blocked = false,
}: NavigationProps) {
  const { camera, size } = useThree();
  const screenFit = Math.max(
    1,
    Math.min(2.35, (1.35 * size.height) / size.width),
  );
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const keys = useRef(new Set<string>());
  const flying = useRef(true);
  const interacting = useRef(false);
  const walkOffset = useRef(new Vector3(5, 4.4, 6));
  const destinationCamera = useRef(new Vector3());
  const destinationTarget = useRef(new Vector3());
  const frameTarget = useRef(new Vector3());
  const frameCamera = useRef(new Vector3());
  const path = useRef<FloorPoint[]>([]);
  const arrival = useRef<{
    destination: FloorPoint;
    callback: () => void;
  } | null>(null);
  const jump = useRef(groundedJump());
  const jumpRequested = useRef(false);
  const previousReset = useRef(resetKey);

  useEffect(() => {
    keys.current.clear();
    path.current = [];
    pendingWalk = null;
    arrival.current = null;
    walking.current = false;
    inputRef.current = { x: 0, z: 0, jump: false, running: false };
    jumpRequested.current = false;
    jump.current = groundedJump();
    if (playerRef.current) {
      playerRef.current.position.y = PLAYER_FLOOR;
      playerRef.current.userData.grounded = true;
      playerRef.current.userData.running = false;
    }
    if (previousReset.current !== resetKey && playerRef.current) {
      playerRef.current.position.set(0, PLAYER_FLOOR, 1);
      playerRef.current.rotation.set(0, 0, 0);
      walkOffset.current.set(5, 4.4, 6);
    }
    previousReset.current = resetKey;
  }, [resetKey, playerRef, walking, inputRef]);

  useEffect(() => {
    destinationTarget.current.set(...overview.target);
    destinationCamera.current
      .set(...overview.position)
      .sub(destinationTarget.current)
      .multiplyScalar(screenFit)
      .add(destinationTarget.current);
    flying.current = true;
  }, [resetKey, screenFit]);

  useEffect(() => {
    function down(event: KeyboardEvent) {
      if (
        blocked ||
        playerRef.current?.userData.activity === "sleeping" ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        focusBlocksMovement()
      )
        return;
      const key = event.key.toLowerCase();
      if (key === "shift") {
        keys.current.add(key);
        return;
      }
      if (key === " ") {
        if (
          event.target instanceof HTMLElement &&
          event.target.closest('button, a, [role="button"]')
        )
          return;
        event.preventDefault();
        if (!event.repeat && !keys.current.has(key))
          jumpRequested.current = true;
        keys.current.add(key);
        return;
      }
      if (!navigationKeys.has(key)) return;
      event.preventDefault();
      keys.current.add(key);
    }
    function up(event: KeyboardEvent) {
      keys.current.delete(event.key.toLowerCase());
    }
    function clear() {
      keys.current.clear();
      path.current = [];
      pendingWalk = null;
      arrival.current = null;
      jumpRequested.current = false;
      walking.current = false;
      inputRef.current = { x: 0, z: 0, jump: false, running: false };
    }
    function hide() {
      if (document.hidden) clear();
    }
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
      document.removeEventListener("visibilitychange", hide);
      clear();
    };
  }, [walking, blocked, inputRef, playerRef]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const orbit = controls.current;
    const player = playerRef.current;
    if (!orbit || !player) return;
    if (document.hidden) return;
    if (player.userData.activity === "sleeping") {
      keys.current.clear();
      path.current = [];
      pendingWalk = null;
      arrival.current = null;
      jumpRequested.current = false;
      jump.current = groundedJump();
      inputRef.current = { x: 0, z: 0, jump: false, running: false };
      walking.current = false;
      player.userData.grounded = true;
      player.userData.running = false;
      return;
    }
    const reduced = motionPreference?.matches ?? false;
    const isBlocked = blocked || focusBlocksMovement();
    if (isBlocked) {
      keys.current.clear();
      path.current = [];
      pendingWalk = null;
      arrival.current = null;
      jumpRequested.current = false;
      inputRef.current = { x: 0, z: 0, jump: false, running: false };
      walking.current = false;
    }
    const running =
      !isBlocked && (keys.current.has("shift") || inputRef.current.running);
    const wantsJump =
      !isBlocked && (jumpRequested.current || inputRef.current.jump);
    jumpRequested.current = false;
    inputRef.current.jump = false;
    jump.current = advanceJump(jump.current, delta, wantsJump);
    player.position.y = jump.current.height;
    player.userData.grounded = jump.current.grounded;
    player.userData.running = running;
    if (!isBlocked) {
      const held = keys.current;
      let x =
        Number(held.has("d") || held.has("arrowright")) -
        Number(held.has("a") || held.has("arrowleft")) +
        (inputRef.current?.x ?? 0);
      let z =
        Number(held.has("s") || held.has("arrowdown")) -
        Number(held.has("w") || held.has("arrowup")) +
        (inputRef.current?.z ?? 0);
      if (pendingWalk) {
        path.current = findWalkPath(player.position, pendingWalk.destination);
        const nearby =
          Math.hypot(
            player.position.x - pendingWalk.destination.x,
            player.position.z - pendingWalk.destination.z,
          ) < 0.35;
        arrival.current =
          (path.current.length > 0 || nearby) && pendingWalk.onArrive
            ? {
                destination: pendingWalk.destination,
                callback: pendingWalk.onArrive,
              }
            : null;
        pendingWalk = null;
      }
      if (x !== 0 || z !== 0) {
        path.current = [];
        arrival.current = null;
      } else {
        while (
          path.current[0] &&
          Math.hypot(
            path.current[0].x - player.position.x,
            path.current[0].z - player.position.z,
          ) < 0.095
        )
          path.current.shift();
        if (path.current.length === 0 && arrival.current) {
          const { destination, callback } = arrival.current;
          arrival.current = null;
          if (
            Math.hypot(
              player.position.x - destination.x,
              player.position.z - destination.z,
            ) <= 0.3
          )
            callback();
          if (player.userData.activity === "sleeping") {
            walking.current = false;
            return;
          }
        }
        const point = path.current[0];
        if (point) {
          x = point.x - player.position.x;
          z = point.z - player.position.z;
        }
      }
      const length = Math.hypot(x, z);
      const wasWalking = walking.current;
      walking.current = false;
      if (length > 0.001) {
        const step = Math.min(
          (running ? RUN_SPEED : WALK_SPEED) * delta,
          path.current.length ? length : Infinity,
        );
        const next = moveWithCollisions(player.position, {
          x: (x / length) * step,
          z: (z / length) * step,
        });
        const moved =
          Math.hypot(next.x - player.position.x, next.z - player.position.z) >
          0.0001;
        player.position.x = next.x;
        player.position.z = next.z;
        walking.current = moved;
        if (moved) {
          const angle = Math.atan2(x, z);
          const difference = Math.atan2(
            Math.sin(angle - player.rotation.y),
            Math.cos(angle - player.rotation.y),
          );
          player.rotation.y += difference * Math.min(1, delta * 12);
          flying.current = false;
          if (!wasWalking) {
            walkOffset.current.copy(camera.position).sub(orbit.target);
          }
        }
      }
    } else walking.current = false;

    if (flying.current) {
      const blend = reduced ? 1 : 1 - Math.exp(-delta * 4.5);
      camera.position.lerp(destinationCamera.current, blend);
      orbit.target.lerp(destinationTarget.current, blend);
      orbit.update();
      if (camera.position.distanceToSquared(destinationCamera.current) < 0.002)
        flying.current = false;
    } else if (walking.current && !interacting.current) {
      frameTarget.current.copy(player.position).y = PLAYER_FLOOR + 0.8;
      frameCamera.current.copy(frameTarget.current).add(walkOffset.current);
      const blend = reduced ? 1 : 1 - Math.exp(-delta * 5);
      camera.position.lerp(frameCamera.current, blend);
      orbit.target.lerp(frameTarget.current, blend);
      orbit.update();
    }
  });

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      minDistance={5}
      maxDistance={30 * screenFit}
      minPolarAngle={0.2}
      maxPolarAngle={Math.PI / 2.12}
      minAzimuthAngle={-0.4}
      maxAzimuthAngle={Math.PI / 2 + 0.4}
      onStart={() => {
        flying.current = false;
        interacting.current = true;
      }}
      onEnd={() => {
        interacting.current = false;
        if (controls.current)
          walkOffset.current.copy(camera.position).sub(controls.current.target);
      }}
    />
  );
}

/** Invisible picking surface; clicks on room objects should stop propagation. */
export function WalkSurface({ enabled }: { enabled: boolean }) {
  const marker = useRef<Group>(null);
  const markerAt = useRef(-10);
  const elapsed = useRef(0);
  useFrame(({ clock }) => {
    elapsed.current = clock.elapsedTime;
    if (marker.current) {
      marker.current.visible =
        enabled && clock.elapsedTime - markerAt.current < 1.25;
      const scale = MathUtils.lerp(
        0.7,
        1.2,
        Math.min(1, clock.elapsedTime - markerAt.current),
      );
      marker.current.scale.setScalar(scale);
    }
  });
  function click(event: ThreeEvent<MouseEvent>) {
    if (!enabled || event.delta > 5) return;
    event.stopPropagation();
    requestWalk({ x: event.point.x, z: event.point.z });
    markerAt.current = elapsed.current;
    marker.current?.position.set(event.point.x, 0.065, event.point.z);
  }
  return (
    <>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.055, (roomBounds.minZ + roomBounds.maxZ) / 2]}
        onClick={click}
      >
        <planeGeometry
          args={[
            roomBounds.maxX - roomBounds.minX,
            roomBounds.maxZ - roomBounds.minZ,
          ]}
        />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <group ref={marker} visible={false}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.13, 0.16, 32]} />
          <meshBasicMaterial
            color="#f4bc71"
            transparent
            opacity={0.85}
            depthWrite={false}
          />
        </mesh>
      </group>
    </>
  );
}
