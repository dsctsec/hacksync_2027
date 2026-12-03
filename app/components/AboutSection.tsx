"use client";

import { useRef, useEffect, useState, type PointerEvent } from "react";
import { Trophy, Award, Zap, Code, Shield, MapPin, Users } from "lucide-react";

interface BountyTier {
  id: string;
  rank: string;
  amount: string;
  subtitle: string;
  description: string;
  icon: typeof Trophy;
  isPrimary: boolean;
}

const BRIEFING_SPECS = [
  { icon: Code, label: "DURATION", value: "24 Hours Intensive" },
  { icon: MapPin, label: "SECTOR", value: "TSEC, Bandra West" },
  { icon: Users, label: "SQUAD", value: "2–4 Builders" },
] as const;

const BOUNTY_TIERS: BountyTier[] = [
  {
    id: "winner",
    rank: "01 // DOMAIN VICTOR",
    amount: "₹15,000",
    subtitle: "Winner — Each Domain",
    description:
      "Awarded to the most visionary, technically rigorous, and impeccably executed project in each official track.",
    icon: Trophy,
    isPrimary: true,
  },
  {
    id: "runner-up",
    rank: "02 // VANGUARD FINALIST",
    amount: "₹5,000",
    subtitle: "Runner Up — Each Domain",
    description:
      "Honoring outstanding architecture, innovative edge cases, and high-impact problem solving.",
    icon: Award,
    isPrimary: false,
  },
];

/** Subtle Latverian HUD corner brackets for tactical panel framing. */
function HudCorners({ colorClass = "border-[#789B63]/50" }: { colorClass?: string }) {
  return (
    <>
      <span className={`pointer-events-none absolute top-2.5 left-2.5 h-3 w-3 border-t border-l ${colorClass}`} />
      <span className={`pointer-events-none absolute top-2.5 right-2.5 h-3 w-3 border-t border-r ${colorClass}`} />
      <span className={`pointer-events-none absolute bottom-2.5 left-2.5 h-3 w-3 border-b border-l ${colorClass}`} />
      <span className={`pointer-events-none absolute bottom-2.5 right-2.5 h-3 w-3 border-b border-r ${colorClass}`} />
    </>
  );
}

/** Updates CSS custom properties (--mx, --my) for subtle cursor spotlight hover. */
function handleCardPointerMove(e: PointerEvent<HTMLDivElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
}

export default function AboutSection({
  hasExternalVideo = false,
}: {
  hasExternalVideo?: boolean;
}) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isVisible, setIsVisible] = useState(hasExternalVideo);

  useEffect(() => {
    if (hasExternalVideo) {
      return;
    }

    const video = videoRef.current;
    if (video) {
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;

      const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!prefersReducedMotion) {
        const playPromise = video.play();
        if (playPromise !== undefined) {
          playPromise.catch((err) => {
            console.warn("About background video autoplay blocked or deferred:", err);
          });
        }
      }
    }

    let domainsOpaque = false;

    const handleOcclusion = (e: Event) => {
      const detail = (e as CustomEvent<{ source?: string; opaque?: boolean }>).detail;
      if (detail?.source !== "domains") return;
      domainsOpaque = Boolean(detail.opaque);
      const vid = videoRef.current;
      if (!vid) return;
      if (domainsOpaque) {
        vid.pause();
      } else if (isInView) {
        vid.play().catch(() => {});
      }
    };

    let isInView = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isInView = entry.isIntersecting;
        if (entry.isIntersecting && !domainsOpaque) {
          setIsVisible(true);
          if (videoRef.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            videoRef.current.play().catch(() => {});
          }
<<<<<<< Updated upstream
        } else {
          // Pause when completely offscreen or covered by #domains to preserve GPU & battery
          if (videoRef.current) {
            videoRef.current.pause();
          }
=======
        } else if (videoRef.current) {
          videoRef.current.pause();
>>>>>>> Stashed changes
        }
      },
      { threshold: 0.05, rootMargin: "250px" }
    );

    window.addEventListener("hacksync-bg-occlusion", handleOcclusion);
    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      window.removeEventListener("hacksync-bg-occlusion", handleOcclusion);
      observer.disconnect();
    };
  }, [hasExternalVideo]);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative w-full py-24 sm:py-32 px-4 sm:px-6 lg:px-8 bg-transparent overflow-hidden"
    >
      {/* Full-bleed fallback background video when not driven by HeroAboutSection */}
      {!hasExternalVideo && (
        <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none -z-10 select-none">
          <video
            ref={videoRef}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
          >
            <source src="/doom_edit.mp4" type="video/mp4" />
          </video>

<<<<<<< Updated upstream
          {/* 
            Layered overlays for contrast & seamless transition:
            1. Base dark tint to preserve high contrast for text and cards
            2. Vertical gradient blending from Hero (top) and into Domains (bottom)
            3. Radial vignette keeping focus on central content
            4. Subtle sage atmospheric wash matching site aesthetic
          */}
          <div className="absolute inset-0 bg-[#080A09]/78" />
=======
          <div className="absolute inset-0 bg-[#080A09]/75 backdrop-brightness-75" />
>>>>>>> Stashed changes
          <div className="absolute inset-0 bg-gradient-to-b from-[#080A09] via-transparent to-[#080A09]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_25%,rgba(8,10,9,0.85)_80%,#080A09_100%)]" />
        </div>
      )}

      {/* Background ambient reactor glow */}
