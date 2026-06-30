// ============================================================
// Global state (zustand). Two concerns:
//  1) `config`  — the configurator selections, read by the 3D car.
//  2) `scroll`  — normalized 0..1 page progress (set by Lenis), read
//                 by the R3F Experience to drive camera + car staging.
// Keeping scroll in a store (not React state) avoids re-rendering the
// whole tree 60×/s — the Canvas reads it inside useFrame instead.
// ============================================================
import { create } from 'zustand';
import { PAINTS, WHEELS, CALIPERS, INTERIORS, CARBON } from './constants';

export type Config = {
  paint: string;
  wheel: string;
  caliper: string;
  interior: string;
  carbon: string;
};

type State = {
  config: Config;
  set: <K extends keyof Config>(k: K, v: Config[K]) => void;

  // scroll progress is mutated imperatively for perf (see useLenis)
  scroll: { value: number };
  stage: number; // discrete section index, for UI
  setStage: (n: number) => void;

  // user drag rotation applied to the car (radians), additive to auto motion
  dragYaw: number;
  setDragYaw: (n: number) => void;

  reduced: boolean;
};

export const useStore = create<State>((set) => ({
  config: {
    paint: PAINTS[0].id,
    wheel: WHEELS[0].id,
    caliper: CALIPERS[0].id,
    interior: INTERIORS[0].id,
    carbon: CARBON[0].id,
  },
  set: (k, v) => set((s) => ({ config: { ...s.config, [k]: v } })),

  scroll: { value: 0 },
  stage: 0,
  setStage: (n) => set({ stage: n }),

  dragYaw: 0,
  setDragYaw: (n) => set({ dragYaw: n }),

  reduced:
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
}));

// expose for debugging / verification in dev
if (typeof window !== 'undefined') {
  (window as unknown as { store: typeof useStore }).store = useStore;
}

// convenience selectors
export const selPaint = (id: string) => PAINTS.find((p) => p.id === id)!;
export const selWheel = (id: string) => WHEELS.find((w) => w.id === id)!;
export const selCaliper = (id: string) => CALIPERS.find((c) => c.id === id)!;
export const selInterior = (id: string) => INTERIORS.find((i) => i.id === id)!;
