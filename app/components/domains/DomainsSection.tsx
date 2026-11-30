"use client";

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Image from "next/image";
import { Russo_One } from "next/font/google";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  DOMAIN_BG_COLORS,
  DOMAINS,
  HAND_SIDE_CONFIG,
  type DomainItem,
} from "@/app/data/domains";
import { useLenis } from "@/app/components/SmoothScroll";
import { useProceduralFogTextures } from "./FogLayer";
import {
  BackgroundLightningCanvas,
  OrbLightningCanvas,
  sharedLightningScheduler,
} from "./LightningCanvas";
import DomainCardModal from "./DomainCardModal";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// Comic-inspired heavy geometric display face for orb labels & modal card titles
const russoOne = Russo_One({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

export default function DomainsSection() {
  const lenis = useLenis();
  const fogTextures = useProceduralFogTextures();
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const bgLightningWrapRef = useRef<HTMLDivElement>(null);
  const fogBackRef = useRef<HTMLDivElement>(null);
  const fogMidRef = useRef<HTMLDivElement>(null);
  const fogFrontRef = useRef<HTMLDivElement>(null);
  const leftHandWrapRef = useRef<HTMLDivElement>(null);
  const rightHandWrapRef = useRef<HTMLDivElement>(null);

  const orbWrapRefs = useRef<(HTMLDivElement | null)[]>([]);
  const orbBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);

  // Per-orb and background lightning intensity refs (driven by scroll without React re-renders)
  const bgLightningIntensityRef = useRef<number>(0);
  const orbIntensitiesRef = useRef<number[]>(DOMAINS.map(() => 0));
  const hoverAnglesRef = useRef<(number | null)[]>(DOMAINS.map(() => null));

  const [isMobile, setIsMobile] = useState(false);
  const [orbDiameter, setOrbDiameter] = useState(150);
  const [isInteractive, setIsInteractive] = useState(false);
  const [activeDomain, setActiveDomain] = useState<DomainItem | null>(null);
  const [modalOrigin, setModalOrigin] = useState({ x: 50, y: 50 });
  const lastTriggerBtnRef = useRef<HTMLButtonElement | null>(null);

  // Measure refined orb diameter matching reference proportions (~115-165px desktop)
  useEffect(() => {
    const updateLayoutMetrics = () => {
      const vw = window.innerWidth;
      const mobile = vw < 768;
      setIsMobile(mobile);
      if (mobile) {
        setOrbDiameter(Math.round(Math.max(88, Math.min(vw * 0.21, 118))));
      } else {
        setOrbDiameter(Math.round(Math.max(115, Math.min(vw * 0.105, 165))));
      }
    };

    updateLayoutMetrics();
    window.addEventListener("resize", updateLayoutMetrics);

    return () => {
      window.removeEventListener("resize", updateLayoutMetrics);
    };
  }, []);

  // Gentle ambient bottom mist drift
  useEffect(() => {
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      if (fogBackRef.current) {
        gsap.to(fogBackRef.current, {
          xPercent: -4,
          duration: 18,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }
      if (fogMidRef.current) {
        gsap.to(fogMidRef.current, {
          xPercent: 5,
          duration: 13,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }
      if (fogFrontRef.current) {
        gsap.to(fogFrontRef.current, {
          xPercent: -6,
          duration: 9,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  // Main ScrollTrigger Approach + Pinned 0-100 Master Choreography
  useEffect(() => {
    if (prefersReducedMotion) {
      sharedLightningScheduler.setSectionActive(false);
      return;
    }

    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const vw = () => section.clientWidth || window.innerWidth;
      const vh = () => section.clientHeight || window.innerHeight;
      const mobile = vw() < 768;

      const getOrbPoints = (domain: DomainItem) => {
        const w = vw();
        const h = vh();
        const handWrap =
          domain.handSide === "left"
            ? leftHandWrapRef.current
            : rightHandWrapRef.current;
        const handCfg = HAND_SIDE_CONFIG[domain.handSide];
        const anchorPair = handCfg.anchors[domain.anchorType];

        let startX = w * (domain.handSide === "left" ? 0.25 : 0.75);
        let startY = h * 0.98;
        let peakX = startX;
        let peakY = h * 0.45;

        if (handWrap) {
          // Pure layout metrics of hand container at settled scale=1, y=0
          const hw = handWrap.offsetWidth;
          const hh = handWrap.offsetHeight;
          const hx = handWrap.offsetLeft;
          const hy = handWrap.offsetTop;
          if (hw > 0 && hh > 0) {
            startX = hx + hw * anchorPair.start.x;
            startY = hy + hh * anchorPair.start.y;
            peakX = hx + hw * anchorPair.peak.x;
            peakY = hy + hh * anchorPair.peak.y;
          }
        }

        const scatter = mobile ? domain.scatterMobile : domain.scatterDesktop;
        const endX = (scatter.xPct / 100) * w;
        const endY = (scatter.yPct / 100) * h;

        return { startX, startY, peakX, peakY, endX, endY };
      };

      // Initial states: dark transparent canvas; zero green background or bg lightning until triggered
      gsap.set(bgRef.current, { opacity: 0 });
      gsap.set(bgLightningWrapRef.current, { opacity: 0 });
      gsap.set(fogBackRef.current, { opacity: 0, yPercent: 32 });
      gsap.set(fogMidRef.current, { opacity: 0, yPercent: 36 });
      if (fogFrontRef.current) {
        gsap.set(fogFrontRef.current, { opacity: 0, yPercent: 40 });
      }

      gsap.set(leftHandWrapRef.current, {
        yPercent: 112,
        scale: 0.9,
        rotation: -3,
        opacity: 1,
      });
      gsap.set(rightHandWrapRef.current, {
        yPercent: 112,
        scale: 0.9,
        rotation: 3,
        opacity: 1,
      });

      DOMAINS.forEach((domain, idx) => {
        const orbWrap = orbWrapRefs.current[idx];
        const labelEl = labelRefs.current[idx];
        const { startX, startY } = getOrbPoints(domain);
        if (orbWrap) {
          gsap.set(orbWrap, {
            xPercent: -50,
            yPercent: -50,
            x: startX,
            y: startY,
            scale: 0.55,
            opacity: 0,
          });
        }
        if (labelEl) {
          gsap.set(labelEl, { opacity: 0, y: 10 });
        }
        orbIntensitiesRef.current[idx] = 0;
      });
      bgLightningIntensityRef.current = 0;

      // ------------------------------------------------------------------
      // A) APPROACH PHASE (NOT PINNED): start "top 85%" -> end "top top"
      // Strictly confined inside #domains (no overlap on AboutSection!).
      // Only subtle bottom fog begins appearing as #domains slides into view.
      // ------------------------------------------------------------------
      const approachTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 85%",
          end: "top top",
          scrub: true,
          invalidateOnRefresh: true,
          onToggle: (self) => {
            if (self.isActive) {
              sharedLightningScheduler.setSectionActive(true);
            }
          },
        },
      });

      approachTl.to(
        [fogBackRef.current, fogMidRef.current],
        {
          opacity: 0.55,
          yPercent: 12,
          duration: 1,
          ease: "power1.out",
        },
        0
      );
      if (fogFrontRef.current) {
        approachTl.to(
          fogFrontRef.current,
          {
            opacity: 0.45,
            yPercent: 14,
            duration: 1,
            ease: "power1.out",
          },
          0
        );
      }

      // ------------------------------------------------------------------
      // B) PINNED PHASE: Master scrubbed timeline normalized to 0..100
      // Slowed runway (+720% desktop / +500% mobile) + scrub: 1.5 for smooth pacing
      // ------------------------------------------------------------------
      let lastInteractive = false;
      const bgLightProxy = { val: 0 };
      const orbLightProxy = { val: 0 };

      const masterTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${Math.round(vh() * (vw() < 768 ? 5.0 : 7.2))}`,
          pin: true,
          pinSpacing: true,
          scrub: 1.5,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onToggle: (self) => {
            sharedLightningScheduler.setSectionActive(self.isActive);
          },
          onUpdate: (self) => {
            const p = self.progress; // 0..1
            const nowInteractive = p >= 0.735 && p <= 0.875;
            if (nowInteractive !== lastInteractive) {
              lastInteractive = nowInteractive;
              setIsInteractive(nowInteractive);
            }
          },
        },
      });

      // 0-15: ONLY bottom corner mist rises over dark background (NO green bg or bg lightning yet)
      masterTl.fromTo(
        [fogBackRef.current, fogMidRef.current],
        { opacity: 0.55, yPercent: 12 },
        {
          opacity: 0.95,
          yPercent: 0,
          duration: 15,
          ease: "power1.out",
          immediateRender: false,
        },
        0
      );
      if (fogFrontRef.current) {
        masterTl.fromTo(
          fogFrontRef.current,
          { opacity: 0.45, yPercent: 14 },
          {
            opacity: 0.9,
            yPercent: 0,
            duration: 15,
            ease: "power1.out",
            immediateRender: false,
          },
          0
        );
      }

      // 15-38: Hands rise slowly from bottom AND green background fades in
      masterTl.fromTo(
        bgRef.current,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 18,
          ease: "power1.inOut",
          immediateRender: false,
        },
        15
      );

      // 25-42: Background jagged lightning fades in strictly AFTER green bg starts appearing
      masterTl.fromTo(
        bgLightningWrapRef.current,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 17,
          ease: "power1.inOut",
          immediateRender: false,
        },
        25
      );
      masterTl.fromTo(
        bgLightProxy,
        { val: 0 },
        {
          val: 1,
          duration: 17,
          ease: "power1.inOut",
          immediateRender: false,
          onUpdate: () => {
            bgLightningIntensityRef.current = bgLightProxy.val;
          },
        },
        25
      );

      masterTl.to(
        leftHandWrapRef.current,
        {
          yPercent: 8,
          scale: 0.93,
          rotation: 0,
          duration: 23,
          ease: "power2.out",
        },
        15
      );
      masterTl.to(
        rightHandWrapRef.current,
        {
          yPercent: 8,
          scale: 0.93,
          rotation: 0,
          duration: 21,
          ease: "power2.out",
        },
        17
      );

      // 38-56: Hands lift slightly & scale up WHILE orbs rise from bottom BEHIND hands
      masterTl.to(
        [leftHandWrapRef.current, rightHandWrapRef.current],
        {
          yPercent: 0,
          scale: 1.03,
          duration: 18,
          ease: "power1.inOut",
        },
        38
      );

      DOMAINS.forEach((domain, idx) => {
        const orbWrap = orbWrapRefs.current[idx];
        if (!orbWrap) return;
        masterTl.fromTo(
          orbWrap,
          {
            xPercent: -50,
            yPercent: -50,
            x: () => getOrbPoints(domain).startX,
            y: () => getOrbPoints(domain).startY,
            scale: 0.55,
            opacity: 0,
          },
          {
            x: () => getOrbPoints(domain).peakX,
            y: () => getOrbPoints(domain).peakY,
            scale: 0.9,
            opacity: 1,
            duration: 15,
            ease: "power2.out",
          },
          38 + idx * 0.7
        );
      });

      masterTl.fromTo(
        orbLightProxy,
        { val: 0 },
        {
          val: 0.95,
          duration: 14,
          ease: "power1.out",
          immediateRender: false,
          onUpdate: () => {
            for (let i = 0; i < DOMAINS.length; i++) {
              orbIntensitiesRef.current[i] = orbLightProxy.val;
            }
          },
        },
        39
      );

      // 56-74: Hands sink back down off-screen while orbs detach & settle into 2x2 layout
      masterTl.to(
        leftHandWrapRef.current,
        {
          yPercent: 116,
          scale: 0.96,
          rotation: -3,
          duration: 17,
          ease: "power2.in",
        },
        56
      );
      masterTl.to(
        rightHandWrapRef.current,
        {
          yPercent: 116,
          scale: 0.96,
          rotation: 3,
          duration: 18,
          ease: "power2.in",
        },
        56
      );

      DOMAINS.forEach((domain, idx) => {
        const orbWrap = orbWrapRefs.current[idx];
        if (!orbWrap) return;
        masterTl.to(
          orbWrap,
          {
            x: () => getOrbPoints(domain).endX,
            y: () => getOrbPoints(domain).endY,
            scale: domain.sizeScale,
            duration: 18,
            ease: "power2.inOut",
          },
          56
        );
      });

      masterTl.to(
        orbLightProxy,
        {
          val: 1.0,
          duration: 14,
          ease: "none",
          onUpdate: () => {
            for (let i = 0; i < DOMAINS.length; i++) {
              orbIntensitiesRef.current[i] = orbLightProxy.val;
            }
          },
        },
        58
      );

      // 74-87: Interactive hold window + domain name labels fade in below each orb
      DOMAINS.forEach((_, idx) => {
        const labelEl = labelRefs.current[idx];
        if (!labelEl) return;
        masterTl.to(
          labelEl,
          {
            opacity: 1,
            y: 0,
            duration: 5,
            ease: "power2.out",
          },
          74 + idx * 0.7
        );
      });

      masterTl.to({}, { duration: 8 }, 79);

      // 87-100: Smooth synchronized exit — labels, orbs, orb lightning, bg lightning, fog, & green bg disappear together
      DOMAINS.forEach((_, idx) => {
        const labelEl = labelRefs.current[idx];
        const orbWrap = orbWrapRefs.current[idx];
        if (labelEl) {
          masterTl.to(
            labelEl,
            { opacity: 0, y: -6, duration: 5, ease: "power1.in" },
            87
          );
        }
        if (orbWrap) {
          masterTl.to(
            orbWrap,
            {
              scale: 0.65,
              opacity: 0,
              duration: 10,
              ease: "power2.in",
            },
            88 + idx * 0.4
          );
        }
      });

      masterTl.fromTo(
        orbLightProxy,
        { val: 1.0 },
        {
          val: 0,
          duration: 10,
          ease: "power1.in",
          immediateRender: false,
          onUpdate: () => {
            for (let i = 0; i < DOMAINS.length; i++) {
              orbIntensitiesRef.current[i] = orbLightProxy.val;
            }
          },
        },
        87
      );

      masterTl.fromTo(
        bgLightningWrapRef.current,
        { opacity: 1 },
        {
          opacity: 0,
          duration: 11,
          ease: "power1.inOut",
          immediateRender: false,
        },
        87
      );
      masterTl.fromTo(
        bgLightProxy,
        { val: 1.0 },
        {
          val: 0,
          duration: 11,
          ease: "power1.inOut",
          immediateRender: false,
          onUpdate: () => {
            bgLightningIntensityRef.current = bgLightProxy.val;
          },
        },
        87
      );

      masterTl.fromTo(
        [fogBackRef.current, fogMidRef.current],
        { opacity: 0.95 },
        {
          opacity: 0,
          duration: 12,
          ease: "power1.in",
          immediateRender: false,
        },
        87
      );

      if (fogFrontRef.current) {
        masterTl.fromTo(
          fogFrontRef.current,
          { opacity: 0.9 },
          {
            opacity: 0,
            duration: 12,
            ease: "power1.in",
            immediateRender: false,
          },
          87
        );
      }

      masterTl.fromTo(
        bgRef.current,
        { opacity: 1 },
        {
          opacity: 0,
          duration: 12,
          ease: "power1.inOut",
          immediateRender: false,
        },
        88
      );
    }, section);

    const rafRefresh = requestAnimationFrame(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(rafRefresh);
      sharedLightningScheduler.setSectionActive(false);
      ctx.revert();
    };
  }, [prefersReducedMotion, isMobile]);

  const handleOrbPointerMove = useCallback(
    (idx: number, e: React.PointerEvent<HTMLButtonElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      hoverAnglesRef.current[idx] = Math.atan2(e.clientY - cy, e.clientX - cx);
    },
    []
  );

  const handleOrbPointerLeave = useCallback((idx: number) => {
    hoverAnglesRef.current[idx] = null;
  }, []);

  const handleOpenDomain = useCallback(
    (domain: DomainItem, idx: number) => {
      const btn = orbBtnRefs.current[idx];
      lastTriggerBtnRef.current = btn;

      if (btn) {
        const rect = btn.getBoundingClientRect();
        const cx = ((rect.left + rect.width * 0.5) / window.innerWidth) * 100;
        const cy = ((rect.top + rect.height * 0.5) / window.innerHeight) * 100;
        setModalOrigin({ x: cx, y: cy });
      } else {
        setModalOrigin({ x: 50, y: 50 });
      }

      setActiveDomain(domain);
      lenis.stop();
    },
    [lenis]
  );

  const handleCloseDomain = useCallback(() => {
    setActiveDomain(null);
    lenis.start();
    const trigger = lastTriggerBtnRef.current;
    if (trigger) {
      requestAnimationFrame(() => trigger.focus());
    }
  }, [lenis]);

  // =========================================================================
  // REDUCED MOTION FALLBACK: Static green composition with 2x2 clickable orbs
  // =========================================================================
  if (prefersReducedMotion) {
    return (
      <section
        id="domains"
        aria-label="Hackathon Domains"
        className="relative z-10 w-full min-h-[100svh] overflow-hidden py-20 px-6 flex items-center justify-center select-none"
        style={{
          background: `radial-gradient(circle at 20% 20%, ${DOMAIN_BG_COLORS.topLeft} 0%, ${DOMAIN_BG_COLORS.center} 46%, ${DOMAIN_BG_COLORS.darkCorner} 100%)`,
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_42%,rgba(8,18,6,0.72)_100%)]"
        />

        <div className="relative z-[4] grid grid-cols-2 gap-10 sm:gap-16 max-w-3xl w-full place-items-center">
          {DOMAINS.map((domain, idx) => {
            const size = Math.round(orbDiameter * domain.sizeScale);
            const dimmed = activeDomain && activeDomain.id !== domain.id;
            return (
              <div
                key={domain.id}
                className="flex flex-col items-center transition-opacity duration-300"
                style={{ opacity: dimmed ? 0.3 : 1 }}
              >
                <div className="relative flex items-center justify-center">
                  <OrbLightningCanvas
                    config={domain.lightning}
                    orbIndex={idx}
                    intensitiesRef={orbIntensitiesRef}
                    hoverAnglesRef={hoverAnglesRef}
                    staticIntensity={0.85}
                    diameterPx={size}
                    isMobile={isMobile}
                    reducedMotion={true}
                  />
                  <button
                    ref={(el) => {
                      orbBtnRefs.current[idx] = el;
                    }}
                    type="button"
                    aria-label={`Open ${domain.title} track`}
                    onClick={() => handleOpenDomain(domain, idx)}
                    className="relative z-10 rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EFFFE6]"
                    style={{ width: `${size}px`, height: `${size}px` }}
                  >
                    <Image
                      src={domain.orbSrc}
                      alt={`${domain.title} orb`}
                      width={size}
                      height={size}
                      className="w-full h-full object-contain rounded-full drop-shadow-[0_0_24px_rgba(124,255,77,0.72)]"
                    />
                  </button>
                </div>
                <span
                  className={`${russoOne.className} mt-4 text-base sm:text-xl text-[#EFFFE6] drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] text-center`}
                >
                  {domain.title}
                </span>
              </div>
            );
          })}
        </div>

        <DomainCardModal
          domain={activeDomain}
          originPercent={modalOrigin}
          displayFontClass={russoOne.className}
          onClose={handleCloseDomain}
        />
      </section>
    );
  }

  const leftHand = HAND_SIDE_CONFIG.left;
  const rightHand = HAND_SIDE_CONFIG.right;

  return (
    <section
      id="domains"
      ref={sectionRef}
      aria-label="Hackathon Domains"
      className="relative z-10 w-full h-[100svh] min-h-[100svh] overflow-hidden bg-transparent select-none"
    >
      {/* LAYER 0: Deep Green Sampled Gradient + Vignette (fades in WITH hands, never over About) */}
      <div
        ref={bgRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[0]"
        style={{
          background: `radial-gradient(circle at 20% 20%, ${DOMAIN_BG_COLORS.topLeft} 0%, ${DOMAIN_BG_COLORS.center} 46%, ${DOMAIN_BG_COLORS.darkCorner} 100%)`,
        }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(6,16,5,0.75)_100%)]" />
      </div>

      {/* LAYER 1: Jagged Electric Background Lightning (fades in AFTER green bg, clears WITH green bg) */}
      <div
        ref={bgLightningWrapRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
      >
        <BackgroundLightningCanvas
          intensityRef={bgLightningIntensityRef}
          isMobile={isMobile}
          reducedMotion={false}
        />
      </div>

      {/* LAYER 2: fog-back (strictly bottom 48% mist band, wispy & corner-biased) */}
      <div
        ref={fogBackRef}
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-[10%] bottom-0 h-[48vh] z-[2]"
        style={
          fogTextures
            ? {
                backgroundImage: `url(${fogTextures.backUrl})`,
                backgroundSize: "100% 100%",
                backgroundPosition: "center bottom",
                backgroundRepeat: "no-repeat",
              }
            : undefined
        }
      />

      {/* LAYER 3: fog-mid (bottom-corner mist clouds) */}
      <div
        ref={fogMidRef}
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-[10%] bottom-0 h-[44vh] z-[3]"
        style={
          fogTextures
            ? {
                backgroundImage: `url(${fogTextures.midUrl})`,
                backgroundSize: "100% 100%",
                backgroundPosition: "center bottom",
                backgroundRepeat: "no-repeat",
              }
            : undefined
        }
      />

      {/* LAYER 4: 4 Orbs + Per-Orb Corona Lightning + Labels (BELOW hands) */}
      <div className="absolute inset-0 z-[4] pointer-events-none">
        {DOMAINS.map((domain, idx) => {
          const dimmed = Boolean(activeDomain && activeDomain.id !== domain.id);
          const active = isInteractive && !activeDomain;

          return (
            <div
              key={domain.id}
              ref={(el) => {
                orbWrapRefs.current[idx] = el;
              }}
              className="absolute top-0 left-0 will-change-transform"
            >
              <div
                className="relative flex flex-col items-center transition-opacity duration-300"
                style={{ opacity: dimmed ? 0.25 : 1 }}
              >
                <div
                  className="relative flex items-center justify-center"
                  style={{
                    width: `${orbDiameter}px`,
                    height: `${orbDiameter}px`,
                  }}
                >
                  <OrbLightningCanvas
                    config={domain.lightning}
                    orbIndex={idx}
                    intensitiesRef={orbIntensitiesRef}
                    hoverAnglesRef={hoverAnglesRef}
                    diameterPx={orbDiameter}
                    isMobile={isMobile}
                    reducedMotion={false}
                  />

                  <button
                    ref={(el) => {
                      orbBtnRefs.current[idx] = el;
                    }}
                    type="button"
                    aria-label={`Open ${domain.title} track`}
                    aria-hidden={!active}
                    tabIndex={active ? 0 : -1}
                    disabled={!active}
                    onPointerMove={(e) => active && handleOrbPointerMove(idx, e)}
                    onPointerLeave={() => handleOrbPointerLeave(idx)}
                    onClick={() => active && handleOpenDomain(domain, idx)}
                    className={`relative z-10 w-full h-full rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EFFFE6] ${
                      active ? "pointer-events-auto cursor-pointer" : "pointer-events-none"
                    }`}
                  >
                    <Image
                      src={domain.orbSrc}
                      alt={`${domain.title} emblem`}
                      fill
                      sizes="(max-width: 767px) 120px, 165px"
                      className="object-contain rounded-full drop-shadow-[0_0_22px_rgba(124,255,77,0.72)]"
                    />
                  </button>
                </div>

                {/* Domain name label (fades in only during 72-86 window) */}
                <span
                  ref={(el) => {
                    labelRefs.current[idx] = el;
                  }}
                  className={`${russoOne.className} pointer-events-none mt-3 sm:mt-4 text-sm sm:text-lg md:text-xl text-[#EFFFE6] text-center whitespace-nowrap drop-shadow-[0_3px_12px_rgba(0,0,0,0.92)]`}
                >
                  {domain.title}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* LAYER 5A: Left Screen Hand (ABOVE orbs so fingers/palm occlude rising orbs) */}
      <div
        ref={leftHandWrapRef}
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[3%] z-[5] will-change-transform"
        style={{
          left: isMobile ? "-4%" : "13%",
          height: isMobile ? "55vh" : "62vh",
          aspectRatio: `${leftHand.width} / ${leftHand.height}`,
          transformOrigin: "bottom center",
        }}
      >
        <Image
          src={leftHand.src}
          alt=""
          fill
          sizes="(max-width: 767px) 52vw, 35vw"
          className="object-contain object-bottom drop-shadow-[0_14px_28px_rgba(0,0,0,0.7)]"
        />
      </div>

      {/* LAYER 5B: Right Screen Hand (ABOVE orbs so fingers/palm occlude rising orbs) */}
      <div
        ref={rightHandWrapRef}
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[3%] z-[5] will-change-transform"
        style={{
          right: isMobile ? "-4%" : "13%",
          height: isMobile ? "55vh" : "63vh",
          aspectRatio: `${rightHand.width} / ${rightHand.height}`,
          transformOrigin: "bottom center",
        }}
      >
        <Image
          src={rightHand.src}
          alt=""
          fill
          sizes="(max-width: 767px) 52vw, 35vw"
          className="object-contain object-bottom drop-shadow-[0_14px_28px_rgba(0,0,0,0.7)]"
        />
      </div>

      {/* LAYER 6: fog-front (desktop only, thin corner wisps along bottom edge) */}
      {!isMobile && (
        <div
          ref={fogFrontRef}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-[12%] bottom-0 h-[36vh] z-[6]"
          style={
            fogTextures
              ? {
                  backgroundImage: `url(${fogTextures.frontUrl})`,
                  backgroundSize: "100% 100%",
                  backgroundPosition: "center bottom",
                  backgroundRepeat: "no-repeat",
                }
              : undefined
          }
        />
      )}

      {/* LAYER 50: Domain Card Overlay Modal */}
      <DomainCardModal
        domain={activeDomain}
        originPercent={modalOrigin}
        displayFontClass={russoOne.className}
        onClose={handleCloseDomain}
      />
    </section>
  );
}
