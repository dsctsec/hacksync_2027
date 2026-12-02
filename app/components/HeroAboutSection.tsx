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
  const videoRef = useRef<HTMLVideoElement>(null);
  const videoWrapperRef = useRef<HTMLDivElement>(null);

  // Background video autoplay + offscreen/occlusion pause management so video stops decoding past #about
  useEffect(() => {
    const video = videoRef.current;
    const wrapper = wrapperRef.current;
    if (!video || !wrapper) return;

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;

    let isInView = true;
    let domainsOpaque = false;

    const tryPlay = () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const p = video.play();
      if (p !== undefined) {
        p.catch((err) => {
          console.warn("Doom background video autoplay deferred:", err);
        });
      }
    };

    tryPlay();

    const syncPlayback = () => {
      if (isInView && !domainsOpaque) {
        tryPlay();
      } else if (!video.paused) {
        video.pause();
      }
    };

    const handleOcclusion = (e: Event) => {
      const detail = (e as CustomEvent<{ source?: string; opaque?: boolean }>).detail;
      if (detail?.source !== "domains") return;
      domainsOpaque = Boolean(detail.opaque);
      syncPlayback();
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isInView = entry.isIntersecting;
        syncPlayback();
      },
      { threshold: 0.01, rootMargin: "300px" }
    );

    window.addEventListener("hacksync-bg-occlusion", handleOcclusion);
    observer.observe(wrapper);

    return () => {
      window.removeEventListener("hacksync-bg-occlusion", handleOcclusion);
      observer.disconnect();
    };
  }, []);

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
      const video = videoRef.current;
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

      // PHASE E: Background Video Camera Push-In & Settlement (0.08 -> 0.85)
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
      {/* 1. SINGLE CONTINUOUS FULL-BLEED STICKY BACKGROUND VIDEO (DOOM_EDIT.MP4) */}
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

          {/* High-Contrast Latverian Overlay Matrix (zero backdrop-blur over live video) */}
          <div className="absolute inset-0 bg-[#080A09]/78" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#080A09] via-transparent to-[#080A09]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_25%,rgba(8,10,9,0.85)_80%,#080A09_100%)]" />
        </div>
      </div>

      {/* 2. PINNED HERO 3D PERSPECTIVE TRANSITION STAGE */}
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

      {/* 3. ABOUT SECTION (flows naturally below Hero, zero fog/pin bridge transition) */}
      <div className="relative z-10 w-full bg-transparent">
        <AboutSection hasExternalVideo={true} />
      </div>
    </div>
  );
}
