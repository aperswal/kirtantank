import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { RoundedBox } from "@react-three/drei";
import { useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export type Vec3 = [number, number, number];
export type RoomProps = {
  onSelect: (id: string) => void;
  active: string | null;
  night: boolean;
};
export const C = {
  wall: "#21434b",
  trim: "#1a343a",
  wood: "#714b34",
  edge: "#b18153",
  cream: "#efe3c8",
  metal: "#a9b1b5",
  dark: "#263237",
  copper: "#b86a40",
  green: "#597354",
  cyan: "#8fffe5",
  amber: "#ffd08c",
};

export function Block({
  at = [0, 0, 0],
  size,
  color,
  radius = 0.025,
  rotation,
  metalness = 0,
  roughness = 0.65,
  emissive,
  intensity = 0,
}: {
  at?: Vec3;
  size: Vec3;
  color: string;
  radius?: number;
  rotation?: Vec3;
  metalness?: number;
  roughness?: number;
  emissive?: string;
  intensity?: number;
}) {
  return (
    <RoundedBox
      args={size}
      position={at}
      rotation={rotation}
      radius={Math.min(radius, ...size.map((v) => v / 2.2))}
      smoothness={2}
      bevelSegments={2}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial
        color={color}
        metalness={metalness}
        roughness={roughness}
        emissive={emissive ?? "#000000"}
        emissiveIntensity={intensity}
      />
    </RoundedBox>
  );
}
export function RepeatedBlocks({
  items,
  roughness = 0.8,
  map,
}: {
  items: { at: Vec3; size: Vec3; color: string }[];
  roughness?: number;
  map?: THREE.Texture;
}) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    if (!mesh.current) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    items.forEach((item, i) => {
      dummy.position.set(...item.at);
      dummy.scale.set(...item.size);
      dummy.updateMatrix();
      mesh.current!.setMatrixAt(i, dummy.matrix);
      mesh.current!.setColorAt(i, color.set(item.color));
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    if (mesh.current.instanceColor)
      mesh.current.instanceColor.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  }, [items]);
  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, items.length]}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={roughness} map={map} />
    </instancedMesh>
  );
}
export function Cylinder({
  at = [0, 0, 0],
  radius,
  height,
  color,
  top,
  rotation,
  metalness = 0,
}: {
  at?: Vec3;
  radius: number;
  height: number;
  color: string;
  top?: number;
  rotation?: Vec3;
  metalness?: number;
}) {
  return (
    <mesh position={at} rotation={rotation} castShadow receiveShadow>
      <cylinderGeometry args={[top ?? radius, radius, height, 48]} />
      <meshStandardMaterial
        color={color}
        roughness={0.5}
        metalness={metalness}
      />
    </mesh>
  );
}
export function Ball({
  at,
  scale,
  color,
}: {
  at: Vec3;
  scale: Vec3;
  color: string;
}) {
  return (
    <mesh position={at} scale={scale} castShadow>
      <sphereGeometry args={[1, 24, 16]} />
      <meshStandardMaterial color={color} roughness={0.85} />
    </mesh>
  );
}
export function Pipe({
  points,
  radius = 0.018,
  color = C.dark,
}: {
  points: Vec3[];
  radius?: number;
  color?: string;
}) {
  const geometry = useMemo(
    () =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))),
        20,
        radius,
        8,
        false,
      ),
    [points, radius],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry} castShadow>
      <meshStandardMaterial color={color} roughness={0.5} metalness={0.3} />
    </mesh>
  );
}
export function useLabel(
  text: string,
  bg: string,
  color = "#e8e4d9",
  width = 512,
  height = 160,
) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = color;
    ctx.font = `500 ${Math.round(height * 0.39)}px monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, width / 2, height / 2, width * 0.9);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    return map;
  }, [text, bg, color, width, height]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}
export function Label({
  text,
  at,
  size,
  bg = "#24383b",
  color,
  rotation = [0, 0, 0],
}: {
  text: string;
  at: Vec3;
  size: [number, number];
  bg?: string;
  color?: string;
  rotation?: Vec3;
}) {
  const map = useLabel(text, bg, color);
  return (
    <mesh position={at} rotation={rotation}>
      <planeGeometry args={size} />
      <meshStandardMaterial map={map} roughness={0.75} />
    </mesh>
  );
}
export function Target({
  id,
  active,
  onSelect,
  children,
}: {
  id: string;
  active: string | null;
  onSelect: (id: string) => void;
  children: ReactNode;
}) {
  const { gl } = useThree();
  const [hover, setHover] = useState(false);
  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHover(true);
    gl.domElement.style.cursor = "pointer";
  };
  const out = () => {
    setHover(false);
    gl.domElement.style.cursor = "grab";
  };
  return (
    <group
      onClick={(e) => {
        if (e.delta > 5) return;
        e.stopPropagation();
        onSelect(id);
      }}
      onPointerOver={over}
      onPointerOut={out}
    >
      {children}
      {(hover || active === id) && (
        <pointLight
          position={[0, 1.7, 0.7]}
          color={C.cyan}
          intensity={1}
          distance={2}
        />
      )}
    </group>
  );
}
function foliageGeometry() {
  const leaves: THREE.BufferGeometry[] = [],
    stems: THREE.BufferGeometry[] = [],
    veins: THREE.BufferGeometry[] = [];
  for (let leaf = 0; leaf < 9; leaf++) {
    const length = 0.37 + (leaf % 3) * 0.095,
      width = 0.1 + (leaf % 2) * 0.025;
    const base = new THREE.Vector3(0, 0.43 + (leaf % 3) * 0.09, 0.07);
    const angle = leaf * 2.399,
      tilt = 0.42 + (leaf % 4) * 0.2;
    const matrix = new THREE.Matrix4().makeRotationX(tilt);
    const rotation = new THREE.Matrix4().makeRotationY(angle);
    const positions: number[] = [],
      colors: number[] = [],
      indices: number[] = [];
    const shade = new THREE.Color(leaf % 2 ? "#3c6845" : "#638353");
    const point = (t: number, across: number) =>
      new THREE.Vector3(
        across * width * Math.pow(Math.sin(t * Math.PI), 0.78),
        t * length,
        0.07 * Math.sin(t * Math.PI) +
          0.065 * t * t -
          0.045 * Math.abs(across) * Math.sin(t * Math.PI),
      )
        .applyMatrix4(matrix)
        .add(base)
        .applyMatrix4(rotation);
    for (let row = 0; row <= 14; row++)
      for (let col = 0; col <= 4; col++) {
        const t = row / 14,
          across = col / 2 - 1,
          p = point(t, across);
        positions.push(p.x, p.y, p.z);
        const c = shade
          .clone()
          .multiplyScalar(0.82 + 0.2 * (1 - Math.abs(across)) + 0.1 * t);
        colors.push(c.r, c.g, c.b);
        if (row < 14 && col < 4) {
          const a = row * 5 + col;
          indices.push(a, a + 5, a + 1, a + 1, a + 5, a + 6);
        }
      }
    const geometry = new THREE.BufferGeometry()
      .setAttribute("position", new THREE.Float32BufferAttribute(positions, 3))
      .setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    leaves.push(geometry);
    const end = base.clone().applyMatrix4(rotation);
    stems.push(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0.31, 0),
          new THREE.Vector3(end.x * 0.3, 0.4, end.z * 0.3),
          end,
        ]),
        8,
        0.007,
        5,
        false,
      ),
    );
    veins.push(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(
          Array.from({ length: 9 }, (_, i) =>
            point(i / 8, 0).add(new THREE.Vector3(0, 0, 0.001)),
          ),
        ),
        12,
        0.0022,
        4,
        false,
      ),
    );
  }
  const merged = {
    leaves: mergeGeometries(leaves)!,
    stems: mergeGeometries(stems)!,
    veins: mergeGeometries(veins)!,
  };
  [...leaves, ...stems, ...veins].forEach((g) => g.dispose());
  return merged;
}
export function Plant({
  at,
  size = 1,
  pot = "#bb7754",
}: {
  at: Vec3;
  size?: number;
  pot?: string;
}) {
  const geometry = useMemo(foliageGeometry, []);
  useEffect(
    () => () => Object.values(geometry).forEach((g) => g.dispose()),
    [geometry],
  );
  const profile = useMemo(
    () =>
      [
        [0.001, 0.015],
        [0.155, 0.015],
        [0.166, 0.04],
        [0.211, 0.32],
        [0.216, 0.35],
        [0.208, 0.363],
        [0.193, 0.36],
        [0.184, 0.32],
        [0.145, 0.055],
        [0.001, 0.055],
      ].map((p) => new THREE.Vector2(p[0], p[1])),
    [],
  );
  return (
    <group position={at} scale={size}>
      <Cylinder
        at={[0, 0.012, 0]}
        radius={0.197}
        top={0.21}
        height={0.025}
        color={pot}
      />
      <mesh castShadow receiveShadow>
        <latheGeometry args={[profile, 48]} />
        <meshStandardMaterial color={pot} roughness={0.68} />
      </mesh>
      <Cylinder
        at={[0, 0.31, 0]}
        radius={0.185}
        height={0.014}
        color="#35291f"
      />
      <mesh geometry={geometry.leaves} castShadow receiveShadow>
        <meshStandardMaterial
          vertexColors
          side={THREE.DoubleSide}
          roughness={0.6}
        />
      </mesh>
      <mesh geometry={geometry.stems} castShadow>
        <meshStandardMaterial color="#49603a" roughness={0.8} />
      </mesh>
      <mesh geometry={geometry.veins}>
        <meshStandardMaterial color="#789358" roughness={0.8} />
      </mesh>
    </group>
  );
}
export function Vessel({
  at,
  profile,
  color,
  metalness = 0,
  roughness = 0.4,
}: {
  at: Vec3;
  profile: number[][];
  color: string;
  metalness?: number;
  roughness?: number;
}) {
  const points = useMemo(
    () => profile.map((p) => new THREE.Vector2(p[0], p[1])),
    [profile],
  );
  return (
    <mesh position={at} castShadow receiveShadow>
      <latheGeometry args={[points, 48]} />
      <meshStandardMaterial
        color={color}
        roughness={roughness}
        metalness={metalness}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}
export function Jar({
  at,
  label,
  color,
  size = 1,
}: {
  at: Vec3;
  label: string;
  color: string;
  size?: number;
}) {
  return (
    <group position={at} scale={size}>
      <Cylinder at={[0, 0.15, 0]} radius={0.13} height={0.3} color={color} />
      <Cylinder at={[0, 0.32, 0]} radius={0.14} height={0.06} color={C.wood} />
      <Label
        text={label}
        at={[0, 0.16, 0.131]}
        size={[0.21, 0.09]}
        bg="#eadfbc"
        color="#514b34"
      />
    </group>
  );
}
export function Books({
  at,
  horizontal = false,
}: {
  at: Vec3;
  horizontal?: boolean;
}) {
  return (
    <group
      position={at}
      rotation={horizontal ? [0, 0, Math.PI / 2] : [0, 0, 0]}
    >
      {["#b96f4b", "#3c6867", "#d8b97e", "#394b60", "#a7b49d"].map((c, i) => (
        <group
          key={i}
          position={[i * 0.115, 0, 0]}
          rotation={[0, 0, i === 4 ? -0.15 : 0]}
        >
          <Block
            at={[0, 0.23, 0]}
            size={[0.095, 0.43 + (i % 2) * 0.08, 0.29]}
            color={c}
            radius={0.009}
          />
          <Block
            at={[0, 0.25, 0.148]}
            size={[0.058, 0.32, 0.006]}
            color="#e1d9bd"
            radius={0.001}
          />
          <Block
            at={[0, 0.075, 0.153]}
            size={[0.07, 0.018, 0.008]}
            color={c}
            radius={0.001}
          />
        </group>
      ))}
    </group>
  );
}
export function Lamp({ at, night }: { at: Vec3; night: boolean }) {
  return (
    <group position={at}>
      <Cylinder radius={0.18} height={0.045} color={C.dark} />
      <Pipe
        points={[
          [0, 0, 0],
          [0.03, 0.55, 0],
          [0.35, 0.8, 0],
          [0.48, 0.72, 0],
        ]}
        radius={0.025}
        color="#bca26b"
      />
      <group position={[0.49, 0.67, 0]} rotation={[0, 0, -0.4]}>
        <Cylinder radius={0.21} top={0.08} height={0.18} color="#e3bd73" />
        <mesh position={[0, -0.095, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.185, 24]} />
          <meshStandardMaterial
            color="#fff3ce"
            emissive="#ffe4a2"
            emissiveIntensity={night ? 2 : 0.4}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
      <pointLight
        position={[0.48, 0.51, 0]}
        color="#ffcf83"
        intensity={night ? 3.3 : 0.8}
        distance={3.1}
        decay={2}
      />
    </group>
  );
}
