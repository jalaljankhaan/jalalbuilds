"use client";

import { Canvas } from "@react-three/fiber";
import { SceneRig } from "./SceneRig";

export function StageCanvas() {
  return (
    <Canvas
      style={{ width: "100%", height: "100%", display: "block" }}
      dpr={[1, 1.75]}
      frameloop="always"
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      camera={{ position: [0.55, 0.4, 4.2], fov: 40, near: 0.1, far: 60 }}
      onPointerMissed={() => {
        /* keep panel open; backdrop handles close */
      }}
    >
      <SceneRig />
    </Canvas>
  );
}
