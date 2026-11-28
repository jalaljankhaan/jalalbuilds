"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group, Mesh } from "three";

type PhoneProps = {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  screenColor?: string;
  idle?: boolean;
};

export function Phone({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  screenColor = "#d4a574",
  idle = true,
}: PhoneProps) {
  const group = useRef<Group>(null);
  const screen = useRef<Mesh>(null);

  useFrame((state) => {
    if (!idle || !group.current) return;
    const t = state.clock.elapsedTime;
    group.current.position.y = position[1] + Math.sin(t * 0.8) * 0.08;
    if (screen.current) {
      const mat = screen.current.material as { emissiveIntensity?: number };
      if (mat.emissiveIntensity != null) {
        mat.emissiveIntensity = 0.55 + Math.sin(t * 1.4) * 0.12;
      }
    }
  });

  return (
    <group ref={group} position={position} rotation={rotation} scale={scale}>
      {/* Chassis */}
      <mesh castShadow>
        <boxGeometry args={[1.1, 2.2, 0.12]} />
        <meshStandardMaterial color="#1a1d24" metalness={0.85} roughness={0.25} />
      </mesh>
      {/* Bezel */}
      <mesh position={[0, 0, 0.065]}>
        <boxGeometry args={[1.02, 2.08, 0.02]} />
        <meshStandardMaterial color="#0b0d12" metalness={0.4} roughness={0.5} />
      </mesh>
      {/* Screen */}
      <mesh ref={screen} position={[0, 0.02, 0.08]}>
        <boxGeometry args={[0.92, 1.85, 0.01]} />
        <meshStandardMaterial
          color="#1a1510"
          emissive={screenColor}
          emissiveIntensity={1.35}
          metalness={0.15}
          roughness={0.3}
        />
      </mesh>
      {/* Camera bump */}
      <mesh position={[-0.28, 0.85, -0.08]}>
        <boxGeometry args={[0.38, 0.38, 0.06]} />
        <meshStandardMaterial color="#11141a" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[-0.28, 0.85, -0.115]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.03, 16]} />
        <meshStandardMaterial color="#334155" metalness={0.95} roughness={0.15} />
      </mesh>
      {/* Soft screen UI bars */}
      <mesh position={[0, 0.45, 0.09]}>
        <boxGeometry args={[0.62, 0.06, 0.005]} />
        <meshBasicMaterial color="#f5efe6" transparent opacity={0.35} />
      </mesh>
      <mesh position={[0, 0.28, 0.09]}>
        <boxGeometry args={[0.5, 0.04, 0.005]} />
        <meshBasicMaterial color="#f5efe6" transparent opacity={0.2} />
      </mesh>
      <mesh position={[0, -0.15, 0.09]}>
        <boxGeometry args={[0.7, 0.55, 0.005]} />
        <meshBasicMaterial color="#0b0d12" transparent opacity={0.45} />
      </mesh>
    </group>
  );
}
