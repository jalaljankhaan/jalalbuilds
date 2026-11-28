"use client";

import { Component, type ErrorInfo, type ReactNode, Suspense, useRef, useState } from "react";
import { Float, Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import {
  HeadphonesModel,
  LaptopModel,
  MonitorModel,
  SmartphoneModel,
  SpeakerModel,
  TabletModel,
} from "./DeviceModels";
import { Phone } from "./Phone";
import { PANEL_LABELS, setActivePanel, type PanelId } from "./panelStore";

class ModelErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn("[3D models]", error.message, info.componentStack);
  }

  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}

type HotspotProps = {
  panel: PanelId;
  position: [number, number, number];
  rotation?: [number, number, number];
  children: ReactNode;
};

function Hotspot({ panel, position, rotation = [0, 0, 0], children }: HotspotProps) {
  const ref = useRef<Group>(null);
  const [hovered, setHovered] = useState(false);
  const baseY = position[1];

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.position.y = baseY + Math.sin(t * 0.7 + position[0]) * 0.035;
    const s = hovered ? 1.05 : 1;
    ref.current.scale.x += (s - ref.current.scale.x) * 0.12;
    ref.current.scale.y = ref.current.scale.x;
    ref.current.scale.z = ref.current.scale.x;
  });

  return (
    <group
      ref={ref}
      position={position}
      rotation={rotation}
      onClick={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "auto";
        setActivePanel(panel, {
          x: position[0],
          y: position[1],
          z: position[2],
        });
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
    >
      {children}
      <Html
        position={[0, 1.05, 0]}
        center
        distanceFactor={7.5}
        style={{
          pointerEvents: "none",
          opacity: hovered ? 1 : 0,
          transition: "opacity 200ms ease",
          whiteSpace: "nowrap",
        }}
      >
        <span className="rounded-full border border-white/20 bg-[#080a0e] px-3 py-1 text-[11px] font-semibold tracking-wide text-[#e4c49a] shadow-[0_8px_24px_rgb(0_0_0/0.45)]">
          {PANEL_LABELS[panel]}
        </span>
      </Html>
    </group>
  );
}

function ProceduralHotspots() {
  return (
    <>
      <Hotspot panel="projects" position={[0.35, 0.25, 0.3]}>
        <Phone idle={false} screenColor="#d4a574" scale={0.9} />
      </Hotspot>
      <Hotspot panel="services" position={[-1.0, 0.05, 0.1]} rotation={[0.05, 0.35, 0]}>
        <Phone idle={false} screenColor="#e8d0ad" scale={0.7} />
      </Hotspot>
      <Hotspot panel="contact" position={[1.15, -0.35, 0.4]} rotation={[0.1, -0.35, 0.08]}>
        <Phone idle={false} screenColor="#c4925a" scale={0.5} />
      </Hotspot>
    </>
  );
}

/** Devices centered in the stage column (right pane). */
export function DeviceStage() {
  return (
    <ModelErrorBoundary fallback={<ProceduralHotspots />}>
      <Suspense fallback={<ProceduralHotspots />}>
        <Float speed={1.05} rotationIntensity={0.06} floatIntensity={0.15}>
          <Hotspot panel="projects" position={[0.45, 0.2, 0.35]}>
            <SmartphoneModel size={13} rotation={[0.04, 0.08, 0]} screenColor="#d4a574" />
          </Hotspot>
        </Float>

        <Hotspot panel="services" position={[-1.15, 0.0, 0.15]} rotation={[0.03, 0.25, 0]}>
          <TabletModel size={5.2} screenColor="#e8d0ad" />
        </Hotspot>

        <Hotspot panel="about" position={[0.05, -0.25, 0.85]} rotation={[0.1, -0.12, 0]}>
          <LaptopModel size={4.2} screenColor="#d4a574" />
        </Hotspot>

        <Hotspot panel="blog" position={[-0.55, 0.35, -0.35]} rotation={[0, 0.28, 0]}>
          <MonitorModel size={2.35} screenColor="#e8d0ad" />
        </Hotspot>

        <Hotspot panel="contact" position={[1.35, -0.45, 0.55]} rotation={[0.1, 0.35, 0.08]}>
          <HeadphonesModel size={3.2} />
        </Hotspot>

        <Hotspot panel="contact" position={[-1.45, -0.7, 0.35]} rotation={[0, 0.45, 0]}>
          <SpeakerModel size={4.6} />
        </Hotspot>
      </Suspense>
    </ModelErrorBoundary>
  );
}
