"use client";

import { Handshake, ExternalLink, Mail } from "lucide-react";

interface Sponsor {
  name: string;
  tier: string;
  category: string;
  description: string;
  url: string;
}

const SPONSORS: Sponsor[] = [
  {
    name: "Devfolio",
    tier: "Title Platform Partner",
    category: "PLATFORM",
    description: "India's largest hackathon and developer application ecosystem.",
    url: "https://devfolio.co",
  },
  {
    name: "ETHIndia",
    tier: "Web3 Innovation Sponsor",
    category: "BLOCKCHAIN",
    description: "Asia's biggest Ethereum hackathon and decentralized developer community.",
    url: "https://ethindia.co",
  },
  {
    name: "TheDevArmy",
    tier: "Community Partner",
    category: "COMMUNITY",
    description: "Elite community of engineers, open-source contributors, and builders.",
    url: "https://thedevarmy.com",
  },
  {
    name: "InterviewBuddy",
    tier: "Career Evaluation Partner",
    category: "CAREER",
    description: "Mock technical interview prep platform with seasoned industry mentors.",
    url: "https://interviewbuddy.net",
  },
  {
    name: "Wolfram Language",
    tier: "Computational Technology",
    category: "COMPUTE",
    description: "World-class computation engine and mathematical modeling software.",
    url: "https://wolfram.com",
  },
  {
    name: "Fyre Gig",
    tier: "Gifting & Swag Partner",
    category: "SWAG",
    description: "Exclusive creator merchandising and hacker swags for winners.",
    url: "https://fyregig.com",
  },
  {
    name: "TC Global",
    tier: "Global Education Partner",
    category: "EDUCATION",
    description: "Empowering global higher education and international career pathways.",
    url: "https://tcglobal.com",
  },
];

export default function SponsorsSection() {
  return (
    <section
      id="sponsors"
      className="relative w-full py-24 sm:py-32 px-4 sm:px-6 lg:px-8 bg-transparent overflow-hidden"
    >
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#789B63]/30 bg-[#101510]/80 backdrop-blur-md mb-4 shadow-[0_0_15px_rgba(120,155,99,0.15)]">
            <Handshake className="w-3.5 h-3.5 text-[#A8C58B]" />
            <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#A8C58B]">
              STRATEGIC ALLIANCES
            </span>
          </div>

          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-[#F0EEE6] mb-4">
            PREVIOUS & CURRENT <span className="bg-gradient-to-r from-[#A8C58B] via-[#C3D5A4] to-[#789B63] bg-clip-text text-transparent">PARTNERS</span>
          </h2>

          <div className="w-24 h-1 bg-gradient-to-r from-transparent via-[#789B63]/60 to-transparent mx-auto rounded-full shadow-[0_0_10px_rgba(120,155,99,0.3)]" />

          <p className="mt-4 text-xs sm:text-sm font-mono text-[#C5C7BD] uppercase tracking-widest max-w-lg mx-auto">
            Powering the HackSync Innovation Engine Across the Multiverse
          </p>
        </div>

        {/* Sponsor Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {SPONSORS.map((sponsor) => (
            <a
              key={sponsor.name}
              href={sponsor.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative rounded-3xl border border-[#789B63]/20 bg-[#101510]/80 backdrop-blur-xl p-7 shadow-[0_8px_32px_rgba(0,0,0,0.4)] hover:border-[#A8C58B]/50 hover:bg-[#19231C]/80 hover:shadow-[0_12px_40px_rgba(120,155,99,0.12)] transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full border border-[#789B63]/30 bg-[#19231C]/70 text-[#A8C58B] tracking-widest uppercase">
                    {sponsor.category}
                  </span>
                  <ExternalLink className="w-4 h-4 text-[#858B80] group-hover:text-[#A8C58B] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </div>

                <h3 className="text-2xl font-black font-mono tracking-tight text-[#F0EEE6] group-hover:text-[#C3D5A4] transition-colors mb-1">
                  {sponsor.name}
                </h3>

                <p className="font-mono text-xs text-[#B99A60] uppercase tracking-wider font-semibold mb-3">
                  {sponsor.tier}
                </p>

                <p className="text-xs text-[#C5C7BD] leading-relaxed font-light">
                  {sponsor.description}
                </p>
              </div>

              <div className="pt-4 mt-6 border-t border-[#263329]/70 flex items-center justify-between text-xs font-mono text-[#858B80] group-hover:text-[#F0EEE6] transition-colors">
                <span>View Partner Network</span>
                <span className="text-[#A8C58B] group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </a>
          ))}
        </div>

        {/* Sponsorship CTA Box */}
        <div className="rounded-3xl border border-[#789B63]/30 bg-gradient-to-r from-[#19231C]/80 via-[#101510]/95 to-[#19231C]/80 p-8 sm:p-10 text-center shadow-[0_12px_40px_rgba(0,0,0,0.6)] flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="text-center sm:text-left">
            <h4 className="text-xl sm:text-2xl font-bold font-mono text-[#F0EEE6] mb-2">
              Interested in Sponsoring HackSync 2.0?
            </h4>
            <p className="text-[#C5C7BD] text-xs sm:text-sm font-light max-w-xl">
              Connect with 500+ pre-vetted engineers, launch API challenges, hire top tech talent, and elevate your brand presence.
            </p>
          </div>

          <a
            href="mailto:dsctsec@gmail.com"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-mono text-xs uppercase tracking-wider font-bold text-[#080A09] bg-[#F0EEE6] hover:bg-[#A8C58B] hover:text-[#080A09] shadow-[0_0_25px_rgba(168,197,139,0.3)] transition-all hover:scale-105 active:scale-95 whitespace-nowrap"
          >
            <Mail className="w-4 h-4 text-[#080A09]" />
            <span>Partner With Us</span>
          </a>
        </div>
      </div>
    </section>
  );
}
