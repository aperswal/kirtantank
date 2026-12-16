import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { activities } from "../../state/activities";
import { bunnyBed } from "./layout";
import {
  Block,
  Cylinder,
  Ball,
  Pipe,
  Label,
  Target,
  Plant,
  Books,
  Lamp,
  Vessel,
  C,
  type RoomProps,
} from "./primitives";
export function Details({ active, onSelect, night }: RoomProps) {
  return (
    <group>
      <Studio night={night} />
      <group
        position={[-5.2, 1.13, -2.1]}
        scale={0.75}
        rotation={[0, Math.PI / 2, 0]}
      >
        <Target id="books" active={active} onSelect={onSelect}>
          <Block
            at={[0, 1.46, 0]}
            size={[3.1, 0.11, 0.62]}
            color={C.edge}
            radius={0.025}
          />
          <Books at={[-1.13, 1.52, 0]} />
          <Books at={[-0.4, 1.52, 0]} />
          <Plant at={[1.02, 1.51, 0]} size={0.7} />
          <Label
            text="SIGNALS & SYSTEMS"
            at={[-0.1, 1.54, 0.325]}
            size={[1.05, 0.09]}
            bg="#8f6746"
            color="#e4cf9d"
          />
        </Target>
      </group>
      <group position={[2.05, 0, 3.55]} scale={0.7}>
        <Block
          at={[0, 0.8, 0]}
          size={[1.25, 0.09, 0.85]}
          color={C.wood}
          radius={0.06}
        />
        {[-0.5, 0.5].flatMap((x) =>
          [-0.3, 0.3].map((z) => (
            <Block
              key={`${x}${z}`}
              at={[x, 0.4, z]}
              size={[0.055, 0.8, 0.055]}
              color="#c6ac79"
            />
          )),
        )}
        <Target id="contact" active={active} onSelect={onSelect}>
          <group
            rotation={[-Math.PI / 2 + 0.2, 0, -0.2]}
            position={[-0.2, 0.87, 0.06]}
          >
            <Block
              size={[0.3, 0.58, 0.035]}
              color="#a0aeb4"
              radius={0.055}
              metalness={0.6}
            />
            <Block
              at={[0, 0, 0.02]}
              size={[0.27, 0.54, 0.008]}
              color="#234647"
              radius={0.04}
              emissive="#547974"
              intensity={0.4}
            />
            <Label
              text="hello"
              at={[0, 0.02, 0.026]}
              size={[0.24, 0.12]}
              bg="#234647"
              color="#cce0c5"
            />
          </group>
        </Target>
        <Lamp at={[0.3, 0.87, -0.22]} night={night} />
        <Books at={[-0.45, 0.23, 0]} horizontal />
      </group>
      <Plant at={[-4.9, 0.065, 3.8]} size={1.7} pot="#d1b086" />
      <Plant at={[5, 0.065, 3.85]} size={1.3} pot="#a86c4c" />
      <group position={[bunnyBed.x, 0.1, bunnyBed.z]}>
        <Cylinder radius={0.62} height={0.14} color="#a88762" />
        <Cylinder
          at={[0, 0.09, 0]}
          radius={0.54}
          height={0.08}
          color="#d9c9a7"
        />
        <Cylinder
          at={[-0.72, -0.005, -0.1]}
          radius={0.15}
          height={0.12}
          color="#597874"
        />
        <Cylinder
          at={[-0.72, 0.06, -0.1]}
          radius={0.12}
          height={0.006}
          color="#8ca5a1"
        />
        <group position={[0.73, 0.02, -0.1]} rotation={[0, 0.4, 0.5]}>
          <Cylinder radius={0.055} top={0.013} height={0.25} color="#c67d3c" />
          <Ball
            at={[0, -0.15, 0]}
            scale={[0.05, 0.09, 0.035]}
            color="#74884e"
          />
        </group>
      </group>
      <group position={[4.8, 2.85, -3.89]}>
        <Cylinder
          radius={0.33}
          height={0.06}
          color="#b68a5e"
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Cylinder
          at={[0, 0, 0.035]}
          radius={0.29}
          height={0.01}
          color="#e7ddbd"
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Block
          at={[0, 0.08, 0.052]}
          size={[0.018, 0.18, 0.01]}
          color="#465b56"
          rotation={[0, 0, -0.15]}
        />
        <Block
          at={[0.06, -0.03, 0.053]}
          size={[0.15, 0.018, 0.01]}
          color="#465b56"
          rotation={[0, 0, -0.55]}
        />
        <Label
          text="12"
          at={[0, 0.21, 0.05]}
          size={[0.09, 0.055]}
          bg="#e7ddbd"
          color="#465b56"
        />
      </group>
    </group>
  );
}

