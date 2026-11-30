"use client";

import { useState, useEffect, useCallback } from "react";
import { Menu, X, ArrowUpRight, Film } from "lucide-react";
import { useLenis } from "./SmoothScroll";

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
  const lenis = useLenis();

  const handleAnchorClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      if (!href.startsWith("#")) return;
      const target = document.getElementById(href.substring(1));
      if (!target) return;
      setMobileMenuOpen(false);
      if (lenis.scrollTo(target, { duration: 1.2 })) {
        e.preventDefault();
      }
    },
    [lenis]
  );

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);

      // Track active section using live bounding rect so pinned spacers are respected
      const sections = NAV_LINKS.map((link) => link.href.substring(1));
      const threshold = 250;

      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i]);
        if (el && el.getBoundingClientRect().top <= threshold) {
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
        className={`fixed z-50 top-4 left-1/2 -translate-x-1/2 w-[95%] max-w-6xl rounded-full transition-all duration-300 ${
          isScrolled
            ? "border border-[#789B63]/25 bg-[#080A09]/85 backdrop-blur-xl shadow-[0_4px_30px_rgba(0,0,0,0.6)] py-2 px-4 md:px-6"
            : "border border-[#789B63]/15 bg-transparent py-2.5 px-4 md:px-6"
        }`}
      >
        <div className="flex items-center justify-between">
          {/* Brand Logo */}
          <a
            href="#home"
            onClick={(e) => handleAnchorClick(e, "#home")}
            className="flex items-center gap-2.5 group cursor-pointer"
          >
            <div className="relative w-8 h-8 rounded-full border border-[#789B63]/35 bg-[#101510]/80 flex items-center justify-center shadow-[0_0_12px_rgba(120,155,99,0.18)] group-hover:scale-105 group-hover:border-[#A8C58B] transition-all duration-300 overflow-hidden">
              <span className="text-xs font-mono font-extrabold text-[#A8C58B] tracking-tighter">
                HS
              </span>
              <div className="absolute inset-0 bg-[#789B63]/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="flex items-center gap-1 font-mono text-lg font-bold tracking-wider">
              <span className="text-[#F0EEE6] group-hover:text-[#A8C58B] transition-colors">
                HackSync
              </span>
              <span className="text-[#A8C58B]">
                II
              </span>
            </div>
          </a>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-1 bg-[#101510]/60 border border-[#789B63]/15 rounded-full px-2 py-1 backdrop-blur-md">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.href.substring(1);
              return (
                <a
                  key={link.name}
                  href={link.href}
                  data-nav-home-active={
                    isActive && link.href === "#home" ? "true" : undefined
                  }
                  onClick={(e) => handleAnchorClick(e, link.href)}
                  className={`relative px-3.5 py-1.5 rounded-full text-xs font-mono uppercase tracking-widest transition-all duration-300 ${
                    isActive
                      ? "text-[#A8C58B] font-semibold bg-[#19231C]/80 border border-[#789B63]/30 shadow-[0_0_12px_rgba(120,155,99,0.2)]"
                      : "text-[#C5C7BD] hover:text-[#F0EEE6] hover:bg-white/5"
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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/15 bg-[#101510]/60 hover:border-[#789B63]/40 hover:bg-[#19231C]/50 text-[#C5C7BD] hover:text-[#F0EEE6] text-xs font-mono uppercase tracking-wider transition-all duration-300 shadow-sm"
              title="Play Marvel Cinematic Intro"
            >
              <Film className="w-3.5 h-3.5 text-[#A8C58B]" />
              <span>Intro</span>
            </button>

            <a
              href="https://apply.devfolio.co"
              target="_blank"
              rel="noopener noreferrer"
              className="group relative inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-mono font-medium tracking-wider uppercase text-[#080A09] bg-[#F0EEE6] hover:bg-[#A8C58B] shadow-[0_0_20px_rgba(168,197,139,0.25)] transition-all duration-300 hover:scale-105 active:scale-95"
            >
              <span>Apply</span>
              <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden relative p-2 rounded-full border border-[#789B63]/30 bg-[#101510]/80 text-[#C5C7BD] hover:text-[#F0EEE6] hover:border-[#A8C58B]/50 transition-colors"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5 text-[#A8C58B]" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      <div
        className={`fixed inset-x-4 top-20 z-40 rounded-3xl border border-[#789B63]/25 bg-[#080A09]/95 backdrop-blur-2xl p-6 shadow-[0_10px_40px_rgba(0,0,0,0.8)] transition-all duration-300 lg:hidden ${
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
                data-nav-home-active={
                  isActive && link.href === "#home" ? "true" : undefined
                }
                onClick={(e) => handleAnchorClick(e, link.href)}
                className={`flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-mono uppercase tracking-wider transition-all ${
                  isActive
                    ? "bg-[#19231C]/80 text-[#A8C58B] border border-[#789B63]/30"
                    : "text-[#C5C7BD] hover:bg-white/5 hover:text-[#F0EEE6]"
                }`}
              >
                <span>{link.name}</span>
                {isActive && (
                  <span
                    data-nav-dot=""
                    className="w-2 h-2 rounded-full bg-[#A8C58B] shadow-[0_0_8px_#A8C58B] transition-colors duration-500"
                  />
                )}
              </a>
            );
          })}

          <div className="pt-4 mt-2 border-t border-[#789B63]/15">
            <a
              href="https://apply.devfolio.co"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl font-mono text-xs uppercase tracking-widest font-semibold text-[#080A09] bg-[#F0EEE6] hover:bg-[#A8C58B] shadow-[0_0_20px_rgba(168,197,139,0.25)]"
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
