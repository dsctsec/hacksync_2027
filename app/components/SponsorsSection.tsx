"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Handshake, ArrowUpRight, Mail, Copy, Check, Sparkles } from "lucide-react";
import {
  SPONSORS,
  SPONSOR_CONTACT_EMAIL,
  type SponsorItem,
} from "@/app/data/sponsors";

function handleSpotlightMove(e: PointerEvent<HTMLAnchorElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
}

function SponsorCard({
  sponsor,
  featured,
}: {
  sponsor: SponsorItem;
  featured: boolean;
}) {
  return (
    <a
      href={sponsor.url}
      target="_blank"
      rel="noopener noreferrer"
      onPointerMove={handleSpotlightMove}
      className={`group relative rounded-2xl border backdrop-blur-xl transition-all duration-300 overflow-hidden flex flex-col justify-between ${
        featured
          ? "border-[#B99A60]/35 bg-gradient-to-br from-[#19231C]/75 via-[#101510]/90 to-[#080A09]/95 p-7 sm:p-8 shadow-[0_12px_40px_rgba(0,0,0,0.55)] hover:border-[#D4BE8A]/70 hover:shadow-[0_12px_42px_rgba(185,154,96,0.16)]"
          : "w-full sm:w-[calc(50%-0.625rem)] lg:w-[calc(33.333%-0.834rem)] border-[#789B63]/22 bg-[#101510]/75 p-6 shadow-[0_8px_30px_rgba(0,0,0,0.45)] hover:border-[#A8C58B]/55 hover:bg-[#19231C]/75 hover:shadow-[0_12px_36px_rgba(120,155,99,0.14)]"
      }`}
    >
      {/* Top metallic hairline accent */}
      <div
        className="pointer-events-none absolute top-0 inset-x-0 h-px opacity-75 group-hover:opacity-100 transition-opacity"
        style={{
          background: `linear-gradient(90deg, transparent, ${sponsor.accent}, transparent)`,
        }}
      />

      {/* Cursor-tracking spotlight */}
      <div
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background: `radial-gradient(320px circle at var(--mx, 50%) var(--my, 50%), ${sponsor.accent}1A, transparent 65%)`,
        }}
      />

      {/* Subtle corner HUD brackets on featured cards */}
      {featured && (
        <>
          <span className="pointer-events-none absolute top-2.5 left-2.5 h-3 w-3 border-t border-l border-[#B99A60]/45" />
          <span className="pointer-events-none absolute bottom-2.5 right-2.5 h-3 w-3 border-b border-r border-[#B99A60]/45" />
        </>
      )}

      <div className="relative z-10">
        {/* Top Row: Monogram Emblem + Category + External Arrow */}
        <div className="flex items-start justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <div
              className={`rounded-xl border flex items-center justify-center font-mono font-black tracking-tight transition-transform duration-300 group-hover:scale-105 ${
                featured
                  ? "w-12 h-12 text-base border-[#B99A60]/45 bg-[#B99A60]/10 text-[#D4BE8A]"
                  : "w-10 h-10 text-xs border-[#789B63]/35 bg-[#19231C]/80 text-[#A8C58B]"
              }`}
            >
              {sponsor.monogram}
            </div>

            <div>
              <span
                className={`inline-block text-[10px] font-mono px-2.5 py-0.5 rounded-full border tracking-widest uppercase ${
                  featured
                    ? "border-[#B99A60]/35 bg-[#B99A60]/10 text-[#D4BE8A]"
                    : "border-[#789B63]/30 bg-[#19231C]/70 text-[#A8C58B]"
                }`}
              >
                {sponsor.category}
              </span>
            </div>
          </div>

          <span className="w-8 h-8 rounded-full border border-[#789B63]/20 bg-[#080A09]/50 flex items-center justify-center text-[#858B80] group-hover:border-[#A8C58B]/50 group-hover:text-[#F0EEE6] transition-colors">
            <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>

        <h3
          className={`font-display uppercase tracking-tight text-[#F0EEE6] transition-colors mb-1 ${
            featured
              ? "text-3xl sm:text-4xl font-black group-hover:text-[#D4BE8A]"
              : "text-2xl font-extrabold group-hover:text-[#C3D5A4]"
          }`}
        >
          {sponsor.name}
        </h3>

        <p
          className={`font-mono text-[11px] uppercase tracking-wider font-semibold mb-3 ${
            featured ? "text-[#B99A60]" : "text-[#A8C58B]"
          }`}
        >
          {sponsor.tier}
        </p>

        <p className="font-sans text-xs sm:text-sm text-[#C5C7BD] leading-relaxed font-light">
          {sponsor.description}
        </p>
      </div>
    </a>
  );
}

