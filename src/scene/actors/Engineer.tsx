import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import {
  CanvasTexture,
  CatmullRomCurve3,
  Group,
  MathUtils,
  RepeatWrapping,
  SRGBColorSpace,
  Vector3,
  type Texture,
} from "three";
import type { ActorsProps } from "./types";
import { Ball, motionPreference } from "./primitives";

const colors = {
  skin: "#bb896d",
  hair: "#232023",
  hoodie: "#29334b",
  rib: "#202b41",
  trousers: "#bf9975",
  shoes: "#f2f0e9",
  soles: "#c6c0b7",
};

function useKnitTexture() {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const context = canvas.getContext("2d");
    if (context) {
      context.fillStyle = "#e3e7ef";
      context.fillRect(0, 0, 64, 64);
      for (let row = 0; row < 16; row += 1) {
        for (let col = 0; col < 16; col += 1) {
          context.fillStyle = "#adb8cb";
          context.fillRect(col * 4, row * 4, 1, 3);
          context.fillStyle = "#f2f4f8";
          context.fillRect(col * 4 + 1, row * 4 + 1, 2, 1);
        }
      }
    }
    const map = new CanvasTexture(canvas);
    map.wrapS = map.wrapT = RepeatWrapping;
    map.repeat.set(4, 5);
    map.colorSpace = SRGBColorSpace;
    return map;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

function CurtainHair() {
  const locks = useMemo(
    () =>
      [-1, 1].map(
        (side) =>
          new CatmullRomCurve3([
            new Vector3(side * 0.025, 0.245, 0.115),
            new Vector3(side * 0.12, 0.25, 0.155),
            new Vector3(side * 0.205, 0.17, 0.15),
            new Vector3(side * 0.245, 0.06, 0.09),
            new Vector3(side * 0.235, -0.08, 0.015),
          ]),
      ),
    [],
  );
  return (
    <group>
      <Ball
        position={[0, 0.12, -0.07]}
        scale={[0.25, 0.205, 0.215]}
        color={colors.hair}
      />
      <Ball
        position={[0, -0.01, -0.165]}
        scale={[0.215, 0.2, 0.105]}
        color={colors.hair}
      />
      {[-1, 1].map((side) => (
        <group key={side} rotation={[0, 0, side * 0.12]}>
          <Ball
            position={[side * 0.205, 0.045, -0.045]}
            scale={[0.095, 0.215, 0.17]}
            color={colors.hair}
          />
        </group>
      ))}
      {locks.map((curve, index) => (
        <mesh key={index} castShadow receiveShadow>
          <tubeGeometry args={[curve, 24, 0.054, 12, false]} />
          <meshStandardMaterial color="#252123" roughness={0.95} />
        </mesh>
      ))}
    </group>
  );
}

function FriendlySmile() {
  const curve = useMemo(
    () =>
      new CatmullRomCurve3([
        new Vector3(-0.06, -0.125, 0.184),
        new Vector3(-0.028, -0.138, 0.189),
        new Vector3(0.028, -0.138, 0.189),
        new Vector3(0.06, -0.125, 0.184),
      ]),
    [],
  );
  return (
    <mesh>
      <tubeGeometry args={[curve, 16, 0.0045, 6, false]} />
      <meshStandardMaterial color="#815a49" roughness={1} />
    </mesh>
  );
}

function Limb({
  arm = false,
  side,
  knit,
}: {
  arm?: boolean;
  side: -1 | 1;
  knit?: Texture;
}) {
  if (arm)
    return (
      <>
        <mesh castShadow position={[0, -0.22, 0]}>
          <capsuleGeometry args={[0.115, 0.3, 5, 12]} />
          <meshStandardMaterial
            color={colors.hoodie}
            map={knit}
            bumpMap={knit}
            bumpScale={0.003}
            roughness={0.95}
          />
        </mesh>
        <mesh position={[0, -0.43, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.09, 0.07, 12]} />
          <meshStandardMaterial color={colors.rib} />
        </mesh>
        <Ball
          position={[0, -0.51, 0.025]}
          scale={[0.085, 0.11, 0.08]}
          color={colors.skin}
        />
        {side === -1 && (
          <group position={[-0.084, -0.4, 0]} rotation={[0, 0, Math.PI / 2]}>
            <mesh>
              <cylinderGeometry args={[0.095, 0.095, 0.065, 12, 1, true]} />
              <meshStandardMaterial color="#383d3b" />
            </mesh>
            <RoundedBox
              args={[0.095, 0.035, 0.075]}
              radius={0.015}
              position={[0, 0.093, 0]}
            >
              <meshStandardMaterial
                color="#152a2c"
                metalness={0.4}
                roughness={0.3}
                emissive="#528f85"
                emissiveIntensity={0.2}
              />
            </RoundedBox>
          </group>
        )}
      </>
    );
  return (
    <>
      <mesh castShadow position={[0, -0.24, 0]}>
        <capsuleGeometry args={[0.12, 0.3, 5, 12]} />
        <meshStandardMaterial color={colors.trousers} roughness={0.95} />
      </mesh>
      <RoundedBox
        castShadow
        receiveShadow
        args={[0.23, 0.15, 0.34]}
        radius={0.06}
        position={[0, -0.49, 0.065]}
      >
        <meshStandardMaterial color={colors.shoes} roughness={0.9} />
      </RoundedBox>
      <RoundedBox
        args={[0.235, 0.045, 0.345]}
        radius={0.018}
        position={[0, -0.552, 0.065]}
      >
        <meshStandardMaterial color={colors.soles} />
      </RoundedBox>
      {[-0.02, 0.035, 0.09].map((z) => (
        <mesh
          key={z}
          position={[0, -0.415, z + 0.06]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.009, 0.009, 0.13, 6]} />
          <meshStandardMaterial color="#fff4de" />
        </mesh>
      ))}
      {[-0.04, 0.015, 0.07].map((z) => (
        <mesh
          key={z}
          position={[side * 0.116, -0.475, z]}
          rotation={[0.45, 0, 0]}
        >
          <boxGeometry args={[0.008, 0.085, 0.027]} />
          <meshStandardMaterial color="#262a32" />
        </mesh>
      ))}
    </>
  );
}

