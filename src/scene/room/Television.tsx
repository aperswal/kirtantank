import { useEffect, useMemo, useRef } from "react";
import { RoundedBox } from "@react-three/drei";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { CanvasTexture, Color, ShaderMaterial, SRGBColorSpace } from "three";
import { Hotspot } from "../Hotspot";
import { roomControls, useRoomControls } from "../../state/roomControls";
import { Block, Cylinder, Ball, Pipe, type Vec3 } from "./primitives";

const vertexShader = `
  varying vec2 screenUv;
  void main() {
    screenUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const fragmentShader = `
  uniform float time;
  varying vec2 screenUv;
  float ridge(float x, float seed) {
    return sin(x * 5.0 + seed) * .035 + sin(x * 13.0 + seed * 1.3) * .013;
  }
  void main() {
    vec2 uv = screenUv;
    vec3 sky = mix(vec3(.025,.09,.14),vec3(.05,.17,.24),uv.y);
    float shimmer = sin(uv.x * 9.0 + time * .16) * .025;
    float ribbon = exp(-pow((uv.y - .61 - sin(uv.x * 5.0 + time * .12) * .12 - shimmer) * 13.0,2.0));
    float ribbon2 = exp(-pow((uv.y - .76 - sin(uv.x * 4.0 - time * .09) * .08) * 18.0,2.0));
    vec3 color = sky + ribbon * vec3(.04,.31,.26) + ribbon2 * vec3(.10,.12,.24);
    vec2 moon = (uv - vec2(.77,.73)) * vec2(1.7778,1.0);
    float moonLight = 1.0 - smoothstep(.027,.031,length(moon));
    color = mix(color,vec3(.87,.86,.71),moonLight);
    float back = .28 + ridge(uv.x,1.7);
    float front = .16 + ridge(uv.x,4.4);
    color = mix(color,vec3(.055,.13,.16),1.0-smoothstep(back-.002,back+.002,uv.y));
    color = mix(color,vec3(.025,.075,.095),1.0-smoothstep(front-.002,front+.002,uv.y));
    float edge = pow(16.0 * uv.x * uv.y * (1.0-uv.x) * (1.0-uv.y),.14);
    gl_FragColor = vec4(color * (.72 + .28 * edge),1.0);
  }
