"use client";

import React, { useRef, useEffect, useState, useMemo } from "react";
import {
  Terminal,
  Cpu,
  Blocks,
  Compass,
  ArrowRight,
  Layers,
  Shield,
  Zap,
  Radio,
  Code,
  Sparkles,
  Flame,
  Activity,
  Trophy,
  ExternalLink,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// =========================================================================
// 1. PRIMARY DOMAIN TRACKS DATA (PRESERVED CONTENT & THEME)
// =========================================================================

export interface DomainTrack {
  id: string;
  title: string;
  codename: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  tags: string[];
  bounty: string;
  accent: string;
  trackNum: string;
}

export const DOMAINS: DomainTrack[] = [
  {
    id: "web-app",
    title: "WEB / APP",
    codename: "CODING OUTLAWS OF THE WILD STACK",
    icon: Terminal,
    description:
      "Architect resilient full-stack applications, distributed microservices, ultra-responsive interfaces, and real-time collaborative edge systems.",
    tags: ["Next.js", "WebSockets", "Edge Compute", "GraphQL", "Cloud Native"],
    bounty: "₹15,000 + ₹5,000",
    accent: "#00ff9c",
    trackNum: "TRACK // 01",
  },
  {
    id: "ai-ml",
    title: "AI / ML",
    codename: "TAMING THINKING MACHINES",
    icon: Cpu,
    description:
      "Unleash autonomous AI agents, multimodal transformers, predictive modeling, neuro-symbolic logic, and computer vision systems.",
    tags: ["PyTorch", "LLM Orchestration", "Transformers", "Agent Swarms", "Computer Vision"],
    bounty: "₹15,000 + ₹5,000",
    accent: "#38bdf8",
    trackNum: "TRACK // 02",
  },
  {
    id: "blockchain",
    title: "BLOCKCHAIN",
    codename: "WRANGLING WILD LEDGERS",
    icon: Blocks,
    description:
      "Engineer verifiable decentralized protocols, zero-knowledge proofs, smart contract security, cross-chain bridges, and DeFi architectures.",
    tags: ["Solidity", "Rust", "ZK-SNARKs", "EVM Rollups", "DeFi"],
    bounty: "₹15,000 + ₹5,000",
    accent: "#fbbf24",
    trackNum: "TRACK // 03",
  },
  {
    id: "open-innovation",
    title: "OPEN INNOVATION",
    codename: "FORGING THE UNCHARTED",
    icon: Compass,
    description:
      "Tackle unconventional frontiers including IoT embedded firmware, offensive/defensive cybersecurity, healthcare breakthroughs, and hardware moonshots.",
    tags: ["Embedded C++", "IoT Mesh", "Cyber Defense", "FinTech", "Moonshots"],
    bounty: "₹15,000 + ₹5,000",
    accent: "#a78bfa",
    trackNum: "TRACK // 04",
  },
];

// =========================================================================
// 2. THEMATIC SPIRAL COMPANION CARDS (CREATES THE INFINITE-DECK FEEL)
// =========================================================================

interface CompanionCard {
  id: string;
  label: string;
  tag: string;
  icon: React.ComponentType<{ className?: string }>;
  telemetry: string;
  metric: string;
  code: string;
}

const COMPANION_CARDS: CompanionCard[] = [
  {
    id: "comp-1",
    label: "LATVERIA DEFENSE GRID",
    tag: "NODE // 0x4F",
    icon: Shield,
    telemetry: "CYBER PERIMETER SECURED",
    metric: "99.98% UP",
    code: "FW_HASH: 0x8A2E19",
  },
  {
    id: "comp-2",
    label: "NEURAL MESH PROTOCOL",
    tag: "AI // AGENT-01",
    icon: Cpu,
    telemetry: "LATENCY: 4.2MS",
    metric: "72B PARAMS",
    code: "TENSOR: ACTIVE",
  },
  {
    id: "comp-3",
    label: "ZERO-KNOWLEDGE VERIFIER",
    tag: "ZK // PROOF-9",
    icon: Blocks,
    telemetry: "SNARK PROVER ONLINE",
    metric: "128-BIT",
    code: "STATE: VERIFIED",
  },
  {
    id: "comp-4",
    label: "QUANTUM COMPASS GATE",
    tag: "SYS // CORE-X",
    icon: Compass,
    telemetry: "ENTROPY HARVESTED",
    metric: "0.002% FLUX",
    code: "GATEWAY: CLEAR",
  },
  {
    id: "comp-5",
    label: "24-HOUR MISSION SPRINT",
    tag: "CHRONO // 24H",
    icon: Flame,
    telemetry: "CLOCK COUNTDOWN",
    metric: "14-16 JAN",
    code: "STABILITY: MAX",
  },
  {
    id: "comp-6",
    label: "CUMULATIVE BOUNTY POOL",
    tag: "REWARD // CLEARANCE",
    icon: Trophy,
    telemetry: "COMMITTED FUNDS",
    metric: "₹60,000+",
    code: "ESCROW: LOCKED",
  },
  {
    id: "comp-7",
    label: "DISTRIBUTED EDGE NODES",
    tag: "EDGE // MESH-3",
    icon: Activity,
    telemetry: "GLOBAL PACKET SYNC",
    metric: "24 POPS",
    code: "ROUTE: OPTIMAL",
  },
  {
    id: "comp-8",
    label: "AUTONOMOUS SWARM",
    tag: "ORCH // SWARM",
    icon: Sparkles,
    telemetry: "COLLECTIVE LOGIC",
    metric: "512 AGENTS",
    code: "CONSENSUS: 100%",
  },
  {
    id: "comp-9",
    label: "SOLIDITY SECURITY AUDIT",
    tag: "AUDIT // SEC-B",
    icon: Code,
    telemetry: "BYTECODE DECOMPILED",
    metric: "0 VULN",
    code: "AUDIT: PASSED",
  },
  {
    id: "comp-10",
    label: "TVA TEMPORAL CIPHER",
    tag: "TVA // ARCHIVE",
    icon: Radio,
    telemetry: "TIMELINE VARIANCE",
    metric: "0.0001%",
    code: "PRUNING: OFF",
  },
  {
    id: "comp-11",
    label: "GDG TSEC INNOVATION",
    tag: "HOST // CHAPTER",
    icon: Zap,
    telemetry: "BANDRA • MUMBAI",
    metric: "ELITE DEV",
    code: "GDG: ACTIVE",
  },
  {
    id: "comp-12",
    label: "DEVFOLIO PLATFORM BRIDGE",
    tag: "PORTAL // API",
    icon: Terminal,
    telemetry: "APPLICATION ECOSYSTEM",
    metric: "PORTAL ON",
    code: "AUTH: OPEN",
  },
  {
    id: "comp-13",
    label: "CROSS-CHAIN ORACLE",
    tag: "BRIDGE // EVM",
    icon: Blocks,
    telemetry: "CONSENSUS FINALITY",
    metric: "BLOCK 4192",
    code: "RELAY: SYNCED",
  },
  {
    id: "comp-14",
    label: "HARDWARE IOT CRUCIBLE",
    tag: "EMBED // C++",
    icon: Compass,
    telemetry: "FIRMWARE FLASHED",
    metric: "400 MHZ",
    code: "PINS: HIGH",
  },
  {
    id: "comp-15",
    label: "MICROSERVICES CLUSTER",
    tag: "STACK // K8S",
    icon: Layers,
    telemetry: "CONTAINER REPLICAS",
    metric: "99.99%",
    code: "PODS: HEALTHY",
  },
  {
    id: "comp-16",
    label: "HACKSYNC II ARCHIVES",
    tag: "SPEC // 2026",
    icon: Shield,
    telemetry: "DOOMSDAY PROTOCOL",
    metric: "STAGE 02",
    code: "STATUS: READY",
  },
];

// Combine into unified 20-card deck with the 4 primary domain cards at specific slots
interface DeckEntry {
  isDomain: boolean;
  domainIndex?: number;
  companion?: CompanionCard;
}

const DECK_SIZE = 20;
const DOMAIN_SLOTS = [2, 7, 12, 17]; // Every 5th card is a primary domain card

const UNIFIED_DECK: DeckEntry[] = Array.from({ length: DECK_SIZE }, (_, i) => {
  const domainIdx = DOMAIN_SLOTS.indexOf(i);
  if (domainIdx !== -1) {
    return { isDomain: true, domainIndex: domainIdx };
  }
  // Fill with companion card
  let compIdx = 0;
  for (let j = 0; j < i; j++) {
    if (!DOMAIN_SLOTS.includes(j)) compIdx++;
  }
  return { isDomain: false, companion: COMPANION_CARDS[compIdx % COMPANION_CARDS.length] };
});

// Helper for smoothstep interpolation
function smoothstep(min: number, max: number, value: number): number {
  const x = Math.max(0, Math.min(1, (value - min) / (max - min)));
  return x * x * (3 - 2 * x);
}

// =========================================================================
// 3. MAIN DOMAINS SECTION COMPONENT
// =========================================================================

export default function DomainsSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [windowDimensions, setWindowDimensions] = useState({ width: 1440, height: 900 });
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [activeMobileTab, setActiveMobileTab] = useState(0);

  // Resize handler & motion preference check
  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) {
      setPrefersReducedMotion(true);
      return;
    }

    const updateDimensions = () => {
      setWindowDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    updateDimensions();
    window.addEventListener("resize", updateDimensions);

    return () => window.removeEventListener("resize", updateDimensions);
  }, []);

  // GSAP ScrollTrigger pinned scrubber
  useEffect(() => {
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const section = sectionRef.current;
      if (!section) return;

      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => `+=${Math.round(window.innerHeight * 4.6)}`,
        pin: true,
        pinSpacing: true,
        scrub: 1.0,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          setScrollProgress(self.progress);
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  // Active Phase Label based on scroll progress
  let activePhaseLabel = "TVA SURVEILLANCE // DETECTING 3D SPIRAL DECK";
  if (scrollProgress >= 0.16 && scrollProgress < 0.38) {
    activePhaseLabel = "HELICAL STREAM // 3D CARD SPIRAL IN MOTION";
  } else if (scrollProgress >= 0.38 && scrollProgress < 0.48) {
    activePhaseLabel = "PROTOCOL EXTRACTION // 4 DOMAINS EMERGING";
  } else if (scrollProgress >= 0.48 && scrollProgress < 0.65) {
    activePhaseLabel = "DOMAINS LOCKED // 4 ARENAS OF ENGAGEMENT";
  } else if (scrollProgress >= 0.65 && scrollProgress < 0.76) {
    activePhaseLabel = "REINTEGRATING DOMAINS INTO 3D SPIRAL";
  } else if (scrollProgress >= 0.76 && scrollProgress < 0.88) {
    activePhaseLabel = "HELICAL STREAM CONTINUING // ORBIT RE-ESTABLISHED";
  } else if (scrollProgress >= 0.88) {
    activePhaseLabel = "SECTOR CLEARED // APPROACHING MISSION TIMELINE";
  }

  // Emergence parameters for the 4 domain cards
  const domainEmergenceRanges = useMemo(
    () => [
      { emergeStart: 0.36, emergeEnd: 0.44, returnStart: 0.65, returnEnd: 0.72 },
      { emergeStart: 0.38, emergeEnd: 0.46, returnStart: 0.67, returnEnd: 0.74 },
      { emergeStart: 0.40, emergeEnd: 0.48, returnStart: 0.69, returnEnd: 0.76 },
      { emergeStart: 0.42, emergeEnd: 0.50, returnStart: 0.71, returnEnd: 0.78 },
    ],
    []
  );

  // Compute 3D transforms for all 20 cards on each scroll render
  const isMobile = windowDimensions.width < 768;
  const isTablet = windowDimensions.width >= 768 && windowDimensions.width < 1024;

  // Deck entrance & exit envelopes
  let deckScale = 1.0;
  let deckPosZ = 0;
  let deckOpacity = 1.0;

  if (scrollProgress < 0.16) {
    const t = scrollProgress / 0.16;
    const ease = t * t * (3 - 2 * t);
    deckScale = 0.35 + 0.65 * ease;
    deckPosZ = -800 * (1 - ease);
    deckOpacity = ease;
  } else if (scrollProgress > 0.88) {
    const t = (scrollProgress - 0.88) / 0.12;
    const ease = t * t;
    deckScale = Math.max(0.05, 1.0 - 0.75 * ease);
    deckPosZ = -1000 * ease;
    deckOpacity = Math.max(0, 1.0 - t * 1.25);
  }

  // Grid coordinates for the 4 domain cards when extracted
  const gridPositions = useMemo(() => {
    if (isMobile) {
      return [
        { x: 0, y: -20, z: 90 },
        { x: 0, y: -20, z: 90 },
        { x: 0, y: -20, z: 90 },
        { x: 0, y: -20, z: 90 },
      ];
    }
    if (isTablet) {
      return [
        { x: -190, y: -155, z: 70 },
        { x: +190, y: -155, z: 70 },
        { x: -190, y: +160, z: 70 },
        { x: +190, y: +160, z: 70 },
      ];
    }
    // Desktop 2x2 balanced layout
    return [
      { x: -255, y: -165, z: 80 },
      { x: +255, y: -165, z: 80 },
      { x: -255, y: +175, z: 80 },
      { x: +255, y: +175, z: 80 },
    ];
  }, [isMobile, isTablet]);

  // Check if any domain card is prominently emerged
  const isAnyDomainEmerged = scrollProgress >= 0.42 && scrollProgress <= 0.72;

  // Calculate card visual states
  const cardsTransformData = useMemo(() => {
    const w = windowDimensions.width;
    const responsiveScale = Math.min(1.0, Math.max(0.65, w / 1300));
    const deckOffset = scrollProgress * 2.2; // Continuous helical advance with scroll

    return UNIFIED_DECK.map((item, index) => {
      // 1. Position along the continuous 3D corkscrew spiral curve
      const u = ((index / DECK_SIZE) + deckOffset) % 1.0;
      const angle = u * 2.8 * Math.PI - 0.4;
      const rx = 440 * responsiveScale * (0.85 + 0.35 * Math.cos(u * Math.PI));
      const ry = 220 * responsiveScale * (0.75 + 0.35 * Math.sin(u * Math.PI));

      const spiralX = rx * Math.cos(angle) + 40 * Math.sin(u * 2 * Math.PI);
      const spiralY = (u - 0.5) * 340 * responsiveScale + ry * Math.sin(angle);
      const spiralZ = -320 + 640 * Math.sin(u * Math.PI);

      const spiralRotY = -angle * (180 / Math.PI) * 0.65 + 15;
      const spiralRotX = 15 * Math.cos(angle) - (u - 0.5) * 25;
      const spiralRotZ = -18 * Math.sin(angle) + (u - 0.5) * 12;

      const spiralScale = (0.58 + 0.42 * Math.sin(u * Math.PI)) * responsiveScale;
      let spiralOpacity = Math.max(0.25, 0.35 + 0.65 * Math.sin(u * Math.PI));

      // Dim background cards when the 4 domain cards are extracted in the foreground
      if (!item.isDomain && isAnyDomainEmerged) {
        spiralOpacity *= 0.22;
      }

      // 2. Handle emergence & return for the 4 domain cards
      if (item.isDomain && item.domainIndex !== undefined) {
        const dIdx = item.domainIndex;
        const range = domainEmergenceRanges[dIdx];
        const gridPos = gridPositions[dIdx];

        let alpha = 0.0;
        if (scrollProgress >= range.emergeStart && scrollProgress <= range.emergeEnd) {
          alpha = smoothstep(range.emergeStart, range.emergeEnd, scrollProgress);
        } else if (scrollProgress > range.emergeEnd && scrollProgress < range.returnStart) {
          alpha = 1.0;
        } else if (scrollProgress >= range.returnStart && scrollProgress <= range.returnEnd) {
          alpha = 1.0 - smoothstep(range.returnStart, range.returnEnd, scrollProgress);
        }

        // On mobile, if all are in foreground, prioritize the active tab
        const mobileActiveBonus = isMobile && alpha > 0.5 && dIdx === activeMobileTab;
        const mobileInactiveHide = isMobile && alpha > 0.5 && dIdx !== activeMobileTab;

        // Interpolate between spiral curve point and foreground grid slot
        const curX = (1 - alpha) * spiralX + alpha * gridPos.x;
        const curY = (1 - alpha) * spiralY + alpha * gridPos.y;
        // Arc forward slightly during peel-off for physical tactile extraction
        const arcZ = 130 * Math.sin(alpha * Math.PI);
        const curZ = (1 - alpha) * spiralZ + alpha * gridPos.z + arcZ;

        const curRotX = (1 - alpha) * spiralRotX;
        const curRotY = (1 - alpha) * spiralRotY;
        const curRotZ = (1 - alpha) * spiralRotZ;

        const curScale = (1 - alpha) * spiralScale + alpha * 1.0;
        let curOpacity = (1 - alpha) * spiralOpacity + alpha * 1.0;
        if (mobileInactiveHide) {
          curOpacity = 0.0;
        }

        return {
          x: curX,
          y: curY,
          z: curZ,
          rotX: curRotX,
          rotY: curRotY,
          rotZ: curRotZ,
          scale: curScale,
          opacity: curOpacity,
          zIndex: Math.round(curZ + 1000) + (alpha > 0.1 ? 2000 : 0) + (mobileActiveBonus ? 500 : 0),
          isExtracted: alpha > 0.6,
          alpha,
        };
      }

      // Companion decorative card in the spiral stream
      const finalZ = !item.isDomain && isAnyDomainEmerged ? spiralZ - 200 : spiralZ;

      return {
        x: spiralX,
        y: spiralY,
        z: finalZ,
        rotX: spiralRotX,
        rotY: spiralRotY,
        rotZ: spiralRotZ,
        scale: spiralScale,
        opacity: spiralOpacity,
        zIndex: Math.round(finalZ + 1000),
        isExtracted: false,
        alpha: 0,
      };
    });
  }, [
    scrollProgress,
    windowDimensions.width,
    isAnyDomainEmerged,
    domainEmergenceRanges,
    gridPositions,
    isMobile,
    activeMobileTab,
  ]);

  // Reduced motion fallback: renders accessible static grid
  if (prefersReducedMotion) {
    return (
      <section
        id="domains"
        className="relative w-full py-24 sm:py-32 px-4 sm:px-6 lg:px-8 bg-transparent"
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-emerald-900/60 bg-emerald-950/20 mb-4">
              <Layers className="w-3.5 h-3.5 text-[#00ff9c]" />
              <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#00ff9c]">
                ARENAS OF ENGAGEMENT
              </span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-white mb-4">
              DOMAINS & <span className="text-[#00ff9c]">TRACKS</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {DOMAINS.map((domain) => {
              const Icon = domain.icon;
              return (
                <div
                  key={domain.id}
                  className="rounded-3xl border border-emerald-500/30 bg-zinc-950/80 p-8 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 rounded-xl border border-emerald-500/30 bg-emerald-950/40 flex items-center justify-center">
                        <Icon className="w-6 h-6 text-[#00ff9c]" />
                      </div>
                      <span className="font-mono text-xs text-emerald-400 font-bold">
                        {domain.trackNum}
                      </span>
                    </div>
                    <h3 className="text-2xl font-bold font-mono text-white mb-2">
                      {domain.title}
                    </h3>
                    <p className="text-xs font-mono text-[#00ff9c] mb-3">{domain.codename}</p>
                    <p className="text-sm text-zinc-400 mb-6">{domain.description}</p>
                    <div className="flex flex-wrap gap-2 mb-6">
                      {domain.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[11px] font-mono px-2 py-0.5 rounded bg-black/60 border border-emerald-900/60 text-zinc-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="pt-4 border-t border-emerald-900/40 flex items-center justify-between">
                    <span className="font-mono text-sm text-[#00ff9c] font-bold">
                      {domain.bounty}
                    </span>
                    <a
                      href="https://apply.devfolio.co"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-mono uppercase text-[#00ff9c] font-bold"
                    >
                      <span>Deploy</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="domains"
      ref={sectionRef}
      className="relative z-10 w-full h-screen min-h-[100svh] bg-transparent overflow-hidden select-none"
    >
      {/* 
        Fixed Floating Section Header:
        Remains pinned gracefully at the top of the 3D viewport, fading slightly during domain focus
      */}
      <div
        className="absolute top-0 left-0 right-0 z-40 pointer-events-none pt-16 sm:pt-20 px-6 sm:px-10 flex flex-col items-center text-center transition-all duration-300"
        style={{
          opacity: deckOpacity,
          transform: `translateY(${Math.min(0, (scrollProgress - 0.88) * -150)}px)`,
        }}
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-emerald-900/60 bg-black/70 backdrop-blur-md mb-2 shadow-[0_0_15px_rgba(0,255,156,0.15)]">
          <Layers className="w-3.5 h-3.5 text-[#00ff9c]" />
          <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#00ff9c] font-bold">
            ARENAS OF ENGAGEMENT
          </span>
        </div>

        <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight text-white drop-shadow-[0_4px_25px_rgba(0,0,0,0.95)]">
          DOMAINS &{" "}
          <span className="bg-gradient-to-r from-[#00ff9c] via-emerald-300 to-teal-300 bg-clip-text text-transparent">
            TRACKS
          </span>
        </h2>

        <p className="mt-1 sm:mt-2 text-[10px] sm:text-xs font-mono text-zinc-400 uppercase tracking-widest max-w-md hidden sm:block">
          3D Infinite Spiral Deck • Physical Domain Extraction Protocol
        </p>
      </div>

      {/* 
        3D Perspective Stage:
        Hosts the twisting, infinite-looking 3D card spiral deck and the emerging domain cards
      */}
      <div
        ref={stageRef}
        className="absolute inset-0 w-full h-full flex items-center justify-center pointer-events-none"
        style={{
          perspective: isMobile ? "900px" : "1400px",
          perspectiveOrigin: "50% 50%",
          transformStyle: "preserve-3d",
        }}
      >
        {/* Unified 3D Pivot / World Container */}
        <div
          className="relative w-full h-full flex items-center justify-center will-change-transform"
          style={{
            transformStyle: "preserve-3d",
            transform: `translate3d(0px, 0px, ${deckPosZ}px) scale3d(${deckScale}, ${deckScale}, ${deckScale})`,
            opacity: deckOpacity,
            transition: "opacity 0.2s ease-out",
          }}
        >
          {UNIFIED_DECK.map((entry, index) => {
            const data = cardsTransformData[index];
            if (!data) return null;

            // -------------------------------------------------------------
            // CASE A: PRIMARY HACKSYNC DOMAIN CARD (EMERGES FROM SPIRAL)
            // -------------------------------------------------------------
            if (entry.isDomain && entry.domainIndex !== undefined) {
              const domain = DOMAINS[entry.domainIndex];
              const Icon = domain.icon;
              const isInteractive = data.isExtracted && deckOpacity > 0.5;

              return (
                <div
                  key={`domain-${domain.id}`}
                  ref={(el) => {
                    cardRefs.current[index] = el;
                  }}
                  className={`absolute will-change-transform transition-colors duration-300 ${
                    isInteractive ? "pointer-events-auto" : "pointer-events-none"
                  }`}
                  style={{
                    width: isMobile ? "min(340px, 88vw)" : isTablet ? "360px" : "480px",
                    height: isMobile ? "380px" : isTablet ? "295px" : "315px",
                    top: "50%",
                    left: "50%",
                    marginTop: isMobile ? "-190px" : isTablet ? "-147px" : "-157px",
                    marginLeft: isMobile
                      ? "max(-170px, -44vw)"
                      : isTablet
                      ? "-180px"
                      : "-240px",
                    transformStyle: "preserve-3d",
                    transform: `translate3d(${data.x.toFixed(1)}px, ${data.y.toFixed(
                      1
                    )}px, ${data.z.toFixed(1)}px) rotateX(${data.rotX.toFixed(
                      2
                    )}deg) rotateY(${data.rotY.toFixed(2)}deg) rotateZ(${data.rotZ.toFixed(
                      2
                    )}deg) scale(${data.scale.toFixed(3)})`,
                    opacity: data.opacity,
                    zIndex: data.zIndex,
                    backfaceVisibility: "hidden",
                  }}
                >
                  {/* Domain Card Shell */}
                  <div className="relative w-full h-full rounded-3xl border border-emerald-500/40 bg-zinc-950/90 backdrop-blur-2xl p-6 sm:p-7 flex flex-col justify-between shadow-[0_0_35px_rgba(0,255,156,0.12)] hover:border-emerald-400 hover:shadow-[0_0_50px_rgba(0,255,156,0.3)] transition-all duration-300 group overflow-hidden">
                    {/* Atmospheric top glow & cyber grid lines */}
                    <div className="absolute top-0 right-0 w-36 h-36 bg-[radial-gradient(circle_at_top_right,rgba(0,255,156,0.2)_0%,transparent_70%)] pointer-events-none" />
                    <div className="absolute -inset-px rounded-3xl border border-white/5 pointer-events-none" />

                    <div>
                      {/* Top Bar: Icon + Track Number */}
                      <div className="flex items-center justify-between mb-3.5">
                        <div className="w-12 h-12 rounded-2xl border border-emerald-500/40 bg-emerald-950/60 flex items-center justify-center shadow-[0_0_15px_rgba(0,255,156,0.25)] group-hover:scale-110 group-hover:border-emerald-400 transition-all duration-300">
                          <Icon className="w-6 h-6 text-[#00ff9c]" />
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] font-bold tracking-widest text-[#00ff9c] border border-emerald-900/60 rounded-full px-3 py-0.5 bg-black/60 shadow-sm">
                            {domain.trackNum}
                          </span>
                        </div>
                      </div>

                      {/* Title & Codename */}
                      <h3 className="text-xl sm:text-2xl font-black font-mono tracking-tight text-white mb-1 group-hover:text-emerald-300 transition-colors">
                        {domain.title}
                      </h3>

                      <div className="font-mono text-[10px] sm:text-[11px] tracking-wider uppercase text-[#00ff9c] font-medium mb-3 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#00ff9c] animate-pulse" />
                        <span className="truncate">CRIMES OF: {domain.codename}</span>
                      </div>

                      {/* Description */}
                      <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed mb-4 font-light line-clamp-3">
                        {domain.description}
                      </p>

                      {/* Tech Tags */}
                      <div className="flex flex-wrap gap-1.5 mb-2">
                        {domain.tags.slice(0, 5).map((tag) => (
                          <span
                            key={tag}
                            className="text-[10px] sm:text-[11px] font-mono px-2 py-0.5 rounded-md border border-emerald-950/80 bg-black/60 text-zinc-300 group-hover:border-emerald-900/80 transition-colors"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Card Footer: Bounty & Deploy Action */}
                    <div className="pt-3 border-t border-emerald-950/60 flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">
                          DOMAIN BOUNTY
                        </span>
                        <span className="font-mono text-xs sm:text-sm font-bold text-white group-hover:text-[#00ff9c] transition-colors">
                          {domain.bounty}
                        </span>
                      </div>

                      <a
                        href="https://apply.devfolio.co"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-emerald-500/40 bg-emerald-950/40 hover:bg-emerald-500 hover:text-black text-xs font-mono uppercase tracking-wider text-[#00ff9c] font-bold transition-all duration-300 group/btn shadow-[0_0_15px_rgba(0,255,156,0.15)]"
                      >
                        <span>Deploy</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            }

            // -------------------------------------------------------------
            // CASE B: THEMATIC COMPANION CARD (CREATES THE 3D SPIRAL STREAM)
            // -------------------------------------------------------------
            const comp = entry.companion;
            if (!comp) return null;
            const CompIcon = comp.icon;

            return (
              <div
                key={`comp-${comp.id}-${index}`}
                ref={(el) => {
                  cardRefs.current[index] = el;
                }}
                className="absolute pointer-events-none will-change-transform"
                style={{
                  width: isMobile ? "220px" : "280px",
                  height: isMobile ? "300px" : "380px",
                  top: "50%",
                  left: "50%",
                  marginTop: isMobile ? "-150px" : "-190px",
                  marginLeft: isMobile ? "-110px" : "-140px",
                  transformStyle: "preserve-3d",
                  transform: `translate3d(${data.x.toFixed(1)}px, ${data.y.toFixed(
                    1
                  )}px, ${data.z.toFixed(1)}px) rotateX(${data.rotX.toFixed(
                    2
                  )}deg) rotateY(${data.rotY.toFixed(2)}deg) rotateZ(${data.rotZ.toFixed(
                    2
                  )}deg) scale(${data.scale.toFixed(3)})`,
                  opacity: data.opacity,
                  zIndex: data.zIndex,
                  backfaceVisibility: "hidden",
                }}
              >
                {/* Companion Card Shell */}
                <div className="relative w-full h-full rounded-3xl border border-emerald-500/20 bg-zinc-950/80 backdrop-blur-xl p-5 flex flex-col justify-between shadow-[0_0_25px_rgba(0,255,156,0.06)] overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-[radial-gradient(circle_at_top_right,rgba(0,255,156,0.12)_0%,transparent_70%)] pointer-events-none" />

                  {/* Header: Micro Icon + Tag */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-9 h-9 rounded-xl border border-emerald-500/30 bg-emerald-950/40 flex items-center justify-center">
                        <CompIcon className="w-4 h-4 text-[#00ff9c]" />
                      </div>
                      <span className="font-mono text-[9px] text-emerald-400/80 border border-emerald-900/40 rounded-full px-2.5 py-0.5 bg-black/60">
                        {comp.tag}
                      </span>
                    </div>

                    <h4 className="font-mono text-sm sm:text-base font-black text-white/90 uppercase tracking-tight mb-2">
                      {comp.label}
                    </h4>

                    <p className="font-mono text-[10px] text-zinc-400 tracking-wider uppercase mb-4">
                      {comp.telemetry}
                    </p>
                  </div>

                  {/* Cyber Grid Lines & Code Footer */}
                  <div className="space-y-2">
                    <div className="h-0.5 w-full bg-gradient-to-r from-emerald-500/30 via-emerald-500/10 to-transparent" />
                    <div className="flex items-center justify-between font-mono text-[9px] text-zinc-500">
                      <span>{comp.code}</span>
                      <span className="text-[#00ff9c] font-bold">{comp.metric}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 
        Mobile Track Selector (Visible only when extracted on small screens)
      */}
      {isMobile && isAnyDomainEmerged && (
        <div className="absolute top-28 left-0 right-0 z-50 flex items-center justify-center gap-1.5 px-4 pointer-events-auto">
          {DOMAINS.map((dom, idx) => (
            <button
              key={dom.id}
              type="button"
              onClick={() => setActiveMobileTab(idx)}
              className={`px-3 py-1 rounded-full font-mono text-[10px] font-bold transition-all ${
                activeMobileTab === idx
                  ? "bg-[#00ff9c] text-black shadow-[0_0_15px_#00ff9c]"
                  : "bg-black/80 text-zinc-400 border border-emerald-900/60"
              }`}
            >
              0{idx + 1} // {dom.title}
            </button>
          ))}
        </div>
      )}

      {/* 
        Bottom Floating Telemetry HUD:
        Keeps users oriented during the 4 phases of the spiral choreography
      */}
      <div
        className="absolute bottom-6 sm:bottom-8 left-0 right-0 z-40 px-6 sm:px-12 flex items-center justify-between pointer-events-none transition-all duration-300"
        style={{
          opacity: deckOpacity,
          transform: `translateY(${Math.max(0, (scrollProgress - 0.88) * 100)}px)`,
        }}
      >
        {/* Left: Dynamic Phase Telemetry */}
        <div className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-white/10 bg-black/75 backdrop-blur-md shadow-lg pointer-events-auto">
          <Radio className="w-3.5 h-3.5 text-[#00ff9c] animate-pulse" />
          <span className="text-[10px] sm:text-xs font-mono font-bold text-zinc-300 tracking-wider">
            {activePhaseLabel}
          </span>
        </div>

        {/* Right: Scroll Guidance Indicator */}
        <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-emerald-900/50 bg-black/70 backdrop-blur-md text-[11px] font-mono text-emerald-400 font-semibold pointer-events-auto shadow-md">
          <Sparkles className="w-3.5 h-3.5 text-[#00ff9c]" />
          <span>SCROLL TO TRAVERSE 3D SPIRAL</span>
        </div>
      </div>
    </section>
  );
}
