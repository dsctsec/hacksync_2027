"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import HeroSection from "./HeroSection";
import AboutSection from "./AboutSection";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function HeroAboutSection() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const heroStageRef = useRef<HTMLDivElement>(null);
  const heroFrameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const videoWrapperRef = useRef<HTMLDivElement>(null);

  // Background video autoplay and performance management
  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;

      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          console.warn("Doom background video autoplay deferred:", err);
        });
      }
    }
  }, []);

  // Coordinated GSAP ScrollTrigger 3D Shrink & Parallax Timeline
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      // Respect user preference: leave Hero and About in natural flow without pinning
      return;
    }

    const ctx = gsap.context(() => {
      const wrapper = wrapperRef.current;
      const heroStage = heroStageRef.current;
      const heroFrame = heroFrameRef.current;
      const video = videoRef.current;
      if (!wrapper || !heroStage || !heroFrame) return;

      const isMobile = window.innerWidth < 768;
      const isTablet = window.innerWidth >= 768 && window.innerWidth < 1024;

      // Generous, silky-smooth scroll runway for the transition
      const runway = Math.round(
        window.innerHeight * (isMobile ? 1.3 : isTablet ? 1.6 : 1.9)
      );

      // Target geometry based on responsive device viewport
      const targetScale = isMobile ? 0.54 : isTablet ? 0.44 : 0.36;
      const targetZ = isMobile ? -300 : isTablet ? -440 : -580;
      const targetY = isMobile ? -20 : -35;
      const targetRadius = isMobile ? 18 : 26;

      // 1. Initial State Setup
      gsap.set(heroFrame, {
        scale: 1.0,
        z: 0,
        y: 0,
        opacity: 1.0,
        borderRadius: 0,
        borderWidth: 0,
        borderColor: "rgba(120, 155, 99, 0)",
        boxShadow: "0 0 0 rgba(0,0,0,0)",
        transformOrigin: "center center",
        transformStyle: "preserve-3d",
      });

      if (video) {
        gsap.set(video, {
          scale: 1.14,
          y: 20,
          transformOrigin: "center center",
        });
      }

      // 2. Master Pinned Scrubbed ScrollTrigger Timeline
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: heroStage,
          start: "top top",
          end: () => `+=${runway}`,
          pin: true,
          pinSpacing: true,
          scrub: 1.1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            // Disable pointer interactions on Hero once user begins shrinking
            if (heroFrame) {
              if (self.progress > 0.02) {
                heroFrame.style.pointerEvents = "none";
              } else {
                heroFrame.style.pointerEvents = "auto";
              }
            }
          },
        },
      });

      // =========================================================================
      // CHOREOGRAPHED HERO -> ABOUT RECTANGLE SHRINK & 3D PARALLAX SEQUENCE
      // Normalized timeline: 0.00 -> 1.00
      // =========================================================================

      // PHASE A: Hold at full-screen (0.00 -> 0.06)
      // Provides initial stability so slight scroll touches don't immediately shrink Hero

      // PHASE B: Inward Edge Contraction & Rectangular Frame Formation (0.06 -> 0.46)
      // Edges move inward, corners round, sleek Muted Emerald rim & depth shadow appear
      tl.to(
        heroFrame,
        {
          borderRadius: targetRadius,
          borderWidth: 1,
          borderColor: "rgba(120, 155, 99, 0.42)",
          boxShadow:
            "0 35px 90px rgba(0, 0, 0, 0.95), 0 0 50px rgba(0, 0, 0, 0.75)",
          scale: (1 + targetScale) / 1.85, // intermediate scale ~0.65
          z: targetZ * 0.45,
          y: targetY * 0.45,
          duration: 0.40,
          ease: "power1.inOut",
        },
        0.06
      );

      // PHASE C: Deep 3D Perspective Retreat (0.42 -> 0.72)
      // Frame shrinks and recedes deep into the Z-axis camera space
      tl.to(
        heroFrame,
        {
          scale: targetScale,
          z: targetZ,
          y: targetY,
          duration: 0.30,
          ease: "power2.inOut",
        },
        0.42
      );

      // PHASE D: Graceful Fade-Out of the Receding Hero Frame (0.52 -> 0.74)
      tl.to(
        heroFrame,
        {
          opacity: 0,
          duration: 0.22,
          ease: "power2.out",
        },
        0.52
      );

      // PHASE E: Background Video Camera Push-In & Settlement (0.08 -> 0.85)
      // The video starts slightly enlarged (1.14) and settles to 1.00 as the Hero recedes
      if (video) {
        tl.to(
          video,
          {
            scale: 1.0,
            y: 0,
            duration: 0.77,
            ease: "power1.out",
          },
          0.08
        );
      }

      // PHASE F: Pinned Hold & Seamless Handoff (0.74 -> 1.00)
      // Provides generous room for the user to absorb the full-screen About video before unpinning
      tl.to({}, { duration: 0.26 }, 0.74);

      // =========================================================================
      // CO-ORDINATED ABOUT SECTION LAYERED PARALLAX ENTRANCE
      // Scrubbed as AboutSection scrolls into the viewport after the transition
      // =========================================================================
      const aboutHeader = document.getElementById("about-header");
      const aboutDirective = document.getElementById("about-directive");
      const aboutBountyCards = document.querySelectorAll(".about-bounty-card");
      const aboutBanner = document.getElementById("about-banner");

      if (aboutHeader) {
        gsap.fromTo(
          aboutHeader,
          { y: 50, opacity: 0.5 },
          {
            y: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: aboutHeader,
              start: "top 95%",
              end: "top 60%",
              scrub: 1,
            },
          }
        );
      }

      if (aboutDirective) {
        gsap.fromTo(
          aboutDirective,
          { y: 70, opacity: 0.4 },
          {
            y: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: aboutDirective,
              start: "top 92%",
              end: "top 55%",
              scrub: 1,
            },
          }
        );
      }

      if (aboutBountyCards.length > 0) {
        gsap.fromTo(
          aboutBountyCards,
          { y: 85, opacity: 0.4 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.08,
            ease: "none",
            scrollTrigger: {
              trigger: aboutBountyCards[0],
              start: "top 90%",
              end: "top 50%",
              scrub: 1,
            },
          }
        );
      }

      if (aboutBanner) {
        gsap.fromTo(
          aboutBanner,
          { y: 95, opacity: 0.35 },
          {
            y: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: aboutBanner,
              start: "top 92%",
              end: "top 60%",
              scrub: 1,
            },
          }
        );
      }
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={wrapperRef}
      className="relative w-full bg-transparent overflow-visible"
    >
      {/* ======================================================================= */}
      {/* 1. SINGLE CONTINUOUS FULL-BLEED STICKY BACKGROUND VIDEO (DOOM_EDIT.MP4) */}
      {/* Spans the entire Hero-to-About journey without recreation or restart   */}
      {/* ======================================================================= */}
      <div
        ref={videoWrapperRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden -z-10 select-none"
      >
        <div className="sticky top-0 left-0 w-full h-[100svh] overflow-hidden pointer-events-none">
          <video
            ref={videoRef}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            className="w-full h-full object-cover object-center will-change-transform"
          >
            <source src="/doom_edit.mp4" type="video/mp4" />
          </video>

          {/* High-Contrast Latverian Overlay Matrix */}
          <div className="absolute inset-0 bg-[#080A09]/75 backdrop-brightness-75" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#080A09] via-transparent to-[#080A09]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_25%,rgba(8,10,9,0.85)_80%,#080A09_100%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(168,197,139,0.06)_0%,transparent_70%)] mix-blend-screen" />
        </div>
      </div>

      {/* ======================================================================= */}
      {/* 2. PINNED HERO 3D PERSPECTIVE TRANSITION STAGE                         */}
      {/* Pinned for runway distance while the full Hero scene contracts in 3D   */}
      {/* ======================================================================= */}
      <div
        ref={heroStageRef}
        className="relative z-20 w-full h-[100svh] min-h-[100svh] flex items-center justify-center overflow-hidden bg-transparent select-none"
      >
        {/* 3D Perspective Viewport */}
        <div className="relative w-full h-full flex items-center justify-center [perspective:1200px] overflow-hidden">
          {/* 
            Contraction Frame:
            Houses the entire Hero composition (Doom canvas, Tony Stark reveal,
            vignettes, typography, CTAs, status badges).
            All elements shrink proportionally as one unified cinematic screen.
          */}
          <div
            ref={heroFrameRef}
            className="relative w-full h-full overflow-hidden select-none will-change-transform pointer-events-auto"
            style={{
              transformOrigin: "center center",
              transformStyle: "preserve-3d",
            }}
          >
            <HeroSection />
          </div>
        </div>
      </div>

      {/* ======================================================================= */}
      {/* 3. ABOUT SECTION                                                       */}
      {/* Flows naturally below the Hero pin spacer, over the sticky video layer */}
      {/* ======================================================================= */}
      <div className="relative z-10 w-full bg-transparent">
        <AboutSection hasExternalVideo={true} />
      </div>
    </div>
  );
}

