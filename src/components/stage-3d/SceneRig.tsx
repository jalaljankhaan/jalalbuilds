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
    ref.current.rotation.z += delta * 0.18;
    ref.current.rotation.x += delta * 0.06;
  });

  return (
    <group ref={ref} scale={0.85}>
      {[1.75, 2.4, 3.1].map((r, i) => (
        <mesh key={r} rotation={[Math.PI / 2.15, 0.12 * i, 0.3 * i]}>
          <torusGeometry args={[r, 0.02, 16, 128]} />
          <meshStandardMaterial
            color={i === 1 ? "#d4a574" : "#64748b"}
            emissive={i === 1 ? "#d4a574" : "#475569"}
            emissiveIntensity={i === 1 ? 0.7 : 0.3}
            metalness={0.9}
            roughness={0.2}
            transparent
            opacity={0.85}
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
      Array.from({ length: 40 }, (_, i) => {
        const a = (i / 40) * Math.PI * 2;
        const r = 2.85 + (i % 6) * 0.42;
        return [Math.cos(a) * r, ((i % 7) - 3) * 0.42, Math.sin(a) * r - 0.55] as [
          number,
          number,
          number,
        ];
      }),
    [],
  );

  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y = state.clock.elapsedTime * 0.04;
  });

  return (
    <group ref={ref}>
      {pts.map((p, i) => (
        <mesh key={i} position={p} scale={0.03 + (i % 4) * 0.01}>
          <sphereGeometry args={[1, 8, 8]} />
          <meshStandardMaterial
            color={i % 3 === 0 ? "#d4a574" : "#94a3b8"}
            emissive={i % 3 === 0 ? "#a8733f" : "#334155"}
            emissiveIntensity={0.65}
            transparent
            opacity={0.5}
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
    const look = focus ?? { x: 0.7, y: 0.1, z: 0 };
    const camX = panelOpen ? look.x * 0.35 + 0.25 : 0.55;
    const camY = panelOpen ? 0.45 + look.y * 0.15 : 0.4;
    const camZ = panelOpen ? 3.55 : 4.2;

    state.camera.position.x = MathUtils.damp(state.camera.position.x, camX, 2.8, delta);
    state.camera.position.y = MathUtils.damp(state.camera.position.y, camY, 2.8, delta);
    state.camera.position.z = MathUtils.damp(state.camera.position.z, camZ, 2.8, delta);
    state.camera.lookAt(look.x * 0.55, look.y * 0.4, look.z * 0.2);

    if (stage.current) {
      stage.current.rotation.y = MathUtils.damp(
        stage.current.rotation.y,
        panelOpen ? -0.12 : Math.sin(state.clock.elapsedTime * 0.12) * 0.08,
        2.5,
        delta,
      );
      stage.current.position.x = MathUtils.damp(
        stage.current.position.x,
        panelOpen ? -0.55 : 0.35,
        2.5,
        delta,
      );
    }

    if (floorGlow.current) {
      const mat = floorGlow.current.material as { opacity?: number };
      if (mat.opacity != null) {
        mat.opacity = MathUtils.damp(mat.opacity, panelOpen ? 0.12 : 0.18, 3, delta);
      }
    }
  });

  return (
    <>
      <color attach="background" args={["#05070b"]} />
      <fog attach="fog" args={["#05070b", 9, 26]} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[3.5, 6, 4]} intensity={2.1} color="#f8f4ee" />
      <directionalLight position={[-4, 3, 2]} intensity={0.7} color="#94a3b8" />
      <pointLight position={[-2.5, 2.2, 3]} intensity={2.4} color="#d4a574" distance={16} />
      <pointLight position={[3.2, 1.5, 3]} intensity={1.35} color="#e8d0ad" distance={14} />
      <spotLight
        position={[1.4, 5.2, 3.2]}
        angle={0.42}
        penumbra={0.7}
        intensity={2.2}
        color="#fff6e8"
      />

      <Environment files="/env/studio-dusk.jpg" environmentIntensity={0.7} />
      <Stars radius={55} depth={42} count={1600} factor={3.6} saturation={0} fade speed={0.45} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.9, 0]}>
        <circleGeometry args={[7.5, 64]} />
        <meshStandardMaterial color="#0b0e14" metalness={0.72} roughness={0.32} envMapIntensity={0.8} />
      </mesh>
      <mesh ref={floorGlow} rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.88, 0]}>
        <circleGeometry args={[4.1, 64]} />
        <meshBasicMaterial color="#d4a574" transparent opacity={0.18} />
      </mesh>
      <ContactShadows
        position={[0, -1.89, 0]}
        opacity={0.5}
        scale={14}
        blur={2.6}
        far={6}
        color="#000000"
      />

      <group ref={stage} position={[0.35, 0, 0]}>
        <OrbitRings />
        <EmberField />
        <DeviceStage />
      </group>
    </>
  );
}
