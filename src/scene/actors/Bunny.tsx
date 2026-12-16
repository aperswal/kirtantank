import { useEffect, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Group, MathUtils } from "three";
import {
  bunnyFloorHeight,
  canBunnyWalk,
  findBunnyPath,
  setBunnyLocation,
  type FloorPoint,
} from "../../lib/movement";
import { Hotspot } from "../Hotspot";
import { bunnyBed } from "../room/layout";
import type { ActorsProps } from "./types";
import { Ball, motionPreference } from "./primitives";

const bunnyDestinations: FloorPoint[] = [
  { x: 0.5, z: 2.75 },
  { x: -0.75, z: 1.5 },
  { x: 1.5, z: 1.3 },
  bunnyBed,
  { x: 2.1, z: 3.25 },
  { x: 0.25, z: 3.1 },
];

export function Bunny({
  onSelect,
  playerRef,
  active,
}: Pick<ActorsProps, "onSelect" | "playerRef" | "active">) {
  const root = useRef<Group>(null);
  const body = useRef<Group>(null);
  const leftEar = useRef<Group>(null);
  const rightEar = useRef<Group>(null);
  const hopStarted = useRef(-10);
  const elapsed = useRef(0);
  const roam = useRef({
    route: [] as FloorPoint[],
    wait: 2.8,
    progress: 0,
    hopping: false,
    start: { ...bunnyBed },
    end: { ...bunnyBed },
    destination: 0,
    hops: 0,
  });
  useEffect(() => {
    setBunnyLocation(bunnyBed);
    return () => setBunnyLocation(bunnyBed);
  }, []);
  useFrame(({ clock }, rawDelta) => {
    if (document.hidden) return;
    const time = clock.elapsedTime;
    elapsed.current = time;
    const reduced = motionPreference?.matches ?? false;
    const hop = time - hopStarted.current;
    const delta = Math.min(rawDelta, 0.05);
    const state = roam.current;
    const rabbit = root.current;
    const player = playerRef.current;
    let hopLift = 0;
    if (rabbit && player && !reduced && active !== "bunny") {
      if (state.hopping) {
        state.progress = Math.min(1, state.progress + delta / 0.4);
        const next = {
          x: MathUtils.lerp(state.start.x, state.end.x, state.progress),
          z: MathUtils.lerp(state.start.z, state.end.z, state.progress),
        };
        if (canBunnyWalk(next, player.position)) {
          rabbit.position.x = next.x;
          rabbit.position.z = next.z;
          hopLift = Math.sin(state.progress * Math.PI) * 0.13;
          const angle = Math.atan2(
            state.end.x - state.start.x,
            state.end.z - state.start.z,
          );
          const difference = Math.atan2(
            Math.sin(angle - rabbit.rotation.y),
            Math.cos(angle - rabbit.rotation.y),
          );
          rabbit.rotation.y += difference * Math.min(1, delta * 12);
        } else {
          state.hopping = false;
          state.route = [];
          state.wait = 1.8;
        }
        if (state.progress >= 1) {
          state.hopping = false;
          state.hops += 1;
          state.wait =
            state.route.length === 0 ? 2.5 : state.hops % 4 === 0 ? 0.8 : 0.045;
        }
      } else {
        state.wait -= delta;
        if (state.wait <= 0) {
          if (!state.route.length) {
            const destination =
              bunnyDestinations[state.destination % bunnyDestinations.length];
            state.destination += 1;
            if (destination)
              state.route = findBunnyPath(
                rabbit.position,
                destination,
                player.position,
              );
          }
          const next = state.route.shift();
          if (next && canBunnyWalk(next, player.position)) {
            state.start = { x: rabbit.position.x, z: rabbit.position.z };
            state.end = next;
            state.progress = 0;
            state.hopping = true;
          } else {
            state.route = [];
            state.wait = 1.8;
          }
        }
      }
      rabbit.position.y = bunnyFloorHeight(rabbit.position);
    }
    if (rabbit) setBunnyLocation(rabbit.position);
    if (body.current) {
      body.current.position.y =
        !reduced && hop < 0.65
          ? Math.sin((hop / 0.65) * Math.PI) * 0.24
          : hopLift;
      body.current.scale.y = reduced ? 1 : 1 + Math.sin(time * 2) * 0.014;
    }
    if (leftEar.current)
      leftEar.current.rotation.z =
        -0.15 + (reduced ? 0 : Math.sin(time * 0.8) * 0.06);
    if (rightEar.current)
      rightEar.current.rotation.z =
        0.2 + (reduced ? 0 : Math.sin(time * 0.8 + 0.8) * 0.045);
  });
  function selectBunny() {
    hopStarted.current = elapsed.current;
    roam.current.hopping = false;
    roam.current.route = [];
    roam.current.wait = 4;
    onSelect("bunny");
  }
  function pet(event: ThreeEvent<MouseEvent>) {
    event.stopPropagation();
    selectBunny();
  }
  return (
    <group
      ref={root}
      position={[bunnyBed.x, 0.245, bunnyBed.z]}
      rotation={[0, -0.35, 0]}
    >
      <Hotspot
        position={[0, 1.1, 0]}
        label="Pet the bunny"
        hidden={!!active}
        onClick={selectBunny}
      />
      <group
        ref={body}
        onClick={pet}
        onPointerOver={(event) => {
          event.stopPropagation();
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "";
        }}
      >
        <Ball
          position={[0, 0.22, 0]}
          scale={[0.24, 0.25, 0.31]}
          color="#eee3ce"
        />
        <Ball
          position={[0, 0.4, 0.18]}
          scale={[0.21, 0.2, 0.2]}
          color="#fff1dc"
        />
        <Ball
          position={[0, 0.22, -0.3]}
          scale={[0.11, 0.11, 0.11]}
          color="#fff7e8"
        />
        <Ball
          position={[-0.15, 0.07, 0.22]}
          scale={[0.11, 0.075, 0.16]}
          color="#fff1dc"
        />
        <Ball
          position={[0.15, 0.07, 0.22]}
          scale={[0.11, 0.075, 0.16]}
          color="#fff1dc"
        />
        <group
          ref={leftEar}
          position={[-0.11, 0.52, 0.12]}
          rotation={[0, 0, -0.15]}
        >
          <Ball
            position={[0, 0.2, 0]}
            scale={[0.065, 0.245, 0.055]}
            color="#fff1dc"
          />
          <Ball
            position={[0, 0.2, 0.041]}
            scale={[0.034, 0.19, 0.018]}
            color="#dba3a0"
          />
        </group>
        <group
          ref={rightEar}
          position={[0.1, 0.52, 0.12]}
          rotation={[0, 0, 0.2]}
        >
          <Ball
            position={[0, 0.2, 0]}
            scale={[0.065, 0.245, 0.055]}
            color="#fff1dc"
          />
          <Ball
            position={[0, 0.2, 0.041]}
            scale={[0.034, 0.19, 0.018]}
            color="#dba3a0"
          />
        </group>
        {[-1, 1].map((side) => (
          <group key={side}>
            <Ball
              position={[side * 0.135, 0.43, 0.333]}
              scale={[0.025, 0.033, 0.022]}
              color="#24212a"
              roughness={0.15}
            />
            <Ball
              position={[side * 0.139 - 0.007, 0.44, 0.35]}
              scale={[0.007, 0.009, 0.005]}
              color="#ffffff"
            />
            <Ball
              position={[side * 0.047, 0.347, 0.363]}
              scale={[0.052, 0.035, 0.024]}
              color="#fff8ea"
            />
          </group>
        ))}
        <Ball
          position={[0, 0.37, 0.38]}
          scale={[0.026, 0.02, 0.019]}
          color="#ca8b87"
        />
      </group>
    </group>
  );
}
