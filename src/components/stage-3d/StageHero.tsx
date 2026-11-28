"use client";

import { setActivePanel } from "./panelStore";

type StageHeroProps = {
  showFallbackNav?: boolean;
};

export function StageHero({ showFallbackNav = false }: StageHeroProps) {
  return (
    <aside className="pointer-events-none relative z-20 flex h-full w-full flex-col justify-center">
      {/* Mobile: floating opaque card over dimmed stage */}
      <div className="pointer-events-auto relative mx-4 mt-20 mb-6 rounded-3xl border border-white/12 bg-[#0c0f15] px-6 py-8 shadow-[0_28px_80px_rgb(0_0_0/0.6)] sm:mx-6 sm:px-8 sm:py-10 lg:mx-0 lg:mt-0 lg:mb-0 lg:h-full lg:rounded-none lg:border-0 lg:border-r lg:border-white/10 lg:bg-[#080a0e] lg:px-10 lg:py-0 lg:shadow-none xl:px-12">
        <div className="relative flex h-full flex-col justify-center">
          <p className="font-[family-name:var(--font-display)] text-[2.35rem] font-semibold leading-[1.05] tracking-[-0.03em] text-white sm:text-5xl lg:text-[3.15rem] xl:text-[3.4rem]">
            J Nova Systems
          </p>
          <h1 className="mt-5 max-w-[18ch] font-[family-name:var(--font-display)] text-xl font-medium leading-snug tracking-tight text-[#e4c49a] sm:text-2xl">
            Product engineering, end to end.
          </h1>
          <p className="mt-5 max-w-[36ch] text-[0.95rem] leading-relaxed text-slate-300 sm:text-base">
            Web, mobile, SaaS, UI/UX, APIs, and cloud delivery. Open a device on the stage
            to explore the offer.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setActivePanel("projects")}
              className="group inline-flex items-center gap-2.5 rounded-full bg-[#d4a574] px-5 py-3 text-sm font-semibold text-[#1a120c] transition-colors duration-300 hover:bg-[#e4c49a] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a574]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#080a0e]"
            >
              View work
              <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-0.5">
                →
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActivePanel("contact")}
              className="rounded-full border border-white/25 bg-transparent px-5 py-3 text-sm font-semibold text-white transition-colors duration-300 hover:border-white/45 hover:bg-white/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#080a0e]"
            >
              Get in touch
            </button>
          </div>

          {showFallbackNav ? (
            <ul className="mt-8 flex flex-wrap gap-2">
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
                    className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-[#d4a574]/50 hover:text-[#e4c49a]"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-12 hidden text-[11px] font-medium uppercase tracking-[0.22em] text-slate-500 lg:block">
              Click a device →
            </p>
          )}
        </div>
      </div>
    </aside>
  );
}