function Duvet() {
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(2.25, 2.34, 28, 28);
    g.rotateX(-Math.PI / 2);
    const p = g.getAttribute("position"),
      colors: number[] = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        z = p.getZ(i),
        edge = Math.max(0, (Math.abs(x) - 0.91) / 0.215);
      p.setY(
        i,
        0.04 * Math.sin(z * 3 + x * 2) +
          0.018 * Math.sin(x * 13 + z * 5) -
          Math.pow(edge, 1.3) * 0.22,
      );
      const color = new THREE.Color(
        z > 0.55 && z < 0.95 ? "#607b76" : "#bdbaa5",
      );
      colors.push(color.r, color.g, color.b);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh
      geometry={geometry}
      position={[0, 0.72, 0.34]}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial
        vertexColors
        roughness={0.96}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}
function Studio({ night }: { night: boolean }) {
  return (
    <group>
      <group
        position={[-4, 0, 2.1]}
        scale={[0.81, 1, 0.793]}
        onClick={(e) => {
          if (e.delta > 5) return;
          e.stopPropagation();
          activities.sleep();
        }}
      >
        <Block
          at={[0, 0.27, 0]}
          size={[2.22, 0.28, 2.9]}
          color="#6f503d"
          radius={0.055}
        />
        {[-0.95, 0.95].flatMap((x) =>
          [-1.2, 1.2].map((z) => (
            <Cylinder
              key={`${x}${z}`}
              at={[x, 0.12, z]}
              radius={0.055}
              height={0.24}
              color="#3e3d35"
            />
          )),
        )}
        <Block
          at={[0, 0.48, 0]}
          size={[2.12, 0.3, 2.78]}
          color="#e1d9c5"
          radius={0.12}
        />
        <Block
          at={[0, 0.72, -1.47]}
          size={[2.3, 1.05, 0.16]}
          color="#617574"
          radius={0.09}
        />
        {[-0.53, 0.53].map((x) => (
          <group
            key={x}
            position={[x, 0.68, -0.94]}
            rotation={[0.09, 0, x * 0.08]}
          >
            <Block size={[0.9, 0.2, 0.53]} color="#e4e0cf" radius={0.13} />
            <Pipe
              points={[
                [-0.39, 0, 0.24],
                [0, 0.025, 0.25],
                [0.39, 0, 0.24],
              ]}
              radius={0.005}
              color="#b5b09e"
            />
          </group>
        ))}
        <Duvet />
      </group>
      <group position={[-5.15, 0, 1.2]}>
        <Block
          at={[0, 0.35, 0]}
          size={[0.46, 0.65, 0.55]}
          color="#8c6d4e"
          radius={0.035}
        />
        <Block at={[0, 0.5, 0.28]} size={[0.38, 0.24, 0.015]} color="#9c7b57" />
        <Cylinder
          at={[0, 0.51, 0.3]}
          radius={0.025}
          height={0.025}
          color="#b8b095"
          rotation={[Math.PI / 2, 0, 0]}
        />
        <group scale={0.65}>
          <Lamp at={[-0.17, 1.04, -0.08]} night={night} />
        </group>
        <Block
          at={[0.05, 0.705, 0.14]}
          size={[0.18, 0.025, 0.25]}
          color="#26343b"
          radius={0.025}
        />
      </group>
      <group position={[3.8, 0, 3.55]} scale={[0.94, 1, 0.75]}>
        <Block
          at={[0, 0.26, 0]}
          size={[2.55, 0.28, 1.2]}
          color="#697771"
          radius={0.1}
        />
        <Block
          at={[0, 0.72, 0.49]}
          size={[2.5, 0.93, 0.22]}
          color="#71817a"
          radius={0.13}
        />
        {[-1.16, 1.16].map((x) => (
          <Block
            key={x}
            at={[x, 0.62, 0]}
            size={[0.25, 0.68, 1.2]}
            color="#75867e"
            radius={0.1}
          />
        ))}
        {[-0.51, 0.51].map((x) => (
          <group key={x}>
            <Block
              at={[x, 0.48, -0.06]}
              size={[0.98, 0.19, 0.9]}
              color="#839088"
              radius={0.09}
            />
            <Block
              at={[x, 0.83, 0.32]}
              size={[0.98, 0.5, 0.2]}
              color="#7b8b83"
              radius={0.1}
              rotation={[0.12, 0, 0]}
            />
          </group>
        ))}
        <Block
          at={[-0.78, 0.77, 0.05]}
          size={[0.43, 0.43, 0.16]}
          color="#b18c64"
          radius={0.09}
          rotation={[0.15, -0.3, -0.2]}
        />
        <Block
          at={[0.78, 0.78, 0.1]}
          size={[0.4, 0.4, 0.16]}
          color="#c3c2a5"
          radius={0.08}
          rotation={[0.2, 0.4, 0.18]}
        />
        {[-1, 1].flatMap((x) =>
          [-0.4, 0.4].map((z) => (
            <Cylinder
              key={`${x}${z}`}
              at={[x, 0.1, z]}
              radius={0.035}
              height={0.2}
              color="#42443c"
            />
          )),
        )}
      </group>
      <Block
        at={[3.5, 0.062, 2.9]}
        size={[3.1, 0.018, 2.75]}
        color="#877e69"
        radius={0.09}
      />
      {[-1.35, 1.35].map((z) => (
        <Block
          key={z}
          at={[3.5, 0.074, 2.9 + z]}
          size={[2.9, 0.006, 0.025]}
          color="#c0b496"
        />
      ))}
      <group position={[3.6, 0, 2.0]}>
        <Block
          at={[0, 0.44, 0]}
          size={[1.5, 0.075, 0.8]}
          color="#aa8058"
          radius={0.18}
        />
        {[-0.55, 0.55].flatMap((x) =>
          [-0.23, 0.23].map((z) => (
            <Cylinder
              key={`${x}${z}`}
              at={[x, 0.23, z]}
              radius={0.035}
              height={0.42}
              color="#383f3a"
            />
          )),
        )}
        <Block
          at={[-0.3, 0.5, -0.04]}
          size={[0.4, 0.038, 0.29]}
          color="#d4c09b"
          rotation={[0, -0.2, 0]}
        />
        <Block
          at={[-0.27, 0.53, -0.04]}
          size={[0.37, 0.025, 0.27]}
          color="#56756f"
          rotation={[0, 0.1, 0]}
        />
        <Vessel
          at={[0.37, 0.48, 0]}
          profile={[
            [0.001, 0],
            [0.07, 0],
            [0.08, 0.14],
            [0.068, 0.14],
            [0.06, 0.02],
            [0.001, 0.02],
          ]}
          color="#bfc7b4"
        />
        <Cylinder
          at={[0.37, 0.6, 0]}
          radius={0.062}
          height={0.005}
          color="#563e2e"
        />
        <mesh position={[0.45, 0.55, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.04, 0.012, 8, 24]} />
          <meshStandardMaterial color="#bfc7b4" />
        </mesh>
      </group>
      <group position={[-4.75, 0.064, -0.3]}>
        <Block size={[0.9, 0.025, 1.0]} color="#5b6255" radius={0.04} />
        {[-0.27, 0, 0.27].map((z) => (
          <Block
            key={z}
            at={[0, 0.015, z]}
            size={[0.78, 0.006, 0.012]}
            color="#a3a387"
            radius={0}
          />
        ))}
      </group>
    </group>
  );
}
