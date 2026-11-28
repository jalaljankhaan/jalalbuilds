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
          <div className="border-t border-white/10 px-6 pb-8 pt-4">
            <SiteFooter />
          </div>
        </>
      );
    default:
      return null;
  }
}

function CloseIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M4 4l8 8M12 4L4 12"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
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
    const t = window.setTimeout(() => {
      panelRef.current?.querySelector<HTMLElement>("button[data-panel-close]")?.focus();
    }, 40);
    return () => {
      window.removeEventListener("keydown", onKey);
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
          className="absolute inset-0 bg-black/70"
          aria-label="Close panel"
          onClick={() => closePanel()}
        />

        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label={active ? PANEL_LABELS[active] : undefined}
          className={`absolute inset-x-0 bottom-0 flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-[1.75rem] border border-white/12 bg-[#0c0f15] shadow-[0_-24px_80px_rgb(0_0_0/0.65)] transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] md:inset-y-3 md:right-3 md:left-auto md:max-h-none md:w-[min(36rem,calc(100vw-1.5rem))] md:rounded-[1.5rem] ${
            open
              ? "translate-y-0 md:translate-x-0"
              : "translate-y-full md:translate-y-0 md:translate-x-[110%]"
          }`}
        >
          <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-6 py-4">
            <p className="font-[family-name:var(--font-display)] text-base font-semibold tracking-tight text-white">
              {active ? PANEL_LABELS[active] : ""}
            </p>
            <button
              type="button"
              data-panel-close
              onClick={() => closePanel()}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-slate-200 transition-colors hover:border-white/30 hover:bg-white/5 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a574]/60"
              aria-label="Close"
            >
              <CloseIcon />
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
