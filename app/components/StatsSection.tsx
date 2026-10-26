"use client";

import { useRef, useEffect } from "react";
import { BarChart3, Users, FolderKanban, MapPin, Trophy, Flame } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const STATS = [
  {
    value: "500+",
    label: "REGISTRATIONS",
    description: "Passionate engineers and designers competing from leading universities.",
    icon: Users,
  },
  {
    value: "45+",
    label: "PROJECTS MADE",
    description: "Fully functioning prototypes shipped and deployed in 24 hours.",
    icon: FolderKanban,
  },
  {
    value: "5+",
    label: "CITIES REPRESENTED",
    description: "Multiverse presence from major technological hubs across the nation.",
    icon: MapPin,
  },
  {
    value: "₹60K+",
    label: "BOUNTY POOL",
    description: "Cash prizes, sponsored tool credits, and premium hardware swags.",
    icon: Trophy,
  },
];

export default function StatsSection() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const greenLayerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const cardsContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Check user preference for reduced motion
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      if (greenLayerRef.current) {
        greenLayerRef.current.style.clipPath = "none";
      }
      if (headerRef.current) headerRef.current.style.opacity = "1";
      if (cardsContainerRef.current) cardsContainerRef.current.style.opacity = "1";
      return;
    }

    const ctx = gsap.context(() => {
      if (!wrapperRef.current || !greenLayerRef.current) return;

      // Calculate exact distance to furthest viewport corner dynamically
      const getFinalRadius = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        // Corner distance with a generous margin to guarantee 100% viewport coverage
        return Math.ceil(Math.hypot(w / 2, h / 2) + 60);
      };

      let finalRadius = getFinalRadius();

      const handleResize = () => {
        finalRadius = getFinalRadius();
        ScrollTrigger.refresh();
      };
      window.addEventListener("resize", handleResize);

      const circleState = { radius: 0 };

      // Set initial clip-path: 0px radius at viewport center
      greenLayerRef.current.style.clipPath = "circle(0px at 50% 50%)";

      // Scrubbed ScrollTrigger timeline pinned at FAQ-to-Stats boundary
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapperRef.current,
          start: "top top",
          end: () => `+=${Math.round(window.innerHeight * 1.6)}`,
          pin: true,
          pinSpacing: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // Total timeline normalized duration: 2.0s
      // 0.00 -> 0.20: Phase 2 - Tiny solid green circle appears cleanly at center (0px -> 16px)
      tl.to(
        circleState,
        {
          radius: 16,
          duration: 0.2,
          ease: "power1.out",
          onUpdate: () => {
            if (greenLayerRef.current) {
              greenLayerRef.current.style.clipPath = `circle(${circleState.radius}px at 50% 50%)`;
            }
          },
        },
        0
      )
        // 0.20 -> 1.25: Phase 3 - Smooth continuous expansion to engulf entire viewport
        .to(
          circleState,
          {
            radius: () => finalRadius,
            duration: 1.05,
            ease: "power2.inOut",
            onUpdate: () => {
              if (greenLayerRef.current) {
                greenLayerRef.current.style.clipPath = `circle(${circleState.radius}px at 50% 50%)`;
              }
            },
          },
          0.2
        )
        // 1.05 -> 1.45: Phase 4 - Stats Header emerges smoothly as circle covers viewport
        .fromTo(
          headerRef.current,
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" },
          1.05
        )
        // 1.15 -> 1.55: Phase 4 - 4 Stat Cards emerge with coordinated stagger
        .fromTo(
          ".portal-stat-card",
          { opacity: 0, y: 35, scale: 0.94 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            stagger: 0.07,
            duration: 0.4,
            ease: "power2.out",
          },
          1.15
        )
        // 1.55 -> 2.00: Phase 4.5 - Pinned Hold State allowing user to read Stats before unpinning
        .to({}, { duration: 0.45 }, 1.55);

      return () => {
        window.removeEventListener("resize", handleResize);
      };
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      id="stats"
      ref={wrapperRef}
      className="relative z-20 w-full select-none"
    >
      {/* 
        Pinned Stage: Stays fixed to the viewport during the portal transition.
        The background is transparent so the dark website & floating green particles 
        remain visible outside the expanding circle boundary.
      */}
      <div className="relative w-full h-screen min-h-[100svh] flex items-center justify-center overflow-hidden bg-transparent">
        {/* 
          Expanding Green Circle Layer:
          Clipped with a vector circle centered at 50% 50%.
          Uses the exact background gradient of the Stats section.
        */}
        <div
          ref={greenLayerRef}
          className="absolute inset-0 w-full h-full bg-gradient-to-b from-[#00d680] via-[#00ff9c] to-[#00bf72] text-black overflow-hidden flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8 py-4 sm:py-8"
          style={{ clipPath: "circle(0px at 50% 50%)" }}
        >
          {/* Top and bottom subtle inner depth shadows */}
          <div className="absolute top-0 left-0 right-0 h-10 bg-gradient-to-b from-black/20 to-transparent pointer-events-none" />
          <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />

          {/* Stats Content: Revealed seamlessly once the circle expands */}
          <div className="max-w-6xl w-full mx-auto relative z-10 flex flex-col justify-center my-auto">
            {/* Header */}
            <div ref={headerRef} className="text-center mb-5 sm:mb-8 opacity-0">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-black/30 bg-black/15 backdrop-blur-md mb-2 sm:mb-3 shadow-sm">
                <BarChart3 className="w-4 h-4 text-black" />
                <span className="text-xs font-mono uppercase tracking-[0.25em] text-black font-extrabold">
                  TELEMETRY LOGS
                </span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight text-black mb-2">
                BY THE{" "}
                <span className="underline decoration-black/30 decoration-4 underline-offset-8">
                  NUMBERS
                </span>
              </h2>

              <div className="w-20 sm:w-24 h-1.5 bg-black mx-auto rounded-full shadow-sm" />

              <p className="mt-2.5 text-xs sm:text-sm font-mono text-black/85 uppercase tracking-widest max-w-lg mx-auto font-semibold">
                Scale and impact of HackSync across past and present editions
              </p>
            </div>

            {/* 4 Stats Grid */}
            <div
              ref={cardsContainerRef}
              className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5"
            >
              {STATS.map((stat, idx) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="portal-stat-card group relative rounded-2xl sm:rounded-3xl border border-black/25 bg-black/90 backdrop-blur-xl p-4 sm:p-6 text-center shadow-[0_15px_35px_rgba(0,0,0,0.35)] hover:bg-black hover:border-black hover:shadow-[0_20px_45px_rgba(0,0,0,0.5)] transition-all duration-300 transform flex flex-col justify-between opacity-0"
                  >
                    <div>
                      <div className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-3 sm:mb-4 rounded-xl border border-[#00ff9c]/40 bg-emerald-950/60 flex items-center justify-center shadow-[0_0_15px_rgba(0,255,156,0.3)] group-hover:scale-110 transition-transform">
                        <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-[#00ff9c]" />
                      </div>

                      <span className="text-3xl sm:text-4xl md:text-5xl font-black font-mono text-white group-hover:text-[#00ff9c] transition-colors tracking-tight block mb-1 sm:mb-2">
                        {stat.value}
                      </span>

                      <h3 className="text-[11px] sm:text-xs font-mono font-bold tracking-widest uppercase text-emerald-400 mb-2">
                        {stat.label}
                      </h3>

                      <p className="text-[11px] sm:text-xs text-zinc-300 font-light leading-relaxed hidden sm:block">
                        {stat.description}
                      </p>
                    </div>

                    <div className="pt-3 sm:pt-4 mt-3 sm:mt-5 border-t border-zinc-800 flex items-center justify-center gap-1.5 text-[9px] sm:text-[10px] font-mono text-emerald-400 uppercase font-medium">
                      <Flame className="w-3 h-3 text-[#00ff9c]" />
                      <span>METRIC 0{idx + 1} VERIFIED</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
