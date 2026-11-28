"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Stars } from "@react-three/drei";
import type { Group, Mesh } from "three";
import { MathUtils } from "three";
import { DeviceStage } from "./DeviceStage";
import { usePanelState } from "./panelStore";

function OrbitRings() {
  const ref = useRef<Group>(null);

  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.rotation.z += delta * 0.12;
    ref.current.rotation.x += delta * 0.04;
  });

  return (
    <group ref={ref} scale={0.72} position={[0.1, -0.1, -0.2]}>
      {[1.9, 2.55].map((r, i) => (
        <mesh key={r} rotation={[Math.PI / 2.2, 0.08 * i, 0.2 * i]}>
          <torusGeometry args={[r, 0.015, 12, 96]} />
          <meshStandardMaterial
            color={i === 0 ? "#d4a574" : "#64748b"}
            emissive={i === 0 ? "#a8733f" : "#334155"}
            emissiveIntensity={i === 0 ? 0.45 : 0.2}
            metalness={0.85}
            roughness={0.3}
            transparent
            opacity={0.55}
          />
        </mesh>
      ))}
    </group>
  );
}

function EmberField() {
  const ref = useRef<Group>(null);
  const pts = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => {
        const a = (i / 28) * Math.PI * 2;
        const r = 2.2 + (i % 5) * 0.35;
        return [Math.cos(a) * r * 0.85, ((i % 6) - 2.5) * 0.35, Math.sin(a) * r * 0.7 - 0.3] as [
          number,
          number,
          number,
        ];
      }),
    [],
  );

  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y = state.clock.elapsedTime * 0.03;
  });

  return (
    <group ref={ref}>
      {pts.map((p, i) => (
        <mesh key={i} position={p} scale={0.025 + (i % 3) * 0.008}>
          <sphereGeometry args={[1, 8, 8]} />
          <meshStandardMaterial
            color={i % 3 === 0 ? "#d4a574" : "#94a3b8"}
            emissive={i % 3 === 0 ? "#a8733f" : "#334155"}
            emissiveIntensity={0.5}
            transparent
            opacity={0.4}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

export function SceneRig() {
  const { activePanel, focus } = usePanelState();
  const stage = useRef<Group>(null);
  const floorGlow = useRef<Mesh>(null);
  const panelOpen = activePanel != null;

  useFrame((state, delta) => {
    const look = focus ?? { x: 0.15, y: 0.05, z: 0 };
    const camX = panelOpen ? look.x * 0.25 : 0.15;
    const camY = panelOpen ? 0.4 + look.y * 0.12 : 0.35;
    const camZ = panelOpen ? 3.4 : 3.9;

    state.camera.position.x = MathUtils.damp(state.camera.position.x, camX, 2.8, delta);
    state.camera.position.y = MathUtils.damp(state.camera.position.y, camY, 2.8, delta);
    state.camera.position.z = MathUtils.damp(state.camera.position.z, camZ, 2.8, delta);
    state.camera.lookAt(look.x * 0.4, look.y * 0.3, look.z * 0.15);

    if (stage.current) {
      stage.current.rotation.y = MathUtils.damp(
        stage.current.rotation.y,
        panelOpen ? -0.08 : Math.sin(state.clock.elapsedTime * 0.1) * 0.06,
        2.5,
        delta,
      );
    }

    if (floorGlow.current) {
      const mat = floorGlow.current.material as { opacity?: number };
      if (mat.opacity != null) {
        mat.opacity = MathUtils.damp(mat.opacity, panelOpen ? 0.1 : 0.16, 3, delta);
      }
    }
  });

  return (
    <>
      <color attach="background" args={["#080a0e"]} />
      <fog attach="fog" args={["#080a0e", 8, 22]} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[3.5, 6, 4]} intensity={1.9} color="#f8f4ee" />
      <directionalLight position={[-3, 2.5, 2]} intensity={0.55} color="#94a3b8" />
      <pointLight position={[2, 2, 3]} intensity={2.0} color="#d4a574" distance={14} />
      <spotLight
        position={[0.5, 5, 3]}
        angle={0.45}
        penumbra={0.7}
        intensity={1.8}
        color="#fff6e8"
      />

      <Environment files="/env/studio-dusk.jpg" environmentIntensity={0.55} />
      <Stars radius={50} depth={40} count={900} factor={3.2} saturation={0} fade speed={0.35} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.75, 0]}>
        <circleGeometry args={[6, 64]} />
        <meshStandardMaterial color="#0b0e14" metalness={0.65} roughness={0.38} envMapIntensity={0.6} />
      </mesh>
      <mesh ref={floorGlow} rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.73, 0]}>
        <circleGeometry args={[3.2, 64]} />
        <meshBasicMaterial color="#d4a574" transparent opacity={0.16} />
      </mesh>
      <ContactShadows
        position={[0, -1.74, 0]}
        opacity={0.45}
        scale={12}
        blur={2.4}
        far={5}
        color="#000000"
      />

      <group ref={stage}>
        <OrbitRings />
        <EmberField />
        <DeviceStage />
      </group>
    </>
  );
}
