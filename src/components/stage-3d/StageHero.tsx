"use client";

import { setActivePanel } from "./panelStore";

type StageHeroProps = {
  /** Show clickable section chips when WebGL is unavailable. */
  showFallbackNav?: boolean;
};

export function StageHero({ showFallbackNav = false }: StageHeroProps) {
  return (
    <div className="pointer-events-none relative z-10 flex h-full max-w-xl flex-col justify-center px-6 py-28 sm:px-10 lg:px-16">
      <div className="pointer-events-auto">
        <p className="font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl">
          J Nova Systems
        </p>
        <h1 className="mt-5 max-w-md font-[family-name:var(--font-display)] text-xl font-medium leading-snug tracking-tight text-brand-300 sm:text-2xl md:text-3xl">
          Product engineering, end to end.
        </h1>
        <p className="mt-6 max-w-md text-base leading-relaxed text-slate-400 sm:text-lg">
          Web, mobile, SaaS, UI/UX, APIs, and cloud delivery — click a device on the stage
          to explore the work.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setActivePanel("projects")}
            className="group inline-flex items-center gap-3 rounded-full bg-brand-300 px-6 py-3 text-sm font-semibold text-slate-950 transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-brand-200 active:scale-[0.98]"
          >
            View work
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-950/10 transition-transform duration-500 group-hover:translate-x-0.5">
              →
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActivePanel("contact")}
            className="rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-slate-200 backdrop-blur-md transition-colors duration-500 hover:border-white/30 hover:bg-white/10"
          >
            Get in touch
          </button>
        </div>

        {showFallbackNav ? (
          <ul className="mt-10 flex flex-wrap gap-2">
            {(
              [
                ["projects", "Projects"],
                ["services", "Services"],
                ["blog", "Blog"],
                ["about", "About"],
                ["contact", "Contact"],
              ] as const
            ).map(([id, label]) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => setActivePanel(id)}
                  className="rounded-full border border-white/12 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-brand-300/40 hover:text-brand-200"
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-14 text-[11px] uppercase tracking-[0.25em] text-slate-600">
            Click a device
          </p>
        )}
      </div>
    </div>
  );
}
