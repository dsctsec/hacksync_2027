export interface InfinityStoneTheme {
  name: string;
  /** Left-to-right column index inside /public/infinity stones.jpg (0:Green, 1:Purple, 2:Blue, 3:Yellow, 4:Red, 5:Orange) */
  spriteSlot: number;
  core: [number, number, number];
  glow: [number, number, number];
  halo: [number, number, number];
  tendrilCore: [number, number, number];
  tendrilGlow: [number, number, number];
  markerHex: number;
  cssAccent: string;
  cssSoft: string;
}

export const INFINITY_STONE_THEMES: InfinityStoneTheme[] = [
  {
    // Space Stone — Electric Cobalt Blue
    name: "space",
    spriteSlot: 2,
    core: [0.88, 0.96, 1.0],
    glow: [0.24, 0.56, 0.98],
    halo: [0.10, 0.30, 0.78],
    tendrilCore: [0.68, 0.86, 1.0],
    tendrilGlow: [0.18, 0.48, 0.96],
    markerHex: 0x60a5fa,
    cssAccent: "#60a5fa",
    cssSoft: "rgba(59, 130, 246, 0.28)",
  },
  {
    // Mind Stone — Solar Gold / Yellow
    name: "mind",
    spriteSlot: 3,
    core: [1.0, 0.99, 0.82],
    glow: [0.98, 0.80, 0.12],
    halo: [0.82, 0.52, 0.04],
    tendrilCore: [1.0, 0.92, 0.48],
    tendrilGlow: [0.95, 0.68, 0.08],
    markerHex: 0xfacc15,
    cssAccent: "#facc15",
    cssSoft: "rgba(250, 204, 21, 0.26)",
  },
  {
    // Reality Stone — Aether Crimson Red
    name: "reality",
    spriteSlot: 4,
    core: [1.0, 0.88, 0.88],
    glow: [0.95, 0.24, 0.24],
    halo: [0.72, 0.08, 0.12],
    tendrilCore: [1.0, 0.58, 0.54],
    tendrilGlow: [0.92, 0.16, 0.18],
    markerHex: 0xf87171,
    cssAccent: "#f87171",
    cssSoft: "rgba(239, 68, 68, 0.28)",
  },
  {
    // Power Stone — Cosmic Violet Purple
    name: "power",
    spriteSlot: 1,
    core: [0.96, 0.88, 1.0],
    glow: [0.68, 0.32, 0.98],
    halo: [0.46, 0.12, 0.78],
    tendrilCore: [0.85, 0.64, 1.0],
    tendrilGlow: [0.64, 0.24, 0.96],
    markerHex: 0xc084fc,
    cssAccent: "#c084fc",
    cssSoft: "rgba(168, 85, 247, 0.28)",
  },
  {
    // Time Stone — Agamotto Emerald Green
    name: "time",
    spriteSlot: 0,
    core: [0.86, 1.0, 0.90],
    glow: [0.18, 0.84, 0.42],
    halo: [0.06, 0.56, 0.22],
    tendrilCore: [0.56, 0.98, 0.70],
    tendrilGlow: [0.12, 0.78, 0.36],
    markerHex: 0x4ade80,
    cssAccent: "#4ade80",
    cssSoft: "rgba(34, 197, 94, 0.26)",
  },
  {
    // Soul Stone — Vormir Fiery Orange
    name: "soul",
    spriteSlot: 5,
    core: [1.0, 0.94, 0.84],
    glow: [0.98, 0.48, 0.12],
    halo: [0.80, 0.26, 0.04],
    tendrilCore: [1.0, 0.74, 0.42],
    tendrilGlow: [0.96, 0.40, 0.08],
    markerHex: 0xfb923c,
    cssAccent: "#fb923c",
    cssSoft: "rgba(249, 115, 22, 0.28)",
  },
];
