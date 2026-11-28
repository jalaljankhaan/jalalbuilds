"use client";

import { useState } from "react";
import {
  closePanel,
  setActivePanel,
  useActivePanel,
  type PanelId,
} from "./stage-3d/panelStore";

const NAV_ITEMS: { label: string; panel: PanelId | null }[] = [
  { label: "Home", panel: null },
  { label: "Projects", panel: "projects" },
  { label: "Services", panel: "services" },
  { label: "Blog", panel: "blog" },
  { label: "About", panel: "about" },
  { label: "Contact", panel: "contact" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const active = useActivePanel();

  const go = (panel: PanelId | null) => {
    if (panel == null) closePanel();
    else setActivePanel(panel);
    setMobileOpen(false);
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-5">
      <nav className="pointer-events-auto flex w-full max-w-5xl items-center justify-between rounded-full border border-white/10 bg-[#07090d]/70 px-5 py-2.5 shadow-[0_8px_40px_rgb(0_0_0/0.35)] backdrop-blur-xl sm:px-6">
        <button
          type="button"
          onClick={() => go(null)}
          className="font-[family-name:var(--font-display)] text-base font-semibold tracking-tight text-white transition-opacity hover:opacity-80"
        >
          J Nova Systems
        </button>

        <ul className="hidden items-center gap-6 text-sm font-medium text-slate-400 md:flex">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.panel == null ? active == null : active === item.panel;
            return (
              <li key={item.label}>
                <button
                  type="button"
                  onClick={() => go(item.panel)}
                  className={`rounded-sm transition-colors duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:text-brand-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400/60 ${
                    isActive ? "text-brand-300" : ""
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
          className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-slate-300 md:hidden"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
        >
          <span className="sr-only">Menu</span>
          <span
            className={`absolute h-0.5 w-4 bg-current transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${
              mobileOpen ? "translate-y-0 rotate-45" : "-translate-y-1.5"
            }`}
          />
          <span
            className={`absolute h-0.5 w-4 bg-current transition-opacity duration-300 ${
              mobileOpen ? "opacity-0" : "opacity-100"
            }`}
          />
          <span
            className={`absolute h-0.5 w-4 bg-current transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${
              mobileOpen ? "translate-y-0 -rotate-45" : "translate-y-1.5"
            }`}
          />
        </button>
      </nav>

      {mobileOpen && (
        <div className="pointer-events-auto absolute inset-x-4 top-[4.5rem] rounded-3xl border border-white/10 bg-[#0b0e14]/95 p-4 backdrop-blur-2xl md:hidden">
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map((item, i) => (
              <li key={item.label}>
                <button
                  type="button"
                  onClick={() => go(item.panel)}
                  className="block w-full rounded-2xl px-4 py-3 text-left text-sm font-medium text-slate-300 transition-colors hover:bg-white/5 hover:text-brand-300"
                  style={{
                    animation: `fade-in-up 0.5s cubic-bezier(0.32,0.72,0,1) ${i * 60}ms both`,
                  }}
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