`;

function useWalnutTexture() {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#8f6645";
    ctx.fillRect(0, 0, 512, 128);
    for (let row = 0; row < 128; row += 2) {
      ctx.strokeStyle = `rgba(${row % 3 ? "44,27,15" : "228,189,131"},${0.05 + (row % 7) * 0.009})`;
      ctx.lineWidth = 0.6 + (row % 4) * 0.15;
      ctx.beginPath();
      for (let x = 0; x <= 512; x += 8) {
        const y = row + Math.sin(x * 0.017 + row * 0.11) * 1.4;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    return map;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

function Cabinet() {
  const map = useWalnutTexture();
  const panel = (key: string, at: Vec3, size: Vec3, color = "#ffffff") => (
    <RoundedBox
      key={key}
      position={at}
      args={size}
      radius={0.012}
      smoothness={2}
      bevelSegments={2}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial color={color} map={map} roughness={0.64} />
    </RoundedBox>
  );
  return (
    <group>
      {panel("top", [0, 0.535, 0], [2.25, 0.055, 0.45])}
      {panel("bottom", [0, 0.205, 0], [2.18, 0.045, 0.41])}
      {[-1.075, 1.075, -0.385, 0.385].map((x, i) =>
        panel(`side${i}`, [x, 0.365, 0], [0.035, 0.29, 0.41]),
      )}
      <Block
        at={[0, 0.36, -0.195]}
        size={[2.16, 0.29, 0.025]}
        color="#3f352b"
        radius={0.005}
      />
      {[-0.73, 0.73].map((x, i) => (
        <group key={i}>
          {panel(
            `door${i}`,
            [x, 0.367, 0.216],
            [0.65, 0.288, 0.028],
            "#e2c29b",
          )}
          <Block
            at={[x, 0.438, 0.239]}
            size={[0.22, 0.018, 0.018]}
            color="#564b3d"
            radius={0.006}
            metalness={0.3}
          />
        </group>
      ))}
      {[-0.9, 0.9].flatMap((x) =>
        [-0.14, 0.14].map((z) => (
          <Cylinder
            key={`${x},${z}`}
            at={[x, 0.105, z]}
            radius={0.027}
            height={0.19}
            color="#373a34"
          />
        )),
      )}
      <Block
        at={[0, 0.268, 0.025]}
        size={[0.57, 0.075, 0.3]}
        color="#252a2b"
        radius={0.018}
        roughness={0.4}
      />
      <Block
        at={[0, 0.31, 0.025]}
        size={[0.58, 0.02, 0.305]}
        color="#e2e0d4"
        radius={0.012}
      />
      <Block
        at={[-0.12, 0.277, 0.179]}
        size={[0.23, 0.003, 0.003]}
        color="#101519"
        radius={0}
      />
      <Block
        at={[0.218, 0.28, 0.181]}
        size={[0.018, 0.004, 0.004]}
        color="#acc4b2"
        emissive="#93c4b3"
        intensity={0.5}
      />
      <group position={[0, 0.385, 0.04]} rotation={[0, -0.15, 0]}>
        <Block size={[0.23, 0.065, 0.13]} color="#d1d0c4" radius={0.035} />
        <Ball
          at={[-0.085, -0.018, 0.035]}
          scale={[0.052, 0.04, 0.07]}
          color="#d1d0c4"
        />
        <Ball
          at={[0.085, -0.018, 0.035]}
          scale={[0.052, 0.04, 0.07]}
          color="#d1d0c4"
        />
        {[-0.045, 0.045].map((x) => (
          <Cylinder
            key={x}
            at={[x, 0.042, 0.02]}
            radius={0.019}
            height={0.016}
            color="#343a38"
          />
        ))}
        <Block
          at={[-0.075, 0.036, -0.025]}
          size={[0.035, 0.012, 0.012]}
          color="#343a38"
          radius={0.002}
        />
        <Block
          at={[-0.075, 0.036, -0.025]}
          size={[0.012, 0.012, 0.035]}
          color="#343a38"
          radius={0.002}
        />
      </group>
      <Pipe
        points={[
          [0, 0.75, -0.06],
          [0.03, 0.57, -0.12],
          [0.04, 0.49, -0.16],
          [0.16, 0.31, -0.16],
          [0.21, 0.29, -0.08],
        ]}
        radius={0.007}
        color="#232929"
      />
    </group>
  );
}

function Picture({ on }: { on: boolean }) {
  const material = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ time: { value: 0 } }), []);
  const preference = useMemo(
    () => matchMedia("(prefers-reduced-motion: reduce)"),
    [],
  );
  useFrame(({ clock }) => {
    if (material.current && on && !preference.matches && !document.hidden) {
      material.current.uniforms.time!.value = clock.elapsedTime;
    }
  });
  return (
    <group position={[0, 1.16, -0.01]}>
      <Block
        size={[1.71, 1.0, 0.045]}
        color="#182124"
        radius={0.018}
        metalness={0.32}
        roughness={0.25}
      />
      <Block
        at={[0, -0.477, 0.025]}
        size={[1.66, 0.025, 0.012]}
        color="#243032"
        radius={0.003}
        metalness={0.5}
        roughness={0.25}
      />
      <mesh position={[0, 0.006, 0.024]}>
        <planeGeometry args={[1.65, 0.928]} />
        <meshStandardMaterial
          color="#101a20"
          roughness={0.12}
          metalness={0.3}
        />
      </mesh>
      <mesh position={[0, 0.006, 0.025]} visible={on}>
        <planeGeometry args={[1.65, 0.928]} />
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0.58, -0.476, 0.032]}>
        <circleGeometry args={[0.004, 8]} />
        <meshBasicMaterial color={on ? "#9dd7c1" : "#aa5845"} />
      </mesh>
      <Block
        at={[0, -0.1, -0.032]}
        size={[0.83, 0.52, 0.025]}
        color="#20282a"
        radius={0.025}
        roughness={0.5}
      />
      {Array.from({ length: 12 }, (_, i) => (
        <Block
          key={i}
          at={[-0.3 + i * 0.055, -0.1, -0.047]}
          size={[0.025, 0.12, 0.003]}
          color="#11191a"
          radius={0.003}
        />
      ))}
    </group>
  );
}

export function Television({
  night,
  hidden = false,
}: {
  night: boolean;
  hidden?: boolean;
}) {
  const { tvOn } = useRoomControls();
  function toggle() {
    roomControls.set({ tvOn: !roomControls.get().tvOn });
  }
  function click(event: ThreeEvent<MouseEvent>) {
    if (hidden || event.delta > 5) return;
    event.stopPropagation();
    toggle();
  }
  const glow = useMemo(() => new Color("#82b9b0"), []);
  return (
    <group>
      <group position={[3.7, 0, 0.65]}>
        <Cabinet />
        <group onClick={click}>
          <Picture on={tvOn} />
          {[-0.56, 0.56].map((x) => (
            <group key={x}>
              <Pipe
                points={[
                  [x, 0.69, -0.01],
                  [x - 0.09, 0.565, 0.14],
                ]}
                radius={0.018}
                color="#343e3e"
              />
              <Pipe
                points={[
                  [x, 0.69, -0.01],
                  [x + 0.07, 0.565, -0.14],
                ]}
                radius={0.018}
                color="#343e3e"
              />
            </group>
          ))}
        </group>
        {tvOn && (
          <pointLight
            position={[0, 1, 0.25]}
            intensity={night ? 0.7 : 0.15}
            color={glow}
            distance={2.8}
            decay={2}
          />
        )}
        <Hotspot
          position={[0.79, 1.5, 0.05]}
          label={tvOn ? "Turn TV off" : "Turn TV on"}
          hidden={hidden}
          onClick={toggle}
        />
      </group>
      <group
        position={[3.78, 0.491, 2.26]}
        rotation={[0, 0.28, 0]}
        onClick={click}
      >
        <Block
          size={[0.065, 0.023, 0.185]}
          color="#292f30"
          radius={0.013}
          roughness={0.42}
        />
        <Cylinder
          at={[0, 0.015, -0.04]}
          radius={0.018}
          height={0.007}
          color="#6f7775"
        />
        <Cylinder
          at={[0, 0.019, -0.04]}
          radius={0.009}
          height={0.005}
          color="#343b3c"
        />
        <Cylinder
          at={[0, 0.015, -0.076]}
          radius={0.004}
          height={0.006}
          color="#d6c8ab"
        />
        {[-0.015, 0.015].flatMap((x) =>
          [0.005, 0.035].map((z) => (
            <Block
              key={`${x},${z}`}
              at={[x, 0.014, z]}
              size={[0.012, 0.005, 0.012]}
              color="#7c8783"
              radius={0.004}
            />
          )),
        )}
      </group>
    </group>
  );
}
