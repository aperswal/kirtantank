export const motionPreference =
  typeof window === "undefined"
    ? null
    : window.matchMedia("(prefers-reduced-motion: reduce)");

export function Ball({
  position,
  scale,
  color,
  roughness = 0.7,
}: {
  position: [number, number, number];
  scale: [number, number, number];
  color: string;
  roughness?: number;
}) {
  return (
    <mesh castShadow receiveShadow position={position} scale={scale}>
      <sphereGeometry args={[1, 20, 16]} />
      <meshStandardMaterial color={color} roughness={roughness} />
    </mesh>
  );
}
