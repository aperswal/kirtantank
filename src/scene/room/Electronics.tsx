import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { roomControls, useRoomControls } from "../../state/roomControls";
import {
  Block,
  RepeatedBlocks,
  Cylinder,
  Pipe,
  Label,
  Target,
  Lamp,
  C,
  type Vec3,
  type RoomProps,
} from "./primitives";
function SignalScreen({
  at,
  size = [1.04, 0.64],
  night,
}: {
  at: Vec3;
  size?: [number, number];
  night: boolean;
}) {
  const line = useRef<THREE.Line>(null);
  const { frequency, sampleRate } = useRoomControls();
  const geometry = useMemo(() => {
    const array = new Float32Array(128 * 3);
    for (let i = 0; i < 128; i++) {
      array[i * 3] = (i / 127 - 0.5) * size[0] * 0.92;
      array[i * 3 + 1] = Math.sin((i / 127) * Math.PI * 5) * size[1] * 0.25;
    }
    return new THREE.BufferGeometry().setAttribute(
      "position",
      new THREE.BufferAttribute(array, 3),
    );
  }, [size[0], size[1]]);
  const material = useMemo(
    () => new THREE.LineBasicMaterial({ color: "#8bffe4" }),
    [],
  );
  const object = useMemo(
    () => new THREE.Line(geometry, material),
    [geometry, material],
  );
  const reduced =
    typeof matchMedia !== "undefined" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches;
  useFrame(({ clock }) => {
    if (reduced || !line.current) return;
    const positions = geometry.getAttribute("position");
    const settings = roomControls.get();
    for (let i = 0; i < 128; i++)
      positions.setY(
        i,
        Math.sin(
          (i / 127) * Math.PI * 2 * settings.frequency -
            clock.elapsedTime * 1.7,
        ) *
          size[1] *
          0.25,
      );
    positions.needsUpdate = true;
  });
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );
  return (
    <group position={at}>
      <Block
        size={[size[0] + 0.08, size[1] + 0.08, 0.045]}
        color="#101d22"
        radius={0.025}
      />
      <mesh position={[0, 0, 0.025]}>
        <planeGeometry args={size} />
        <meshStandardMaterial
          color="#05282b"
          emissive="#0c5455"
          emissiveIntensity={night ? 0.38 : 0.12}
        />
      </mesh>
      {Array.from({ length: 8 }, (_, i) => (
        <Block
          key={`v${i}`}
          at={[(i / 7 - 0.5) * size[0], 0, 0.031]}
          size={[0.003, size[1], 0.001]}
          color="#265253"
          radius={0}
        />
      ))}
      {Array.from({ length: 5 }, (_, i) => (
        <Block
          key={`h${i}`}
          at={[0, (i / 4 - 0.5) * size[1], 0.031]}
          size={[size[0], 0.003, 0.001]}
          color="#265253"
          radius={0}
        />
      ))}
      <primitive ref={line} object={object} position={[0, 0, 0.04]} />
      <Label
        text={`CH1 ${frequency.toFixed(1)}Hz  ${sampleRate}S/s`}
        at={[0, -size[1] * 0.38, 0.04]}
        size={[size[0] * 0.8, 0.06]}
        bg="#05282b"
        color="#80ceb9"
      />
    </group>
  );
}
function Scope({ at, night }: { at: Vec3; night: boolean }) {
  return (
    <group position={at} rotation={[0, 0.13, 0]}>
      <Block
        at={[0, 0.35, 0]}
        size={[1.65, 0.85, 0.58]}
        color="#d1d2c3"
        radius={0.08}
      />
      <Block at={[0, -0.06, -0.1]} size={[1.42, 0.12, 0.43]} color={C.dark} />
      <SignalScreen
        at={[-0.19, 0.38, 0.31]}
        size={[1.02, 0.56]}
        night={night}
      />
      {[0.17, 0.43, 0.68].map((y, i) => (
        <Cylinder
          key={i}
          at={[0.6, y, 0.33]}
          radius={i === 1 ? 0.105 : 0.07}
          height={0.07}
          color={i === 1 ? "#53656a" : "#adb4b0"}
          rotation={[Math.PI / 2, 0, 0]}
        />
      ))}
      <Label
        text="OSCILLOSCOPE"
        at={[-0.1, 0.04, 0.303]}
        size={[0.9, 0.075]}
        bg="#d1d2c3"
        color="#405257"
      />
      <Pipe
        points={[
          [0.6, 0.05, 0.35],
          [0.77, -0.15, 0.7],
          [0.3, -0.24, 1.15],
          [-0.7, -0.24, 0.9],
          [-0.9, -0.24, 1.4],
        ]}
        radius={0.015}
        color="#be6e42"
      />
    </group>
  );
}
function PCB({ at }: { at: Vec3 }) {
  return (
    <group position={at}>
      <Block size={[0.75, 0.035, 0.48]} color="#176054" radius={0.012} />
      <Block
        at={[0, 0.055, 0]}
        size={[0.25, 0.09, 0.22]}
        color="#222e2f"
        radius={0.008}
      />
      {Array.from({ length: 7 }, (_, i) => (
        <group key={i}>
          <Block
            at={[-0.2 + i * 0.065, 0.028, -0.16]}
            size={[0.025, 0.015, 0.08]}
            color="#d6b65e"
            radius={0}
          />
          <Block
            at={[-0.2 + i * 0.065, 0.028, 0.16]}
            size={[0.025, 0.015, 0.08]}
            color="#d6b65e"
            radius={0}
          />
        </group>
      ))}
      {[-0.28, 0.28].map((x) => (
        <Cylinder
          key={x}
          at={[x, 0.1, 0]}
          radius={0.045}
          height={0.15}
          color="#344f6c"
        />
      ))}
      <Block
        at={[0.28, 0.06, 0.15]}
        size={[0.04, 0.04, 0.04]}
        color="#8fffe5"
        emissive="#8fffe5"
        intensity={1.8}
      />
    </group>
  );
}
function ComputerScreen() {
  const map = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 768;
    canvas.height = 480;
    const c = canvas.getContext("2d")!;
    c.fillStyle = "#11252d";
    c.fillRect(0, 0, 768, 480);
    c.fillStyle = "#253943";
    c.fillRect(0, 0, 768, 30);
    for (let i = 0; i < 3; i++) {
      c.fillStyle = ["#e68d69", "#d8bc6c", "#85b797"][i]!;
      c.beginPath();
      c.arc(20 + i * 20, 15, 5, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = "#86b8bd";
    c.font = "16px monospace";
    c.fillText("signal_lab.py", 300, 22);
    const lines = [
      "import numpy as np",
      "from scipy import signal",
      "",
      "# make sense of the noise",
      "sample_rate = 48000",
      "time = np.arange(0, 1, 1/sample_rate)",
      "wave = np.sin(2 * np.pi * f * time)",
      "",
      "spectrum = np.fft.rfft(wave)",
      "filtered = signal.sosfilt(sos, wave)",
    ];
    lines.forEach((l, i) => {
      c.fillStyle =
        i === 3 ? "#6e8e85" : ["#c5a5dd", "#a3c9ba", "#dea86f"][i % 3]!;
      c.font = "18px monospace";
      c.fillText(l, 24, 68 + i * 27);
    });
    c.strokeStyle = "#75daca";
    c.lineWidth = 2;
    c.beginPath();
    for (let i = 0; i < 720; i++) {
      const y = 395 + Math.sin(i * 0.035) * 33 * Math.sin(i * 0.004);
      i ? c.lineTo(i + 24, y) : c.moveTo(i + 24, y);
    }
    c.stroke();
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, []);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <mesh position={[0, 0.02, 0.046]}>
      <planeGeometry args={[1.4, 0.85]} />
      <meshStandardMaterial
        map={map}
        emissiveMap={map}
        emissive="#ffffff"
        emissiveIntensity={0.65}
        roughness={0.3}
      />
    </mesh>
  );
}
function Laptop({ at }: { at: Vec3 }) {
  return (
    <group position={at}>
      <Block
        size={[1.5, 0.055, 0.95]}
        color="#bfc7c7"
        metalness={0.7}
        roughness={0.3}
        radius={0.035}
      />
      <Block
        at={[0, 0.03, -0.12]}
        size={[1.28, 0.012, 0.46]}
        color="#28373a"
        radius={0.02}
      />
      <RepeatedBlocks
        items={Array.from({ length: 4 }, (_, row) =>
          Array.from({ length: 12 }, (_, col) => ({
            at: [-0.57 + col * 0.104, 0.04, -0.28 + row * 0.1] as Vec3,
            size: [0.078, 0.012, 0.07] as Vec3,
            color: "#536066",
          })),
        ).flat()}
      />
      <Block
        at={[0, 0.033, 0.29]}
        size={[0.48, 0.008, 0.26]}
        color="#aab5b8"
        radius={0.018}
      />
      <group position={[0, 0.53, -0.43]} rotation={[-0.18, 0, 0]}>
        <Block
          size={[1.51, 1, 0.065]}
          color="#a6b1b5"
          radius={0.04}
          metalness={0.5}
        />
        <Block
          at={[0, 0, 0.035]}
          size={[1.45, 0.93, 0.01]}
          color="#172328"
          radius={0.02}
        />
        <ComputerScreen />
      </group>
    </group>
  );
}
/** Human-scale L workstation. All positions are apartment coordinates in metres. */
export function Desk({ active, onSelect, night }: RoomProps) {
  return (
    <group>
      <Block
        at={[-3.725, 0.78, -3.45]}
        size={[2.85, 0.08, 0.75]}
        color={C.edge}
        radius={0.025}
      />
      <Block
        at={[-4.75, 0.78, -2.1375]}
        size={[0.75, 0.08, 1.875]}
        color={C.edge}
        radius={0.025}
      />
      {[
        [-5, -3.68],
        [-2.45, -3.68],
        [-2.45, -3.22],
        [-5, -1.35],
        [-4.5, -1.35],
      ].map(([x, z]) => (
        <Block
          key={`${x}${z}`}
          at={[x, 0.4, z]}
          size={[0.045, 0.72, 0.045]}
          color={C.dark}
          radius={0.009}
          metalness={0.45}
        />
      ))}
      <Block
        at={[-4.66, 0.38, -3.46]}
        size={[0.65, 0.71, 0.61]}
        color="#41605c"
        radius={0.025}
      />
      {[0.16, 0.39, 0.62].map((y) => (
        <group key={y}>
          <Block
            at={[-4.66, y, -3.145]}
            size={[0.59, 0.2, 0.02]}
            color="#55716a"
            radius={0.012}
          />
          <Block
            at={[-4.66, y + 0.025, -3.125]}
            size={[0.13, 0.014, 0.022]}
            color="#baa77a"
            radius={0.006}
          />
        </group>
      ))}
      <group position={[-3, 0.85, -3.42]}>
        <Target id="signal" active={active} onSelect={onSelect}>
          <group scale={0.24}>
            <Scope at={[0, 0, 0]} night={night} />
          </group>
          <group position={[-0.55, -0.02, 0.08]} scale={0.45}>
            <PCB at={[0, 0, 0]} />
          </group>
        </Target>
      </group>
      <group position={[-4.75, 0.83, -1.95]} rotation={[0, Math.PI / 2, 0]}>
        <Target id="work" active={active} onSelect={onSelect}>
          <group scale={0.27}>
            <Laptop at={[0, 0, 0]} />
          </group>
        </Target>
      </group>
      {/* The chair faces the return, with knee room inside the L. */}
      <group position={[-3.8, 0, -1.95]} rotation={[0, Math.PI / 2, 0]}>
        <Block
          at={[0, 0.46, 0]}
          size={[0.48, 0.1, 0.48]}
          color="#a7764f"
          radius={0.07}
        />
        <Cylinder
          at={[0, 0.25, 0]}
          radius={0.035}
          height={0.38}
          color={C.dark}
          metalness={0.5}
        />
        {[0, 1, 2, 3, 4].map((i) => (
          <group key={i} rotation={[0, (i * Math.PI * 2) / 5, 0]}>
            <Block
              at={[0, 0.08, 0.13]}
              size={[0.035, 0.035, 0.28]}
              color={C.dark}
              radius={0.014}
            />
            <Cylinder
              at={[0, 0.05, 0.26]}
              radius={0.035}
              height={0.04}
              color="#263432"
              rotation={[Math.PI / 2, 0, 0]}
            />
          </group>
        ))}
        <Block
          at={[0, 0.8, 0.22]}
          size={[0.45, 0.46, 0.07]}
          color="#a7764f"
          radius={0.09}
          rotation={[0.08, 0, 0]}
        />
        {[-0.18, 0.18].map((x) => (
          <Pipe
            key={x}
            points={[
              [x, 0.45, 0.1],
              [x, 0.55, 0.23],
              [x, 0.8, 0.23],
            ]}
            radius={0.014}
            color={C.dark}
          />
        ))}
      </group>
      <group
        position={[-4.95, 0.835, -2.85]}
        scale={0.65}
        rotation={[0, 0.6, 0]}
      >
        <Lamp at={[0, 0, 0]} night={night} />
      </group>
      <group position={[-4.9, 0.95, -2.46]} rotation={[0, Math.PI / 2, 0]}>
        <Block size={[0.18, 0.25, 0.15]} color="#4e4237" radius={0.018} />
        <Cylinder
          at={[0, -0.045, 0.081]}
          radius={0.055}
          height={0.008}
          color="#202c2c"
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Cylinder
          at={[0, -0.045, 0.087]}
          radius={0.025}
          height={0.008}
          color="#a18b68"
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Cylinder
          at={[0, 0.07, 0.081]}
          radius={0.021}
          height={0.008}
          color="#252c2b"
          rotation={[Math.PI / 2, 0, 0]}
        />
      </group>
      <group position={[-4.1, 0.84, -3.48]}>
        <Block size={[0.2, 0.065, 0.22]} color="#345562" radius={0.016} />
        <Cylinder
          at={[0, 0.04, 0]}
          radius={0.055}
          height={0.018}
          color="#202b2c"
        />
        <Pipe
          points={[
            [0, 0.05, 0],
            [0.035, 0.16, -0.03],
            [0.08, 0.25, -0.08],
          ]}
          radius={0.018}
          color="#d1c49c"
        />
        <Pipe
          points={[
            [0.1, 0.02, 0],
            [0.19, -0.015, 0.1],
            [0.33, -0.015, 0.09],
            [0.42, -0.015, 0.16],
          ]}
          radius={0.006}
          color="#2d3e3f"
        />
      </group>
      <group position={[-4.65, 0.825, -1.4]} rotation={[0, -0.15, 0]}>
        <Block size={[0.16, 0.018, 0.22]} color="#bba980" radius={0.006} />
        <Label
          text="IDEAS"
          at={[0, 0.011, 0]}
          size={[0.13, 0.05]}
          rotation={[-Math.PI / 2, 0, 0]}
          bg="#bba980"
          color="#584d3b"
        />
        <Pipe
          points={[
            [0.1, 0.01, -0.08],
            [0.1, 0.01, 0.08],
          ]}
          radius={0.005}
          color="#26393a"
        />
      </group>
      <Cylinder
        at={[-4.56, 0.88, -2.25]}
        radius={0.042}
        height={0.11}
        color="#c3d1c4"
      />
      <Cylinder
        at={[-4.56, 0.938, -2.25]}
        radius={0.035}
        height={0.004}
        color="#382b21"
      />
      <mesh position={[-4.51, 0.885, -2.25]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.026, 0.007, 8, 20]} />
        <meshStandardMaterial color="#c3d1c4" />
      </mesh>
      {/* Power and probe leads stay on the surface before dropping at the back. */}
      <Pipe
        points={[
          [-4.86, 0.84, -2.02],
          [-5.04, 0.84, -2.1],
          [-5.15, 0.8, -2.32],
          [-5.2, 0.35, -2.38],
          [-5.2, 0.12, -2.9],
          [-4.62, 0.12, -3.83],
          [-4.62, 1, -3.91],
        ]}
        radius={0.008}
        color="#344747"
      />
      <Block
        at={[-3.9, 0.735, -3.6]}
        size={[0.55, 0.04, 0.09]}
        color="#d8d7c5"
        radius={0.015}
      />
    </group>
  );
}
