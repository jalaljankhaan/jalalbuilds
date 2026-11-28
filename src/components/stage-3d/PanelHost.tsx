"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { About } from "../About";
import { Blog } from "../Blog";
import { Contact } from "../Contact";
import { Features } from "../Features";
import { Projects } from "../Projects";
import { SiteFooter } from "../SiteFooter";
import {
  closePanel,
  PANEL_LABELS,
  useActivePanel,
  type PanelId,
} from "./panelStore";

function PanelBody({ id }: { id: PanelId }) {
  switch (id) {
    case "projects":
      return <Projects />;
    case "services":
      return <Features />;
    case "blog":
      return <Blog />;
    case "about":
      return <About />;
    case "contact":
      return (
        <>
          <Contact />
          <div className="px-6 pb-8">
            <SiteFooter />
          </div>
        </>
      );
    default:
      return null;
  }
}

export function PanelHost({ children }: { children?: ReactNode }) {
  const active = useActivePanel();
  const panelRef = useRef<HTMLDivElement>(null);
  const open = active != null;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closePanel();
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Focus close button / panel
    const t = window.setTimeout(() => {
      panelRef.current?.querySelector<HTMLElement>("button[data-panel-close]")?.focus();
    }, 40);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      window.clearTimeout(t);
    };
  }, [open, active]);

  return (
    <>
      {children}
      <div
        className={`fixed inset-0 z-40 transition-opacity duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
        aria-hidden={!open}
        inert={!open ? true : undefined}
      >
        <button
          type="button"
          tabIndex={open ? 0 : -1}
          className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
          aria-label="Close panel"
          onClick={() => closePanel()}
        />

        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label={active ? PANEL_LABELS[active] : undefined}
          className={`absolute inset-x-0 bottom-0 flex max-h-[88dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-[#0b0e14]/95 shadow-[0_-20px_60px_rgb(0_0_0/0.45)] backdrop-blur-2xl transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] md:inset-y-0 md:right-0 md:left-auto md:max-h-none md:w-[min(34rem,92vw)] md:rounded-none md:rounded-l-3xl md:border-y-0 md:border-r-0 ${
            open ? "translate-y-0 md:translate-x-0" : "translate-y-full md:translate-y-0 md:translate-x-full"
          }`}
        >
          <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-5 py-4">
            <p className="font-[family-name:var(--font-display)] text-sm font-semibold tracking-wide text-white">
              {active ? PANEL_LABELS[active] : ""}
            </p>
            <button
              type="button"
              data-panel-close
              onClick={() => closePanel()}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-slate-300 transition-colors hover:border-white/25 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400/60"
              aria-label="Close"
            >
              ✕
            </button>
          </div>
          <div className="stage-panel-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {active ? <PanelBody id={active} /> : null}
          </div>
        </div>
      </div>
    </>
  );
}
