"use client";

import { useRef, useEffect, useState } from "react";
import { Trophy, Award, Zap, Code, Shield } from "lucide-react";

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

      // Ensure autoplay starts without requiring user interaction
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
        } else {
          // Pause when completely offscreen or covered by #domains to preserve GPU & battery
          if (videoRef.current) {
            videoRef.current.pause();
          }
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
      {/* 
        Full-Bleed Cinematic Background Video (doom_edit.mp4)
        Covers the complete rendered width and height of the About section.
        (Only rendered if not already provided continuously by parent transition wrapper)
      */}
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

          {/* 
            Layered overlays for contrast & seamless transition:
            1. Base dark tint to preserve high contrast for text and cards
            2. Vertical gradient blending from Hero (top) and into Domains (bottom)
            3. Radial vignette keeping focus on central content
            4. Subtle sage atmospheric wash matching site aesthetic
          */}
          <div className="absolute inset-0 bg-[#080A09]/78" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#080A09] via-transparent to-[#080A09]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_25%,rgba(8,10,9,0.85)_80%,#080A09_100%)]" />
        </div>
      )}

      {/* Background ambient reactor glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[radial-gradient(circle_at_center,rgba(120,155,99,0.08)_0%,transparent_70%)] pointer-events-none -z-10" />

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Section Header */}
        <div id="about-header" className="text-center mb-16 will-change-transform">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#789B63]/30 bg-[#101510]/92 mb-4 shadow-[0_0_15px_rgba(120,155,99,0.1)]">
            <Shield className="w-3.5 h-3.5 text-[#A8C58B]" />
            <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#A8C58B]">
              OPERATION BRIEFING
            </span>
          </div>

          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-[#F0EEE6] mb-4">
            ABOUT <span className="bg-gradient-to-r from-[#A8C58B] via-[#C3D5A4] to-[#789B63] bg-clip-text text-transparent">HACKSYNC</span>
          </h2>

          <div className="w-24 h-1 bg-gradient-to-r from-transparent via-[#789B63] to-transparent mx-auto rounded-full shadow-[0_0_10px_rgba(120,155,99,0.5)]" />
        </div>

        {/* Central Directive Card */}
        <div
          id="about-directive"
          className={`relative rounded-3xl border border-[#789B63]/25 bg-[#101510]/92 p-8 sm:p-12 shadow-[0_4px_35px_rgba(0,0,0,0.5)] mb-12 overflow-hidden transition-all duration-700 transform will-change-transform ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          {/* Subtle circuit line decoration */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-[#789B63]/10 via-transparent to-transparent pointer-events-none" />

          <div className="max-w-3xl mx-auto text-center">
            <span className="font-mono text-xs uppercase tracking-[0.3em] text-[#A8C58B]/90 block mb-2">
              GDG-TSEC 2026 INITIATIVE
            </span>

            <h3 className="text-2xl sm:text-4xl font-extrabold uppercase tracking-wide text-[#F0EEE6] mb-6">
              Masters of Code Conquer the Doomsday.
            </h3>

            <p className="text-[#C5C7BD] text-sm sm:text-base leading-relaxed mb-6 font-light">
              HackSync 2.0 is an elite 24-hour hackathon hosted by{" "}
              <strong className="text-[#F0EEE6] font-medium">GDG TSEC</strong> at Thadomal
              Shahani Engineering College, Bandra, Mumbai. We challenge daring developers,
              designers, and engineers to forge innovative solutions across AI, Web3,
              and Distributed Systems under the supreme dominion of technology.
            </p>

            <div className="inline-flex items-center gap-3 px-5 py-2 rounded-xl border border-[#789B63]/30 bg-[#080A09]/70 font-mono text-xs sm:text-sm text-[#C5C7BD]">
              <Code className="w-4 h-4 text-[#A8C58B]" />
              <span>24 Hours Intensive Hackathon • 14th – 16th January 2026</span>
            </div>
          </div>
        </div>

        {/* Bounty Prize Pool Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {/* Winner Card */}
          <div
            className={`bounty-card group relative rounded-3xl border border-[#789B63]/30 bg-gradient-to-b from-[#19231C]/60 via-[#101510]/90 to-[#101510] p-8 text-center shadow-[0_4px_30px_rgba(0,0,0,0.5)] hover:border-[#A8C58B]/60 hover:shadow-[0_0_35px_rgba(120,155,99,0.2)] transition-all duration-700 transform ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"
            }`}
            style={{ transitionDelay: "150ms" }}
          >
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl border border-[#789B63]/40 bg-[#19231C]/80 flex items-center justify-center shadow-[0_0_20px_rgba(120,155,99,0.2)] group-hover:scale-110 transition-transform">
              <Trophy className="w-7 h-7 text-[#A8C58B]" />
            </div>
            <h4 className="text-3xl sm:text-4xl font-black font-mono text-[#F0EEE6] mb-2">
              ₹15,000 <span className="text-[#A8C58B]">BOUNTY</span>
            </h4>
            <p className="font-mono text-xs uppercase tracking-widest text-[#A8C58B] font-semibold mb-3">
              Winner — Each Domain
            </p>
            <p className="text-[#C5C7BD] text-xs sm:text-sm">
              Awarded to the most visionary, technically rigorous, and impeccably executed project in each official track.
            </p>
          </div>

          {/* Runner Up Card */}
          <div
            className={`bounty-card group relative rounded-3xl border border-[#789B63]/25 bg-gradient-to-b from-[#19231C]/40 via-[#101510]/90 to-[#101510] p-8 text-center shadow-[0_4px_25px_rgba(0,0,0,0.4)] hover:border-[#789B63]/50 hover:shadow-[0_0_30px_rgba(120,155,99,0.15)] transition-all duration-700 transform ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"
            }`}
            style={{ transitionDelay: "300ms" }}
          >
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl border border-[#789B63]/30 bg-[#101510]/80 flex items-center justify-center shadow-[0_0_15px_rgba(120,155,99,0.15)] group-hover:scale-110 transition-transform">
              <Award className="w-7 h-7 text-[#C3D5A4]" />
            </div>
            <h4 className="text-3xl sm:text-4xl font-black font-mono text-[#F0EEE6] mb-2">
              ₹5,000 <span className="text-[#C3D5A4]">BOUNTY</span>
            </h4>
            <p className="font-mono text-xs uppercase tracking-widest text-[#C3D5A4] font-semibold mb-3">
              Runner Up — Each Domain
            </p>
            <p className="text-[#C5C7BD] text-xs sm:text-sm">
              Honoring outstanding architecture, innovative edge cases, and high-impact problem solving.
            </p>
          </div>
        </div>

        {/* Total Bounty Callout Banner */}
        <div
          id="about-banner"
          className={`relative rounded-2xl border border-[#789B63]/35 bg-gradient-to-r from-[#19231C]/80 via-[#101510] to-[#19231C]/80 p-6 text-center shadow-[0_0_30px_rgba(0,0,0,0.6)] flex flex-col sm:flex-row items-center justify-around gap-4 transition-all duration-700 transform will-change-transform ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"
          }`}
          style={{ transitionDelay: "450ms" }}
        >
          <div className="flex items-center gap-3">
            <Zap className="w-6 h-6 text-[#A8C58B] animate-pulse" />
            <div className="text-left">
              <span className="text-[10px] font-mono tracking-[0.25em] uppercase text-[#858B80] block">
                CUMULATIVE REWARD POOL
              </span>
              <span className="text-2xl sm:text-3xl font-black font-mono text-[#F0EEE6]">
                TOTAL: <span className="text-[#A8C58B]">₹60,000+</span>
              </span>
            </div>
          </div>

          <div className="text-xs font-mono text-[#C5C7BD] max-w-sm text-center sm:text-right">
            Plus exclusive partner bounties, sponsored API credits, mentorship access, and developer swags.
          </div>
        </div>
      </div>
    </section>
  );
}
