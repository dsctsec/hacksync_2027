"use client";

import { useRef, useEffect, useState } from "react";
import { Terminal, Cpu, Blocks, Compass, ArrowRight, Layers } from "lucide-react";

const DOMAINS = [
  {
    id: "web-app",
    title: "WEB / APP",
    codename: "CODING OUTLAWS OF THE WILD STACK",
    icon: Terminal,
    description:
      "Architect resilient full-stack applications, distributed microservices, ultra-responsive interfaces, and real-time collaborative edge systems.",
    tags: ["Next.js", "WebSockets", "Edge Compute", "GraphQL", "Cloud Native"],
    bounty: "₹15,000 + ₹5,000",
  },
  {
    id: "ai-ml",
    title: "AI / ML",
    codename: "TAMING THINKING MACHINES",
    icon: Cpu,
    description:
      "Unleash autonomous AI agents, multimodal transformers, predictive modeling, neuro-symbolic logic, and computer vision systems.",
    tags: ["PyTorch", "LLM Orchestration", "Transformers", "Agent Swarms", "Computer Vision"],
    bounty: "₹15,000 + ₹5,000",
  },
  {
    id: "blockchain",
    title: "BLOCKCHAIN",
    codename: "WRANGLING WILD LEDGERS",
    icon: Blocks,
    description:
      "Engineer verifiable decentralized protocols, zero-knowledge proofs, smart contract security, cross-chain bridges, and DeFi architectures.",
    tags: ["Solidity", "Rust", "ZK-SNARKs", "EVM Rollups", "DeFi"],
    bounty: "₹15,000 + ₹5,000",
  },
  {
    id: "open-innovation",
    title: "OPEN INNOVATION",
    codename: "FORGING THE UNCHARTED",
    icon: Compass,
    description:
      "Tackle unconventional frontiers including IoT embedded firmware, offensive/defensive cybersecurity, healthcare breakthroughs, and hardware moonshots.",
    tags: ["Embedded C++", "IoT Mesh", "Cyber Defense", "FinTech", "Moonshots"],
    bounty: "₹15,000 + ₹5,000",
  },
];

export default function DomainsSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1, rootMargin: "60px" }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="domains"
      ref={containerRef}
      className="relative w-full py-24 sm:py-32 px-4 sm:px-6 lg:px-8 bg-transparent overflow-hidden"
    >
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-emerald-900/60 bg-emerald-950/20 backdrop-blur-md mb-4 shadow-[0_0_15px_rgba(0,255,156,0.1)]">
            <Layers className="w-3.5 h-3.5 text-[#00ff9c]" />
            <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#00ff9c]">
              ARENAS OF ENGAGEMENT
            </span>
          </div>

          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-white mb-4">
            DOMAINS & <span className="bg-gradient-to-r from-[#00ff9c] to-emerald-400 bg-clip-text text-transparent">TRACKS</span>
          </h2>

          <div className="w-24 h-1 bg-gradient-to-r from-transparent via-[#00ff9c] to-transparent mx-auto rounded-full shadow-[0_0_10px_#00ff9c]" />

          <p className="mt-4 text-xs sm:text-sm font-mono text-zinc-400 uppercase tracking-widest max-w-lg mx-auto">
            Choose your battleground and conquer the digital frontier
          </p>
        </div>

        {/* 4 Track Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {DOMAINS.map((domain, index) => {
            const Icon = domain.icon;
            return (
              <div
                key={domain.id}
                style={{ transitionDelay: `${index * 120}ms` }}
                className={`domain-card group relative rounded-3xl border border-emerald-500/20 bg-zinc-950/75 backdrop-blur-xl p-8 sm:p-10 shadow-[0_0_30px_rgba(0,255,156,0.06)] hover:border-emerald-500/60 hover:shadow-[0_0_40px_rgba(0,255,156,0.2)] transition-all duration-700 transform flex flex-col justify-between overflow-hidden ${
                  isVisible
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-12"
                }`}
              >
                {/* Top subtle glow */}
                <div className="absolute top-0 right-0 w-36 h-36 bg-[radial-gradient(circle_at_top_right,rgba(0,255,156,0.15)_0%,transparent_70%)] pointer-events-none" />

                <div>
                  {/* Top Bar: Icon + Index */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-14 h-14 rounded-2xl border border-emerald-500/30 bg-emerald-950/40 flex items-center justify-center shadow-[0_0_15px_rgba(0,255,156,0.2)] group-hover:scale-110 group-hover:border-emerald-400 transition-all duration-300">
                      <Icon className="w-7 h-7 text-[#00ff9c]" />
                    </div>
                    <span className="font-mono text-xs font-semibold tracking-widest text-emerald-500/70 border border-emerald-900/40 rounded-full px-3 py-1 bg-black/40">
                      TRACK // 0{index + 1}
                    </span>
                  </div>

                  {/* Title & Codename */}
                  <h3 className="text-2xl sm:text-3xl font-black font-mono tracking-tight text-white mb-2 group-hover:text-emerald-300 transition-colors">
                    {domain.title}
                  </h3>

                  <div className="font-mono text-[11px] sm:text-xs tracking-wider uppercase text-[#00ff9c] font-medium mb-4 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00ff9c]" />
                    <span>FOR CRIMES OF: {domain.codename}</span>
                  </div>

                  {/* Description */}
                  <p className="text-zinc-400 text-sm leading-relaxed mb-6 font-light">
                    {domain.description}
                  </p>

                  {/* Tech Tags */}
                  <div className="flex flex-wrap gap-2 mb-8">
                    {domain.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[11px] font-mono px-2.5 py-1 rounded-md border border-emerald-950/60 bg-black/50 text-zinc-300 group-hover:border-emerald-900/60 transition-colors"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Card Footer: Bounty & Action */}
                <div className="pt-4 border-t border-emerald-900/30 flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                      DOMAIN BOUNTY
                    </span>
                    <span className="font-mono text-sm font-bold text-white group-hover:text-[#00ff9c] transition-colors">
                      {domain.bounty}
                    </span>
                  </div>

                  <a
                    href="https://apply.devfolio.co"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#00ff9c] group-hover:translate-x-1 transition-transform"
                  >
                    <span>Deploy</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
