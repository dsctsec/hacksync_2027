"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ArrowDown } from "lucide-react";
import gsap from "gsap";

export default function HeroSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasInteracted, setHasInteracted] = useState(false);

  // Coordinated Hero Entrance Animation with Intro Video
  useEffect(() => {
    let played = false;

    const playHeroAnimation = () => {
      if (played) return;
      played = true;

      gsap.from(".hero-element", {
        y: 28,
        opacity: 0,
        duration: 1.1,
        stagger: 0.12,
        ease: "power3.out",
        clearProps: "all",
      });
    };

    if (
      typeof window !== "undefined" &&
      (window as unknown as { __hacksync_intro_done?: boolean }).__hacksync_intro_done
    ) {
      playHeroAnimation();
    } else {
      window.addEventListener("hacksync-intro-complete", playHeroAnimation);
      const fallback = setTimeout(playHeroAnimation, 2500);
      return () => {
        window.removeEventListener("hacksync-intro-complete", playHeroAnimation);
        clearTimeout(fallback);
      };
    }
  }, []);

  // Batman-Intro Style Cinematic Canvas Reveal (Doctor Doom -> Tony Stark)
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    // Offscreen canvas for alpha mask composition
    const offscreenCanvas = document.createElement("canvas");
    const offCtx = offscreenCanvas.getContext("2d");
    if (!offCtx) return;

    // Load Doctor Doom (Base) and Tony Stark (Revealed, aligned & scaled to Doom)
    const baseImg = new Image();
    const revealImg = new Image();
    baseImg.src = "/doom_hd.png";
    revealImg.src = "/tony_aligned.png";

    // Fallback load listeners
    baseImg.onerror = () => {
      baseImg.src = "/doom.png";
    };
    revealImg.onerror = () => {
      revealImg.src = "/tony.png";
    };

    // Responsive physics configuration
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isPointerFine = window.matchMedia("(pointer: fine)").matches;
    const maxTrail = prefersReduced ? 1 : window.innerWidth < 700 ? 14 : 26;

    let spotRadius = Math.min(window.innerWidth * 0.15, 200);
    let rafId: number | null = null;
    let isIntersecting = true;
    let isHovering = false;
    let imagesLoadedCount = 0;

    const targetPos = { x: -9999, y: -9999 };
    const currPos = { x: -9999, y: -9999 };
    const trail: Array<{ x: number; y: number }> = [];

    // Helper: Draw image with object-fit: cover
    const drawCover = (
      targetCtx: CanvasRenderingContext2D,
      img: HTMLImageElement,
      w: number,
      h: number
    ) => {
      if (!img.complete || img.naturalWidth === 0) return;
      const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const drawW = img.naturalWidth * scale;
      const drawH = img.naturalHeight * scale;
      const offsetX = (w - drawW) / 2;
      const offsetY = (h - drawH) / 2;
      targetCtx.drawImage(img, offsetX, offsetY, drawW, drawH);
    };

    // Handle high-DPI resize
    const handleResize = () => {
      const dpr = Math.min(
        window.devicePixelRatio || 1,
        window.innerWidth < 700 ? 1 : 1.5
      );
      const clientW = container.clientWidth || window.innerWidth;
      const clientH = container.clientHeight || window.innerHeight;

      canvas.width = offscreenCanvas.width = Math.round(clientW * dpr);
      canvas.height = offscreenCanvas.height = Math.round(clientH * dpr);
      canvas.style.width = `${clientW}px`;
      canvas.style.height = `${clientH}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      offCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      spotRadius = Math.min(clientW * 0.16, 210);

      // Force render frame
      if (imagesLoadedCount >= 2) {
        renderFrame();
      }
    };

    // Update coordinates relative to container
    const setPointerCoord = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      targetPos.x = clientX - rect.left;
      targetPos.y = clientY - rect.top;

      if (!isHovering) {
        currPos.x = targetPos.x;
        currPos.y = targetPos.y;
      }
      isHovering = true;

      if (!hasInteracted) {
        setHasInteracted(true);
      }

      startLoop();
    };

    const handlePointerMove = (e: PointerEvent) => {
      setPointerCoord(e.clientX, e.clientY);
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) {
        setPointerCoord(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const handlePointerLeave = () => {
      isHovering = false;
    };

    // Main animation loop
    const renderFrame = () => {
      if (!isIntersecting || imagesLoadedCount < 2) return;

      const w = container.clientWidth;
      const h = container.clientHeight;

      // 1. Draw Doctor Doom as default full-screen background
      ctx.clearRect(0, 0, w, h);
      drawCover(ctx, baseImg, w, h);

      // 2. If cursor is active or trail is settling, reveal Tony Stark
      if (isHovering || trail.length > 0) {
        if (isHovering) {
          // Smooth inertial follow
          const lerp = prefersReduced ? 1 : 0.16;
          currPos.x += (targetPos.x - currPos.x) * lerp;
          currPos.y += (targetPos.y - currPos.y) * lerp;

          trail.unshift({ x: currPos.x, y: currPos.y });
          if (trail.length > maxTrail) {
            trail.length = maxTrail;
          }
        } else {
          // Graceful fade/decay when cursor exits
          trail.pop();
        }

        if (trail.length > 0) {
          // Clear offscreen mask canvas
          offCtx.clearRect(0, 0, w, h);

          // Draw fluid trailing flashlight masks with soft radial falloff
          const len = trail.length;
          for (let i = len - 1; i >= 0; i--) {
            const progress = 1 - i / Math.max(len, 1);
            const r = spotRadius * (0.32 + 0.68 * progress);

            const gradient = offCtx.createRadialGradient(
              trail[i].x,
              trail[i].y,
              r * 0.42,
              trail[i].x,
              trail[i].y,
              r
            );
            gradient.addColorStop(0, `rgba(0, 0, 0, ${Math.min(1, progress * 1.3)})`);
            gradient.addColorStop(1, "rgba(0, 0, 0, 0)");

            offCtx.fillStyle = gradient;
            offCtx.beginPath();
            offCtx.arc(trail[i].x, trail[i].y, r, 0, Math.PI * 2);
            offCtx.fill();
          }

          // Composite Tony Stark (cutout matching Doom's pose) inside the flashlight
          offCtx.globalCompositeOperation = "source-in";
          drawCover(offCtx, revealImg, w, h);
          offCtx.globalCompositeOperation = "source-over";

          // Overlay revealed Tony Stark onto the Doctor Doom scene
          ctx.drawImage(offscreenCanvas, 0, 0, w, h);
        }
      }

      // Continue loop if active or decaying trail
      if (isHovering || trail.length > 0) {
        rafId = requestAnimationFrame(renderFrame);
      } else {
        rafId = null;
      }
    };

    const startLoop = () => {
      if (!rafId && isIntersecting && imagesLoadedCount >= 2) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    // Image loading coordination
    const onImageLoad = () => {
      imagesLoadedCount++;
      if (imagesLoadedCount === 2) {
        handleResize();
        renderFrame();
      }
    };

    baseImg.onload = onImageLoad;
    revealImg.onload = onImageLoad;

    // Viewport intersection observer to sleep when scrolled out of view
    const observer = new IntersectionObserver(
      ([entry]) => {
        isIntersecting = entry.isIntersecting;
        if (isIntersecting) {
          startLoop();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    // Event listeners
    handleResize();
    window.addEventListener("resize", handleResize, { passive: true });

    if (isPointerFine) {
      container.addEventListener("pointermove", handlePointerMove, { passive: true });
    } else {
      container.addEventListener("touchmove", handleTouchMove, { passive: true });
    }
    container.addEventListener("pointerleave", handlePointerLeave);
    container.addEventListener("touchend", handlePointerLeave);

    return () => {
      window.removeEventListener("resize", handleResize);
      container.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("touchmove", handleTouchMove);
      container.removeEventListener("pointerleave", handlePointerLeave);
      container.removeEventListener("touchend", handlePointerLeave);
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [hasInteracted]);

  return (
    <section
      id="home"
      ref={containerRef}
      className="relative w-full h-full min-h-[100svh] flex flex-col justify-between overflow-hidden bg-[#080A09] select-none touch-pan-y"
    >
      {/* ========================================================= */}
      {/* 1. CINEMATIC CANVAS LAYER (DOOM -> TONY STARK REVEAL)     */}
      {/* ========================================================= */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none will-change-contents"
      />

      {/* ========================================================= */}
      {/* 2. DIRECTIONAL VIGNETTES (EDITORIAL CONTRAST OVERLAYS)    */}
      {/* ========================================================= */}
      {/* Left editorial text shadow: ensures warm ivory headlines remain effortless to read */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#080A09]/90 via-[#080A09]/45 via-40% to-transparent pointer-events-none z-[1]" />
      {/* Bottom transition blend: seamlessly connects with following About section */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#080A09] via-[#080A09]/30 via-20% to-transparent pointer-events-none z-[1]" />
      {/* Top subtle nav shadow */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#080A09]/80 via-transparent to-transparent pointer-events-none h-32 z-[1]" />

      {/* ========================================================= */}
      {/* 3. EDITORIAL HERO CONTENT (LEFT-ALIGNED ~40% WIDTH)       */}
      {/* ========================================================= */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 flex-1 flex flex-col justify-between pt-32 sm:pt-40 pb-10 pointer-events-none">
        {/* Main Left-Aligned Text Column (Doom & Tony in center/right remain open) */}
        <div className="max-w-xl flex flex-col items-start text-left mt-auto mb-auto">
          {/* Eyebrow Label */}
          <div className="hero-element flex items-center gap-3 text-xs sm:text-sm font-mono tracking-[0.3em] text-[#A8C58B] uppercase font-semibold mb-5 sm:mb-6">
            <span className="w-6 h-[1.5px] bg-[#A8C58B]" />
            <span>HACKSYNC / 2.0</span>
          </div>

          {/* High-Impact Condensed Display Headline */}
          <h1 className="hero-element font-display font-black text-6xl sm:text-7xl md:text-8xl lg:text-9xl tracking-tight uppercase leading-[0.88] text-[#F0EEE6] drop-shadow-[0_4px_30px_rgba(0,0,0,0.95)] mb-6">
            BUILD WHAT<br />
            <span className="text-[#C5C7BD]">COMES NEXT.</span>
          </h1>

          {/* Editorial Narrative Subtitle */}
          <p className="hero-element font-sans font-normal text-sm sm:text-base md:text-lg text-[#C5C7BD] max-w-md sm:max-w-lg leading-relaxed mb-9 drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
            A 24-hour hackathon for builders working across AI, Web, Blockchain and Open Innovation.
          </p>

          {/* Action Row */}
          <div className="hero-element flex flex-wrap items-center gap-4 pointer-events-auto">
            <a
              href="https://apply.devfolio.co"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-[#F0EEE6] text-[#080A09] font-mono font-bold text-xs sm:text-sm tracking-wider uppercase transition-all duration-300 hover:bg-[#A8C58B] hover:shadow-[0_0_30px_rgba(168,197,139,0.35)] group"
            >
              <span>REGISTER NOW</span>
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>

            <a
              href="#about"
              className="inline-flex items-center gap-2 px-6 py-3.5 border border-white/15 bg-[#101510]/60 backdrop-blur-md text-[#C5C7BD] hover:text-[#F0EEE6] hover:border-[#789B63]/40 font-mono text-xs sm:text-sm tracking-wider uppercase transition-all duration-300 group"
            >
              <span>EXPLORE THE EVENT</span>
              <ArrowDown className="w-4 h-4 transition-transform group-hover:translate-y-0.5" />
            </a>
          </div>
        </div>

        {/* Bottom Metadata & Interaction Indicator Strip */}
        <div className="hero-element w-full flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-8 border-t border-white/10 pointer-events-auto mt-12">
          {/* Event Metadata */}
          <div className="flex items-center gap-3 font-mono text-xs sm:text-sm text-[#C5C7BD] tracking-wider uppercase">
            <span className="text-[#A8C58B]">◆</span>
            <span>14TH – 16TH JANUARY 2026 · TSEC, MUMBAI</span>
          </div>

          {/* Minimalist Interaction Status Hint */}
          <div className="flex items-center gap-2.5 font-mono text-[11px] sm:text-xs text-[#858B80] tracking-[0.25em] uppercase">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#A8C58B] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#A8C58B]" />
            </span>
            <span>HOVER TO REVEAL</span>
          </div>
        </div>
      </div>
    </section>
  );
}
