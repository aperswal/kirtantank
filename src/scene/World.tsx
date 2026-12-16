import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { Hotspot, HotspotLayer } from "./Hotspot";
import { ACESFilmicToneMapping, Group } from "three";
import { Room } from "./Room";
import { Lighting } from "./Lighting";
import type { MovementInput } from "../lib/input";
import { Actors } from "./Actors";
import { Activities } from "./Activities";
import { sectionAnchors } from "./room/layout";
import { Navigation, WalkSurface } from "./Navigation";
interface Props {
  active: string | null;
  onSelect: (id: string) => void;
  resetKey: number;
  night: boolean;
  quality: "high" | "low";
  inputRef: RefObject<MovementInput>;
  onReady: () => void;
  onError: () => void;
}
const hotspotLabels: Record<string, string> = {
  signal: "DSP",
  work: "Engineering",
  kitchen: "Cooking",
  books: "Notes",
  contact: "Contact",
};
function Scene({
  active,
  onSelect,
  resetKey,
  night,
  quality,
  inputRef,
  onReady,
  onError,
}: Props) {
  const playerRef = useRef<Group>(null);
  const walking = useRef(false);
  const { gl } = useThree();
  useEffect(() => {
    const frame = requestAnimationFrame(onReady);
    const lost = (e: Event) => {
      e.preventDefault();
      onError();
    };
    gl.domElement.addEventListener("webglcontextlost", lost);
    return () => {
      cancelAnimationFrame(frame);
      gl.domElement.removeEventListener("webglcontextlost", lost);
    };
  }, [gl, onReady, onError]);
  return (
    <>
      <color attach="background" args={[night ? "#101b20" : "#283c3c"]} />
      <Lighting night={night} detailed={quality === "high"} />
      <group position={[0, -0.05, 0]}>
        <Room active={active} onSelect={onSelect} night={night} />
        <Actors
          playerRef={playerRef}
          walking={walking}
          onSelect={onSelect}
          night={night}
          active={active}
        />
        <WalkSurface enabled={!active} />
        <Activities
          playerRef={playerRef}
          walking={walking}
          inputRef={inputRef}
          blocked={!!active}
        />
      </group>
      {Object.entries(sectionAnchors).map(([id, position]) => (
        <Hotspot
          key={id}
          position={position}
          label={hotspotLabels[id] ?? id}
          hidden={!!active}
          onClick={() => onSelect(id)}
        />
      ))}
      <Navigation
        blocked={!!active}
        resetKey={resetKey}
        playerRef={playerRef}
        walking={walking}
        inputRef={inputRef}
      />
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.25, 0]}
        receiveShadow
      >
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial
          color={night ? "#142126" : "#324747"}
          roughness={1}
        />
      </mesh>
      <fog attach="fog" args={[night ? "#101b20" : "#283c3c", 65, 110]} />
    </>
  );
}
export default function World(props: Props) {
  const hotspotLayer = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(!document.hidden);
  useEffect(() => {
    const sync = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);
  return (
    <>
      <Canvas
        shadows={props.quality === "high"}
        dpr={[1, props.quality === "high" ? 1.75 : 1]}
        frameloop={visible ? "always" : "never"}
        camera={{ position: [12, 11, 14], fov: 38, near: 0.1, far: 150 }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
        fallback={null}
      >
        <HotspotLayer.Provider value={hotspotLayer}>
          <Scene {...props} />
        </HotspotLayer.Provider>
      </Canvas>
      <div ref={hotspotLayer} className="hotspot-layer" />
    </>
  );
}
