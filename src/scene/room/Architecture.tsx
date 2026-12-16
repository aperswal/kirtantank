import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { Block, RepeatedBlocks, Pipe, C, type Vec3 } from "./primitives";
import { roomBounds } from "./layout";
import { Window } from "./SanJoseWindow";
export function Architecture({ night }: { night: boolean }) {
  const floorMap = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 160;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#e5dfd2";
    ctx.fillRect(0, 0, 1024, 160);
    for (let i = 0; i < 130; i++) {
      ctx.strokeStyle = `rgba(89,62,37,${0.025 + (i % 7) * 0.008})`;
      ctx.lineWidth = 0.45 + (i % 3) * 0.3;
      ctx.beginPath();
      for (let x = 0; x <= 1024; x += 16) {
        const y =
          i * 1.3 + Math.sin(x / (80 + (i % 40)) + i * 0.43) * (1 + (i % 4));
        x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
  }, []);
  useEffect(() => () => floorMap.dispose(), [floorMap]);
  const planks = useMemo(
    () =>
      Array.from({ length: 22 }, (_, row) =>
        Array.from({ length: 6 }, (_, col) => {
          const start = Math.max(
              roomBounds.minX,
              -6.75 + col * 2.5 + (row % 2) * 1.25,
            ),
            end = Math.min(
              roomBounds.maxX,
              -4.25 + col * 2.5 + (row % 2) * 1.25,
            );
          return {
            at: [
              (start + end) / 2,
              0.038,
              row === 21 ? 4.45 : -3.8 + row * 0.4,
            ] as Vec3,
            size: [
              Math.max(0.01, end - start - 0.008),
              0.018,
              row === 21 ? 0.092 : 0.392,
            ] as Vec3,
            color: ["#97724e", "#a88259", "#b28c64", "#9e7955", "#ac865e"][
              (row * 3 + col) % 5
            ]!,
          };
        }).filter((item) => item.at[0] > -5.5 && item.at[0] < 5.5),
      ).flat(),
    [],
  );
  return (
    <group>
      <Block
        at={[0, -0.22, 0.25]}
        size={[11.3, 0.45, 8.8]}
        color="#463a31"
        radius={0.12}
      />
      <Block
        at={[0, -0.005, 0.25]}
        size={[11, 0.07, 8.5]}
        color="#a4845f"
        radius={0.02}
      />
      <RepeatedBlocks items={planks} map={floorMap} />
      <Block
        at={[0, 1.575, -4.06]}
        size={[11.28, 3.15, 0.16]}
        color={C.wall}
        radius={0.025}
      />
      <Block
        at={[-5.56, 1.575, 0.25]}
        size={[0.16, 3.15, 8.78]}
        color="#294b50"
        radius={0.025}
      />
      <Block at={[0, 0.13, -3.94]} size={[11, 0.23, 0.08]} color={C.trim} />
      <Block at={[-5.44, 0.13, 0.25]} size={[0.08, 0.23, 8.5]} color={C.trim} />
      <Block at={[0, 3.15, -4.05]} size={[11.35, 0.12, 0.23]} color="#61736c" />
      <Block
        at={[-5.55, 3.15, 0.25]}
        size={[0.23, 0.12, 8.8]}
        color="#61736c"
      />
      <Block
        at={[-5.54, 1.575, 4.55]}
        size={[0.24, 3.15, 0.17]}
        color="#61736c"
      />
      <Window night={night} />
      <group position={[-5.43, 2.05, 2.4]} rotation={[0, Math.PI / 2, 0]}>
        <Block size={[1.1, 1.45, 0.075]} color="#b4a581" />
        <Block at={[0, 0, 0.045]} size={[0.95, 1.3, 0.02]} color="#e4d4ae" />
        <mesh position={[0, 0.13, 0.06]}>
          <circleGeometry args={[0.32, 32]} />
          <meshStandardMaterial color="#bd6e4a" />
        </mesh>
        {[0.18, 0.25, 0.32].map((r) => (
          <mesh key={r} position={[0, -0.19, 0.066]}>
            <ringGeometry args={[r, r + 0.012, 48, 1, 0, Math.PI]} />
            <meshStandardMaterial color="#4b5a50" />
          </mesh>
        ))}
        <Block
          at={[0, 0.08, 0.065]}
          size={[0.85, 0.018, 0.006]}
          color="#4b5a50"
        />
      </group>
      <group position={[-3.85, 1.7, -3.92]} scale={[0.9, 0.75, 1]}>
        <Block size={[2.6, 1.25, 0.05]} color="#8a6245" radius={0.04} />
        <RepeatedBlocks
          items={Array.from({ length: 12 }, (_, x) =>
            [0, 1, 2, 3, 4].map((y) => ({
              at: [-1.15 + x * 0.21, -0.47 + y * 0.23, 0.035] as Vec3,
              size: [0.03, 0.03, 0.006] as Vec3,
              color: "#674b39",
            })),
          ).flat()}
        />
        <Pipe
          points={[
            [-0.85, 0.4, 0.07],
            [-0.85, -0.1, 0.1],
            [-0.62, -0.22, 0.09],
          ]}
          radius={0.04}
          color="#b7b8a4"
        />
        <Block
          at={[-0.28, 0.01, 0.1]}
          size={[0.07, 0.48, 0.07]}
          color="#d29b52"
          radius={0.03}
        />
        <Block
          at={[-0.28, 0.35, 0.1]}
          size={[0.025, 0.22, 0.025]}
          color="#b8c3ba"
        />
        <Block
          at={[0.15, 0.08, 0.1]}
          size={[0.08, 0.52, 0.065]}
          color="#536970"
          radius={0.03}
        />
        <mesh position={[0.75, 0, 0.09]}>
          <torusGeometry args={[0.28, 0.038, 8, 30]} />
          <meshStandardMaterial color="#bb734b" roughness={0.5} />
        </mesh>
      </group>
      <Block
        at={[-4.62, 1.02, -3.91]}
        size={[0.09, 0.13, 0.018]}
        color="#bfc6b6"
        radius={0.01}
      />
      {[-0.017, 0.017].map((x) => (
        <Block
          key={x}
          at={[-4.62 + x, 1.025, -3.898]}
          size={[0.008, 0.025, 0.004]}
          color="#425450"
          radius={0.002}
        />
      ))}
      <group position={[-5.42, 1.12, -0.3]} rotation={[0, Math.PI / 2, 0]}>
        <Block size={[1.04, 2.24, 0.075]} color="#64756b" radius={0.012} />
        <Block
          at={[0, -0.025, 0.045]}
          size={[0.93, 2.12, 0.045]}
          color="#35453e"
          radius={0.008}
        />
        <Block
          at={[0, -0.025, 0.073]}
          size={[0.9, 2.1, 0.035]}
          color="#9a7752"
          radius={0.009}
        />
        {[-0.22, 0.22].map((x) => (
          <group key={x}>
            <Block
              at={[x, 0.42, 0.096]}
              size={[0.36, 0.94, 0.015]}
              color="#a4825c"
              radius={0.012}
            />
            <Block
              at={[x, -0.61, 0.096]}
              size={[0.36, 0.79, 0.015]}
              color="#a4825c"
              radius={0.012}
            />
          </group>
        ))}
        <Block
          at={[0.325, -0.12, 0.108]}
          size={[0.055, 0.15, 0.018]}
          color="#b9a176"
          metalness={0.65}
          radius={0.012}
        />
        <Block
          at={[0.28, -0.1, 0.135]}
          size={[0.13, 0.018, 0.025]}
          color="#c6b18a"
          metalness={0.7}
          radius={0.008}
        />
        {[-0.75, 0, 0.75].map((y) => (
          <Block
            key={y}
            at={[-0.445, y, 0.1]}
            size={[0.025, 0.075, 0.02]}
            color="#a48e67"
            metalness={0.6}
            radius={0.006}
          />
        ))}
        <Block
          at={[0, -1.085, 0.04]}
          size={[1.02, 0.035, 0.14]}
          color="#786d54"
          radius={0.005}
        />
      </group>
    </group>
  );
}
