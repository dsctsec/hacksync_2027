export type HandSide = "left" | "right";
export type AnchorType = "upper" | "palm";
export type LightningStyle = "avengers" | "fantastic4" | "loki" | "xmen";

export interface AnchorPair {
  /** Initial tucked emergence point behind hand (fraction of hand box) */
  start: { x: number; y: number };
  /** Peak resting point behind fingers/palm right before hands drop */
  peak: { x: number; y: number };
}

export interface HandSideEntry {
  /** Optimized WebP asset placed in public/domain/optimized/ */
  src: string;
  /** Native pixel dimensions (for aspect ratio) */
  width: number;
  height: number;
  /** Fraction of hand image box where upper and palm orbs originate behind the hand */
  anchors: Record<AnchorType, AnchorPair>;
}

/**
 * Hand side mapping config (one-line swap if needed).
 * Verified visually against public/domain/ref_video.mp4:
 * - Left-screen hand has thumb on inside (right) and fingers fanning outward-left => lefthand.webp.
 * - Right-screen hand has thumb on inside (left) and fingers fanning outward-right => righthand.webp.
 */
export const HAND_SIDE_CONFIG: Record<HandSide, HandSideEntry> = {
  left: {
    src: "/domain/optimized/lefthand.webp",
    width: 1192,
    height: 1319,
    anchors: {
      upper: {
        start: { x: 0.58, y: 0.96 },
        peak: { x: 0.58, y: 0.24 },
      },
      palm: {
        start: { x: 0.66, y: 1.06 },
        peak: { x: 0.66, y: 0.57 },
      },
    },
  },
  right: {
    src: "/domain/optimized/righthand.webp",
    width: 1192,
    height: 1319,
    anchors: {
      upper: {
        start: { x: 0.42, y: 0.96 },
        peak: { x: 0.42, y: 0.25 },
      },
      palm: {
        start: { x: 0.66, y: 1.06 },
        peak: { x: 0.66, y: 0.60 },
      },
    },
  },
};

export interface LightningConfig {
  style: LightningStyle;
  seed: number;
  intervalMs: [number, number];
  phase: number;
  spikeCount: number;
  jitter: number;
  branches: boolean;
}

export interface DomainItem {
  id: string;
  title: string;
  description: string;
  tags: string[];
  bounty: string;
  applyUrl: string;
  orbSrc: string;
  orbNativeSize: number;
  isLowResOrb?: boolean;
  handSide: HandSide;
  anchorType: AnchorType;
  /** Viewport % (0-100) for final scattered layout on desktop */
  scatterDesktop: { xPct: number; yPct: number };
  /** Viewport % (0-100) for compact 2x2 layout under 768px */
  scatterMobile: { xPct: number; yPct: number };
  /** Size multiplier (~ +/-6% variation so layout is organic) */
  sizeScale: number;
  /** Card-only theme colors (never applied to the orb itself) */
  cardAccent: string;
  cardSecondaryAccent?: string;
  lightning: LightningConfig;
}

export const DOMAIN_BG_COLORS = {
  topLeft: "#1C5B09",
  center: "#174808",
  darkCorner: "#113605",
  lightningCore: "#EFFFE6",
  lightningGlow: "#5BFF3A",
} as const;

export const DOMAINS: DomainItem[] = [
  {
    id: "web-app",
    title: "Web / App",
    description:
      "Build a web or mobile app that solves a real problem. Use any stack you like, and ship something that actually works.",
    tags: ["React", "Next.js", "Node.js", "Firebase", "Flutter"],
    bounty: "₹15,000 + ₹5,000",
    applyUrl: "https://apply.devfolio.co",
    orbSrc: "/domain/optimized/avengers_A_orb.webp",
    orbNativeSize: 141,
    isLowResOrb: true,
    handSide: "left",
    anchorType: "upper",
    scatterDesktop: { xPct: 24, yPct: 24 },
    scatterMobile: { xPct: 27, yPct: 25 },
    sizeScale: 0.94,
    cardAccent: "#C9D1D9",
    cardSecondaryAccent: "#B3202A",
    lightning: {
      style: "avengers",
      seed: 101,
      intervalMs: [75, 115],
      phase: 0.0,
      spikeCount: 22,
      jitter: 0.16,
      branches: false,
    },
  },
  {
    id: "ai-ml",
    title: "AI / ML",
    description:
      "Train a model or build a tool powered by AI that does something useful, like reading images, answering questions or making predictions.",
    tags: ["Python", "PyTorch", "scikit-learn", "OpenCV", "LLM APIs"],
    bounty: "₹15,000 + ₹5,000",
    applyUrl: "https://apply.devfolio.co",
    orbSrc: "/domain/optimized/fantastic_4_orb.webp",
    orbNativeSize: 353,
    handSide: "right",
    anchorType: "upper",
    scatterDesktop: { xPct: 76, yPct: 28 },
    scatterMobile: { xPct: 73, yPct: 27 },
    sizeScale: 1.04,
    cardAccent: "#1B5FD6",
    lightning: {
      style: "fantastic4",
      seed: 211,
      intervalMs: [80, 130],
      phase: 1.8,
      spikeCount: 20,
      jitter: 0.22,
      branches: false,
    },
  },
  {
    id: "blockchain",
    title: "Blockchain",
    description:
      "Build something on the blockchain, such as a smart contract, a dApp, or a tool that makes transactions more transparent.",
    tags: ["Solidity", "Ethereum", "Hardhat", "Web3.js", "Polygon"],
    bounty: "₹15,000 + ₹5,000",
    applyUrl: "https://apply.devfolio.co",
    orbSrc: "/domain/optimized/loki_orb.webp",
    orbNativeSize: 367,
    handSide: "left",
    anchorType: "palm",
    scatterDesktop: { xPct: 30, yPct: 55 },
    scatterMobile: { xPct: 27, yPct: 56 },
    sizeScale: 1.05,
    cardAccent: "#C9A227",
    lightning: {
      style: "loki",
      seed: 317,
      intervalMs: [60, 105],
      phase: 3.1,
      spikeCount: 24,
      jitter: 0.28,
      branches: true,
    },
  },
  {
    id: "open-innovation",
    title: "Open Innovation",
    description:
      "Have an idea that doesn't fit the other tracks? Build it here, whether it's hardware, IoT, security, health or something new.",
    tags: ["Arduino", "IoT", "Cybersecurity", "HealthTech", "FinTech"],
    bounty: "₹15,000 + ₹5,000",
    applyUrl: "https://apply.devfolio.co",
    orbSrc: "/domain/optimized/x_men_orb.webp",
    orbNativeSize: 315,
    handSide: "right",
    anchorType: "palm",
    scatterDesktop: { xPct: 78, yPct: 60 },
    scatterMobile: { xPct: 73, yPct: 58 },
    sizeScale: 0.95,
    cardAccent: "#F2C200",
    lightning: {
      style: "xmen",
      seed: 433,
      intervalMs: [65, 140],
      phase: 4.9,
      spikeCount: 26,
      jitter: 0.38,
      branches: true,
    },
  },
];