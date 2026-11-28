"use client";

import { useMemo, type ComponentProps } from "react";
import { useGLTF } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { KTX2Loader } from "three-stdlib";
import {
  Color,
  Mesh,
  MeshStandardMaterial,
  type Material,
  type Object3D,
} from "three";

/** Local Basis transcoder (avoids CDN WASM issues in some browsers). */
const BASIS = "/basis/";

const SCREEN_EMISSIVE = new Color("#d4a574");
const SCREEN_COLOR = new Color("#1a1510");

type DeviceProps = Omit<ComponentProps<"group">, "children"> & {
  size?: number;
  /** Override screen glow (brass default). */
  screenColor?: string;
};

function useDeviceGltf(url: string) {
  const gl = useThree((s) => s.gl);
  return useGLTF(url, true, true, (loader) => {
    const ktx2 = new KTX2Loader();
    ktx2.setTranscoderPath(BASIS);
    ktx2.detectSupport(gl);
    loader.setKTX2Loader(ktx2);
  });
}

function isScreenMaterial(name: string) {
  const n = name.toLowerCase();
  return n.includes("screen") || n.includes("display") || n.includes("lcd");
}

function polishMaterial(mat: Material, screenColor?: string) {
  if (!(mat instanceof MeshStandardMaterial)) {
    mat.needsUpdate = true;
    return;
  }

  const name = mat.name || "";
  if (isScreenMaterial(name)) {
    mat.color.copy(SCREEN_COLOR);
    mat.emissive.copy(screenColor ? new Color(screenColor) : SCREEN_EMISSIVE);
    mat.emissiveIntensity = 1.55;
    mat.metalness = 0.05;
    mat.roughness = 0.35;
    mat.envMapIntensity = 0.35;
  } else {
    mat.metalness = Math.min(mat.metalness, 0.65);
    mat.roughness = Math.max(mat.roughness * 0.85, 0.28);
    mat.envMapIntensity = 1.35;
  }
  mat.needsUpdate = true;
}

function ClonedModel({
  url,
  size = 1,
  screenColor,
  ...props
}: DeviceProps & { url: string }) {
  const { scene } = useDeviceGltf(url);
  const clone = useMemo(() => {
    const root = scene.clone(true);
    root.traverse((obj: Object3D) => {
      if (!(obj instanceof Mesh)) return;
      obj.castShadow = true;
      obj.receiveShadow = true;

      const source = Array.isArray(obj.material) ? obj.material : [obj.material];
      const next = source.map((mat) => {
        if (!mat) return mat;
        const copy = mat.clone();
        // Mesh name often carries "screen" when material does not.
        if (isScreenMaterial(obj.name) && copy instanceof MeshStandardMaterial) {
          copy.name = copy.name || "screen";
        }
        polishMaterial(copy, screenColor);
        return copy;
      });
      obj.material = next.length === 1 ? next[0] : next;
    });
    return root;
  }, [scene, screenColor]);

  return (
    <group {...props}>
      <primitive object={clone} scale={size} />
    </group>
  );
}

/** tevy units are meters; front faces +Z. Hero phone ~15× reads product-scale. */
export function SmartphoneModel({ size = 14, ...props }: DeviceProps) {
  return <ClonedModel url="/models/smartphone.glb" size={size} {...props} />;
}

export function LaptopModel({ size = 4.2, ...props }: DeviceProps) {
  return <ClonedModel url="/models/laptop.glb" size={size} {...props} />;
}

export function TabletModel({ size = 5.5, ...props }: DeviceProps) {
  return <ClonedModel url="/models/tablet.glb" size={size} {...props} />;
}

export function HeadphonesModel({ size = 3.4, ...props }: DeviceProps) {
  return <ClonedModel url="/models/headphones.glb" size={size} {...props} />;
}

export function MonitorModel({ size = 2.4, ...props }: DeviceProps) {
  return <ClonedModel url="/models/desktop-monitor.glb" size={size} {...props} />;
}

export function CameraModel({ size = 4.8, ...props }: DeviceProps) {
  return <ClonedModel url="/models/digital-camera.glb" size={size} {...props} />;
}

export function SpeakerModel({ size = 5.5, ...props }: DeviceProps) {
  return <ClonedModel url="/models/smart-speaker.glb" size={size} {...props} />;
}

