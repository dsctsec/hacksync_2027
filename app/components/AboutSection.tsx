"use client";

import { useRef, useEffect, useState } from "react";
import { Trophy, Award, Zap, Code, Shield } from "lucide-react";

export default function AboutSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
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

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (videoRef.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            videoRef.current.play().catch(() => {});
          }
        } else {
          // Pause when completely offscreen to preserve GPU & battery
          if (videoRef.current) {
            videoRef.current.pause();
          }
        }
      },
      { threshold: 0.05, rootMargin: "250px" }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative w-full py-24 sm:py-32 px-4 sm:px-6 lg:px-8 bg-transparent overflow-hidden"
    >
      {/* 
        Full-Bleed Cinematic Background Video (doom_edit.mp4)
        Covers the complete rendered width and height of the About section.
      */}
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
          4. Subtle emerald atmospheric wash matching site aesthetic
        */}
        <div className="absolute inset-0 bg-black/70 backdrop-brightness-75" />
        <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-black" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_25%,rgba(0,0,0,0.85)_80%,#000000_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(0,255,156,0.08)_0%,transparent_70%)] mix-blend-screen" />
      </div>

      {/* Background ambient reactor glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[radial-gradient(circle_at_center,rgba(0,255,156,0.08)_0%,transparent_70%)] pointer-events-none -z-10 blur-3xl" />

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-emerald-900/60 bg-emerald-950/20 backdrop-blur-md mb-4 shadow-[0_0_15px_rgba(0,255,156,0.1)]">
            <Shield className="w-3.5 h-3.5 text-[#00ff9c]" />
            <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#00ff9c]">
              OPERATION BRIEFING
            </span>
          </div>

          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-white mb-4">
            ABOUT <span className="bg-gradient-to-r from-[#00ff9c] to-emerald-400 bg-clip-text text-transparent">HACKSYNC</span>
          </h2>

          <div className="w-24 h-1 bg-gradient-to-r from-transparent via-[#00ff9c] to-transparent mx-auto rounded-full shadow-[0_0_10px_#00ff9c]" />
        </div>

        {/* Central Directive Card */}
        <div
          className={`relative rounded-3xl border border-emerald-500/20 bg-zinc-950/75 backdrop-blur-xl p-8 sm:p-12 shadow-[0_0_40px_rgba(0,255,156,0.08)] mb-12 overflow-hidden transition-all duration-700 transform ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          {/* Subtle circuit line decoration */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-emerald-500/10 via-transparent to-transparent pointer-events-none" />

          <div className="max-w-3xl mx-auto text-center">
            <span className="font-mono text-xs uppercase tracking-[0.3em] text-[#00ff9c]/80 block mb-2">
              GDG-TSEC 2026 INITIATIVE
            </span>

            <h3 className="text-2xl sm:text-4xl font-extrabold uppercase tracking-wide text-white mb-6">
              Masters of Code Conquer the Doomsday.
            </h3>

            <p className="text-zinc-400 text-sm sm:text-base leading-relaxed mb-6 font-light">
              HackSync 2.0 is an elite 24-hour hackathon hosted by{" "}
              <strong className="text-white font-medium">GDG TSEC</strong> at Thadomal
              Shahani Engineering College, Bandra, Mumbai. We challenge daring developers,
              designers, and engineers to forge innovative solutions across AI, Web3,
              and Distributed Systems under the supreme dominion of technology.
            </p>

            <div className="inline-flex items-center gap-3 px-5 py-2 rounded-xl border border-emerald-900/60 bg-black/60 font-mono text-xs sm:text-sm text-emerald-300">
              <Code className="w-4 h-4 text-[#00ff9c]" />
              <span>24 Hours Intensive Hackathon • 14th – 16th January 2026</span>
            </div>
          </div>
        </div>

        {/* Bounty Prize Pool Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {/* Winner Card */}
          <div
            className={`bounty-card group relative rounded-3xl border border-emerald-500/30 bg-gradient-to-b from-emerald-950/30 via-zinc-950/80 to-zinc-950 p-8 text-center shadow-[0_0_30px_rgba(0,255,156,0.12)] hover:border-emerald-400 hover:shadow-[0_0_45px_rgba(0,255,156,0.25)] transition-all duration-700 transform ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"
            }`}
            style={{ transitionDelay: "150ms" }}
          >
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl border border-emerald-500/40 bg-emerald-950/50 flex items-center justify-center shadow-[0_0_20px_rgba(0,255,156,0.3)] group-hover:scale-110 transition-transform">
              <Trophy className="w-7 h-7 text-[#00ff9c]" />
            </div>
            <h4 className="text-3xl sm:text-4xl font-black font-mono text-white mb-2">
              ₹15,000 <span className="text-[#00ff9c]">BOUNTY</span>
            </h4>
            <p className="font-mono text-xs uppercase tracking-widest text-emerald-400 font-semibold mb-3">
              Winner — Each Domain
            </p>
            <p className="text-zinc-400 text-xs sm:text-sm">
              Awarded to the most visionary, technically rigorous, and impeccably executed project in each official track.
            </p>
          </div>

          {/* Runner Up Card */}
          <div
            className={`bounty-card group relative rounded-3xl border border-emerald-500/20 bg-gradient-to-b from-zinc-900/40 via-zinc-950/80 to-zinc-950 p-8 text-center shadow-[0_0_25px_rgba(0,255,156,0.08)] hover:border-emerald-500/50 hover:shadow-[0_0_35px_rgba(0,255,156,0.18)] transition-all duration-700 transform ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"
            }`}
            style={{ transitionDelay: "300ms" }}
          >
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl border border-emerald-500/30 bg-zinc-900/60 flex items-center justify-center shadow-[0_0_15px_rgba(0,255,156,0.15)] group-hover:scale-110 transition-transform">
              <Award className="w-7 h-7 text-emerald-400" />
            </div>
            <h4 className="text-3xl sm:text-4xl font-black font-mono text-white mb-2">
              ₹5,000 <span className="text-[#00ff9c]">BOUNTY</span>
            </h4>
            <p className="font-mono text-xs uppercase tracking-widest text-emerald-400 font-semibold mb-3">
              Runner Up — Each Domain
            </p>
            <p className="text-zinc-400 text-xs sm:text-sm">
              Honoring outstanding architecture, innovative edge cases, and high-impact problem solving.
            </p>
          </div>
        </div>

        {/* Total Bounty Callout Banner */}
        <div
          className={`relative rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-950/40 via-black to-emerald-950/40 p-6 text-center shadow-[0_0_30px_rgba(0,255,156,0.15)] flex flex-col sm:flex-row items-center justify-around gap-4 transition-all duration-700 transform ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"
          }`}
          style={{ transitionDelay: "450ms" }}
        >
          <div className="flex items-center gap-3">
            <Zap className="w-6 h-6 text-[#00ff9c] animate-pulse" />
            <div className="text-left">
              <span className="text-[10px] font-mono tracking-[0.25em] uppercase text-zinc-400 block">
                CUMULATIVE REWARD POOL
              </span>
              <span className="text-2xl sm:text-3xl font-black font-mono text-white">
                TOTAL: <span className="text-[#00ff9c]">₹60,000+</span>
              </span>
            </div>
          </div>

          <div className="text-xs font-mono text-zinc-400 max-w-sm text-center sm:text-right">
            Plus exclusive partner bounties, sponsored API credits, mentorship access, and developer swags.
          </div>
        </div>
      </div>
    </section>
  );
}
