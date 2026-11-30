"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { DOMAIN_BG_COLORS, type LightningConfig } from "@/app/data/domains";

// ============================================================================
// SINGLE SHARED GSAP.TICKER RENDERER FOR ALL DOMAIN LIGHTNING CANVASES
// Runs only when the Domains section is active on-screen (ScrollTrigger onToggle).
// ============================================================================

type DrawCallback = (nowMs: number, forceClear?: boolean) => void;

class SharedLightningScheduler {
  private callbacks = new Set<DrawCallback>();
  private isListening = false;
  private isSectionActive = false;

  private tick = () => {
    if (!this.isSectionActive || this.callbacks.size === 0) return;
    const nowMs = performance.now();
    this.callbacks.forEach((cb) => cb(nowMs, false));
  };

  setSectionActive(active: boolean) {
    this.isSectionActive = active;
    if (active && this.callbacks.size > 0 && !this.isListening) {
      gsap.ticker.add(this.tick);
      this.isListening = true;
    } else if (!active && this.isListening) {
      gsap.ticker.remove(this.tick);
      this.isListening = false;
      // Guarantee every canvas clears cleanly when leaving the section
      const nowMs = performance.now();
      this.callbacks.forEach((cb) => cb(nowMs, true));
    }
  }

  subscribe(cb: DrawCallback): () => void {
    this.callbacks.add(cb);
    if (this.isSectionActive && !this.isListening) {
      gsap.ticker.add(this.tick);
      this.isListening = true;
    }
    return () => {
      this.callbacks.delete(cb);
      if (this.callbacks.size === 0 && this.isListening) {
        gsap.ticker.remove(this.tick);
        this.isListening = false;
      }
    };
  }
}

export const sharedLightningScheduler = new SharedLightningScheduler();

function seededRand(seed: number) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Point {
  x: number;
  y: number;
}

/**
 * Recursive midpoint displacement between two points for crisp electric bolts.
 */
function buildDisplacedSegment(
  a: Point,
  b: Point,
  jitter: number,
  depth: number,
  rand: () => number,
  out: Point[]
) {
  if (depth <= 0) {
    out.push(b);
    return;
  }
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  if (len < 2) {
    out.push(b);
    return;
  }
  const nx = -dy / len;
  const ny = dx / len;
  const offset = (rand() - 0.5) * 2 * jitter * len;
  const mid: Point = {
    x: (a.x + b.x) * 0.5 + nx * offset,
    y: (a.y + b.y) * 0.5 + ny * offset,
  };
  buildDisplacedSegment(a, mid, jitter * 0.76, depth - 1, rand, out);
  buildDisplacedSegment(mid, b, jitter * 0.76, depth - 1, rand, out);
}

