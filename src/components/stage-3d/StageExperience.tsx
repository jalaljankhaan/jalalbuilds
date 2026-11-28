"use client";

import { Suspense, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { PanelHost } from "./PanelHost";
import { StageHero } from "./StageHero";

const StageCanvas = dynamic(() => import("./StageCanvas").then((m) => m.StageCanvas), {
  ssr: false,
  loading: () => null,
});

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
      <div className="relative h-[100dvh] w-full overflow-hidden bg-[#07090d]">
        {mode === "3d" ? (
          <div className="absolute inset-0 z-0 h-full w-full">
            <Suspense fallback={null}>
              <StageCanvas />
            </Suspense>
          </div>
        ) : null}

        {mode === "loading" ? (
          <div className="flex h-full items-center justify-center text-slate-500">
            <p className="text-sm tracking-wide">Loading experience…</p>
          </div>
        ) : (
          <div className="pointer-events-none relative z-10 h-full">
            <StageHero showFallbackNav={mode === "static"} />
          </div>
        )}

        {mode === "3d" ? (
          <p className="pointer-events-none absolute bottom-5 right-6 z-10 hidden text-[10px] uppercase tracking-[0.2em] text-slate-600 sm:block">
            © {new Date().getFullYear()} J Nova Systems
          </p>
        ) : null}
      </div>
    </PanelHost>
  );
}
