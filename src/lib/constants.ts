// ============================================================
// VANTA — single source of truth for the experience.
// Configurator options, performance specs, and story beats all
// live here so the UI, the 3D model, and the copy stay in sync.
// ============================================================

export type Paint = {
  id: string;
  name: string;
  hex: string;
  metalness: number;
  roughness: number;
  clearcoat: number;
  flake?: boolean; // metallic flake look
};

export type Wheel = {
  id: string;
  name: string;
  spokes: number;
  rim: string; // rim color
};

export type Caliper = { id: string; name: string; color: string };
export type Interior = { id: string; name: string; color: string; stitch: string };
export type CarbonPack = { id: string; name: string; desc: string };

// --- PAINT: a curated, named palette (no generic "red/blue") ---
export const PAINTS: Paint[] = [
  { id: 'obsidian', name: 'Obsidian Noir', hex: '#0b0c10', metalness: 0.9, roughness: 0.22, clearcoat: 1 },
  { id: 'mercury', name: 'Liquid Mercury', hex: '#b9bfc7', metalness: 1.0, roughness: 0.12, clearcoat: 1, flake: true },
  { id: 'ember', name: 'Ember Flux', hex: '#ff5e2b', metalness: 0.7, roughness: 0.28, clearcoat: 1, flake: true },
  { id: 'abyss', name: 'Abyss Teal', hex: '#0e6b6b', metalness: 0.85, roughness: 0.24, clearcoat: 1, flake: true },
  { id: 'bone', name: 'Bone Matte', hex: '#e7e2d6', metalness: 0.2, roughness: 0.62, clearcoat: 0.4 },
  { id: 'sovereign', name: 'Sovereign Gold', hex: '#caa24a', metalness: 1.0, roughness: 0.2, clearcoat: 1, flake: true },
];

export const WHEELS: Wheel[] = [
  { id: 'turbine', name: 'Turbine 21″', spokes: 10, rim: '#2a2d33' },
  { id: 'monolith', name: 'Monolith 22″', spokes: 5, rim: '#15171b' },
  { id: 'aero', name: 'Aero Disc', spokes: 0, rim: '#0e0f12' },
];

export const CALIPERS: Caliper[] = [
  { id: 'ignite', name: 'Ignite Orange', color: '#ff5e2b' },
  { id: 'graphite', name: 'Graphite', color: '#3a3d42' },
  { id: 'volt', name: 'Volt Blue', color: '#5fb6ff' },
  { id: 'gold', name: 'Liquid Gold', color: '#d8a93f' },
];

export const INTERIORS: Interior[] = [
  { id: 'noir', name: 'Noir Alcantara', color: '#15161a', stitch: '#ff5e2b' },
  { id: 'cognac', name: 'Cognac Leather', color: '#6b4326', stitch: '#caa24a' },
  { id: 'ivory', name: 'Ivory Nappa', color: '#d9d2c4', stitch: '#2a2d33' },
];

export const CARBON: CarbonPack[] = [
  { id: 'none', name: 'Body Colour', desc: 'Aero in painted finish' },
  { id: 'gloss', name: 'Gloss Carbon', desc: 'Exposed weave, clear-coated' },
  { id: 'forged', name: 'Forged Carbon', desc: 'Marbled forged composite' },
];

// --- PERFORMANCE SPECS (animated in the Performance section) ---
export const SPECS = {
  power: 1341, // hp
  torque: 1100, // Nm
  zeroHundred: 2.3, // s
  topSpeed: 412, // km/h
  weight: 1380, // kg
  downforce: 1200, // kg at Vmax
};

// --- STORY BEATS: drive the cinematic scroll chapters ---
export const STORY = [
  {
    id: 'reveal',
    kicker: '01 — From the dark',
    title: 'It begins\nwith nothing.',
    body: 'No grille. No badge wall. Just a shape you sense before you see it — until the lights find it.',
  },
  {
    id: 'silhouette',
    kicker: '02 — The silhouette',
    title: 'Drawn by\nthe air.',
    body: 'Every surface is a decision the wind made. A single uninterrupted line from splitter to diffuser.',
  },
  {
    id: 'engineering',
    kicker: '03 — The engineering',
    title: 'Taken\napart.',
    body: 'A 1,341-horsepower hybrid V8, a carbon monocoque, and four hundred parts that exist only to remove weight.',
  },
];

// label hotspots shown during the exploded view (local-ish positions, screen-projected at runtime)
export const HOTSPOTS = [
  { id: 'powertrain', label: 'Hybrid V8 · 1,341 hp', at: [0, 0.5, -1.4] as [number, number, number] },
  { id: 'mono', label: 'Carbon monocoque', at: [0, 0.1, 0.2] as [number, number, number] },
  { id: 'aero', label: 'Active rear wing', at: [0, 0.9, -2.1] as [number, number, number] },
  { id: 'brakes', label: 'Carbon-ceramic brakes', at: [1.0, -0.2, 1.3] as [number, number, number] },
];