function strokePolyline(ctx: CanvasRenderingContext2D, pts: Point[], closed = false) {
  if (pts.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
  if (closed) ctx.closePath();
  ctx.stroke();
}

function fillPolygon(ctx: CanvasRenderingContext2D, pts: Point[]) {
  if (pts.length < 3) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
  ctx.closePath();
  ctx.fill();
}

// ============================================================================
// ORB LIGHTNING AURA — Matches public/domain/ref_video.mp4 (zoom_orb1.jpg):
// 1. Dark-lime filled spiky starburst polygon hugging behind the orb rim.
// 2. 4–5 disconnected chunky jagged bright-lime arcs orbiting with gaps & hooks.
// ============================================================================

interface OrbCoronaFrame {
  starburst: Point[];
  arcs: { points: Point[]; thickness: number }[];
  branches: Point[][];
}

function generateOrbCoronaFrame(
  width: number,
  height: number,
  config: LightningConfig,
  tickSeed: number,
  intensity: number,
  hoverAngle: number | null,
  isMobile: boolean
): OrbCoronaFrame {
  const rand = seededRand(tickSeed);
  const cx = width * 0.5;
  const cy = height * 0.5;
  const orbR = (Math.min(width, height) / 1.7) * 0.5;
  const reachScale = 0.55 + 0.45 * Math.min(1.05, intensity);

  // 1) Filled dark-green jagged starburst hugging orb circumference
  const teeth = isMobile ? 28 : 36;
  const starburst: Point[] = [];
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2 + config.phase + (rand() - 0.5) * 0.06;
    const isPeak = i % 2 === 0;
    let mult = isPeak ? 1.18 + rand() * 0.24 : 0.96 + rand() * 0.06;
    if (hoverAngle !== null && isPeak) {
      const diff = Math.abs(Math.atan2(Math.sin(hoverAngle - a), Math.cos(hoverAngle - a)));
      if (diff < 0.9) mult += (1 - diff / 0.9) * 0.16;
    }
    const r = orbR * (0.98 + (mult - 0.98) * reachScale);
    starburst.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
  }

  // 2) Disconnected bold bright electric arcs orbiting at 1.16R - 1.52R
  const arcCount = config.style === "fantastic4" ? 4 : 5;
  const arcs: { points: Point[]; thickness: number }[] = [];
  const branches: Point[][] = [];
  const sectorStep = (Math.PI * 2) / arcCount;

  for (let i = 0; i < arcCount; i++) {
    const startAngle =
      i * sectorStep + config.phase + (rand() - 0.5) * 0.22;
    const span = sectorStep * (0.58 + rand() * 0.28);
    const segments = isMobile ? 5 : config.style === "fantastic4" ? 6 : 7;
    const arcPts: Point[] = [];

    for (let s = 0; s <= segments; s++) {
      const t = s / segments;
      const a = startAngle + t * span + (rand() - 0.5) * (config.jitter * 0.18);
      // Taper ends softly inward/outward and create jagged kinks in middle
      const kink =
        s === 0 || s === segments
          ? 1.14 + rand() * 0.12
          : s % 2 === 1
          ? 1.32 + rand() * (0.2 + config.jitter * 0.25)
          : 1.15 + rand() * 0.12;

      let r = orbR * (1.02 + (kink - 1.02) * reachScale);
      if (hoverAngle !== null) {
        const diff = Math.abs(Math.atan2(Math.sin(hoverAngle - a), Math.cos(hoverAngle - a)));
        if (diff < 0.85) r += orbR * (1 - diff / 0.85) * 0.15;
      }

      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      arcPts.push({ x: px, y: py });

      // Sharp secondary fork hook off select peaks
      if (
        (config.branches || s === Math.floor(segments * 0.5)) &&
        s > 0 &&
        s < segments &&
        rand() < (config.branches ? 0.42 : 0.24)
      ) {
        const hookAngle = a + (rand() < 0.5 ? 0.48 : -0.48);
        const hookLen = orbR * (0.14 + rand() * 0.16) * reachScale;
        branches.push([
          { x: px, y: py },
          { x: px + Math.cos(hookAngle) * hookLen, y: py + Math.sin(hookAngle) * hookLen },
        ]);
      }
    }

    arcs.push({
      points: arcPts,
      thickness: 0.85 + rand() * 0.45,
    });
  }

  return { starburst, arcs, branches };
}

function renderOrbCorona(
  ctx: CanvasRenderingContext2D,
  frame: OrbCoronaFrame,
  alpha: number,
  baseStroke: number
) {
  ctx.save();

  // Pass 1: Soft green glow + solid darker neon-green jagged starburst behind the orb
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = alpha * 0.72;
  ctx.fillStyle = "#2E9C16";
  fillPolygon(ctx, frame.starburst);

  // Additive bright electric arcs orbiting the orb
  ctx.globalCompositeOperation = "lighter";
  ctx.lineCap = "round";
  ctx.lineJoin = "miter";

  // Pass 2: Soft lime bloom halo around arcs
  ctx.strokeStyle = "#3AD81C";
  ctx.globalAlpha = alpha * 0.36;
  for (const arc of frame.arcs) {
    ctx.lineWidth = baseStroke * arc.thickness * 3.4;
    strokePolyline(ctx, arc.points);
  }
  for (const br of frame.branches) {
    ctx.lineWidth = baseStroke * 2.5;
    strokePolyline(ctx, br);
  }

  // Pass 3: Bold chartreuse-lime primary electric ribbons (#68FF36)
  ctx.strokeStyle = "#68FF36";
  ctx.globalAlpha = alpha * 0.92;
  for (const arc of frame.arcs) {
    ctx.lineWidth = baseStroke * arc.thickness * 1.45;
    strokePolyline(ctx, arc.points);
  }
  for (const br of frame.branches) {
    ctx.lineWidth = baseStroke * 1.1;
    strokePolyline(ctx, br);
  }

  // Pass 4: Subtle bright-lime inner core highlight (keeps green identity rather than harsh white)
  ctx.strokeStyle = "#BFFF9E";
  ctx.globalAlpha = alpha * 0.55;
  for (const arc of frame.arcs) {
    ctx.lineWidth = baseStroke * arc.thickness * 0.48;
    strokePolyline(ctx, arc.points);
  }

  ctx.restore();
}

