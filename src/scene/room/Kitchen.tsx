import { useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { roomControls, useRoomControls } from "../../state/roomControls";
import {
  Block,
  Cylinder,
  Ball,
  Pipe,
  Label,
  Target,
  Jar,
  Vessel,
  C,
  type Vec3,
  type RoomProps,
} from "./primitives";
function Steam({ at }: { at: Vec3 }) {
  const group = useRef<THREE.Group>(null);
  const reduced =
    typeof matchMedia !== "undefined" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches;
  useFrame(({ clock }) => {
    if (reduced || !group.current) return;
    group.current.children.forEach((m, i) => {
      const t = (clock.elapsedTime * 0.27 + i * 0.25) % 1;
      m.position.set(
        Math.sin(t * 5 + i) * 0.08,
        t * 0.65,
        Math.cos(t * 4 + i) * 0.04,
      );
      m.scale.setScalar(0.04 + t * 0.07);
      (
        m as THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>
      ).material.opacity = (1 - t) * 0.15;
    });
  });
  return (
    <group position={at} ref={group}>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} scale={0.07}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshStandardMaterial
            color="#fff5e5"
            transparent
            opacity={0.1}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}
export function Kitchen({ active, onSelect, night }: RoomProps) {
  const { tapOn, burnerOn, flavor } = useRoomControls();
  const toggleTap = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 5) return;
    e.stopPropagation();
    roomControls.set({ tapOn: !tapOn });
  };
  const toggleBurner = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 5) return;
    e.stopPropagation();
    roomControls.set({ burnerOn: !burnerOn });
  };
  return (
    <group scale={0.67} position={[1.8, 0, -1.4]}>
      <Block
        at={[2.05, 0.56, -3.12]}
        size={[4.55, 1.12, 1.28]}
        color={C.wood}
        radius={0.04}
      />
      {/* Counter sections leave a real aperture for the inset sink. */}
      <Block
        at={[2.05, 1.43, -2.535]}
        size={[4.65, 0.13, 0.27]}
        color="#d9c6a4"
        radius={0.025}
      />
      <Block
        at={[2.05, 1.43, -3.615]}
        size={[4.65, 0.13, 0.37]}
        color="#d9c6a4"
        radius={0.025}
      />
      <Block
        at={[-0.1, 1.43, -3.05]}
        size={[0.35, 0.13, 0.76]}
        color="#d9c6a4"
        radius={0.015}
      />
      <Block
        at={[2.7, 1.43, -3.05]}
        size={[3.35, 0.13, 0.76]}
        color="#d9c6a4"
        radius={0.015}
      />
      {[0.2, 1.15, 2.1, 3.05, 4].map((x, i) => (
        <group key={x}>
          <Block
            at={[x, 0.73, -2.454]}
            size={[0.85, 1.18, 0.04]}
            color={i % 2 ? "#926341" : "#835939"}
          />
          <Block
            at={[x + 0.25, 1.1, -2.405]}
            size={[0.05, 0.19, 0.04]}
            color="#cbb889"
            metalness={0.6}
          />
          <Block
            at={[x, 0.74, -2.424]}
            size={[0.65, 0.96, 0.02]}
            color={i % 2 ? "#875b3d" : "#795035"}
            radius={0.03}
          />
        </group>
      ))}
      <Block at={[2.1, 2.02, -3.83]} size={[4.5, 0.97, 0.06]} color="#c4cbb5" />
      {Array.from({ length: 13 }, (_, i) => (
        <Block
          key={i}
          at={[-0.1 + i * 0.355, 2.02, -3.791]}
          size={[0.012, 0.97, 0.008]}
          color="#9da895"
          radius={0}
        />
      ))}
      {[1.7, 2.04, 2.37].map((y) => (
        <Block
          key={y}
          at={[2.1, y, -3.79]}
          size={[4.5, 0.012, 0.008]}
          color="#9da895"
          radius={0}
        />
      ))}
      <Block
        at={[2.34, 1.51, -3.06]}
        size={[1.4, 0.08, 1]}
        color="#222c30"
        radius={0.04}
      />
      {[1.98, 2.7].flatMap((x) =>
        [-3.33, -2.82].map((z) => (
          <mesh
            key={`${x}${z}`}
            position={[x, 1.56, z]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <torusGeometry args={[0.175, 0.015, 8, 24]} />
            <meshStandardMaterial
              color="#7f6d62"
              emissive="#bb6032"
              emissiveIntensity={x === 2.7 && burnerOn ? 1.8 : 0}
            />
          </mesh>
        )),
      )}
      <group position={[2.72, 1.64, -2.82]}>
        <Target id="kitchen" active={active} onSelect={onSelect}>
          <Vessel
            at={[0, -0.02, 0]}
            profile={[
              [0, 0],
              [0.23, 0],
              [0.26, 0.025],
              [0.27, 0.3],
              [0.25, 0.305],
              [0.242, 0.045],
              [0, 0.035],
            ]}
            color={C.copper}
            metalness={0.58}
            roughness={0.33}
          />
          <Cylinder
            at={[0, 0.2, 0]}
            radius={0.246}
            height={0.008}
            color={["#965c2f", "#a77b38", "#9e4232"][flavor] ?? "#965c2f"}
          />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <group
              key={i}
              position={[
                Math.sin(i * 2.4) * 0.16,
                0.212,
                Math.cos(i * 2.4) * 0.16,
              ]}
            >
              <Block
                size={[0.055, 0.02, 0.045]}
                color={i % 2 ? "#dcb577" : "#b36d3f"}
                radius={0.012}
                rotation={[0, i, 0]}
              />
              <Block
                at={[0.018, 0.013, 0.01]}
                size={[0.035, 0.006, 0.012]}
                color="#5d7945"
                rotation={[0, i * 0.4, 0]}
              />
            </group>
          ))}
          <mesh position={[0, 0.29, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.264, 0.02, 8, 30]} />
            <meshStandardMaterial
              color="#dfb88c"
              metalness={0.6}
              roughness={0.3}
            />
          </mesh>
          <Block
            at={[-0.34, 0.18, 0]}
            size={[0.2, 0.06, 0.11]}
            color={C.dark}
          />
          <Block at={[0.34, 0.18, 0]} size={[0.2, 0.06, 0.11]} color={C.dark} />
          {burnerOn && <Steam at={[0, 0.3, 0]} />}
        </Target>
      </group>
      <group position={[0.55, 1.5, -3.05]}>
        <Block
          at={[0, -0.235, 0]}
          size={[0.9, 0.035, 0.7]}
          color="#53696a"
          radius={0.07}
          metalness={0.75}
        />
        {[-0.43, 0.43].map((x) => (
          <Block
            key={x}
            at={[x, -0.11, 0]}
            size={[0.035, 0.25, 0.7]}
            color="#a1aeaa"
            metalness={0.75}
            radius={0.018}
          />
        ))}
        {[-0.34, 0.34].map((z) => (
          <Block
            key={z}
            at={[0, -0.11, z]}
            size={[0.88, 0.25, 0.035]}
            color="#899c9a"
            metalness={0.75}
            radius={0.018}
          />
        ))}
        {[-0.46, 0.46].map((x) => (
          <Block
            key={x}
            at={[x, 0, 0]}
            size={[0.065, 0.022, 0.78]}
            color="#c5cec8"
            metalness={0.8}
            radius={0.012}
          />
        ))}
        {[-0.375, 0.375].map((z) => (
          <Block
            key={z}
            at={[0, 0, z]}
            size={[0.98, 0.022, 0.055]}
            color="#c5cec8"
            metalness={0.8}
            radius={0.012}
          />
        ))}
        <Cylinder
          at={[0, -0.212, 0]}
          radius={0.065}
          height={0.008}
          color="#24383a"
          metalness={0.7}
        />
        {[0, 1, 2].map((i) => (
          <Block
            key={i}
            at={[-0.04 + i * 0.04, -0.206, 0]}
            size={[0.008, 0.004, 0.09]}
            color="#829791"
          />
        ))}
        <group
          onClick={toggleTap}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            document.body.style.cursor = "";
          }}
        >
          <Cylinder
            at={[0, 0.035, -0.41]}
            radius={0.075}
            height={0.07}
            color="#a8b9b2"
            metalness={0.85}
          />
          <Pipe
            points={[
              [0, 0, -0.41],
              [0, 0.45, -0.41],
              [0, 0.55, -0.18],
              [0, 0.4, -0.02],
            ]}
            radius={0.028}
            color="#c0cfca"
          />
          <Cylinder
            at={[0.12, 0.06, -0.41]}
            radius={0.03}
            height={0.12}
            color="#a8b9b2"
            metalness={0.85}
          />
          <Block
            at={[0.12, 0.13, -0.41]}
            size={[0.035, 0.035, 0.17]}
            rotation={[tapOn ? -0.45 : 0.1, 0, 0]}
            color="#c0cfca"
            metalness={0.85}
          />
        </group>
        {tapOn && (
          <group>
            <mesh position={[0, 0.09, -0.02]}>
              <cylinderGeometry args={[0.012, 0.019, 0.62, 12]} />
              <meshStandardMaterial
                color="#c6e7e5"
                transparent
                opacity={0.58}
                roughness={0.12}
              />
            </mesh>
            <mesh position={[0, -0.198, -0.02]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.28, 40]} />
              <meshStandardMaterial
                color="#86b2b2"
                transparent
                opacity={0.43}
                roughness={0.12}
              />
            </mesh>
            {[0.05, 0.11, 0.19].map((r) => (
              <mesh
                key={r}
                position={[0, -0.194, -0.02]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <torusGeometry args={[r, 0.002, 4, 40]} />
                <meshBasicMaterial color="#cce5df" transparent opacity={0.45} />
              </mesh>
            ))}
          </group>
        )}
      </group>
      <group
        position={[2.33, 1.58, -2.61]}
        onClick={toggleBurner}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "";
        }}
      >
        <Cylinder
          radius={0.065}
          height={0.055}
          color="#697270"
          metalness={0.65}
        />
        <Block
          at={[0, 0.03, 0]}
          size={[0.008, 0.005, 0.07]}
          color="#e2debd"
          rotation={[0, burnerOn ? -0.7 : 0.7, 0]}
        />
        <mesh position={[0.11, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.014, 12]} />
          <meshStandardMaterial
            color={burnerOn ? "#ff8c4b" : "#3c3330"}
            emissive="#e9753f"
            emissiveIntensity={burnerOn ? 2 : 0}
          />
        </mesh>
      </group>
      <group position={[1.1, 2.23, -3.7]}>
        <Cylinder
          radius={0.24}
          height={0.07}
          color={C.copper}
          rotation={[Math.PI / 2, 0, 0]}
          metalness={0.6}
        />
        <Cylinder
          at={[0, 0, 0.045]}
          radius={0.2}
          height={0.015}
          color="#493e33"
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Block
          at={[0, 0.36, 0]}
          size={[0.07, 0.35, 0.07]}
          color={C.dark}
          radius={0.025}
        />
        <Cylinder
          at={[0, 0.54, 0]}
          radius={0.028}
          height={0.1}
          color="#bca47b"
          rotation={[Math.PI / 2, 0, 0]}
        />
      </group>
      <group position={[3.35, 1.52, -3.45]}>
        <Cylinder
          at={[0, 0.16, 0]}
          radius={0.13}
          height={0.32}
          color="#a67e55"
        />
        {[-0.06, 0.04, 0.09].map((x, i) => (
          <group key={x} rotation={[0, i * 1.4, 0.1 * (i - 1)]}>
            <Cylinder
              at={[x, 0.39, 0]}
              radius={0.015}
              height={0.42}
              color="#b99c70"
            />
            <Ball
              at={[x, 0.62, 0]}
              scale={[0.06, 0.085, 0.025]}
              color="#b99c70"
            />
          </group>
        ))}
      </group>
      <Block
        at={[2.3, 3.32, -3.57]}
        size={[1.65, 0.22, 0.7]}
        color="#4a595a"
        radius={0.04}
        metalness={0.3}
      />
      <Block
        at={[2.3, 3.78, -3.72]}
        size={[0.7, 0.7, 0.35]}
        color="#556563"
        metalness={0.3}
      />
      <Block
        at={[2.3, 3.19, -3.5]}
        size={[1.3, 0.02, 0.4]}
        color="#fff0c3"
        emissive="#ffd496"
        intensity={night ? 1 : 0.2}
      />
      <pointLight
        position={[2.3, 2.85, -3]}
        intensity={night ? 3 : 1}
        distance={3}
        color="#ffd59c"
      />
      <Block at={[0.05, 2.82, -3.6]} size={[1.65, 0.09, 0.58]} color={C.edge} />
      <Jar at={[-0.5, 2.88, -3.5]} label="MISO" color="#bdb16e" size={0.9} />
      <Jar at={[-0.04, 2.88, -3.5]} label="KOJI" color="#ddd5b4" size={0.9} />
      <Jar at={[0.4, 2.88, -3.5]} label="CHILI" color="#a9573e" size={0.9} />
      <Jar at={[3.7, 1.51, -3.45]} label="SALT" color="#dddcca" />
      <Jar at={[4.06, 1.51, -3.45]} label="OIL" color="#84834d" size={1.15} />
      <Block
        at={[3.8, 1.52, -2.78]}
        size={[0.72, 0.035, 0.48]}
        color="#b18a58"
        radius={0.06}
      />
      {[0, 1, 2].map((i) => (
        <Ball
          key={i}
          at={[3.65 + i * 0.15, 1.59, -2.8]}
          scale={[0.075, 0.07, 0.07]}
          color={i % 2 ? "#d8a846" : "#b9553c"}
        />
      ))}
      <Block
        at={[3.95, 1.56, -2.64]}
        size={[0.43, 0.015, 0.06]}
        color="#b9c2bb"
        rotation={[0, -0.2, 0]}
        metalness={0.7}
      />
      <Block
        at={[4.17, 1.56, -2.6]}
        size={[0.17, 0.028, 0.065]}
        color={C.wood}
        rotation={[0, -0.2, 0]}
      />
      <group position={[4.22, 0, -1.35]} scale={[1, 1.1, 1]}>
        <Block
          at={[0, 1.3, 0]}
          size={[1.05, 2.6, 1.15]}
          color="#b0c1b0"
          radius={0.13}
        />
        <Block
          at={[0, 1.64, 0.59]}
          size={[0.95, 1.82, 0.055]}
          color="#b8c9b8"
          radius={0.08}
        />
        <Block
          at={[0, 0.36, 0.59]}
          size={[0.95, 0.65, 0.055]}
          color="#a8bbaa"
          radius={0.07}
        />
        <Block
          at={[-0.33, 1.7, 0.66]}
          size={[0.04, 0.54, 0.06]}
          color="#d7d9ca"
          radius={0.02}
          metalness={0.6}
        />
        <Block
          at={[0, 0.64, 0.65]}
          size={[0.5, 0.04, 0.06]}
          color="#d7d9ca"
          metalness={0.6}
        />
        <Label
          text="feed bunny"
          at={[0.05, 1.75, 0.627]}
          size={[0.49, 0.19]}
          bg="#eed28a"
          color="#67553d"
          rotation={[0, 0, -0.09]}
        />
        <Block
          at={[0.08, 2.12, 0.635]}
          size={[0.23, 0.3, 0.012]}
          color="#e9ddbc"
          rotation={[0, 0, 0.1]}
        />
        <Block
          at={[0.08, 2.14, 0.65]}
          size={[0.18, 0.19, 0.009]}
          color="#567b79"
          rotation={[0, 0, 0.1]}
        />
        <Vessel
          at={[0, 2.6, 0]}
          profile={[
            [0.01, 0],
            [0.23, 0],
            [0.3, 0.2],
            [0.28, 0.22],
            [0.21, 0.04],
            [0.01, 0.04],
          ]}
          color="#a17d51"
          roughness={0.9}
        />
        <Block
          at={[0, 2.79, 0]}
          size={[0.38, 0.11, 0.35]}
          color="#d5c7a9"
          radius={0.045}
          rotation={[0, 0.2, 0.05]}
        />
        <Block
          at={[0.04, 2.85, 0.02]}
          size={[0.3, 0.035, 0.29]}
          color="#eeead4"
          radius={0.02}
          rotation={[0, -0.1, 0]}
        />
      </group>
      <group position={[1.83, 0, -0.32]}>
        <Block
          at={[0, 0.7, 0]}
          size={[1.75, 1.3, 1.05]}
          color="#506e68"
          radius={0.03}
        />
        <Block
          at={[0, 1.39, 0]}
          size={[1.93, 0.13, 1.21]}
          color={C.edge}
          radius={0.05}
        />
        <Block at={[0, 0.72, 0.54]} size={[1.58, 1.05, 0.03]} color="#45625d" />
        <Block at={[0, 1.15, 0.575]} size={[0.4, 0.04, 0.04]} color="#bba878" />
        <Target id="kitchen" active={active} onSelect={onSelect}>
          <Block
            at={[-0.3, 1.47, 0]}
            size={[0.88, 0.025, 0.69]}
            color="#dbc197"
            radius={0.06}
          />
          <Vessel
            at={[0.42, 1.46, 0]}
            profile={[
              [0.01, 0],
              [0.12, 0],
              [0.2, 0.06],
              [0.29, 0.24],
              [0.3, 0.29],
              [0.28, 0.29],
              [0.265, 0.24],
              [0.18, 0.075],
              [0.1, 0.03],
              [0.01, 0.03],
            ]}
            color="#d7d7bc"
          />
          {Array.from({ length: 12 }, (_, i) => (
            <mesh
              key={i}
              position={[
                0.42 + Math.sin(i * 2.4) * 0.17,
                1.6 + (i % 3) * 0.025,
                Math.cos(i * 2.4) * 0.17,
              ]}
              rotation={[0.3 + i * 0.3, i * 0.8, 0.2]}
              scale={[0.085, 0.016, 0.12]}
            >
              <sphereGeometry args={[1, 16, 8]} />
              <meshStandardMaterial color={i % 2 ? "#5e7d42" : "#8b9e5e"} />
            </mesh>
          ))}
          {[0, 1, 2, 3].map((i) => (
            <Ball
              key={i}
              at={[
                0.42 + Math.sin(i * 2.4) * 0.14,
                1.67,
                Math.cos(i * 2.4) * 0.14,
              ]}
              scale={[0.045, 0.04, 0.045]}
              color="#b64e36"
            />
          ))}
          <Vessel
            at={[-0.25, 1.485, 0.09]}
            profile={[
              [0.001, 0],
              [0.12, 0],
              [0.19, 0.015],
              [0.2, 0.03],
              [0.18, 0.035],
              [0.11, 0.015],
              [0.001, 0.015],
            ]}
            color="#d6c9a5"
          />
          <Jar
            at={[-0.65, 1.47, -0.33]}
            label="STARTER"
            color="#b2a276"
            size={0.8}
          />
        </Target>
        <Block
          at={[0.74, 1.47, 0.38]}
          size={[0.22, 0.025, 0.6]}
          color="#e3d7b8"
          rotation={[0, 0.13, 0]}
        />
        <Block
          at={[0.74, 1.487, 0.38]}
          size={[0.025, 0.005, 0.6]}
          color="#927862"
          rotation={[0, 0.13, 0]}
        />
      </group>
    </group>
  );
}
