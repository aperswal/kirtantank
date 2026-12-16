import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { PMREMGenerator } from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

/** Locally generated reflections keep metal and glass readable without an HDR download. */
export function Lighting({
  night,
  detailed,
}: {
  night: boolean;
  detailed: boolean;
}) {
  const { gl, scene } = useThree();
  useEffect(() => {
    const generator = new PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const environment = generator.fromScene(room, 0.04);
    scene.environment = environment.texture;
    scene.environmentIntensity = 0.28;
    room.dispose();
    generator.dispose();
    return () => {
      scene.environment = null;
      environment.dispose();
    };
  }, [gl, scene]);
  return (
    <>
      <ambientLight
        intensity={night ? 0.32 : 0.85}
        color={night ? "#a1bccf" : "#ffedcd"}
      />
      <hemisphereLight args={["#b3d8ec", "#8c6551", night ? 0.7 : 1.6]} />
      <directionalLight
        position={[3, 9, 5]}
        intensity={night ? 1.7 : 3.2}
        color="#ffdeaa"
        castShadow={detailed}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-11}
        shadow-camera-right={11}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-normalBias={0.025}
        shadow-bias={-0.00015}
        shadow-radius={3}
      />
      <directionalLight
        position={[-4, 5, -7]}
        intensity={night ? 1.7 : 1.1}
        color="#7aaeea"
      />
      <pointLight
        position={[-3, 2.6, -1]}
        intensity={night ? 14 : 4}
        color="#ffca8a"
        distance={7}
        decay={2}
      />
      <pointLight
        position={[2, 3, -2]}
        intensity={night ? 20 : 6}
        color="#ffb96b"
        distance={9}
        decay={2}
      />
      <pointLight
        position={[-5.15, 1.25, 1.2]}
        intensity={night ? 3 : 1}
        color="#ffc782"
        distance={5}
        decay={2}
      />
      <pointLight
        position={[2.25, 1.35, 3.4]}
        intensity={night ? 4 : 1}
        color="#ffca91"
        distance={5}
        decay={2}
      />
    </>
  );
}