export function Engineer({
  playerRef,
  walking,
}: Pick<ActorsProps, "playerRef" | "walking">) {
  const knit = useKnitTexture();
  const torso = useRef<Group>(null);
  const head = useRef<Group>(null);
  const leftArm = useRef<Group>(null);
  const rightArm = useRef<Group>(null);
  const leftLeg = useRef<Group>(null);
  const rightLeg = useRef<Group>(null);
  const stride = useRef(0);
  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const reduced = motionPreference?.matches ?? false;
    const sleeping = playerRef.current?.userData.activity === "sleeping";
    const moving = walking.current;
    const running = playerRef.current?.userData.running === true;
    const airborne = playerRef.current?.userData.grounded === false;
    if (moving) stride.current += delta * (running ? 17 : 11);
    const swing =
      moving && !airborne
        ? Math.sin(stride.current) * (running ? 0.62 : 0.48)
        : 0;
    if (leftLeg.current)
      leftLeg.current.rotation.x = MathUtils.damp(
        leftLeg.current.rotation.x,
        airborne ? -0.24 : swing,
        14,
        delta,
      );
    if (rightLeg.current)
      rightLeg.current.rotation.x = MathUtils.damp(
        rightLeg.current.rotation.x,
        airborne ? 0.18 : -swing,
        14,
        delta,
      );
    if (leftArm.current)
      leftArm.current.rotation.x = MathUtils.damp(
        leftArm.current.rotation.x,
        airborne ? -0.55 : -swing * 0.7,
        14,
        delta,
      );
    if (rightArm.current)
      rightArm.current.rotation.x = MathUtils.damp(
        rightArm.current.rotation.x,
        airborne ? -0.55 : swing * 0.7,
        14,
        delta,
      );
    if (torso.current)
      torso.current.position.y =
        reduced || airborne
          ? 0
          : moving
            ? Math.abs(Math.cos(stride.current)) * (running ? 0.04 : 0.025)
            : Math.sin(clock.elapsedTime * 1.7) * 0.008;
    if (head.current)
      head.current.rotation.y =
        reduced || moving || sleeping
          ? 0
          : Math.sin(clock.elapsedTime * 0.4) * 0.09;
  });
  return (
    <group ref={playerRef} position={[0, 0.07, 1]}>
      <group ref={torso}>
        <group ref={leftLeg} position={[-0.15, 0.57, 0]}>
          <Limb side={-1} />
        </group>
        <group ref={rightLeg} position={[0.15, 0.57, 0]}>
          <Limb side={1} />
        </group>
        <RoundedBox
          castShadow
          receiveShadow
          args={[0.55, 0.64, 0.35]}
          radius={0.16}
          smoothness={4}
          position={[0, 0.94, 0]}
        >
          <meshStandardMaterial
            color={colors.hoodie}
            map={knit}
            bumpMap={knit}
            bumpScale={0.003}
            roughness={0.95}
          />
        </RoundedBox>
        <RoundedBox
          args={[0.51, 0.1, 0.33]}
          radius={0.04}
          position={[0, 0.65, 0]}
        >
          <meshStandardMaterial color={colors.rib} />
        </RoundedBox>
        <RoundedBox
          args={[0.34, 0.18, 0.024]}
          radius={0.035}
          position={[0, 0.82, 0.188]}
        >
          <meshStandardMaterial
            color={colors.hoodie}
            map={knit}
            roughness={1}
          />
        </RoundedBox>
        <Ball
          position={[0, 1.23, -0.09]}
          scale={[0.25, 0.16, 0.22]}
          color={colors.rib}
        />
        <group
          ref={leftArm}
          position={[-0.33, 1.17, 0]}
          rotation={[0, 0, -0.05]}
        >
          <Limb arm side={-1} knit={knit} />
        </group>
        <group
          ref={rightArm}
          position={[0.33, 1.17, 0]}
          rotation={[0, 0, 0.05]}
        >
          <Limb arm side={1} knit={knit} />
        </group>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.085, 1.075, 0.205]}>
            <cylinderGeometry args={[0.008, 0.008, 0.23, 6]} />
            <meshStandardMaterial color="#353d50" />
          </mesh>
        ))}
        <mesh position={[0, 1.29, 0]}>
          <cylinderGeometry args={[0.09, 0.105, 0.16, 16]} />
          <meshStandardMaterial color={colors.skin} />
        </mesh>
        <group ref={head} position={[0, 1.53, 0]}>
          <Ball
            position={[0, -0.005, 0]}
            scale={[0.245, 0.27, 0.218]}
            color={colors.skin}
          />
          <Ball
            position={[-0.245, -0.015, 0]}
            scale={[0.044, 0.07, 0.044]}
            color={colors.skin}
          />
          <Ball
            position={[0.245, -0.015, 0]}
            scale={[0.044, 0.07, 0.044]}
            color={colors.skin}
          />
          <CurtainHair />
          <Ball
            position={[0, -0.035, 0.22]}
            scale={[0.026, 0.038, 0.025]}
            color="#b27e61"
          />
          {[-1, 1].map((side) => (
            <group key={side}>
              <Ball
                position={[side * 0.095, 0.025, 0.205]}
                scale={[0.02, 0.012, 0.012]}
                color="#302623"
              />
              <mesh
                position={[side * 0.095, 0.072, 0.196]}
                scale={[1, 0.4, 1]}
                rotation={[0, 0, side * 0.07]}
              >
                <torusGeometry args={[0.045, 0.01, 6, 14, Math.PI]} />
                <meshStandardMaterial color="#33282a" />
              </mesh>
            </group>
          ))}
          <FriendlySmile />
        </group>
      </group>
    </group>
  );
}
