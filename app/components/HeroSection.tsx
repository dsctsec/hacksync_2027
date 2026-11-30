"use client";

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Image from "next/image";
import { Russo_One } from "next/font/google";
import gsap from "gsap";
import { useLenis } from "./SmoothScroll";

// Reuse the display font family already used in DomainsSection
const russoOne = Russo_One({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

// Verified upright artwork dimensions (from public/hero/optimized/)
const ARTWORK_W = 1280;
const ARTWORK_H = 720;
const MASK_W = 320;
const MASK_H = 180;
const DEMO_SESSION_KEY = "hacksync_hero_demo_done";

// Asymmetric orbiting/breathing elliptical lobes so the revealed region is freeform, never a circle
const LOBE_SPEC = [
  { baseAngle: 0.0, dist: 0.09, rx: 0.66, ry: 0.42, speed: 0.9, phase: 0.0 },
  { baseAngle: 1.05, dist: 0.3, rx: 0.56, ry: 0.34, speed: -1.15, phase: 1.3 },
  { baseAngle: 2.15, dist: 0.34, rx: 0.52, ry: 0.38, speed: 1.35, phase: 2.5 },
  { baseAngle: 3.15, dist: 0.28, rx: 0.58, ry: 0.32, speed: -0.95, phase: 0.7 },
  { baseAngle: 4.25, dist: 0.36, rx: 0.48, ry: 0.35, speed: 1.25, phase: 3.4 },
  { baseAngle: 5.3, dist: 0.31, rx: 0.52, ry: 0.3, speed: -1.4, phase: 4.9 },
] as const;

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

function subscribeTouchDevice(cb: () => void) {
  const mq = window.matchMedia("(hover: none), (pointer: coarse)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getTouchSnapshot() {
  return window.matchMedia("(hover: none), (pointer: coarse)").matches;
}

function getTouchServerSnapshot() {
  return false;
}

interface CoverLayout {
  drawW: number;
  drawH: number;
  offsetX: number;
  offsetY: number;
}

function getBaseAreaRadius(cw: number): number {
  if (cw < 768) {
    return Math.round(Math.min(220, Math.max(150, cw * 0.44)));
  }
  return Math.round(Math.min(275, Math.max(175, cw * 0.185)));
}

function getCoverLayout(cw: number, ch: number, mobile: boolean): CoverLayout {
  const scale = Math.max(cw / ARTWORK_W, ch / ARTWORK_H);
  const drawW = ARTWORK_W * scale;
  const drawH = ARTWORK_H * scale;
  const posX = 0.5;
  const posY = mobile ? 0.2 : 0.5;
  return {
    drawW,
    drawH,
    offsetX: (cw - drawW) * posX,
    offsetY: (ch - drawH) * posY,
  };
}

export default function HeroSection() {
  const lenis = useLenis();
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );
  const isTouch = useSyncExternalStore(
    subscribeTouchDevice,
    getTouchSnapshot,
    getTouchServerSnapshot
  );

  const sectionRef = useRef<HTMLElement>(null);
  const displayCanvasRef = useRef<HTMLCanvasElement>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const blobSpriteRef = useRef<HTMLCanvasElement | null>(null);
  const colorImgRef = useRef<HTMLImageElement | null>(null);
  const loadedColorSrcRef = useRef<string>("");

  const maskDataRef = useRef<Uint8Array | null>(null);
  const demoTlRef = useRef<gsap.core.Timeline | null>(null);
  const isPointerInHeroRef = useRef(false);
  const isHoveringDoomRef = useRef(false);
  const isToggledRef = useRef(false);
  const hasInteractedRef = useRef(false);

  // Live pointer & organic brush state used by GSAP ticker
  const brushRef = useRef({
    targetX: 640,
    targetY: 220,
    curX: 640,
    curY: 220,
    prevX: 640,
    prevY: 220,
    radius: 170,
    activeStamp: false,
    demoActive: false,
    energy: 0, // seconds of remaining visible ink before canvas goes idle
    maskScale: 0.35,
    cw: 1440,
    ch: 900,
    dpr: 1,
  });

  const [isAwake, setIsAwake] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [isColorReady, setIsColorReady] = useState(false);

  const ensureColorImage = useCallback((mobile: boolean) => {
    const targetSrc = mobile
      ? "/hero/optimized/hero-color-full-mobile.webp"
      : "/hero/optimized/hero-color-full.webp";
    if (loadedColorSrcRef.current === targetSrc && colorImgRef.current) {
      return;
    }
    loadedColorSrcRef.current = targetSrc;
    const img = new window.Image();
    img.src = targetSrc;
    img.onload = () => {
      if (loadedColorSrcRef.current === targetSrc) {
        colorImgRef.current = img;
        setIsColorReady(true);
      }
    };
    if (img.complete && img.naturalWidth > 0) {
      colorImgRef.current = img;
      setIsColorReady(true);
    }
  }, []);

  const markInteracted = useCallback(() => {
    if (!hasInteractedRef.current) {
      hasInteractedRef.current = true;
      setHasInteracted(true);
    }
  }, []);

  const cancelAutoDemo = useCallback(() => {
    if (demoTlRef.current) {
      demoTlRef.current.kill();
      demoTlRef.current = null;
    }
    brushRef.current.demoActive = false;
  }, []);

  // Stamp asymmetric elliptical soft-feathered lobes at (cx, cy) onto offscreen maskCanvas
  const stampFreeformArea = useCallback(
    (
      mCtx: CanvasRenderingContext2D,
      cx: number,
      cy: number,
      baseR: number,
      motionAngle: number,
      speedStretch: number,
      timeSec: number,
      maskScale: number,
      alpha: number
    ) => {
      const sprite = blobSpriteRef.current;
      if (!sprite) return;

      mCtx.save();
      mCtx.globalCompositeOperation = "source-over";
      mCtx.globalAlpha = alpha;

      for (let i = 0; i < LOBE_SPEC.length; i++) {
        const lobe = LOBE_SPEC[i];
        const angle =
          lobe.baseAngle +
          timeSec * lobe.speed * 0.45 +
          Math.sin(timeSec * 1.25 + lobe.phase) * 0.55;
        const offsetDist =
          baseR * lobe.dist * (0.76 + 0.36 * Math.sin(timeSec * 1.85 + lobe.phase));

        const lx = (cx + Math.cos(angle) * offsetDist) * maskScale;
        const ly = (cy + Math.sin(angle) * offsetDist) * maskScale;

        const rx =
          baseR *
          lobe.rx *
          (0.84 + 0.24 * Math.cos(timeSec * 1.55 + lobe.phase)) *
          (1 + speedStretch * 0.24) *
          maskScale;
        const ry =
          baseR *
          lobe.ry *
          (0.84 + 0.24 * Math.sin(timeSec * 1.35 + lobe.phase)) *
          maskScale;

        mCtx.save();
        mCtx.translate(lx, ly);
        mCtx.rotate(angle * 0.45 + motionAngle * 0.55);
        mCtx.scale(rx, ry);
        mCtx.drawImage(sprite, -1, -1, 2, 2);
        mCtx.restore();
      }

      mCtx.restore();
    },
    []
  );

  // Main render loop (runs via gsap.ticker; sleeps at 0% CPU when canvas is empty)
  useEffect(() => {
    if (prefersReducedMotion) return;

    const section = sectionRef.current;
    const displayCanvas = displayCanvasRef.current;
    if (!section || !displayCanvas) return;

    // Pre-bake reusable 96x96 soft white radial sprite (zero per-frame gradient allocations)
    const sprite = document.createElement("canvas");
    sprite.width = 96;
    sprite.height = 96;
    const sCtx = sprite.getContext("2d");
    if (sCtx) {
      const grad = sCtx.createRadialGradient(48, 48, 0, 48, 48, 48);
      grad.addColorStop(0, "rgba(255, 255, 255, 1)");
      grad.addColorStop(0.36, "rgba(255, 255, 255, 0.78)");
      grad.addColorStop(0.72, "rgba(255, 255, 255, 0.2)");
      grad.addColorStop(1, "rgba(255, 255, 255, 0)");
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 96, 96);
    }
    blobSpriteRef.current = sprite;

    const maskCanvas = document.createElement("canvas");
    maskCanvasRef.current = maskCanvas;

    const syncSizes = () => {
      const cw = section.clientWidth || window.innerWidth;
      const ch = section.clientHeight || window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const maskScale = 0.35;

      brushRef.current.cw = cw;
      brushRef.current.ch = ch;
      brushRef.current.dpr = dpr;
      brushRef.current.maskScale = maskScale;
      if (!isToggledRef.current && !brushRef.current.demoActive) {
        brushRef.current.radius = getBaseAreaRadius(cw);
      }

      displayCanvas.width = Math.max(1, Math.round(cw * dpr));
      displayCanvas.height = Math.max(1, Math.round(ch * dpr));

      maskCanvas.width = Math.max(160, Math.round(cw * maskScale));
      maskCanvas.height = Math.max(90, Math.round(ch * maskScale));

      ensureColorImage(cw < 768);
    };

    syncSizes();

    // Load 320x180 greyscale mask once into Uint8Array for fast silhouette hit-testing
    let aborted = false;
    const maskImg = new window.Image();
    maskImg.src = "/hero/optimized/doom-mask.png";
    maskImg.onload = () => {
      if (aborted) return;
      const off = document.createElement("canvas");
      off.width = MASK_W;
      off.height = MASK_H;
      const ctx = off.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(maskImg, 0, 0, MASK_W, MASK_H);
      const rgba = ctx.getImageData(0, 0, MASK_W, MASK_H).data;
      const lum = new Uint8Array(MASK_W * MASK_H);
      for (let i = 0; i < lum.length; i++) {
        lum[i] = rgba[i * 4];
      }
      maskDataRef.current = lum;
    };

    // Idle colour image preload
    let idleHandle: number | undefined;
    let timeoutFallback: ReturnType<typeof setTimeout> | undefined;
    const idlePreload = () => {
      if (!aborted) {
        ensureColorImage((section.clientWidth || window.innerWidth) < 768);
      }
    };
    if (typeof window.requestIdleCallback === "function") {
      idleHandle = window.requestIdleCallback(idlePreload, { timeout: 1200 });
    } else {
      timeoutFallback = setTimeout(idlePreload, 200);
    }

    const tick = (time: number, deltaTime: number) => {
      const b = brushRef.current;
      const isPainting = b.activeStamp || b.demoActive || isToggledRef.current;

      if (!isPainting && b.energy <= 0) {
        return;
      }

      const mCtx = maskCanvas.getContext("2d");
      const dCtx = displayCanvas.getContext("2d");
      if (!mCtx || !dCtx) return;

      const dt = Math.min(0.05, Math.max(0.004, (deltaTime || 16.67) / 1000));

      // Fade existing mask trail smoothly (rate-independent decay ~0.55s)
      const keepFactor = isToggledRef.current
        ? Math.pow(0.18, dt)
        : Math.pow(0.025, dt);
      const fadeAlpha = 1 - keepFactor;

      mCtx.save();
      mCtx.globalCompositeOperation = "destination-out";
      mCtx.fillStyle = `rgba(0, 0, 0, ${fadeAlpha.toFixed(4)})`;
      mCtx.fillRect(0, 0, maskCanvas.width, maskCanvas.height);
      mCtx.restore();

      if (isPainting) {
        b.energy = 0.75;

        // Smooth pointer chase
        const chase = b.demoActive || isToggledRef.current ? 1 : Math.min(1, dt * 18);
        b.prevX = b.curX;
        b.prevY = b.curY;
        b.curX += (b.targetX - b.curX) * chase;
        b.curY += (b.targetY - b.curY) * chase;

        const dx = b.curX - b.prevX;
        const dy = b.curY - b.prevY;
        const dist = Math.hypot(dx, dy);
        const motionAngle = dist > 1 ? Math.atan2(dy, dx) : 0;
        const speedStretch = Math.min(0.9, dist / 45);
        const steps = b.demoActive || isToggledRef.current
          ? 1
          : Math.min(7, Math.max(1, Math.ceil(dist / 24)));

        const stampAlpha = isToggledRef.current ? 0.55 : 0.42;

        for (let s = 1; s <= steps; s++) {
          const t = s / steps;
          const sx = b.prevX + dx * t;
          const sy = b.prevY + dy * t;
          stampFreeformArea(
            mCtx,
            sx,
            sy,
            b.radius,
            motionAngle,
            speedStretch,
            time,
            b.maskScale,
            stampAlpha / Math.sqrt(steps)
          );
        }
      } else {
        b.energy = Math.max(0, b.energy - dt);
      }

      // Composite maskCanvas + full-colour Doom image onto displayCanvas
      dCtx.setTransform(1, 0, 0, 1, 0, 0);
      dCtx.clearRect(0, 0, displayCanvas.width, displayCanvas.height);

      if (b.energy <= 0 && !isPainting) {
        mCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
        return;
      }

      const img = colorImgRef.current;
      if (!img || !img.complete || img.naturalWidth === 0) return;

      dCtx.setTransform(b.dpr, 0, 0, b.dpr, 0, 0);
      dCtx.globalCompositeOperation = "source-over";
      dCtx.drawImage(maskCanvas, 0, 0, b.cw, b.ch);

      const mobile = b.cw < 768;
      const { drawW, drawH, offsetX, offsetY } = getCoverLayout(b.cw, b.ch, mobile);
      dCtx.globalCompositeOperation = "source-in";
      dCtx.drawImage(img, offsetX, offsetY, drawW, drawH);
      dCtx.globalCompositeOperation = "source-over";
    };

    gsap.ticker.add(tick);
    window.addEventListener("resize", syncSizes);

    return () => {
      aborted = true;
      gsap.ticker.remove(tick);
      window.removeEventListener("resize", syncSizes);
      if (
        idleHandle !== undefined &&
        typeof window.cancelIdleCallback === "function"
      ) {
        window.cancelIdleCallback(idleHandle);
      }
      if (timeoutFallback !== undefined) {
        clearTimeout(timeoutFallback);
      }
      demoTlRef.current?.kill();
    };
  }, [ensureColorImage, prefersReducedMotion, stampFreeformArea]);

  // Auto-demo: after IntroVideo finishes, sweep an organic freeform ribbon across Doom once per session
  useEffect(() => {
    if (prefersReducedMotion) return;

    const runAutoDemo = () => {
      if (
        hasInteractedRef.current ||
        isToggledRef.current ||
        isPointerInHeroRef.current
      ) {
        return;
      }
      try {
        if (window.sessionStorage.getItem(DEMO_SESSION_KEY) === "1") return;
        window.sessionStorage.setItem(DEMO_SESSION_KEY, "1");
      } catch {
        // Ignore restricted sessionStorage
      }

      const section = sectionRef.current;
      if (!section) return;
      const cw = section.clientWidth || window.innerWidth;
      const ch = section.clientHeight || window.innerHeight;
      const mobile = cw < 768;
      ensureColorImage(mobile);

      const { drawW, drawH, offsetX, offsetY } = getCoverLayout(cw, ch, mobile);
      const startX = offsetX + 0.45 * drawW;
      const startY = offsetY + 0.19 * drawH;
      const endX = offsetX + 0.56 * drawW;
      const endY = offsetY + 0.36 * drawH;

      const b = brushRef.current;
      b.radius = getBaseAreaRadius(cw) * 1.1;
      b.curX = startX;
      b.curY = startY;
      b.prevX = startX;
      b.prevY = startY;
      b.targetX = startX;
      b.targetY = startY;
      b.demoActive = true;
      b.energy = 0.85;

      const tl = gsap.timeline({
        onStart: () => {
          setIsAwake(true);
        },
        onComplete: () => {
          b.demoActive = false;
          if (!isHoveringDoomRef.current && !isToggledRef.current) {
            setIsAwake(false);
          }
          demoTlRef.current = null;
        },
      });

      tl.to(b, {
        targetX: endX,
        targetY: endY,
        duration: 0.95,
        ease: "sine.inOut",
      }).to(
        {},
        {
          duration: 0.25,
          onStart: () => {
            b.demoActive = false;
          },
        }
      );

      demoTlRef.current = tl;
    };

    const introDone = Boolean(
      (window as unknown as { __hacksync_intro_done?: boolean })
        .__hacksync_intro_done
    );
    if (introDone) {
      const t = setTimeout(runAutoDemo, 140);
      return () => clearTimeout(t);
    }

    const handleIntroComplete = () => {
      setTimeout(runAutoDemo, 140);
    };
    window.addEventListener("hacksync-intro-complete", handleIntroComplete);
    return () => {
      window.removeEventListener(
        "hacksync-intro-complete",
        handleIntroComplete
      );
    };
  }, [ensureColorImage, prefersReducedMotion]);

  // Convert viewport pointer coords -> Doom silhouette mask test
  const isPointerOverDoom = useCallback(
    (clientX: number, clientY: number): { hit: boolean; px: number; py: number } => {
      const section = sectionRef.current;
      if (!section) return { hit: false, px: 0, py: 0 };

      const rect = section.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;
      const cw = rect.width;
      const ch = rect.height;
      const mobile = cw < 768;

      const { drawW, drawH, offsetX, offsetY } = getCoverLayout(cw, ch, mobile);
      const u = (px - offsetX) / drawW;
      const v = (py - offsetY) / drawH;

      if (u < 0 || u >= 1 || v < 0 || v >= 1) {
        return { hit: false, px, py };
      }

      const mask = maskDataRef.current;
      if (!mask) {
        const approxHit = u >= 0.34 && u <= 0.68 && v >= 0.08;
        return { hit: approxHit, px, py };
      }

      const mx = Math.min(MASK_W - 1, Math.max(0, Math.floor(u * MASK_W)));
      const my = Math.min(MASK_H - 1, Math.max(0, Math.floor(v * MASK_H)));
      return { hit: mask[my * MASK_W + mx] > 127, px, py };
    },
    []
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType === "touch") return;
      const section = sectionRef.current;
      if (!section) return;

      const { hit, px, py } = isPointerOverDoom(e.clientX, e.clientY);
      const cw = section.clientWidth || window.innerWidth;
      ensureColorImage(cw < 768);

      cancelAutoDemo();
      isToggledRef.current = false;

      const b = brushRef.current;
      b.radius = getBaseAreaRadius(cw);
      b.targetX = px;
      b.targetY = py;
      b.activeStamp = true;

      if (!isPointerInHeroRef.current) {
        isPointerInHeroRef.current = true;
        b.curX = px;
        b.curY = py;
        b.prevX = px;
        b.prevY = py;
      }

      if (hit) {
        markInteracted();
        if (!isHoveringDoomRef.current) {
          isHoveringDoomRef.current = true;
          setIsAwake(true);
        }
      } else if (isHoveringDoomRef.current) {
        isHoveringDoomRef.current = false;
        setIsAwake(false);
      }
    },
    [cancelAutoDemo, ensureColorImage, isPointerOverDoom, markInteracted]
  );

  const handlePointerLeave = useCallback(() => {
    isPointerInHeroRef.current = false;
    isHoveringDoomRef.current = false;
    brushRef.current.activeStamp = false;
    if (!isToggledRef.current) {
      setIsAwake(false);
    }
  }, []);

  const handleTouchTap = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      const target = e.target as HTMLElement;
      if (target.closest("a, button")) return;
      if (!isTouch) return;

      const { hit, px, py } = isPointerOverDoom(e.clientX, e.clientY);
      if (!hit && !isToggledRef.current) return;

      const section = sectionRef.current;
      if (!section) return;
      const cw = section.clientWidth || window.innerWidth;
      ensureColorImage(cw < 768);

      cancelAutoDemo();
      markInteracted();

      if (isToggledRef.current) {
        isToggledRef.current = false;
        setIsAwake(false);
      } else {
        isToggledRef.current = true;
        const b = brushRef.current;
        b.radius = getBaseAreaRadius(cw);
        b.curX = px;
        b.curY = py;
        b.prevX = px;
        b.prevY = py;
        b.targetX = px;
        b.targetY = py;
        b.energy = 0.85;
        setIsAwake(true);
      }
    },
    [cancelAutoDemo, ensureColorImage, isPointerOverDoom, isTouch, markInteracted]
  );

  const handleExploreClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      const target = document.getElementById("about");
      if (!target) return;
      if (lenis.scrollTo(target, { duration: 1.2 })) {
        e.preventDefault();
      }
    },
    [lenis]
  );

  return (
    <section
      id="home"
      ref={sectionRef}
      data-awake={isAwake ? "true" : "false"}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleTouchTap}
      className="relative w-full h-[100svh] min-h-[640px] overflow-hidden bg-[#080A09] select-none flex flex-col justify-between"
    >
      {/* =================================================================== */}
      {/* LAYER 0: BASE GREYSCALE DOCTOR DOOM ARTWORK (Decorative)            */}
      {/* Desktop (>=768px) uses 1280px pair; Mobile (<768px) uses 900px pair  */}
      {/* =================================================================== */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[0]">
        <Image
          src="/hero/optimized/hero-grey.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="hidden md:block object-cover object-center"
        />
        <Image
          src="/hero/optimized/hero-grey-mobile.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="block md:hidden object-cover object-[50%_20%]"
        />
      </div>

      {/* =================================================================== */}
      {/* LAYER 1: COLOUR DOCTOR DOOM ARTWORK (Freeform organic reveal)       */}
      {/* =================================================================== */}
      {prefersReducedMotion ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            opacity: isAwake && isColorReady ? 1 : 0,
            transition: "opacity 300ms ease",
          }}
        >
          <Image
            src="/hero/optimized/hero-color-full.webp"
            alt=""
            fill
            sizes="100vw"
            className="hidden md:block object-cover object-center"
          />
          <Image
            src="/hero/optimized/hero-color-full-mobile.webp"
            alt=""
            fill
            sizes="100vw"
            className="block md:hidden object-cover object-[50%_20%]"
          />
        </div>
      ) : (
        <canvas
          ref={displayCanvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] w-full h-full"
        />
      )}

      {/* =================================================================== */}
      {/* LAYER 2: FILM GRAIN OVERLAY (~5% opacity inline SVG noise)          */}
      {/* =================================================================== */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] opacity-[0.05] mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* =================================================================== */}
      {/* LAYER 3: DARK SCRIM (Left column desktop + bottom blend + mobile)   */}
      {/* =================================================================== */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[3]"
      >
        {/* Left column editorial contrast on desktop (fades completely by 38% so Doom & panels stay vivid) */}
        <div className="hidden md:block absolute inset-0 bg-gradient-to-r from-[#080A09]/90 from-0% via-[#080A09]/45 via-22% to-transparent to-38%" />
        {/* Stronger top + bottom mobile scrim so headline at top and actions at bottom read crisply */}
        <div className="block md:hidden absolute inset-0 bg-gradient-to-b from-[#080A09]/90 via-[#080A09]/25 via-42% to-[#080A09]/92" />
        {/* Smooth bottom edge fade into About section */}
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#080A09] via-[#080A09]/55 to-transparent" />
      </div>

      {/* =================================================================== */}
      {/* LAYER 4: CONTENT (Safe zones respected — face & gauntlets untouched)*/}
      {/* =================================================================== */}
      <div className="relative z-[4] w-full flex-1 flex flex-col justify-between pt-24 sm:pt-28 pb-3 px-6 sm:px-10 lg:px-14 pointer-events-none">
        {/* Top Row: Left Editorial Column (Desktop top-left <=30vw, Mobile top) + Issue Box */}
        <div className="flex items-start justify-between gap-4">
          <div className="w-full md:max-w-[30vw] min-w-[270px] flex flex-col items-start text-left">
            {/* Eyebrow */}
            <p className="font-mono text-xs tracking-[0.22em] text-[#D4D6CE] mb-3 sm:mb-4">
              HACKSYNC / 2.0
            </p>

            {/* Stacked 3-Line Headline in Russo One */}
            <h1
              className={`${russoOne.className} text-[clamp(2.5rem,4.6vw,4.75rem)] leading-[0.94] tracking-tight text-[#F0EEE6] mb-4 sm:mb-5`}
            >
              BUILD WHAT
              <br />
              COMES
              <br />
              NEXT
              <span
                className="transition-colors duration-500"
                style={{ color: isAwake ? "#5BFF3A" : "#F0EEE6" }}
              >
                .
              </span>
            </h1>

            {/* Body (desktop tucked in top-left free zone <=28ch; stays above left gauntlet on mobile too) */}
            <p className="hidden md:block font-sans text-sm lg:text-base text-[#D4D6CE] max-w-[28ch] leading-relaxed mb-7">
              A 24-hour hackathon for builders working across AI, Web, Blockchain and Open Innovation.
            </p>

            {/* Desktop Action Row */}
            <div className="hidden md:flex flex-wrap items-center gap-6 pointer-events-auto">
              <a
                href="https://apply.devfolio.co"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-6 py-3 rounded-none font-mono text-xs font-bold tracking-wider uppercase bg-[#F0EEE6] text-[#080A09] border-2 transition-colors duration-500 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F0EEE6]"
                style={{ borderColor: isAwake ? "#5BFF3A" : "#F0EEE6" }}
              >
                REGISTER NOW
              </a>

              <a
                href="#about"
                onClick={handleExploreClick}
                className="group relative inline-flex items-center py-2 rounded-none font-mono text-xs font-semibold tracking-wider uppercase text-[#F0EEE6] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F0EEE6]"
              >
                <span>EXPLORE THE EVENT</span>
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 h-[2px] w-full origin-left scale-x-75 group-hover:scale-x-100 transition-all duration-300"
                  style={{ backgroundColor: isAwake ? "#5BFF3A" : "#F0EEE6" }}
                />
              </a>
            </div>

            {/* One-time interaction hint */}
            {!hasInteracted && (
              <p className="mt-4 font-mono text-[11px] text-[#C5C7BD]/85 transition-opacity duration-300">
                {isTouch ? "Tap the mask" : "Hover over the mask"}
              </p>
            )}
          </div>

          {/* Minimal top-right issue box (well clear in >72% free zone on desktop) */}
          <div
            aria-hidden="true"
            className="hidden lg:flex items-center justify-center px-3 py-1.5 border-2 border-[#080A09] bg-[#EFECE2] text-[#080A09] shadow-[3px_3px_0px_#080A09] font-mono text-xs font-bold tracking-wider"
          >
            No. 2
          </div>
        </div>

        {/* Bottom Block: Mobile stacked body+buttons + Narration-style bottom caption strip (~9% tall) */}
        <div className="w-full flex flex-col gap-4">
          {/* Mobile Buttons & Body stacked cleanly at bottom */}
          <div className="flex md:hidden flex-col gap-3 pointer-events-auto">
            <p className="font-sans text-sm text-[#D4D6CE] max-w-[28ch] leading-snug">
              A 24-hour hackathon for builders working across AI, Web, Blockchain and Open Innovation.
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <a
                href="https://apply.devfolio.co"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-none font-mono text-xs font-bold tracking-wider uppercase bg-[#F0EEE6] text-[#080A09] border-2 transition-colors duration-500"
                style={{ borderColor: isAwake ? "#5BFF3A" : "#F0EEE6" }}
              >
                REGISTER NOW
              </a>

              <a
                href="#about"
                onClick={handleExploreClick}
                className="group relative inline-flex items-center py-2 rounded-none font-mono text-xs font-semibold tracking-wider uppercase text-[#F0EEE6]"
              >
                <span>EXPLORE THE EVENT</span>
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 h-[2px] w-full transition-colors duration-300"
                  style={{ backgroundColor: isAwake ? "#5BFF3A" : "#F0EEE6" }}
                />
              </a>
            </div>
          </div>

          {/* Full-width bottom edge caption strip (~9% tall), holding narration box left-aligned clear of gauntlets & (69%, 91%) ZENLESSACE signature */}
          <div className="w-full min-h-[9svh] flex items-center justify-start pointer-events-auto">
            <div
              className="inline-block px-3.5 py-1.5 sm:px-4 sm:py-2 bg-[#EFECE2] text-[#0B0D0C] border-2 border-[#0B0D0C] shadow-[4px_4px_0px_#0B0D0C] -rotate-1"
            >
              <span className={`${russoOne.className} text-[11px] sm:text-xs md:text-sm tracking-wide`}>
                14TH - 16TH JANUARY 2026 · TSEC, MUMBAI
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