// ============================================================================
// PER-ORB LIGHTNING CANVAS (~1.7x orb diameter, centered behind orb)
// ============================================================================

export function OrbLightningCanvas({
  config,
  orbIndex,
  intensitiesRef,
  hoverAnglesRef,
  staticIntensity,
  diameterPx,
  isMobile,
  reducedMotion,
}: {
  config: LightningConfig;
  orbIndex: number;
  intensitiesRef: React.RefObject<number[]>;
  hoverAnglesRef: React.RefObject<(number | null)[]>;
  staticIntensity?: number;
  diameterPx: number;
  isMobile: boolean;
  reducedMotion: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const canvasSize = Math.round(diameterPx * 1.7);
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
    canvas.width = Math.round(canvasSize * dpr);
    canvas.height = Math.round(canvasSize * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const baseStroke = Math.max(1.8, diameterPx * 0.019);

    if (reducedMotion) {
      ctx.clearRect(0, 0, canvasSize, canvasSize);
      const frame = generateOrbCoronaFrame(
        canvasSize,
        canvasSize,
        config,
        config.seed + 17,
        staticIntensity ?? 0.88,
        null,
        isMobile
      );
      renderOrbCorona(ctx, frame, 0.85, baseStroke);
      return;
    }

    let stepCounter = 0;
    let nextRegenAt = performance.now() + config.phase * 40;
    let currentInterval = config.intervalMs[0];
    let frame: OrbCoronaFrame | null = null;

    const drawFrame = (nowMs: number, forceClear?: boolean) => {
      const intensity = forceClear ? 0 : (intensitiesRef.current[orbIndex] ?? 0);
      if (intensity <= 0.01) {
        if (frame || forceClear) {
          ctx.clearRect(0, 0, canvasSize, canvasSize);
          frame = null;
        }
        return;
      }

      if (nowMs >= nextRegenAt || !frame) {
        stepCounter += 1;
        const [lo, hi] = config.intervalMs;
        const r = seededRand(config.seed + stepCounter * 31);
        currentInterval = lo + r() * (hi - lo);
        nextRegenAt = nowMs + currentInterval;
        frame = generateOrbCoronaFrame(
          canvasSize,
          canvasSize,
          config,
          config.seed + stepCounter * 97,
          intensity,
          hoverAnglesRef.current[orbIndex] ?? null,
          isMobile
        );
      }

      ctx.clearRect(0, 0, canvasSize, canvasSize);
      const pulse = 0.84 + 0.16 * Math.sin(nowMs * 0.014 + config.phase);
      renderOrbCorona(ctx, frame, Math.min(1, intensity * pulse), baseStroke);
    };

    return sharedLightningScheduler.subscribe(drawFrame);
  }, [
    config,
    diameterPx,
    hoverAnglesRef,
    intensitiesRef,
    isMobile,
    orbIndex,
    reducedMotion,
    staticIntensity,
  ]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
      style={{
        width: `${Math.round(diameterPx * 1.7)}px`,
        height: `${Math.round(diameterPx * 1.7)}px`,
      }}
    />
  );
}

// ============================================================================
// BACKGROUND JAGGED ELECTRIC LIGHTNING CANVAS (Layer 1)
// Crisp jagged midpoint-displaced vertical bolts & forks (zoom_bg.jpg),
// flashing & pulsing across the dark-green void.
// ============================================================================

