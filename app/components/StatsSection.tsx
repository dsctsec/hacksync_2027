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
  const outerGreenRef = useRef<HTMLDivElement>(null);
  const middleBlackRef = useRef<HTMLDivElement>(null);
  const innerGreenRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const cardsContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (
        !wrapperRef.current ||
        !outerGreenRef.current ||
        !middleBlackRef.current ||
        !innerGreenRef.current
      ) {
        return;
      }

      // Calculate exact distance to furthest viewport corner dynamically
      const getFinalRadius = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        // Corner distance with a generous margin to guarantee 100% viewport coverage
        return Math.ceil(Math.hypot(w / 2, h / 2) + 60);
      };

      let finalRadius = getFinalRadius();
      let lastStatsOpaque = false;

      const setStatsOcclusion = (opaque: boolean) => {
        if (opaque === lastStatsOpaque) return;
        lastStatsOpaque = opaque;
        window.dispatchEvent(
          new CustomEvent("hacksync-bg-occlusion", {
            detail: { source: "stats", opaque },
          })
        );
      };

      // State object tracking radii of all 3 concentric circles
      const circleState = {
        r1: 0, // Outer green circle radius
        r2: 0, // Middle black circle radius
        r3: 0, // Inner green circle radius
      };

      const syncRingSizes = () => {
        const d1 = `${Math.round(finalRadius * 2.7)}px`;
        const d2 = `${Math.round(finalRadius * 2.4)}px`;
        if (outerGreenRef.current) {
          outerGreenRef.current.style.width = d1;
          outerGreenRef.current.style.height = d1;
        }
        if (middleBlackRef.current) {
          middleBlackRef.current.style.width = d2;
          middleBlackRef.current.style.height = d2;
        }
      };

      // Use GPU transform: scale() on outer & middle solid circles; clipPath only on innerGreenRef
      const updateClips = () => {
        const maxR1 = finalRadius * 1.35 || 1;
        const maxR2 = finalRadius * 1.2 || 1;
        if (outerGreenRef.current) {
          outerGreenRef.current.style.transform = `translate3d(-50%, -50%, 0) scale(${circleState.r1 / maxR1})`;
        }
        if (middleBlackRef.current) {
          middleBlackRef.current.style.transform = `translate3d(-50%, -50%, 0) scale(${circleState.r2 / maxR2})`;
        }
        if (innerGreenRef.current) {
          innerGreenRef.current.style.clipPath = `circle(${circleState.r3}px at 50% 50%)`;
        }
        setStatsOcclusion(circleState.r3 >= finalRadius * 0.96);
      };

      syncRingSizes();
      updateClips();

      const handleResize = () => {
        finalRadius = getFinalRadius();
        syncRingSizes();
        updateClips();
        ScrollTrigger.refresh();
      };
      window.addEventListener("resize", handleResize);

      // Scrubbed ScrollTrigger timeline pinned at FAQ-to-Stats boundary
      // 4.8x viewport scroll runway gives generous, relaxed room for the majestic concentric ripple
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapperRef.current,
          start: "top top",
          end: () => `+=${Math.round(window.innerHeight * 4.8)}`,
          pin: true,
          pinSpacing: true,
          scrub: 1.2,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onToggle: (self) => {
            if (!self.isActive) setStatsOcclusion(false);
          },
        },
        onUpdate: updateClips,
      });

      // =========================================================================
      // CHOREOGRAPHED CONCENTRIC CIRCLE SEQUENCE:
      // DARK WEBSITE -> OUTER GREEN -> MIDDLE BLACK -> INNER GREEN -> FULL STATS
      // Total normalized timeline: ~4.6s (slowed down and smoothed for cinematic elegance)
      // =========================================================================

      // PHASE A: Outer Green Circle appears & expands
      // 0.00 -> 0.35: Tiny solid green circle appears cleanly at center (0px -> 18px)
      tl.to(
        circleState,
        {
          r1: 18,
          duration: 0.35,
          ease: "power1.out",
        },
        0
      )
        // 0.35 -> 2.45: Outer green circle expands steadily across viewport
        .to(
          circleState,
          {
            r1: () => Math.round(finalRadius * 1.35),
            duration: 2.10,
            ease: "power1.inOut",
          },
          0.35
        )

        // PHASE B: Middle Black Circle appears & expands over the Green Circle
        // 0.70 -> 0.95: Black circle appears as a dot at the exact same center
        .to(
          circleState,
          {
            r2: 16,
            duration: 0.25,
            ease: "power1.out",
          },
          0.70
        )
        // 0.95 -> 2.95: Black circle expands over green, forming a prominent green ring
        .to(
          circleState,
          {
            r2: () => Math.round(finalRadius * 1.2),
            duration: 2.00,
            ease: "power1.inOut",
          },
          0.95
        )

        // PHASE C: Inner Green Circle appears & expands over the Black Circle
        // 1.35 -> 1.60: Inner green circle appears as a dot at the exact same center
        .to(
          circleState,
          {
            r3: 16,
            duration: 0.25,
            ease: "power1.out",
          },
          1.35
        )
        // 1.60 -> 3.50: Inner green circle expands steadily, forming a dark ring between it & outer green,
        // and eventually covers all 4 corners of the viewport completely.
        .to(
          circleState,
          {
            r3: () => finalRadius,
            duration: 1.90,
            ease: "power1.inOut",
          },
          1.60
        )

        // PHASE D: Stats Content Reveal
        // 3.25 -> 3.80: Stats Header emerges smoothly as inner circle covers viewport
        .fromTo(
          headerRef.current,
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.55, ease: "power2.out" },
          3.25
        )
        // 3.45 -> 4.05: 4 Stat Cards emerge with coordinated stagger
        .fromTo(
          ".portal-stat-card",
          { opacity: 0, y: 35, scale: 0.94 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            stagger: 0.1,
            duration: 0.55,
            ease: "power2.out",
          },
          3.45
        )
        // 4.05 -> 4.60: Pinned Hold State allowing user to read Stats before unpinning
        .to({}, { duration: 0.55 }, 4.05);

      return () => {
        window.removeEventListener("resize", handleResize);
      };
    }, wrapperRef);

    const rafRefresh = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(rafRefresh);
      window.dispatchEvent(
        new CustomEvent("hacksync-bg-occlusion", {
          detail: { source: "stats", opaque: false },
        })
      );
      ctx.revert();
    };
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
          CONCENTRIC CIRCLE LAYERS (Stacked from back to front):
          1. Outer Green Circle Layer (z-10)
          2. Middle Black Circle Layer (z-20)
          3. Inner Green Circle Layer with Stats Content (z-30)
          All 3 layers share the exact center (50% 50%) via vector clip-path.
        */}

        {/* Layer 1: Outer Expanding Green Circle (GPU scale) */}
        <div
          ref={outerGreenRef}
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 rounded-full bg-gradient-to-b from-[#00d680] via-[#00ff9c] to-[#00bf72] pointer-events-none"
          style={{
            zIndex: 10,
            transform: "translate3d(-50%, -50%, 0) scale(0)",
            willChange: "transform",
          }}
        />

        {/* Layer 2: Middle Expanding Black Circle (GPU scale) */}
        <div
          ref={middleBlackRef}
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 rounded-full bg-black pointer-events-none"
          style={{
            zIndex: 20,
            transform: "translate3d(-50%, -50%, 0) scale(0)",
            willChange: "transform",
          }}
        />

        {/* Layer 3: Inner Expanding Green Circle & Stats Section Content */}
        <div
          ref={innerGreenRef}
          className="absolute inset-0 w-full h-full bg-gradient-to-b from-[#00d680] via-[#00ff9c] to-[#00bf72] text-black overflow-hidden flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8 py-4 sm:py-8"
          style={{
            zIndex: 30,
            clipPath: "circle(0px at 50% 50%)",
            willChange: "clip-path",
          }}
        >
          {/* Top and bottom subtle inner depth shadows */}
          <div className="absolute top-0 left-0 right-0 h-10 bg-gradient-to-b from-black/20 to-transparent pointer-events-none" />
          <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />

          {/* Stats Content: Revealed seamlessly once the circle expands */}
          <div className="max-w-6xl w-full mx-auto relative z-10 flex flex-col justify-center my-auto">
            {/* Header */}
            <div ref={headerRef} className="text-center mb-5 sm:mb-8 opacity-0">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-black/30 bg-black/20 mb-2 sm:mb-3 shadow-sm">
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
                    className="portal-stat-card group relative rounded-2xl sm:rounded-3xl border border-black/25 bg-[#101510]/96 p-4 sm:p-6 text-center shadow-[0_15px_35px_rgba(0,0,0,0.4)] hover:bg-[#080A09] hover:border-[#19231C] hover:shadow-[0_20px_45px_rgba(0,0,0,0.55)] transition-all duration-300 transform flex flex-col justify-between opacity-0"
                  >
                    <div>
                      <div className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-3 sm:mb-4 rounded-xl border border-[#789B63]/40 bg-[#19231C]/80 flex items-center justify-center shadow-[0_0_15px_rgba(120,155,99,0.3)] group-hover:scale-110 transition-transform">
                        <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-[#A8C58B]" />
                      </div>

                      <span className="text-3xl sm:text-4xl md:text-5xl font-black font-mono text-[#F0EEE6] group-hover:text-[#A8C58B] transition-colors tracking-tight block mb-1 sm:mb-2">
                        {stat.value}
                      </span>

                      <h3 className="text-[11px] sm:text-xs font-mono font-bold tracking-widest uppercase text-[#A8C58B] mb-2">
                        {stat.label}
                      </h3>

                      <p className="text-[11px] sm:text-xs text-[#C5C7BD] font-light leading-relaxed hidden sm:block">
                        {stat.description}
                      </p>
                    </div>

                    <div className="pt-3 sm:pt-4 mt-3 sm:mt-5 border-t border-[#263329]/70 flex items-center justify-center gap-1.5 text-[9px] sm:text-[10px] font-mono text-[#789B63] uppercase font-medium">
                      <Flame className="w-3 h-3 text-[#A8C58B]" />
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
