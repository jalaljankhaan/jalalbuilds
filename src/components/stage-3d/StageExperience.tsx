"use client";

import { Suspense, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { PanelHost } from "./PanelHost";
import { StageHero } from "./StageHero";

const StageCanvas = dynamic(() => import("./StageCanvas").then((m) => m.StageCanvas), {
  ssr: false,
  loading: () => null,
});

function StageShell({ mode }: { mode: "3d" | "static" }) {
  return (
    <div className="relative flex h-[100dvh] w-full overflow-hidden bg-[#080a0e]">
      {/* Mobile: stage behind the opaque hero card */}
      {mode === "3d" ? (
        <div className="absolute inset-0 z-0 lg:hidden">
          <Suspense fallback={null}>
            <StageCanvas />
          </Suspense>
          <div
            className="pointer-events-none absolute inset-0 bg-[#080a0e]/55"
            aria-hidden
          />
        </div>
      ) : null}

      {/* Readable brand rail */}
      <div className="relative z-20 w-full shrink-0 lg:w-[26rem] xl:w-[28rem]">
        <StageHero showFallbackNav={mode === "static"} />
      </div>

      {/* Desktop: exclusive 3D column — text never shares this plane */}
      {mode === "3d" ? (
        <div className="relative z-0 hidden min-w-0 flex-1 lg:block">
          <Suspense fallback={null}>
            <StageCanvas />
          </Suspense>
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#080a0e] to-transparent"
            aria-hidden
          />
          <p className="pointer-events-none absolute bottom-5 right-6 text-[10px] font-medium uppercase tracking-[0.2em] text-slate-500">
            © {new Date().getFullYear()} J Nova Systems
          </p>
        </div>
      ) : (
        <div
          className="relative z-0 hidden min-w-0 flex-1 lg:block"
          aria-hidden
          style={{
            background:
              "radial-gradient(ellipse 80% 70% at 60% 45%, rgb(212 165 116 / 0.14), transparent 55%)",
          }}
        />
      )}
    </div>
  );
}

export function StageExperience() {
  const [mode, setMode] = useState<"loading" | "3d" | "static">("loading");

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData =
      "connection" in navigator &&
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

    if (reduced || saveData) {
      setMode("static");
      return;
    }

    try {
      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl");
      setMode(gl ? "3d" : "static");
    } catch {
      setMode("static");
    }
  }, []);

  return (
    <PanelHost>
      {mode === "loading" ? (
        <div className="flex h-[100dvh] items-center justify-center bg-[#080a0e] text-slate-400">
          <p className="text-sm tracking-wide">Loading experience…</p>
        </div>
      ) : (
        <StageShell mode={mode} />
      )}
    </PanelHost>
  );
}