export default function SponsorsSection() {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const featuredSponsors = SPONSORS.filter((s) => s.level === "featured");
  const ecosystemSponsors = SPONSORS.filter((s) => s.level === "ecosystem");

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SPONSOR_CONTACT_EMAIL);
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${SPONSOR_CONTACT_EMAIL}`;
    }
  };

  return (
    <section
      id="sponsors"
      className="relative w-full py-24 sm:py-32 px-4 sm:px-6 lg:px-8 bg-transparent overflow-hidden"
    >
      {/* Subtle radial atmospheric glow */}
      <div className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 w-[700px] h-[420px] bg-[radial-gradient(ellipse_at_center,rgba(185,154,96,0.06)_0%,rgba(120,155,99,0.05)_45%,transparent_75%)] blur-3xl -z-10" />

      <div className="max-w-6xl mx-auto">
        {/* Header */}
<<<<<<< Updated upstream
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#789B63]/30 bg-[#101510]/92 mb-4 shadow-[0_0_15px_rgba(120,155,99,0.15)]">
=======
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#789B63]/30 bg-[#101510]/80 backdrop-blur-md mb-4 shadow-[0_0_15px_rgba(120,155,99,0.15)]">
>>>>>>> Stashed changes
            <Handshake className="w-3.5 h-3.5 text-[#A8C58B]" />
            <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#A8C58B]">
              STRATEGIC ALLIANCES
            </span>
          </div>

          <h2 className="font-display text-4xl sm:text-6xl lg:text-7xl font-black uppercase tracking-tight text-[#F0EEE6] mb-4">
            PREVIOUS &amp; CURRENT{" "}
            <span className="bg-gradient-to-r from-[#D4BE8A] via-[#C3D5A4] to-[#789B63] bg-clip-text text-transparent">
              PARTNERS
            </span>
          </h2>

          <div className="w-24 h-1 bg-gradient-to-r from-transparent via-[#B99A60]/70 to-transparent mx-auto rounded-full shadow-[0_0_10px_rgba(185,154,96,0.3)]" />

          <p className="mt-4 text-xs sm:text-sm font-mono text-[#C5C7BD] uppercase tracking-widest max-w-lg mx-auto">
            Powering the HackSync Innovation Engine Across the Multiverse
          </p>
        </div>

<<<<<<< Updated upstream
        {/* Sponsor Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {SPONSORS.map((sponsor) => (
            <a
              key={sponsor.name}
              href={sponsor.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative rounded-3xl border border-[#789B63]/20 bg-[#101510]/92 p-7 shadow-[0_8px_32px_rgba(0,0,0,0.4)] hover:border-[#A8C58B]/50 hover:bg-[#19231C]/92 hover:shadow-[0_12px_40px_rgba(120,155,99,0.12)] transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full border border-[#789B63]/30 bg-[#19231C]/70 text-[#A8C58B] tracking-widest uppercase">
                    {sponsor.category}
                  </span>
                  <ExternalLink className="w-4 h-4 text-[#858B80] group-hover:text-[#A8C58B] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </div>
=======
        {/* Tier 1: Featured Title & Track Partners */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Sparkles className="w-3.5 h-3.5 text-[#D4BE8A]" />
            <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#D4BE8A]">
              Title &amp; Flagship Alliances
            </span>
            <div className="h-px flex-1 bg-gradient-to-r from-[#B99A60]/35 to-transparent" />
          </div>
>>>>>>> Stashed changes

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {featuredSponsors.map((sponsor) => (
              <SponsorCard key={sponsor.id} sponsor={sponsor} featured />
            ))}
          </div>
        </div>

        {/* Edge-Faded Alliance Marquee Ticker */}
        <div
          aria-hidden="true"
          className="relative my-10 overflow-hidden py-3 border-y border-[#789B63]/15 bg-[#101510]/40 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]"
        >
          <div className="animate-marquee items-center gap-10 pr-10">
            {[...SPONSORS, ...SPONSORS].map((sponsor, idx) => (
              <div
                key={`${sponsor.id}-${idx}`}
                className="flex items-center gap-3 shrink-0 font-mono text-xs uppercase tracking-[0.22em] text-[#858B80]"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#789B63]/70" />
                <span className="text-[#C5C7BD] font-semibold">{sponsor.name}</span>
                <span className="text-[10px] text-[#789B63]/80">
                  [{sponsor.category}]
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Tier 2: Ecosystem & Community Partners (centered flex-wrap eliminates orphan gaps) */}
        <div className="mb-16">
          <div className="flex items-center gap-3 mb-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#A8C58B]">
              Ecosystem &amp; Community Network
            </span>
            <div className="h-px flex-1 bg-gradient-to-r from-[#789B63]/30 to-transparent" />
          </div>

          <div className="flex flex-wrap justify-center gap-5">
            {ecosystemSponsors.map((sponsor) => (
              <SponsorCard key={sponsor.id} sponsor={sponsor} featured={false} />
            ))}
          </div>
        </div>

        {/* Sponsorship CTA Box */}
        <div className="relative rounded-2xl border border-[#B99A60]/35 bg-gradient-to-r from-[#19231C]/80 via-[#101510]/95 to-[#19231C]/80 p-7 sm:p-10 shadow-[0_12px_40px_rgba(0,0,0,0.6)] flex flex-col lg:flex-row items-center justify-between gap-6 overflow-hidden">
          <span className="pointer-events-none absolute top-2.5 left-2.5 h-3 w-3 border-t border-l border-[#B99A60]/45" />
          <span className="pointer-events-none absolute bottom-2.5 right-2.5 h-3 w-3 border-b border-r border-[#B99A60]/45" />

          <div className="text-center lg:text-left">
            <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#D4BE8A] block mb-1.5">
              BACK THE NEXT WAVE OF BUILDERS
            </span>
            <h4 className="font-display text-2xl sm:text-3xl uppercase tracking-wide font-black text-[#F0EEE6] mb-2">
              Interested in Sponsoring HackSync 2.0?
            </h4>
            <p className="font-sans text-[#C5C7BD] text-xs sm:text-sm font-light max-w-xl">
              Connect with 500+ pre-vetted engineers, launch API challenges, hire top
              tech talent, and elevate your brand presence.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[#789B63]/40 bg-[#080A09]/70 hover:border-[#A8C58B] font-mono text-xs uppercase tracking-wider text-[#F0EEE6] transition-all cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#A8C58B]" />
                  <span className="text-[#A8C58B]">Copied Email</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-[#858B80]" />
                  <span>{SPONSOR_CONTACT_EMAIL}</span>
                </>
              )}
            </button>

            <a
              href={`mailto:${SPONSOR_CONTACT_EMAIL}`}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-mono text-xs uppercase tracking-wider font-bold text-[#080A09] bg-[#D4BE8A] hover:bg-[#A8C58B] shadow-[0_0_25px_rgba(212,190,138,0.28)] transition-all hover:scale-105 active:scale-95 whitespace-nowrap"
            >
              <Mail className="w-4 h-4 text-[#080A09]" />
              <span>Partner With Us</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
