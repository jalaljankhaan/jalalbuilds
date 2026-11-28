"use client";

import { useSyncExternalStore } from "react";

export type PanelId = "projects" | "services" | "blog" | "about" | "contact";

export type FocusPoint = { x: number; y: number; z: number };

/** Default camera look-at when a panel opens from nav (matches DeviceStage layout). */
export const PANEL_FOCUS: Record<PanelId, FocusPoint> = {
  projects: { x: 1.15, y: 0.25, z: 0.4 },
  services: { x: -1.35, y: -0.05, z: 0.25 },
  about: { x: 0.35, y: -0.05, z: 0.85 },
  blog: { x: -0.85, y: 0.15, z: -0.15 },
  contact: { x: 1.55, y: -0.35, z: 0.7 },
};

export const PANEL_LABELS: Record<PanelId, string> = {
  projects: "Projects",
  services: "Services",
  blog: "Blog",
  about: "About",
  contact: "Contact",
};

type State = {
  activePanel: PanelId | null;
  focus: FocusPoint | null;
};

let state: State = { activePanel: null, focus: null };
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

export function getPanelState(): State {
  return state;
}

export function subscribePanel(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setActivePanel(id: PanelId | null, focus?: FocusPoint | null) {
  state = {
    activePanel: id,
    focus: id == null ? null : (focus ?? PANEL_FOCUS[id]),
  };
  emit();
}

export function closePanel() {
  setActivePanel(null);
}

export function usePanelState(): State {
  return useSyncExternalStore(subscribePanel, getPanelState, () => ({
    activePanel: null,
    focus: null,
  }));
}

export function useActivePanel(): PanelId | null {
  return usePanelState().activePanel;
}