<<<<<<< Updated upstream
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[radial-gradient(circle_at_center,rgba(120,155,99,0.08)_0%,transparent_70%)] pointer-events-none -z-10" />

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Section Header */}
        <div id="about-header" className="text-center mb-16 will-change-transform">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#789B63]/30 bg-[#101510]/92 mb-4 shadow-[0_0_15px_rgba(120,155,99,0.1)]">
=======
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[620px] bg-[radial-gradient(circle_at_center,rgba(120,155,99,0.08)_0%,transparent_70%)] pointer-events-none -z-10 blur-3xl" />

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Section Header */}
        <div id="about-header" className="text-center mb-14 will-change-transform">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#789B63]/30 bg-[#101510]/70 backdrop-blur-md mb-4 shadow-[0_0_15px_rgba(120,155,99,0.12)]">
>>>>>>> Stashed changes
            <Shield className="w-3.5 h-3.5 text-[#A8C58B]" />
            <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#A8C58B]">
              OPERATION BRIEFING
            </span>
          </div>

          <h2 className="font-display text-4xl sm:text-6xl lg:text-7xl font-black uppercase tracking-tight text-[#F0EEE6] mb-4">
            ABOUT{" "}
            <span className="bg-gradient-to-r from-[#A8C58B] via-[#C3D5A4] to-[#789B63] bg-clip-text text-transparent">
              HACKSYNC
            </span>
          </h2>

          <div className="w-24 h-1 bg-gradient-to-r from-transparent via-[#789B63] to-transparent mx-auto rounded-full shadow-[0_0_10px_rgba(120,155,99,0.5)]" />
        </div>

