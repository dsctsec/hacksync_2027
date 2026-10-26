"use client";

import { useRef, useEffect, useState } from "react";
import Image from "next/image";
import { Eye, ShieldAlert, Cpu, Sparkles, Compass } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const CHARACTERS = [
  {
    name: "DOCTOR DOOM",
    realName: "VICTOR VON DOOM",
    title: "SUPREME MONARCH OF LATVERIA",
    domain: "SUPREME ARCHITECTURE & QUANTUM AI",
    clearance: "LEVEL: OMEGA CLASSIFIED",
    threatLevel: "SUPREME MULTIVERSE THREAT",
    image: "/gallary/Tony Star ( marvel).jpg",
    quote:
      "Doom does not compete with mere mortals. Doom commands reality itself through cold, calculated engineering.",
    accent: "#00ff9c",
  },
  {
    name: "THOR ODINSON",
    realName: "THOR ODINSON",
    title: "LORD OF THUNDER & ASGARD",
    domain: "HIGH-VOLTAGE DISTRIBUTED ENGINES",
    clearance: "LEVEL: GOD TIER",
    threatLevel: "COSMIC CATACLYSMIC",
    image: "/gallary/Thor.jpg",
    quote:
      "Let the lightning of pure innovation strike down every bug and shatter the boundaries of mortal code.",
    accent: "#38bdf8",
  },
  {
    name: "INCREDIBLE HULK",
    realName: "DR. BRUCE BANNER",
    title: "GAMMA ENERGY SYNTHESIS",
    domain: "MASSIVE PARALLEL DATA STREAMS",
    clearance: "LEVEL: GAMMA DESTABILIZED",
    threatLevel: "CONTINENTAL CRUSHING",
    image: "/gallary/hulk.jpg",
    quote:
      "When the system demands raw computational force, nothing survives the unstoppable surge of the gamma engine.",
    accent: "#4ade80",
  },
  {
    name: "SPIDER-MAN",
    realName: "PETER PARKER",
    title: "QUANTUM WEAVER & SENTINEL",
    domain: "ULTRA-FAST ADAPTIVE NETWORKS",
    clearance: "LEVEL: STREET & COSMIC",
    threatLevel: "AGILE EXPONENTIAL",
    image: "/gallary/spiderman.jpg",
    quote:
      "With immense computational power comes the absolute responsibility to build systems that elevate everyone.",
    accent: "#f43f5e",
  },
];

