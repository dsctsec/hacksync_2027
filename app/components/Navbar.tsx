"use client";

import { useState, useEffect } from "react";
import { Menu, X, ArrowUpRight, Film } from "lucide-react";

const NAV_LINKS = [
  { name: "Home", href: "#home" },
  { name: "About", href: "#about" },
  { name: "Domains", href: "#domains" },
  { name: "Timeline", href: "#timeline" },
  { name: "Sponsors", href: "#sponsors" },
  { name: "FAQ", href: "#faq" },
  { name: "Stats", href: "#stats" },
  { name: "Gallery", href: "#gallery" },
];

export default function Navbar() {
  const [activeSection, setActiveSection] = useState("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);

      // Track active section
      const sections = NAV_LINKS.map((link) => link.href.substring(1));
      const scrollPos = window.scrollY + 250;

      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i]);
        if (el && el.offsetTop <= scrollPos) {
          setActiveSection(sections[i]);
          break;
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handlePlayIntro = () => {
    setMobileMenuOpen(false);
    window.dispatchEvent(new CustomEvent("hacksync-play-intro"));
  };

  return (
    <>
      <header
        className={`${activeSection !== "home" && activeSection !== "domains" ? "hs-editorialNav" : ""} fixed z-50 top-4 left-1/2 -translate-x-1/2 w-[95%] max-w-6xl rounded-full transition-all duration-300 bg-transparent ${
          isScrolled
            ? "border border-emerald-500/30 py-2 px-4 md:px-6"
            : "border border-emerald-900/30 py-2.5 px-4 md:px-6"
        }`}
      >
        <div className="flex items-center justify-between">
          {/* Brand Logo */}
          <a
            href="#home"
            className="flex items-center gap-2.5 group cursor-pointer"
          >
            <div className="relative w-8 h-8 rounded-full border border-emerald-500/40 bg-transparent flex items-center justify-center shadow-[0_0_12px_rgba(0,255,156,0.25)] group-hover:scale-105 group-hover:border-emerald-400 transition-all duration-300 overflow-hidden">
              <span className="text-xs font-mono font-extrabold text-[#00ff9c] tracking-tighter">
                HS
              </span>
              <div className="absolute inset-0 bg-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="flex items-center gap-1 font-mono text-lg font-bold tracking-wider">
              <span className="text-white group-hover:text-emerald-300 transition-colors">
                HackSync
              </span>
              <span className="text-[#00ff9c] drop-shadow-[0_0_8px_rgba(0,255,156,0.6)]">
                II
              </span>
            </div>
          </a>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-1 bg-transparent border border-emerald-950/40 rounded-full px-2 py-1">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.href.substring(1);
              return (
                <a
                  key={link.name}
                  href={link.href}
                  className={`relative px-3.5 py-1.5 rounded-full text-xs font-mono uppercase tracking-widest transition-all duration-300 ${
                    isActive
                      ? "text-[#00ff9c] font-semibold bg-emerald-950/50 border border-emerald-500/30 shadow-[0_0_12px_rgba(0,255,156,0.25)]"
                      : "text-zinc-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {link.name}
                </a>
              );
            })}
          </nav>

          {/* Right Action: Intro Replay & Devfolio Apply */}
          <div className="hidden sm:flex items-center gap-2.5">
            <button
              type="button"
              onClick={handlePlayIntro}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/20 bg-transparent hover:border-emerald-500/40 hover:bg-emerald-950/30 text-zinc-300 hover:text-[#00ff9c] text-xs font-mono uppercase tracking-wider transition-all duration-300 shadow-sm"
              title="Play Marvel Cinematic Intro"
            >
              <Film className="w-3.5 h-3.5 text-[#00ff9c]" />
              <span>Intro</span>
            </button>

            <a
              href="https://apply.devfolio.co"
              target="_blank"
              rel="noopener noreferrer"
              className="group relative inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-mono font-medium tracking-wider uppercase text-black bg-gradient-to-r from-[#00ff9c] to-emerald-400 hover:from-emerald-300 hover:to-[#00ff9c] shadow-[0_0_20px_rgba(0,255,156,0.4)] transition-all duration-300 hover:scale-105 active:scale-95"
            >
              <span>Apply</span>
              <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden relative p-2 rounded-full border border-emerald-900/50 bg-transparent text-zinc-300 hover:text-[#00ff9c] hover:border-emerald-500/50 transition-colors"
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5 text-[#00ff9c]" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      <div
        id="mobile-navigation"
        inert={!mobileMenuOpen}
        className={`${activeSection !== "home" && activeSection !== "domains" ? "hs-editorialDrawer" : ""} fixed inset-x-4 top-20 z-40 rounded-3xl border border-emerald-900/50 bg-black/95 backdrop-blur-2xl p-6 shadow-[0_0_40px_rgba(0,255,156,0.15)] transition-all duration-300 lg:hidden ${
          mobileMenuOpen
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 -translate-y-4 pointer-events-none"
        }`}
      >
        <div className="flex flex-col gap-2">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.href.substring(1);
            return (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-mono uppercase tracking-wider transition-all ${
                  isActive
                    ? "bg-emerald-950/40 text-[#00ff9c] border border-emerald-500/30"
                    : "text-zinc-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span>{link.name}</span>
                {isActive && (
                  <span className="w-2 h-2 rounded-full bg-[#00ff9c] shadow-[0_0_8px_#00ff9c]" />
                )}
              </a>
            );
          })}

          <div className="pt-4 mt-2 border-t border-emerald-900/30">
            <a
              href="https://apply.devfolio.co"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl font-mono text-xs uppercase tracking-widest font-semibold text-black bg-[#00ff9c] shadow-[0_0_20px_rgba(0,255,156,0.3)]"
            >
              <span>Apply with Devfolio</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
