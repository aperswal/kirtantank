import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { Block, Plant, C } from "./primitives";

// Original illustration based on San José's low downtown skyline, City Hall and
// eastern foothills. Generated locally; no remote imagery or model assets.
function useSanJoseView(night: boolean) {
  const map = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1600;
    canvas.height = 1000;
    const c = canvas.getContext("2d")!,
      w = canvas.width,
      h = canvas.height;
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, night ? "#0c1c39" : "#7da9b8");
    sky.addColorStop(0.65, night ? "#36516b" : "#c4c8b2");
    sky.addColorStop(1, night ? "#b38670" : "#e9cf9d");
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    if (night) {
      for (let i = 0; i < 72; i++) {
        c.fillStyle = `rgba(222,233,244,${0.12 + (i % 5) * 0.08})`;
        c.beginPath();
        c.arc((i * 197.3) % w, (i * 71.7) % 470, i % 8 === 0 ? 1.7 : 0.9, 0, 7);
        c.fill();
      }
      const glow = c.createRadialGradient(1230, 165, 10, 1230, 165, 155);
      glow.addColorStop(0, "#ecdeb64d");
      glow.addColorStop(1, "#ecdeb600");
      c.fillStyle = glow;
      c.fillRect(1050, 0, 360, 360);
      c.fillStyle = "#eee5c9";
      c.beginPath();
      c.arc(1230, 165, 33, 0, 7);
      c.fill();
    }
    const ridge = (
      y: number,
      amplitude: number,
      color: string,
      phase: number,
    ) => {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(0, h);
      for (let x = 0; x <= w; x += 8)
        c.lineTo(
          x,
          y +
            Math.sin(x / 180 + phase) * amplitude +
            Math.sin(x / 79 + phase) * amplitude * 0.28,
        );
      c.lineTo(w, h);
      c.closePath();
      c.fill();
    };
    ridge(510, 48, night ? "#506276" : "#8d9d91", 2);
    ridge(570, 39, night ? "#3c5369" : "#6e8a82", 0.6);
    const building = (
      x: number,
      y: number,
      bw: number,
      bh: number,
      color: string,
      step = false,
    ) => {
      c.fillStyle = color;
      c.fillRect(x, y, bw, bh);
      c.fillStyle = night ? "#5c7284" : "#b2c0bd";
      c.fillRect(x, y, bw, 5);
      if (step) {
        c.fillStyle = color;
        c.fillRect(x + bw * 0.15, y - 22, bw * 0.7, 24);
      }
      for (let row = 0; row < Math.floor(bh / 17) - 1; row++)
        for (let col = 0; col < Math.floor(bw / 13) - 1; col++) {
          c.fillStyle = night
            ? (row * 17 + col * 7 + Math.floor(x)) % 6 < 2
              ? "#dfc998"
              : "#77909d44"
            : "#52727c";
          c.fillRect(x + 8 + col * 13, y + 12 + row * 17, 5, 7);
        }
    };
    for (let i = 0; i < 28; i++)
      building(
        i * 61 - 15,
        660 + Math.sin(i * 4.1) * 35,
        45 + (i % 3) * 12,
        200,
        night ? "#30495c" : "#78918f",
      );
    // Adobe's stepped glass office towers on the west side of downtown.
    building(130, 509, 125, 320, night ? "#263f57" : "#829c9f", true);
    building(268, 546, 94, 284, night ? "#2e4d61" : "#94abaa", true);
    building(386, 590, 80, 240, night ? "#3c5060" : "#b5aaa0");
    building(530, 566, 146, 278, night ? "#344454" : "#a49f91", true);
    // City Hall: slim white-framed tower and the glass civic rotunda.
    building(1010, 424, 110, 420, night ? "#5c7180" : "#b6c6c4");
    c.fillStyle = night ? "#aec2c4" : "#e3e4d6";
    c.fillRect(1008, 422, 9, 420);
    c.fillRect(1115, 422, 8, 420);
    for (let y = 438; y < 840; y += 18) {
      c.fillStyle = night ? "#aec2c488" : "#d8dfd4";
      c.fillRect(1017, y, 98, 3);
    }
    c.fillStyle = night ? "#728b94" : "#c5d4ce";
    c.beginPath();
    c.ellipse(1194, 716, 71, 26, 0, Math.PI, 0);
    c.lineTo(1265, 839);
    c.lineTo(1123, 839);
    c.closePath();
    c.fill();
    c.strokeStyle = night ? "#b1c7c1" : "#f0eee0";
    c.lineWidth = 3;
    for (let i = 0; i < 7; i++) {
      const x = 1132 + i * 21;
      c.beginPath();
      c.moveTo(x, 704);
      c.lineTo(x, 838);
      c.stroke();
    }
    for (let y = 721; y < 840; y += 18) {
      c.beginPath();
      c.ellipse(1194, y, 71, 12, 0, 0, Math.PI);
      c.stroke();
    }
    building(1310, 582, 110, 266, night ? "#354c5e" : "#a7aaa0", true);
    c.fillStyle = night ? "#172e3c" : "#526e69";
    c.fillRect(0, 840, w, 160);
    for (let i = 0; i < 80; i++) {
      c.fillStyle = i % 3 ? "#d4ac6c" : "#e9dbb6";
      c.fillRect(i * 23, 885 + (i % 3) * 18, 3, 2);
    }
    const palm = (x: number, y: number, scale: number) => {
      c.strokeStyle = night ? "#142c37" : "#385e50";
      c.fillStyle = c.strokeStyle;
      c.lineWidth = 9 * scale;
      c.beginPath();
      c.moveTo(x, 1000);
      c.quadraticCurveTo(x - 14 * scale, y + 100 * scale, x, y);
      c.stroke();
      for (let i = 0; i < 9; i++) {
        const a = Math.PI + (i * Math.PI) / 8,
          dx = Math.cos(a) * 90 * scale,
          dy = Math.sin(a) * 65 * scale;
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo(
          x + dx * 0.7,
          y + dy - 25 * scale,
          x + dx,
          y + dy + 42 * scale,
        );
        c.quadraticCurveTo(x + dx * 0.5, y + dy + 2 * scale, x, y);
        c.fill();
      }
    };
    palm(67, 710, 1.15);
    palm(1500, 687, 1.3);
    palm(820, 792, 0.72);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
  }, [night]);
  useEffect(() => () => map.dispose(), [map]);
  return map;
}
export function Window({ night }: { night: boolean }) {
  const map = useSanJoseView(night);
  return (
    <group position={[-0.35, 2.05, -3.95]}>
      <Block size={[3.26, 1.9, 0.12]} color="#101e2b" radius={0.02} />
      <mesh position={[0, 0, 0.081]}>
        <planeGeometry args={[3.14, 1.78]} />
        <meshBasicMaterial map={map} />
      </mesh>
      {[-1.6, 0, 1.6].map((v) => (
        <Block
          key={v}
          at={[v, 0, 0.17]}
          size={[0.055, 1.93, 0.1]}
          color="#9fada4"
        />
      ))}
      {[-0.94, 0.94].map((v) => (
        <Block
          key={v}
          at={[0, v, 0.17]}
          size={[3.25, 0.055, 0.1]}
          color="#aab6ab"
        />
      ))}
      <Block at={[0, -0.99, 0.16]} size={[3.36, 0.055, 0.28]} color={C.edge} />
      <Block
        at={[0.07, -0.35, 0.23]}
        size={[0.022, 0.15, 0.025]}
        color="#b9b8a0"
        metalness={0.6}
      />
      <Plant at={[1.12, -0.96, 0.16]} size={0.52} />
    </group>
  );
}
