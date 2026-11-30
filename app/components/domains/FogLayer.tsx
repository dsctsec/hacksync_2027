"use client";

import { useSyncExternalStore } from "react";

export interface FogTextureSet {
  backUrl: string;
  midUrl: string;
  frontUrl: string;
}

/**
 * Deterministic PRNG for procedural fog generation so textures generate identically
 * without per-frame allocations.
 */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface BottomMistSpec {
  count: number;
  seed: number;
  colorCore: string;
  colorMid: string;
  radiusMin: number;
  radiusMax: number;
  alphaMax: number;
  cornerBias: number; // 0..1 fraction placed in bottom-left/right corners
}

/**
 * Renders light, wispy translucent green mist strictly concentrated along the
 * bottom edge and bottom corners, fading completely to alpha=0 above mid-height.
 * Prevents any opaque green wall from covering content.
 */
function renderBottomMistTexture(spec: BottomMistSpec): string {
  const w = 768;
  const h = 384;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const rand = mulberry32(spec.seed);

  for (let i = 0; i < spec.count; i++) {
    let cx: number;
    if (rand() < spec.cornerBias) {
      cx = rand() < 0.5 ? rand() * w * 0.28 : w * 0.72 + rand() * w * 0.28;
    } else {
      cx = rand() * w;
    }
    const cy = h * 0.58 + rand() * h * 0.44;
    const rx = (spec.radiusMin + rand() * (spec.radiusMax - spec.radiusMin)) * w;
    const alpha = (0.35 + rand() * 0.65) * spec.alphaMax;

    const grad = ctx.createRadialGradient(cx, cy, rx * 0.05, cx, cy, rx);
    grad.addColorStop(0, `rgba(${spec.colorCore}, ${alpha.toFixed(3)})`);
    grad.addColorStop(0.5, `rgba(${spec.colorMid}, ${(alpha * 0.45).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${spec.colorMid}, 0)`);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, rx, 0, Math.PI * 2);
    ctx.fill();
  }

  // Feather smoothly to complete transparency toward the upper boundary
  ctx.globalCompositeOperation = "destination-in";
  const vMask = ctx.createLinearGradient(0, 0, 0, h);
  vMask.addColorStop(0, "rgba(0,0,0,0)");
  vMask.addColorStop(0.28, "rgba(0,0,0,0.22)");
  vMask.addColorStop(0.68, "rgba(0,0,0,0.85)");
  vMask.addColorStop(1, "rgba(0,0,0,1)");
  ctx.fillStyle = vMask;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = "source-over";

  return canvas.toDataURL("image/png");
}

let cachedTextures: FogTextureSet | null = null;

function subscribeNoop() {
  return () => {};
}

function getClientFogTextures(): FogTextureSet | null {
  if (typeof document === "undefined") return null;
  if (!cachedTextures) {
    cachedTextures = {
      backUrl: renderBottomMistTexture({
        count: 24,
        seed: 711,
        colorCore: "56, 178, 28",
        colorMid: "24, 92, 12",
        radiusMin: 0.14,
        radiusMax: 0.28,
        alphaMax: 0.24,
        cornerBias: 0.55,
      }),
      midUrl: renderBottomMistTexture({
        count: 26,
        seed: 1423,
        colorCore: "86, 224, 48",
        colorMid: "34, 134, 18",
        radiusMin: 0.1,
        radiusMax: 0.22,
        alphaMax: 0.2,
        cornerBias: 0.72,
      }),
      frontUrl: renderBottomMistTexture({
        count: 20,
        seed: 2897,
        colorCore: "110, 248, 66",
        colorMid: "46, 162, 24",
        radiusMin: 0.08,
        radiusMax: 0.18,
        alphaMax: 0.16,
        cornerBias: 0.85,
      }),
    };
  }
  return cachedTextures;
}

function getServerFogTextures(): FogTextureSet | null {
  return null;
}

/**
 * Generates wispy bottom-corner green mist textures once per browser session.
 */
export function useProceduralFogTextures(): FogTextureSet | null {
  return useSyncExternalStore(
    subscribeNoop,
    getClientFogTextures,
    getServerFogTextures
  );
}
