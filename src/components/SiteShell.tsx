"use client";

import type { ReactNode } from "react";
import { Navbar } from "./Navbar";

type SiteShellProps = {
  children: ReactNode;
};

/** Client shell: floating nav + main. Footer stays in root layout. */
export function SiteShell({ children }: SiteShellProps) {
  return (
    <>
      <Navbar />
      <main className="relative flex-1">{children}</main>
    </>
  );
}
