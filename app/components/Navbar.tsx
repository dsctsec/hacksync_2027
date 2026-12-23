"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLenis } from "./SmoothScroll";
import "./Navbar.css";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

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
  const [menuOpen, setMenuOpen] = useState(false);
  const clickAudioRef = useRef<HTMLAudioElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const menuPanelRef = useRef<HTMLElement | null>(null);
  const menuTlRef = useRef<gsap.core.Timeline | null>(null);
  const hasInitializedRef = useRef(false);
  const lenis = useLenis();

  useEffect(() => {
    const audio = new Audio("/click.mp3");
    audio.preload = "auto";
    audio.volume = 0.3;
    clickAudioRef.current = audio;

    return () => {
      audio.pause();
      clickAudioRef.current = null;
    };
  }, []);

  const playTick = useCallback(() => {
    const audio = clickAudioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    audio.play().catch(() => {});
  }, []);

  const handleAnchorClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      if (!href.startsWith("#")) return;
      const target = document.getElementById(href.substring(1));
      if (!target) return;
      playTick();
      setMenuOpen(false);
      if (lenis.scrollTo(target, { duration: 1.2 })) {
        e.preventDefault();
      }
    },
    [lenis, playTick]
  );

  // Sync active section with live bounding rects (handles pinned ScrollTriggers & resizes)
  useEffect(() => {
    const handleScroll = () => {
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

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    ScrollTrigger.addEventListener("refresh", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      ScrollTrigger.removeEventListener("refresh", handleScroll);
    };
  }, []);

  // Close menu cleanly on Escape key
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  // GSAP sequential stagger cascade animation for Bento menu tiles
  useEffect(() => {
    const backdrop = backdropRef.current;
    const panel = menuPanelRef.current;
    if (!backdrop || !panel) return;

    const tiles = panel.querySelectorAll<HTMLElement>("[data-bp-tile]");

    if (!hasInitializedRef.current) {
      hasInitializedRef.current = true;
      gsap.set([backdrop, panel], { autoAlpha: 0 });
      gsap.set(tiles, {
        opacity: 0,
        y: 16,
        scale: 0.82,
        transformPerspective: 800,
        transformOrigin: "center center",
      });
      return;
    }

    menuTlRef.current?.kill();

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      gsap.set([backdrop, panel], { autoAlpha: menuOpen ? 1 : 0 });
      gsap.set(tiles, { opacity: menuOpen ? 1 : 0, y: 0, scale: 1 });
      return;
    }

    const tl = gsap.timeline();
    menuTlRef.current = tl;

    if (menuOpen) {
      gsap.set(panel, { autoAlpha: 1 });
      tl.to(backdrop, { autoAlpha: 1, duration: 0.24, ease: "power2.out" }, 0);
      tl.fromTo(
        tiles,
        {
          opacity: 0,
          y: 16,
          scale: 0.82,
          transformPerspective: 800,
          transformOrigin: "center center",
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.34,
          stagger: 0.08,
          ease: "back.out(1.7)",
          clearProps: "transform",
        },
        0.02
      );
    } else {
      tl.to(tiles, {
        opacity: 0,
        y: 10,
        scale: 0.88,
        transformOrigin: "center center",
        duration: 0.18,
        stagger: { each: 0.03, from: "end" },
        ease: "power2.in",
      })
        .to(backdrop, { autoAlpha: 0, duration: 0.22, ease: "power2.in" }, 0.08)
        .set(panel, { autoAlpha: 0 });
    }
  }, [menuOpen]);

  useEffect(() => {
    return () => {
      menuTlRef.current?.kill();
    };
  }, []);

  const toggleMenu = () => {
    playTick();
    setMenuOpen((prev) => !prev);
  };

  return (
    <>
      {/* Top Floating 3-Plate Header (Left: Menu, Center: Brand Crest, Right: Apply) */}
      <header
        data-menu-open={menuOpen ? "true" : "false"}
        className="fixed top-4 inset-x-4 z-50 flex items-center justify-between pointer-events-none select-none"
      >
        {/* Left: Menu / Close Plate */}
        <div className="pointer-events-auto flex items-center">
          <button
            type="button"
            onClick={toggleMenu}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            className="bp-plate h-10 px-4 inline-flex items-center gap-3 text-[13px] font-sans font-medium tracking-tight cursor-pointer"
          >
            <span className="bp-burger-lines" aria-hidden="true">
              <i />
              <i />
            </span>
            <span>{menuOpen ? "Close" : "Menu"}</span>
          </button>
        </div>

        {/* Center: Compact Single-Line Brand Plate */}
        <a
          href="#home"
          onClick={(e) => handleAnchorClick(e, "#home")}
          aria-label="HackSync 3rd Edition, home"
          className="bp-plate pointer-events-auto h-10 px-3.5 sm:px-4 inline-flex items-center justify-center whitespace-nowrap"
        >
          <span className="font-display text-sm sm:text-base font-black uppercase tracking-[0.12em] text-[#F0EEE6]">
            HACKSYNC <span className="text-[#A8C58B]">III</span>
          </span>
        </a>

        {/* Right: Single Primary Action Plate (Intro button removed) */}
        <div className="pointer-events-auto flex items-center">
          <a
            href="https://apply.devfolio.co"
            target="_blank"
            rel="noopener noreferrer"
            onClick={playTick}
            className="bp-plate-cta group h-10 px-4 inline-flex items-center gap-2 text-[13px] font-sans font-medium tracking-tight"
          >
            <span>Apply now</span>
            <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </a>
        </div>
      </header>

      {/* Backdrop Scrim */}
      <div
        ref={backdropRef}
        aria-hidden="true"
        onClick={() => setMenuOpen(false)}
        className={`fixed inset-0 z-40 bg-[#080A09]/70 backdrop-blur-[3px] ${
          menuOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
      />

      {/* Expandable Tactile Bento Navigation Panel (Break Point style with staggered pop-up) */}
      <nav
        ref={menuPanelRef}
        id="site-menu"
        aria-label="Site navigation"
        aria-hidden={!menuOpen}
        className={`bp-menu-panel fixed top-[60px] left-2.5 right-2.5 md:right-auto md:w-[min(796px,calc(100vw-20px))] max-h-[calc(100svh-68px)] overflow-x-hidden overflow-y-auto p-1.5 z-50 select-none ${
          menuOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <div className="flex flex-col gap-1">
          {/* 2-Column Navigation Link Tiles */}
          <ul
            role="list"
            className="grid grid-cols-1 sm:grid-cols-2 gap-1"
          >
            {NAV_LINKS.map((link, idx) => {
              const isActive = activeSection === link.href.substring(1);
              return (
                <li key={link.name}>
                  <a
                    href={link.href}
                    data-bp-tile=""
                    tabIndex={menuOpen ? 0 : -1}
                    data-nav-home-active={
                      isActive && link.href === "#home" ? "true" : undefined
                    }
                    onClick={(e) => handleAnchorClick(e, link.href)}
                    className={`bp-tile group relative h-[52px] sm:h-[92px] px-4 py-3 flex sm:flex-col items-center sm:items-stretch justify-between ${
                      isActive
                        ? "border-[#789B63]/55 bg-[#151E16]"
                        : ""
                    }`}
                  >
                    <div className="flex items-center justify-between sm:w-full order-2 sm:order-1">
                      <span className="hidden sm:inline text-[10px] font-mono uppercase tracking-[0.2em] text-[#596157]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#858B80] group-hover:text-[#A8C58B] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                    </div>

                    <div className="flex items-center gap-2.5 order-1 sm:order-2">
                      <span
                        className={`text-lg sm:text-2xl font-sans font-medium tracking-tight transition-colors ${
                          isActive
                            ? "text-[#A8C58B]"
                            : "text-[#F0EEE6] group-hover:text-[#A8C58B]"
                        }`}
                      >
                        {link.name}
                      </span>
                      {isActive && (
                        <span
                          data-nav-dot=""
                          aria-hidden="true"
                          className="w-1.5 h-1.5 bg-[#A8C58B] transition-colors duration-500"
                        />
                      )}
                    </div>
                  </a>
                </li>
              );
            })}
          </ul>

          {/* Contacts / Event Details Bento Tile */}
          <div
            data-bp-tile=""
            className="bp-tile p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-[#F0EEE6]"
          >
            <div className="flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between">
                <span className="text-lg sm:text-xl font-sans font-medium tracking-tight">
                  HackSync · 3rd Edition
                </span>
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#A8C58B]">
                  GDG TSEC
                </span>
              </div>
              <div className="mt-1">
                <span className="block text-[10px] font-mono uppercase tracking-[0.18em] text-[#858B80]">
                  Venue
                </span>
                <span className="text-sm font-sans text-[#C5C7BD]">
                  Thadomal Shahani Engineering College, Bandra Mumbai
                </span>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-3 sm:border-l sm:border-[#789B63]/15 sm:pl-5">
              <div>
                <span className="block text-[10px] font-mono uppercase tracking-[0.18em] text-[#858B80]">
                  Schedule
                </span>
                <span className="text-sm font-sans text-[#F0EEE6]">
                  20th – 22nd January 2027 • 24 Hours
                </span>
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-mono uppercase tracking-[0.12em]">
                  <a
                    href="mailto:dsctsec@gmail.com"
                    tabIndex={menuOpen ? 0 : -1}
                    className="text-[#C5C7BD] hover:text-[#A8C58B] transition-colors"
                  >
                    Email
                  </a>
                  <a
                    href="https://www.instagram.com/gdg_tsec"
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={menuOpen ? 0 : -1}
                    className="text-[#C5C7BD] hover:text-[#A8C58B] transition-colors"
                  >
                    Instagram
                  </a>
                  <a
                    href="https://www.linkedin.com/company/gdg-tsec/"
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={menuOpen ? 0 : -1}
                    className="text-[#C5C7BD] hover:text-[#A8C58B] transition-colors"
                  >
                    LinkedIn
                  </a>
                  <a
                    href="https://chat.whatsapp.com/BsLBWWGIAcz379C9BSRuIM"
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={menuOpen ? 0 : -1}
                    className="text-[#C5C7BD] hover:text-[#A8C58B] transition-colors"
                  >
                    WhatsApp
                  </a>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono text-[#858B80]">
                  <a
                    href="tel:+917057525222"
                    tabIndex={menuOpen ? 0 : -1}
                    className="hover:text-[#A8C58B] transition-colors"
                  >
                    Mayank Heda: +91 70575 25222
                  </a>
                  <a
                    href="tel:+919272112791"
                    tabIndex={menuOpen ? 0 : -1}
                    className="hover:text-[#A8C58B] transition-colors"
                  >
                    Rachit Sikchi: +91 92721 12791
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Full-Width High-Contrast Ivory Bottom CTA Tile (matching Break Point's bottom Book tile) */}
          <a
            href="https://apply.devfolio.co"
            data-bp-tile=""
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={menuOpen ? 0 : -1}
            onClick={playTick}
            className="bp-tile-cta group relative h-[76px] sm:h-[104px] px-5 py-4 flex items-center justify-center"
          >
            <span className="text-xl sm:text-3xl font-sans font-medium tracking-tight">
              Apply on Devfolio
            </span>
            <ArrowUpRight className="absolute top-3.5 right-3.5 w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </a>
        </div>
      </nav>
    </>
  );
}
