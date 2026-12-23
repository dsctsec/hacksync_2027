"use client";

import { Trophy, Award, Zap, Code, Shield } from "lucide-react";

export default function AboutSection() {
  return (
    <section
      id="about"
      className="relative w-full py-24 sm:py-32 px-4 sm:px-6 lg:px-8 bg-transparent overflow-hidden"
    >
      {/* Background ambient reactor glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[620px] bg-[radial-gradient(circle_at_center,rgba(120,155,99,0.08)_0%,transparent_70%)] pointer-events-none -z-10 blur-3xl" />

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Section Header */}
        <div id="about-header" className="text-center mb-14 will-change-transform">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#789B63]/30 bg-[#101510]/70 backdrop-blur-md mb-4 shadow-[0_0_15px_rgba(120,155,99,0.12)]">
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

        {/* Central Directive Card */}
        <div
          id="about-directive"
          className="relative rounded-3xl border border-[#789B63]/25 bg-[#101510]/92 p-8 sm:p-12 shadow-[0_4px_35px_rgba(0,0,0,0.5)] mb-12 overflow-hidden transition-all duration-700 transform will-change-transform opacity-100 translate-y-0"
        >
          {/* Subtle circuit line decoration */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-[#789B63]/10 via-transparent to-transparent pointer-events-none" />

          <div className="max-w-3xl mx-auto text-center">
            <span className="font-mono text-xs uppercase tracking-[0.3em] text-[#A8C58B]/90 block mb-2">
              GDG-TSEC 2027 INITIATIVE · 3RD EDITION
            </span>

            <h3 className="font-display text-3xl sm:text-5xl font-black uppercase tracking-tight leading-[0.98] text-[#F0EEE6] mb-5">
              Masters of Code Conquer the{" "}
              <span className="text-[#A8C58B]">Doomsday.</span>
            </h3>

            <p className="font-sans text-[#C5C7BD] text-sm sm:text-base leading-relaxed font-light mb-8 max-w-2xl mx-auto">
              HackSync (3rd Edition) is a 24-hour hybrid hackathon hosted by{" "}
              <strong className="text-[#F0EEE6] font-medium">GDG TSEC</strong> at
              Thadomal Shahani Engineering College, Bandra, Mumbai. Open to all
              Engineering Students in teams of 3–4, builders innovate across Web,
              AI/ML, and Blockchain—from the 24-hour online round to the top 15
              offline finale.
            </p>

            <div className="inline-flex items-center gap-3 px-5 py-2 rounded-xl border border-[#789B63]/30 bg-[#080A09]/70 font-mono text-xs sm:text-sm text-[#C5C7BD]">
              <Code className="w-4 h-4 text-[#A8C58B]" />
              <span>24 Hours Hybrid Hackathon • 20th – 22nd January 2027</span>
            </div>
          </div>
        </div>

        {/* Bounty Prize Pool Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {/* Winner Card */}
          <div className="bounty-card group relative rounded-3xl border border-[#789B63]/30 bg-gradient-to-b from-[#19231C]/60 via-[#101510]/90 to-[#101510] p-8 text-center shadow-[0_4px_30px_rgba(0,0,0,0.5)] hover:border-[#A8C58B]/60 hover:shadow-[0_0_35px_rgba(120,155,99,0.2)] transition-all duration-700 transform opacity-100 translate-y-0">
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl border border-[#789B63]/40 bg-[#19231C]/80 flex items-center justify-center shadow-[0_0_20px_rgba(120,155,99,0.2)] group-hover:scale-110 transition-transform">
              <Trophy className="w-7 h-7 text-[#A8C58B]" />
            </div>
            <h4 className="text-2xl sm:text-3xl font-black font-mono text-[#F0EEE6] mb-2">
              TO BE <span className="text-[#A8C58B]">ANNOUNCED</span>
            </h4>
            <p className="font-mono text-xs uppercase tracking-widest text-[#A8C58B] font-semibold mb-3">
              Winner — Each Domain
            </p>
            <p className="text-[#C5C7BD] text-xs sm:text-sm">
              Awarded to the most visionary, technically rigorous, and impeccably executed project in each official track.
            </p>
          </div>

          {/* Runner Up Card */}
          <div className="bounty-card group relative rounded-3xl border border-[#789B63]/25 bg-gradient-to-b from-[#19231C]/40 via-[#101510]/90 to-[#101510] p-8 text-center shadow-[0_4px_25px_rgba(0,0,0,0.4)] hover:border-[#789B63]/50 hover:shadow-[0_0_30px_rgba(120,155,99,0.15)] transition-all duration-700 transform opacity-100 translate-y-0">
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl border border-[#789B63]/30 bg-[#101510]/80 flex items-center justify-center shadow-[0_0_15px_rgba(120,155,99,0.15)] group-hover:scale-110 transition-transform">
              <Award className="w-7 h-7 text-[#C3D5A4]" />
            </div>
            <h4 className="text-2xl sm:text-3xl font-black font-mono text-[#F0EEE6] mb-2">
              TO BE <span className="text-[#C3D5A4]">ANNOUNCED</span>
            </h4>
            <p className="font-mono text-xs uppercase tracking-widest text-[#C3D5A4] font-semibold mb-3">
              Runner Up — Each Domain
            </p>
            <p className="text-[#C5C7BD] text-xs sm:text-sm">
              Honoring outstanding architecture, innovative edge cases, and high-impact problem solving.
            </p>
          </div>
        </div>

        {/* Full-Width Cumulative Reward Pool Banner */}
        <div
          id="about-banner"
          className="relative rounded-2xl border border-[#789B63]/35 bg-gradient-to-r from-[#19231C]/80 via-[#101510] to-[#19231C]/80 p-6 text-center shadow-[0_0_30px_rgba(0,0,0,0.6)] flex flex-col sm:flex-row items-center justify-around gap-4 transition-all duration-700 transform will-change-transform opacity-100 translate-y-0"
        >
          <div className="flex items-center gap-3">
            <Zap className="w-6 h-6 text-[#A8C58B] animate-pulse" />
            <div className="text-left">
              <span className="text-[10px] font-mono tracking-[0.25em] uppercase text-[#B99A60] block">
                PRIZE POOL
              </span>
              <span className="text-2xl sm:text-3xl font-black font-mono text-[#F0EEE6]">
                TO BE <span className="text-[#D4BE8A]">ANNOUNCED</span>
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
