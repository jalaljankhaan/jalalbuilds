"use client";

import { useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  closePanel,
  setActivePanel,
  useActivePanel,
  type PanelId,
} from "./stage-3d/panelStore";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const NAV_ITEMS: { label: string; panel: PanelId | null }[] = [
  { label: "Home", panel: null },
  { label: "Services", panel: "services" },
  { label: "Contact", panel: "contact" },
];

function scrollToCinematicLabel(label: string) {
  const st = ScrollTrigger.getById("cinematic-hero");
  const animation = st?.animation;
  if (!st || !animation) {
    document.getElementById(label)?.scrollIntoView({ behavior: "smooth" });
    return;
  }

  const timeline = animation as gsap.core.Timeline;
  const labelTime = timeline.labels[label];
  if (typeof labelTime !== "number") {
    document.getElementById(label)?.scrollIntoView({ behavior: "smooth" });
    return;
  }

  const duration = timeline.duration();
  const progress = duration > 0 ? labelTime / duration : 0;
  const top = st.start + (st.end - st.start) * progress;
  window.scrollTo({ top, behavior: "smooth" });
}

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const active = useActivePanel();

  const go = (panel: PanelId | null) => {
    if (panel == null) {
      closePanel();
      window.scrollTo({ top: 0, behavior: "smooth" });
      setMobileOpen(false);
      return;
    }

    if (panel === "services") {
      setActivePanel("services");
      scrollToCinematicLabel("services");
      setMobileOpen(false);
      return;
    }

    if (panel === "contact") {
      setActivePanel("contact");
      const contact = document.getElementById("contact");
      if (contact) {
        window.scrollTo({
          top: document.documentElement.scrollHeight,
          behavior: "smooth",
        });
      }
      setMobileOpen(false);
      return;
    }

    setActivePanel(panel);
    setMobileOpen(false);
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4">
      <nav className="pointer-events-auto flex w-full max-w-6xl items-center justify-between rounded-full border border-white/12 bg-[#080a0e]/92 px-5 py-2.5 shadow-[0_12px_40px_rgb(0_0_0/0.45)] backdrop-blur-xl sm:px-6">
        <button
          type="button"
          onClick={() => go(null)}
          className="font-[family-name:var(--font-display)] text-[0.95rem] font-semibold tracking-tight text-white transition-opacity hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a574]/60"
        >
          J Nova Systems
        </button>

        <ul className="hidden items-center gap-1 text-sm font-medium md:flex">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.panel == null ? active == null : active === item.panel;
            return (
              <li key={item.label}>
                <button
                  type="button"
                  onClick={() => go(item.panel)}
                  className={`rounded-full px-3 py-1.5 transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a574]/60 ${
                    isActive
                      ? "bg-white/10 text-[#e4c49a]"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>

        <button
          type="button"
          className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-slate-200 md:hidden"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
        >
          <span className="sr-only">Menu</span>
          <span
            className={`absolute h-0.5 w-4 bg-current transition-transform duration-400 ${
              mobileOpen ? "translate-y-0 rotate-45" : "-translate-y-1.5"
            }`}
          />
          <span
            className={`absolute h-0.5 w-4 bg-current transition-opacity duration-300 ${
              mobileOpen ? "opacity-0" : "opacity-100"
            }`}
          />
          <span
            className={`absolute h-0.5 w-4 bg-current transition-transform duration-400 ${
              mobileOpen ? "translate-y-0 -rotate-45" : "translate-y-1.5"
            }`}
          />
        </button>
      </nav>

      {mobileOpen && (
        <div className="pointer-events-auto absolute inset-x-4 top-[4.25rem] rounded-3xl border border-white/12 bg-[#0c0f15] p-3 shadow-[0_20px_60px_rgb(0_0_0/0.55)] md:hidden">
          <ul className="flex flex-col gap-0.5">
            {NAV_ITEMS.map((item) => (
              <li key={item.label}>
                <button
                  type="button"
                  onClick={() => go(item.panel)}
                  className="block w-full rounded-2xl px-4 py-3 text-left text-sm font-medium text-slate-200 transition-colors hover:bg-white/5 hover:text-[#e4c49a]"
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