export default function GallerySection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const contentRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const activeSlideTextRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // Respect reduced motion preferences
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      return;
    }

    const ctx = gsap.context(() => {
      const section = sectionRef.current;
      if (!section) return;

      const totalSlides = CHARACTERS.length;
      if (totalSlides <= 1) return;

      // 1. Initial GSAP state initialization:
      // Slide 0 starts at xPercent: 0 (visible base layer).
      // Subsequent slides (1, 2, ...) start staged offscreen to the right at xPercent: 100.
      slideRefs.current.forEach((slide, idx) => {
        if (!slide) return;
        if (idx === 0) {
          gsap.set(slide, { xPercent: 0 });
        } else {
          gsap.set(slide, { xPercent: 100 });
        }
      });

      // Photographs initial states:
      imageRefs.current.forEach((img, idx) => {
        if (!img) return;
        if (idx === 0) {
          gsap.set(img, { xPercent: 0, scale: 1.0 });
        } else {
          gsap.set(img, { xPercent: -10, scale: 1.08 });
        }
      });

      // Dossier contents initial states:
      contentRefs.current.forEach((cnt, idx) => {
        if (!cnt) return;
        if (idx === 0) {
          gsap.set(cnt, { x: 0, opacity: 1 });
        } else {
          gsap.set(cnt, { x: 60, opacity: 0 });
        }
      });

      const stepDuration = 1.0;
      const pauseDuration = 0.25;
      const stepTotal = stepDuration + pauseDuration;
      const totalTimelineDuration = (totalSlides - 1) * stepTotal;

      // 2. Pinned Scrubbed ScrollTrigger Timeline:
      // Pinned stage with smooth scrubbing across all transitions.
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () =>
            `+=${Math.round(window.innerHeight * ((totalSlides - 1) * 1.35 + 0.5))}`,
          pin: true,
          pinSpacing: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;

            // Update progress track DOM directly (no React re-renders)
            if (progressBarRef.current) {
              const pct = Math.max(
                15,
                Math.min(
                  100,
                  ((p * (totalSlides - 1) + 1) / totalSlides) * 100
                )
              );
              progressBarRef.current.style.width = `${pct}%`;
            }

            // Update active slide counter DOM directly (no React re-renders)
            if (activeSlideTextRef.current) {
              const virtualTime = p * totalTimelineDuration;
              let currentIdx = 0;
              for (let i = 1; i < totalSlides; i++) {
                const transitionMidpoint =
                  (i - 1) * stepTotal + stepDuration * 0.5;
                if (virtualTime >= transitionMidpoint) {
                  currentIdx = i;
                }
              }
              activeSlideTextRef.current.textContent = `0${currentIdx + 1}`;
            }
          },
        },
      });

      // 3. Construct overlapping transition sequence
      for (let i = 1; i < totalSlides; i++) {
        const startTime = (i - 1) * stepTotal;
        const prevIdx = i - 1;
        const currentSlide = slideRefs.current[i];
        const currentImage = imageRefs.current[i];
        const currentContent = contentRefs.current[i];
        const prevImage = imageRefs.current[prevIdx];
        const prevContent = contentRefs.current[prevIdx];

        // Outgoing photograph: recedes gently in depth (scale 1.0 -> 0.96, slight left drift)
        // Remains visible underneath until covered by the incoming layer.
        if (prevImage) {
          tl.to(
            prevImage,
            {
              scale: 0.96,
              xPercent: -4,
              ease: "none",
              duration: stepDuration,
            },
            startTime
          );
        }

        // Outgoing dossier typography: dims and shifts softly
        if (prevContent) {
          tl.to(
            prevContent,
            {
              opacity: 0.25,
              x: -40,
              ease: "none",
              duration: stepDuration * 0.8,
            },
            startTime
          );
        }

        // Incoming slide: slides from right (xPercent: 100 -> 0) directly covering the previous slide
        // With higher z-index, it visibly layers on top of the outgoing photograph.
        if (currentSlide) {
          tl.to(
            currentSlide,
            {
              xPercent: 0,
              ease: "none",
              duration: stepDuration,
            },
            startTime
          );
        }

        // Incoming photograph: counter-parallax inside its frame + gentle settling scale
        if (currentImage) {
          tl.to(
            currentImage,
            {
              xPercent: 0,
              scale: 1.0,
              ease: "none",
              duration: stepDuration,
            },
            startTime
          );
        }

        // Incoming dossier typography: slides in with smooth opacity
        if (currentContent) {
          tl.to(
            currentContent,
            {
              x: 0,
              opacity: 1,
              ease: "power2.out",
              duration: stepDuration * 0.85,
            },
            startTime + 0.15
          );
        }
      }

      const handleResize = () => {
        ScrollTrigger.refresh();
      };
      window.addEventListener("resize", handleResize);

      return () => {
        window.removeEventListener("resize", handleResize);
      };
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="gallery"
      ref={sectionRef}
      className="relative z-10 w-full h-screen min-h-[100svh] bg-black overflow-hidden select-none"
    >
      {/* 
        Full-Screen Gallery Stage:
        Occupies 100vw and 100vh with NO card borders, NO card padding, NO outer gutters.
      */}
      <div className="relative w-full h-full overflow-hidden">
        {/* Floating Top HUD Header Overlay (Fixed on stage above images) */}
        <div className="absolute top-0 left-0 right-0 z-50 pointer-events-none pt-20 sm:pt-24 px-4 sm:px-8 md:px-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="pointer-events-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-emerald-500/40 bg-black/60 backdrop-blur-xl mb-2 shadow-[0_0_15px_rgba(0,255,156,0.15)]">
              <Eye className="w-3.5 h-3.5 text-[#00ff9c]" />
              <span className="text-[10px] sm:text-xs font-mono uppercase tracking-[0.25em] text-[#00ff9c] font-bold">
                CLASSIFIED DOSSIERS
              </span>
            </div>

            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight text-white drop-shadow-[0_2px_15px_rgba(0,0,0,0.9)]">
              MULTIVERSE{" "}
              <span className="bg-gradient-to-r from-[#00ff9c] via-emerald-300 to-teal-300 bg-clip-text text-transparent">
                GALLERY
              </span>
            </h2>
          </div>

          {/* Right Status / Progress Indicator */}
          <div className="pointer-events-auto flex items-center gap-4 sm:gap-6 self-end sm:self-center">
            <div className="flex flex-col items-end">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-mono font-black text-white tracking-widest drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
                <span
                  ref={activeSlideTextRef}
                  className="text-[#00ff9c] text-sm sm:text-base font-bold"
                >
                  01
                </span>
                <span className="text-zinc-500">/</span>
                <span className="text-zinc-400">0{CHARACTERS.length}</span>
              </div>

              {/* Glowing Dynamic Progress Track */}
              <div className="w-24 sm:w-36 h-1.5 bg-zinc-900/90 rounded-full overflow-hidden mt-1.5 border border-white/10 backdrop-blur-md shadow-inner">
                <div
                  ref={progressBarRef}
                  className="h-full bg-gradient-to-r from-[#00d680] via-[#00ff9c] to-emerald-400 rounded-full transition-all duration-75 shadow-[0_0_10px_#00ff9c]"
                  style={{ width: "25%" }}
                />
              </div>
            </div>

            <div className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/15 bg-black/60 backdrop-blur-xl text-[10px] font-mono uppercase text-zinc-300 tracking-wider shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
              <Compass
                className="w-3.5 h-3.5 text-[#00ff9c] animate-spin"
                style={{ animationDuration: "12s" }}
              />
              <span>CINEMATIC OVERLAY</span>
            </div>
          </div>
        </div>

        {/* 
          Full-Screen Overlapping Layer Slides:
          Each slide is positioned absolutely across the full stage with escalating z-indices.
          Incoming slides enter from the right (xPercent: 100 -> 0) and cover previous slides progressively.
        */}
        <div className="relative w-full h-full overflow-hidden">
          {CHARACTERS.map((char, index) => (
            <div
              key={char.name}
              ref={(el) => {
                slideRefs.current[index] = el;
              }}
              className="fullscreen-gallery-slide absolute inset-0 w-full h-full overflow-hidden bg-black will-change-transform"
              style={{
                zIndex: 10 + index * 10,
                boxShadow:
                  index > 0 ? "-30px 0 60px rgba(0, 0, 0, 0.85)" : undefined,
              }}
            >
              {/* 
                Full-Bleed Oversized Parallax Photograph Layer:
                130% width & height with -15% offsets to guarantee zero edge gaps or blank strips.
              */}
              <div
                ref={(el) => {
                  imageRefs.current[index] = el;
                }}
                className="fullscreen-parallax-image absolute -top-[15%] -left-[15%] w-[130%] h-[130%] will-change-transform pointer-events-none"
              >
                <Image
                  src={char.image}
                  alt={char.name}
                  fill
                  priority={index === 0}
                  sizes="100vw"
                  className="object-cover object-center"
                />
              </div>

              {/* Edge Shadow on Leading Left Edge for Layer Depth */}
              {index > 0 && (
                <div className="absolute inset-y-0 left-0 w-16 sm:w-28 bg-gradient-to-r from-black/80 via-black/30 to-transparent pointer-events-none z-20" />
              )}

              {/* Edge Gradients & Cinematic Vignette for Text Legibility */}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/60 pointer-events-none z-10" />
              <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-transparent to-black/80 pointer-events-none z-10" />
              <div
                className="absolute inset-0 opacity-30 pointer-events-none mix-blend-screen z-10"
                style={{
                  background: `radial-gradient(circle at 65% 45%, ${char.accent} 0%, transparent 65%)`,
                }}
              />

              {/* Full-Screen Dossier Details (Bottom Editorial Overlay) */}
              <div
                ref={(el) => {
                  contentRefs.current[index] = el;
                }}
                className="fullscreen-dossier-content absolute bottom-0 left-0 right-0 z-20 p-5 sm:p-8 md:p-14 lg:p-16 bg-gradient-to-t from-black via-black/85 to-transparent flex flex-col md:flex-row md:items-end justify-between gap-6 pointer-events-none will-change-transform"
              >
                <div className="max-w-3xl pointer-events-auto">
                  {/* Badges Row: Dossier Number, Clearance & Title */}
                  <div className="flex flex-wrap items-center gap-2.5 mb-2.5">
                    <span
                      className="px-3 py-1 rounded-full text-[10px] sm:text-xs font-mono font-bold tracking-widest uppercase border backdrop-blur-xl shadow-lg"
                      style={{
                        color: char.accent,
                        borderColor: `${char.accent}66`,
                        backgroundColor: `${char.accent}20`,
                      }}
                    >
                      DOSSIER // 0{index + 1}
                    </span>

                    <span className="font-mono text-[9px] sm:text-[11px] tracking-wider uppercase px-3 py-1 rounded-full border border-white/15 bg-black/60 backdrop-blur-xl text-zinc-200 flex items-center gap-1.5 shadow-lg">
                      <ShieldAlert className="w-3.5 h-3.5 text-[#00ff9c]" />
                      <span>{char.clearance}</span>
                    </span>

                    <div className="flex items-center gap-1.5 ml-1">
                      <Cpu
                        className="w-3.5 h-3.5"
                        style={{ color: char.accent }}
                      />
                      <span
                        className="text-[10px] sm:text-xs font-mono tracking-widest uppercase font-bold"
                        style={{ color: char.accent }}
                      >
                        {char.title}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black font-mono tracking-tight text-white mb-2 drop-shadow-[0_4px_25px_rgba(0,0,0,0.95)]">
                    {char.name}
                  </h3>

                  <div className="text-xs sm:text-sm font-mono text-zinc-400 uppercase tracking-widest mb-3 sm:mb-4">
                    CODENAME:{" "}
                    <span className="text-white font-extrabold">
                      {char.realName}
                    </span>
                  </div>

                  <p
                    className="font-serif italic text-xs sm:text-base text-zinc-200 leading-relaxed max-w-2xl border-l-2 pl-4 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]"
                    style={{ borderColor: char.accent }}
                  >
                    &ldquo;{char.quote}&rdquo;
                  </p>
                </div>

                {/* Domain & Threat Level Badges */}
                <div className="flex flex-col sm:flex-row md:flex-col items-start md:items-end gap-3 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-white/10 pointer-events-auto">
                  <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl border border-white/15 bg-black/70 backdrop-blur-xl text-xs font-mono text-zinc-200 shadow-lg">
                    <Sparkles className="w-3.5 h-3.5 text-[#00ff9c]" />
                    <span className="text-[11px] sm:text-xs uppercase tracking-wider font-medium">
                      {char.domain}
                    </span>
                  </div>

                  <div
                    className="px-3.5 py-1.5 rounded-full text-[10px] sm:text-[11px] font-mono uppercase tracking-widest font-black border backdrop-blur-xl shadow-lg"
                    style={{
                      color: char.accent,
                      borderColor: `${char.accent}77`,
                      backgroundColor: `${char.accent}20`,
                    }}
                  >
                    {char.threatLevel}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Floating Bottom Subtitle Ticker Overlay */}
        <div className="absolute bottom-2 left-4 right-4 sm:left-8 sm:right-8 md:left-12 md:right-12 z-50 pointer-events-none flex items-center justify-between text-[9px] sm:text-[11px] font-mono text-zinc-500 tracking-widest uppercase">
          <span>HACKSYNC 2.0 PROTOCOL // LATVERIA MULTIVERSE ARCHIVE</span>
          <span className="hidden sm:inline">OVERLAPPING LAYER SEQUENCE</span>
        </div>
      </div>
    </section>
  );
}