<<<<<<< Updated upstream
        {/* Central Directive Card */}
        <div
          id="about-directive"
          className={`relative rounded-3xl border border-[#789B63]/25 bg-[#101510]/92 p-8 sm:p-12 shadow-[0_4px_35px_rgba(0,0,0,0.5)] mb-12 overflow-hidden transition-all duration-700 transform will-change-transform ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          {/* Subtle circuit line decoration */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-[#789B63]/10 via-transparent to-transparent pointer-events-none" />
=======
        {/* Asymmetric 12-Col Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6 items-stretch">
          {/* Left 7 Cols: Operation Directive Dossier */}
          <div
            id="about-directive"
            onPointerMove={handleCardPointerMove}
            className={`group lg:col-span-7 relative rounded-2xl border border-[#789B63]/25 bg-[#101510]/65 backdrop-blur-md p-7 sm:p-10 shadow-[0_12px_40px_rgba(0,0,0,0.55)] overflow-hidden flex flex-col justify-between transition-all duration-700 will-change-transform hover:border-[#A8C58B]/45 ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
          >
            {/* Subtle cursor spotlight */}
            <div
              className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              style={{
                background:
                  "radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), rgba(168,197,139,0.10), transparent 60%)",
              }}
            />
            {/* Faint tactical grid texture */}
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.06]"
              style={{
                backgroundImage:
                  "linear-gradient(to right, #A8C58B 1px, transparent 1px), linear-gradient(to bottom, #A8C58B 1px, transparent 1px)",
                backgroundSize: "36px 36px",
              }}
            />
            <HudCorners />
>>>>>>> Stashed changes

            <div className="relative z-10">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <span className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#A8C58B]">
                  GDG-TSEC 2026 INITIATIVE
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] px-2.5 py-0.5 rounded border border-[#B99A60]/35 bg-[#B99A60]/10 text-[#D4BE8A]">
                  CLEARANCE // OPEN
                </span>
              </div>

              <h3 className="font-display text-3xl sm:text-5xl font-black uppercase tracking-tight leading-[0.98] text-[#F0EEE6] mb-5">
                Masters of Code Conquer the{" "}
                <span className="text-[#A8C58B]">Doomsday.</span>
              </h3>

              <p className="font-sans text-[#C5C7BD] text-sm sm:text-base leading-relaxed font-light mb-8 max-w-2xl">
                HackSync 2.0 is an elite 24-hour hackathon hosted by{" "}
                <strong className="text-[#F0EEE6] font-medium">GDG TSEC</strong> at
                Thadomal Shahani Engineering College, Bandra, Mumbai. We challenge daring
                developers, designers, and engineers to forge high-impact systems across
                AI, Web3, and Distributed Architectures under relentless pressure.
              </p>
            </div>

            {/* Tactical Spec Strip */}
            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-3 pt-5 border-t border-[#789B63]/20">
              {BRIEFING_SPECS.map((spec) => {
                const Icon = spec.icon;
                return (
                  <div
                    key={spec.label}
                    className="rounded-xl border border-[#789B63]/20 bg-[#080A09]/60 px-3.5 py-3 flex items-center gap-3"
                  >
                    <div className="w-8 h-8 rounded-lg border border-[#789B63]/30 bg-[#19231C]/70 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-[#A8C58B]" />
                    </div>
                    <div className="min-w-0">
                      <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#858B80]">
                        {spec.label}
                      </span>
                      <span className="block font-mono text-xs text-[#F0EEE6] truncate">
                        {spec.value}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right 5 Cols: Stacked Metallic Bounty Cards */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {BOUNTY_TIERS.map((tier, idx) => {
              const Icon = tier.icon;
              const borderPalette = tier.isPrimary
                ? "border-[#B99A60]/40 hover:border-[#D4BE8A]/70 hover:shadow-[0_0_35px_rgba(185,154,96,0.18)]"
                : "border-[#789B63]/30 hover:border-[#A8C58B]/60 hover:shadow-[0_0_30px_rgba(120,155,99,0.18)]";
              const spotlightColor = tier.isPrimary
                ? "rgba(212,190,138,0.12)"
                : "rgba(168,197,139,0.10)";

              return (
                <div
                  key={tier.id}
                  onPointerMove={handleCardPointerMove}
                  className={`about-bounty-card bounty-card group relative flex-1 rounded-2xl border ${borderPalette} bg-[#101510]/70 backdrop-blur-md p-6 sm:p-7 shadow-[0_8px_32px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col justify-between transition-all duration-700 will-change-transform ${
                    isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"
                  }`}
                  style={{ transitionDelay: `${(idx + 1) * 140}ms` }}
                >
                  {/* Top metallic hairline */}
                  <div
                    className={`pointer-events-none absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent ${
                      tier.isPrimary ? "via-[#D4BE8A]/70" : "via-[#A8C58B]/50"
                    } to-transparent`}
                  />

                  {/* Cursor spotlight */}
                  <div
                    className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{
                      background: `radial-gradient(320px circle at var(--mx, 50%) var(--my, 50%), ${spotlightColor}, transparent 65%)`,
                    }}
                  />

                  {/* Subtle background watermark emblem */}
                  <Icon
                    className={`pointer-events-none absolute -bottom-4 -right-4 w-28 h-28 ${
                      tier.isPrimary ? "text-[#B99A60]/[0.07]" : "text-[#A8C58B]/[0.06]"
                    } group-hover:scale-110 transition-transform duration-500`}
                  />

                  <HudCorners
                    colorClass={tier.isPrimary ? "border-[#B99A60]/50" : "border-[#789B63]/40"}
                  />

                  <div className="relative z-10">
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <span
                        className={`font-mono text-[10px] uppercase tracking-[0.24em] ${
                          tier.isPrimary ? "text-[#D4BE8A]" : "text-[#A8C58B]"
                        }`}
                      >
                        {tier.rank}
                      </span>
                      <div
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-transform group-hover:scale-110 ${
                          tier.isPrimary
                            ? "border-[#B99A60]/45 bg-[#B99A60]/10 text-[#D4BE8A]"
                            : "border-[#789B63]/35 bg-[#19231C]/70 text-[#A8C58B]"
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>

                    <div className="flex items-baseline gap-2.5 mb-1.5">
                      <h4 className="font-mono text-3xl sm:text-4xl font-black tabular-nums text-[#F0EEE6]">
                        {tier.amount}
                      </h4>
                      <span
                        className={`font-mono text-xs font-bold uppercase tracking-widest ${
                          tier.isPrimary ? "text-[#D4BE8A]" : "text-[#A8C58B]"
                        }`}
                      >
                        BOUNTY
                      </span>
                    </div>

                    <p
                      className={`font-mono text-[11px] uppercase tracking-widest font-semibold mb-3 ${
                        tier.isPrimary ? "text-[#B99A60]" : "text-[#C3D5A4]"
                      }`}
                    >
                      {tier.subtitle}
                    </p>

                    <p className="font-sans text-[#C5C7BD] text-xs sm:text-sm leading-relaxed font-light pr-4">
                      {tier.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Full-Width Cumulative Reward Pool Banner */}
        <div
          id="about-banner"
          onPointerMove={handleCardPointerMove}
          className={`group relative rounded-2xl border border-[#B99A60]/35 bg-gradient-to-r from-[#19231C]/75 via-[#101510]/85 to-[#19231C]/75 backdrop-blur-md px-6 py-5 sm:px-8 sm:py-6 shadow-[0_8px_32px_rgba(0,0,0,0.55)] flex flex-col md:flex-row items-center justify-between gap-4 overflow-hidden transition-all duration-700 will-change-transform hover:border-[#D4BE8A]/55 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"
          }`}
          style={{ transitionDelay: "380ms" }}
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            style={{
              background:
                "radial-gradient(450px circle at var(--mx, 50%) var(--my, 50%), rgba(212,190,138,0.09), transparent 65%)",
            }}
          />
          <HudCorners colorClass="border-[#B99A60]/40" />

          <div className="relative z-10 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl border border-[#B99A60]/40 bg-[#B99A60]/10 flex items-center justify-center shrink-0">
              <Zap className="w-5 h-5 text-[#D4BE8A] animate-pulse" />
            </div>
            <div className="text-left">
              <span className="text-[10px] font-mono tracking-[0.25em] uppercase text-[#B99A60] block">
                CUMULATIVE REWARD POOL
              </span>
              <span className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-[#F0EEE6]">
                TOTAL: <span className="text-[#D4BE8A]">₹60,000+</span>
              </span>
            </div>
          </div>

          <div className="relative z-10 text-xs sm:text-sm font-mono text-[#C5C7BD] max-w-md text-center md:text-right">
            Plus exclusive partner bounties, sponsored API credits, mentorship access, and
            developer swags.
          </div>
        </div>
      </div>
    </section>
  );
}
