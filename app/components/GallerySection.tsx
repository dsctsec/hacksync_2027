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
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [progressVal, setProgressVal] = useState(0);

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
      const track = trackRef.current;
      if (!section || !track) return;

      // Exact horizontal travel: distance needed to move all full-screen slides into view
      const getScrollAmount = () => {
        return Math.max(0, track.scrollWidth - window.innerWidth);
      };

      // Pinned Horizontal Scrubbed Timeline
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${getScrollAmount() + Math.round(window.innerHeight * 0.4)}`,
          pin: true,
          pinSpacing: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            setProgressVal(p);
            const slideIdx = Math.min(
              CHARACTERS.length - 1,
              Math.floor(p * CHARACTERS.length)
            );
            setActiveSlide(slideIdx);
          },
        },
      });

      // 1. Horizontal track movement: moves full-screen slides from first to last
      tl.to(track, {
        x: () => -getScrollAmount(),
        ease: "none",
        duration: 1,
      });

      // 2. Layered internal parallax & scaling for every full-screen photograph
      const slides = gsap.utils.toArray<HTMLElement>(".fullscreen-gallery-slide");
      slides.forEach((slide) => {
        const image = slide.querySelector<HTMLElement>(".fullscreen-parallax-image");
        const content = slide.querySelector<HTMLElement>(".fullscreen-dossier-content");

        if (image) {
          // Counter-parallax: image shifts horizontally inside its full-bleed frame
          gsap.fromTo(
            image,
            { xPercent: 12, scale: 1.12 },
            {
              xPercent: -12,
              scale: 1.02,
              ease: "none",
              scrollTrigger: {
                trigger: slide,
                containerAnimation: tl,
                start: "left right",
                end: "right left",
                scrub: true,
              },
            }
          );
        }

        if (content) {
          // Subtle layered text offset
          gsap.fromTo(
            content,
            { x: 40, opacity: 0.75 },
            {
              x: -40,
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: slide,
                containerAnimation: tl,
                start: "left right",
                end: "right left",
                scrub: true,
              },
            }
          );
        }
      });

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
        <div className="absolute top-0 left-0 right-0 z-30 pointer-events-none pt-20 sm:pt-24 px-4 sm:px-8 md:px-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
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
                <span className="text-[#00ff9c] text-sm sm:text-base">0{activeSlide + 1}</span>
                <span className="text-zinc-500">/</span>
                <span className="text-zinc-400">0{CHARACTERS.length}</span>
              </div>

              {/* Glowing Dynamic Progress Track */}
              <div className="w-24 sm:w-36 h-1.5 bg-zinc-900/90 rounded-full overflow-hidden mt-1.5 border border-white/10 backdrop-blur-md shadow-inner">
                <div
                  className="h-full bg-gradient-to-r from-[#00d680] via-[#00ff9c] to-emerald-400 rounded-full transition-all duration-75 shadow-[0_0_10px_#00ff9c]"
                  style={{
                    width: `${Math.max(15, Math.min(100, ((progressVal * (CHARACTERS.length - 1) + 1) / CHARACTERS.length) * 100))}%`,
                  }}
                />
              </div>
            </div>

            <div className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/15 bg-black/60 backdrop-blur-xl text-[10px] font-mono uppercase text-zinc-300 tracking-wider shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
              <Compass className="w-3.5 h-3.5 text-[#00ff9c] animate-spin" style={{ animationDuration: "12s" }} />
              <span>SCROLL HORIZONTALLY</span>
            </div>
          </div>
        </div>

        {/* 
          Full-Screen Horizontal Track:
          Every slide is 100vw x 100vh, full bleed, seamless without cards or gutters.
        */}
        <div
          ref={trackRef}
          className="flex flex-nowrap h-full w-fit items-center will-change-transform"
        >
          {CHARACTERS.map((char, index) => (
            <div
              key={char.name}
              className="fullscreen-gallery-slide relative w-screen h-screen min-h-[100svh] shrink-0 overflow-hidden bg-black"
            >
              {/* 
                Full-Bleed Parallax Image Layer:
                124% width with -12% offset provides counter-parallax motion without exposing edges.
              */}
              <div className="fullscreen-parallax-image absolute inset-0 w-[124%] h-full -left-[12%] will-change-transform">
                <Image
                  src={char.image}
                  alt={char.name}
                  fill
                  priority={index === 0}
                  sizes="100vw"
                  className="object-cover object-center"
                />
              </div>

              {/* Edge Gradients & Cinematic Vignette for Text Legibility */}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/60 pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-transparent to-black/80 pointer-events-none" />
              <div
                className="absolute inset-0 opacity-30 pointer-events-none mix-blend-screen"
                style={{
                  background: `radial-gradient(circle at 65% 45%, ${char.accent} 0%, transparent 65%)`,
                }}
              />

              {/* Full-Screen Dossier Details (Bottom Editorial Overlay) */}
              <div className="fullscreen-dossier-content absolute bottom-0 left-0 right-0 z-20 p-5 sm:p-8 md:p-14 lg:p-16 bg-gradient-to-t from-black via-black/85 to-transparent flex flex-col md:flex-row md:items-end justify-between gap-6 pointer-events-none">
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
                      <Cpu className="w-3.5 h-3.5" style={{ color: char.accent }} />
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
                    CODENAME: <span className="text-white font-extrabold">{char.realName}</span>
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
        <div className="absolute bottom-2 left-4 right-4 sm:left-8 sm:right-8 md:left-12 md:right-12 z-30 pointer-events-none flex items-center justify-between text-[9px] sm:text-[11px] font-mono text-zinc-500 tracking-widest uppercase">
          <span>HACKSYNC 2.0 PROTOCOL // LATVERIA MULTIVERSE ARCHIVE</span>
          <span className="hidden sm:inline">EDGE-TO-EDGE CINEMATIC SEQUENCE</span>
        </div>
      </div>
    </section>
  );
}
