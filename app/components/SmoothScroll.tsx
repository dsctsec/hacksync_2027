"use client";

import { createContext, useContext, useEffect, useMemo, useRef } from "react";
import Lenis, { type ScrollToOptions } from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Register ScrollTrigger globally on the client
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export interface LenisController {
  stop: () => void;
  start: () => void;
  scrollTo: (target: number | string | Element, options?: ScrollToOptions) => boolean;
}

const NOOP_CONTROLLER: LenisController = {
  stop: () => {},
  start: () => {},
  scrollTo: () => false,
};

const LenisContext = createContext<LenisController>(NOOP_CONTROLLER);

export function useLenis(): LenisController {
  return useContext(LenisContext);
}

export default function SmoothScroll({
  children,
}: {
  children: React.ReactNode;
}) {
  const lenisRef = useRef<Lenis | null>(null);

  const controller = useMemo<LenisController>(
    () => ({
      stop: () => {
        lenisRef.current?.stop();
      },
      start: () => {
        lenisRef.current?.start();
      },
      scrollTo: (target, options) => {
        if (!lenisRef.current) return false;
        lenisRef.current.scrollTo(target, options);
        return true;
      },
    }),
    []
  );

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const refreshAll = () => {
      ScrollTrigger.refresh();
    };

    // Refresh ScrollTrigger after fonts and window assets finish loading
    let fontCancelled = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!fontCancelled) {
          refreshAll();
        }
      });
    }
    window.addEventListener("load", refreshAll);
    const introTimerSet = new Set<ReturnType<typeof setTimeout>>();
    const handleIntroComplete = () => {
      refreshAll();
      introTimerSet.add(setTimeout(refreshAll, 920));
    };
    window.addEventListener("hacksync-intro-complete", handleIntroComplete);
    const settledTimer = setTimeout(refreshAll, 1000);

    if (prefersReducedMotion) {
      return () => {
        fontCancelled = true;
        window.removeEventListener("load", refreshAll);
        window.removeEventListener("hacksync-intro-complete", handleIntroComplete);
        introTimerSet.forEach(clearTimeout);
        clearTimeout(settledTimer);
      };
    }

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.5,
    });

    lenisRef.current = lenis;

    // Connect Lenis scroll events to GSAP ScrollTrigger
    lenis.on("scroll", ScrollTrigger.update);

    // Drive Lenis RAF loop via GSAP ticker for frame-perfect synchronization
    const updateTicker = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateTicker);
    gsap.ticker.lagSmoothing(0);

    // Initial deferred refresh after mount
    const timer = setTimeout(refreshAll, 300);

    return () => {
      fontCancelled = true;
      window.removeEventListener("load", refreshAll);
      window.removeEventListener("hacksync-intro-complete", handleIntroComplete);
      introTimerSet.forEach(clearTimeout);
      clearTimeout(settledTimer);
      clearTimeout(timer);
      gsap.ticker.remove(updateTicker);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return (
    <LenisContext.Provider value={controller}>{children}</LenisContext.Provider>
  );
}
