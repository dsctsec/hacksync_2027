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
  const heroRimRef = useRef<HTMLDivElement>(null);

  // Coordinated GSAP ScrollTrigger 3D Shrink & Parallax Timeline (pure GPU transform & opacity)
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      return;
    }

    const ctx = gsap.context(() => {
      const wrapper = wrapperRef.current;
      const heroStage = heroStageRef.current;
      const heroFrame = heroFrameRef.current;
      if (!wrapper || !heroStage || !heroFrame) return;

      const isMobile = window.innerWidth < 768;
      const isTablet = window.innerWidth >= 768 && window.innerWidth < 1024;

      const runway = Math.round(
        window.innerHeight * (isMobile ? 1.3 : isTablet ? 1.6 : 1.9)
      );

      const targetScale = isMobile ? 0.54 : isTablet ? 0.44 : 0.36;
      const targetZ = isMobile ? -300 : isTablet ? -440 : -580;
      const targetY = isMobile ? -20 : -35;

      // 1. Initial State Setup (GPU transform & opacity only — zero animated boxShadow/borderRadius)
      gsap.set(heroFrame, {
        scale: 1.0,
        z: 0,
        y: 0,
        opacity: 1.0,
        transformOrigin: "center center",
        transformStyle: "preserve-3d",
      });
      if (heroRimRef.current) {
        gsap.set(heroRimRef.current, { opacity: 0 });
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
            heroFrame.style.pointerEvents = self.progress > 0.02 ? "none" : "auto";
          },
        },
      });

      // PHASE B: Inward Edge Contraction & GPU Transform Retreat (0.06 -> 0.46)
      tl.to(
        heroFrame,
        {
          scale: (1 + targetScale) / 1.85,
          z: targetZ * 0.45,
          y: targetY * 0.45,
          duration: 0.4,
          ease: "power1.inOut",
        },
        0.06
      );
      if (heroRimRef.current) {
        tl.to(
          heroRimRef.current,
          {
            opacity: 1,
            duration: 0.35,
            ease: "power1.inOut",
          },
          0.06
        );
      }

      // PHASE C: Deep 3D Perspective Retreat (0.42 -> 0.72)
      tl.to(
        heroFrame,
        {
          scale: targetScale,
          z: targetZ,
          y: targetY,
          duration: 0.3,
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

      // PHASE E: Pinned Hold & Seamless Handoff (0.74 -> 1.00)
      tl.to({}, { duration: 0.26 }, 0.74);

      // Scrubbed AboutSection entrance parallax as About scrolls naturally into view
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
      {/* 1. PINNED HERO 3D PERSPECTIVE TRANSITION STAGE */}
      <div
        ref={heroStageRef}
        className="relative z-20 w-full h-[100svh] min-h-[100svh] flex items-center justify-center overflow-hidden bg-transparent select-none"
      >
        <div className="relative w-full h-full flex items-center justify-center [perspective:1200px] overflow-hidden">
          <div
            ref={heroFrameRef}
            className="relative w-full h-full overflow-hidden rounded-[22px] select-none will-change-transform pointer-events-auto"
            style={{
              transformOrigin: "center center",
              transformStyle: "preserve-3d",
            }}
          >
            <HeroSection />
            {/* GPU-composited emerald border rim revealed via opacity only */}
            <div
              ref={heroRimRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-30 rounded-[22px] border border-[#789B63]/45 opacity-0 shadow-[inset_0_0_40px_rgba(0,0,0,0.85)]"
            />
          </div>
        </div>
      </div>

      {/* 2. ABOUT SECTION (flows naturally over the global cosmic particle backdrop) */}
      <div className="relative z-10 w-full bg-transparent">
        <AboutSection />
      </div>
    </div>
  );
}