export function BackgroundLightningCanvas({
  intensityRef,
  isMobile,
  reducedMotion,
}: {
  intensityRef: React.RefObject<number>;
  isMobile: boolean;
  reducedMotion: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

    interface JaggedBolt {
      points: Point[];
      forks: Point[][];
      phase: number;
    }

    const buildJaggedBolts = (seedBase: number): JaggedBolt[] => {
      const rand = seededRand(seedBase);
      const count = isMobile ? 6 : 11;
      const result: JaggedBolt[] = [];

      for (let i = 0; i < count; i++) {
        const laneX = ((i + 0.5) / count) * width + (rand() - 0.5) * (width / count) * 0.55;
        const start: Point = { x: laneX, y: -15 };
        const end: Point = { x: laneX + (rand() - 0.5) * 110, y: height + 15 };
        const pts: Point[] = [start];
        // Depth 5 + higher jitter gives true sharp jagged lightning angles (not wavy worms)
        buildDisplacedSegment(start, end, 0.14, 5, rand, pts);

        const forks: Point[][] = [];
        const numForks = rand() < 0.75 ? 2 : 1;
        for (let f = 0; f < numForks; f++) {
          const idx = Math.floor(pts.length * (0.2 + rand() * 0.6));
          const root = pts[idx];
          if (root) {
            const forkDir = rand() < 0.5 ? 1 : -1;
            const yDir = rand() < 0.7 ? 1 : -1;
            const fEnd: Point = {
              x: root.x + forkDir * (45 + rand() * 95),
              y: root.y + yDir * (95 + rand() * 175),
            };
            const fPts: Point[] = [root];
            buildDisplacedSegment(root, fEnd, 0.2, 4, rand, fPts);
            forks.push(fPts);
          }
        }

        result.push({ points: pts, forks, phase: i * 1.15 });
      }
      return result;
    };

    let bolts = buildJaggedBolts(7703);

    const resize = () => {
      width = canvas.parentElement?.clientWidth || window.innerWidth;
      height = canvas.parentElement?.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bolts = buildJaggedBolts(7703);
    };
    resize();
    window.addEventListener("resize", resize);

    const paintBolts = (nowMs: number, intensity: number) => {
      ctx.clearRect(0, 0, width, height);
      if (intensity <= 0.01) return;

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      ctx.lineJoin = "miter";

      for (const b of bolts) {
        const flicker = 0.55 + 0.45 * Math.sin(nowMs * 0.008 + b.phase);
        const alpha = intensity * 0.26 * flicker;

        // Soft outer lime aura
        ctx.strokeStyle = DOMAIN_BG_COLORS.lightningGlow;
        ctx.globalAlpha = alpha * 0.45;
        ctx.lineWidth = isMobile ? 4.2 : 5.5;
        strokePolyline(ctx, b.points);
        for (const fk of b.forks) strokePolyline(ctx, fk);

        // Crisp electric green jagged core
        ctx.strokeStyle = "#62F234";
        ctx.globalAlpha = alpha * 0.95;
        ctx.lineWidth = isMobile ? 1.2 : 1.55;
        strokePolyline(ctx, b.points);
        for (const fk of b.forks) strokePolyline(ctx, fk);

        // Subtle hot core highlight
        ctx.strokeStyle = DOMAIN_BG_COLORS.lightningCore;
        ctx.globalAlpha = alpha * 0.35;
        ctx.lineWidth = 0.7;
        strokePolyline(ctx, b.points);
      }

      ctx.restore();
    };

    if (reducedMotion) {
      paintBolts(0, 0.85);
      return () => window.removeEventListener("resize", resize);
    }

    let step = 0;
    let nextRegenAt = performance.now();
    let lastDrawAt = 0;

    const draw = (nowMs: number, forceClear?: boolean) => {
      const intensity = forceClear ? 0 : (intensityRef.current ?? 0);
      if (intensity <= 0.01) {
        ctx.clearRect(0, 0, width, height);
        return;
      }

      // Regenerate subtle jagged bolt shapes periodically so bg crackles cleanly like real lightning
      if (nowMs >= nextRegenAt) {
        step += 1;
        nextRegenAt = nowMs + 190 + (step % 3) * 90;
        bolts = buildJaggedBolts(7703 + step * 53);
      }

      if (nowMs - lastDrawAt < 40) return;
      lastDrawAt = nowMs;
      paintBolts(nowMs, intensity);
    };

    const unsub = sharedLightningScheduler.subscribe(draw);
    return () => {
      unsub();
      window.removeEventListener("resize", resize);
    };
  }, [intensityRef, isMobile, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full"
    />
  );
}
