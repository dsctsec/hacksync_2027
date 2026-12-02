"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Russo_One } from "next/font/google";
import { HelpCircle, ChevronDown, Sparkles } from "lucide-react";
import "./faq-desktop.css";

const russoOne = Russo_One({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

interface FAQItem {
  question: string;
  answer: string;
  characterSrc: string;
  characterW: number;
  characterH: number;
  runeLabel: string;
  runePaths: string[];
  runeCircle?: { cx: number; cy: number; r: number };
}

const FAQS: FAQItem[] = [
  {
    question: "WHEN AND WHERE WILL 'HACKSYNC 2026' TAKE PLACE?",
    answer:
      "HackSync 2.0 takes place from January 14th to 16th, 2026. The intensive 24-hour hackathon will be hosted at Thadomal Shahani Engineering College (TSEC), Bandra West, Mumbai, with full support for hybrid team collaboration.",
    characterSrc: "/faq/optimized/dr-doom.webp",
    characterW: 298,
    characterH: 420,
    runeLabel: "Doom Cipher D rune",
    runePaths: ["M9 7 L9 29 L27 7 L27 29 Z"],
  },
  {
    question: "CAN WE FORM INTER-COLLEGE TEAMS?",
    answer:
      "Yes, absolutely! We strongly encourage inter-college collaboration. You are free to form teams with students from different institutions, academic branches, and graduation years.",
    characterSrc: "/faq/optimized/thor.webp",
    characterW: 328,
    characterH: 420,
    runeLabel: "Doom Cipher K/Q rune",
    runePaths: [
      "M8 25 L24 9",
      "M12 29 L28 13",
      "M9 9 L27 27",
      "M20 27 L26 21",
    ],
  },
  {
    question: "WHAT IS THE TEAM SIZE LIMIT?",
    answer:
      "Teams can consist of 2 to 4 members. Solo hacking is not permitted in order to encourage balanced cross-functional collaboration between frontend, backend, AI, and design specialists.",
    characterSrc: "/faq/optimized/captain-america.webp",
    characterW: 300,
    characterH: 420,
    runeLabel: "Doom Cipher F shield rune",
    runeCircle: { cx: 18, cy: 18, r: 10.5 },
    runePaths: ["M10.5 10.5 L25.5 25.5", "M25.5 10.5 L10.5 25.5"],
  },
  {
    question: "WILL THERE BE PRIZES?",
    answer:
      "Yes! A total bounty pool of ₹60,000+ will be awarded, featuring ₹15,000 for each domain winner, ₹5,000 for runners-up in each track, along with partner bounties, sponsored API credits, and certificates.",
    characterSrc: "/faq/optimized/loki.webp",
    characterW: 299,
    characterH: 420,
    runeLabel: "Doom Cipher J trident rune",
    runePaths: ["M18 6 L18 30", "M18 17 L9 8", "M18 17 L27 8"],
  },
  {
    question: "IS SELECTION BASED ON RESUME?",
    answer:
      "Selection is based on a holistic review of your Devfolio application, public GitHub repositories, past projects, and enthusiasm. We look for passionate builders who love shipping software.",
    characterSrc: "/faq/optimized/dr-strange.webp",
    characterW: 369,
    characterH: 420,
    runeLabel: "Doom Cipher mystic braid rune",
    runePaths: [
      "M12 6 L24 14 L12 22 L24 30",
      "M24 6 L12 14 L24 22 L12 30",
    ],
  },
  {
    question: "ARE BEGINNERS WELCOME TO PARTICIPATE?",
    answer:
      "100% yes! HackSync is designed for all skill levels. We provide round-the-clock mentors, workshops, debugging support, and guidance to ensure every team can bring their vision to life.",
    characterSrc: "/faq/optimized/wolverine.webp",
    characterW: 390,
    characterH: 420,
    runeLabel: "Doom Cipher L triple-claw rune",
    runePaths: [
      "M7 29 L18 7 L29 29",
      "M12 29 L20 13",
      "M17 29 L23 19",
    ],
  },
];

export default function FAQSection() {
  // Mobile/touch accordion state (unchanged default open index = 0)
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  // Desktop mouse/keyboard hover + pin state
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const [pinnedIndex, setPinnedIndex] = useState<number | null>(null);

  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const anchorRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const clickAudioRef = useRef<HTMLAudioElement | null>(null);
  const lastHoveredRef = useRef<number | null>(null);

  const activeIndex = hoveredIndex ?? focusedIndex ?? pinnedIndex;

  useEffect(() => {
    const audio = new Audio("/click.mp3");
    audio.preload = "auto";
    audio.volume = 0.45;
    clickAudioRef.current = audio;

    return () => {
      audio.pause();
      clickAudioRef.current = null;
    };
  }, []);

  const playHoverClick = useCallback(() => {
    const audio = clickAudioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Ignore browser autoplay gate before first user gesture
      });
    }
  }, []);

  const handleDesktopHover = useCallback(
    (index: number) => {
      if (lastHoveredRef.current !== index) {
        lastHoveredRef.current = index;
        playHoverClick();
      }
      setHoveredIndex(index);
    },
    [playHoverClick]
  );

  const handleDesktopListLeave = useCallback(() => {
    lastHoveredRef.current = null;
    setHoveredIndex(null);
  }, []);

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  // Clamp visible desktop character + cloud stage inside viewport bounds via CSS variable
  const updateCardClamp = useCallback((idx: number | null) => {
    if (idx === null) return;
    const rowEl = rowRefs.current[idx];
    const anchorEl = anchorRefs.current[idx];
    if (!rowEl || !anchorEl) return;

    const rowRect = rowEl.getBoundingClientRect();
    const stageHeight = anchorEl.offsetHeight;
    const rowMid = rowRect.top + rowRect.height / 2;
    const halfH = stageHeight / 2;

    const minTop = 88; // clear fixed navbar & top edge
    const maxBottom = window.innerHeight - 16;

    let shift = 0;
    if (rowMid - halfH < minTop) {
      shift = minTop - (rowMid - halfH);
    } else if (rowMid + halfH > maxBottom) {
      shift = maxBottom - (rowMid + halfH);
    }
    anchorEl.style.setProperty("--card-shift-y", `${Math.round(shift)}px`);
  }, []);

  useEffect(() => {
    updateCardClamp(activeIndex);
    if (activeIndex === null) return;

    const handleReposition = () => updateCardClamp(activeIndex);
    window.addEventListener("scroll", handleReposition, { passive: true });
    window.addEventListener("resize", handleReposition);
    return () => {
      window.removeEventListener("scroll", handleReposition);
      window.removeEventListener("resize", handleReposition);
    };
  }, [activeIndex, updateCardClamp]);

  // Escape unpins any pinned card on desktop
  useEffect(() => {
    if (pinnedIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPinnedIndex(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [pinnedIndex]);

  const handleDesktopRowClick = (index: number) => {
    setPinnedIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section
      id="faq"
      className="relative w-full py-24 sm:py-32 px-4 sm:px-6 lg:px-8 bg-transparent overflow-hidden"
    >
      {/* ================================================================= */}
      {/* MOBILE & TOUCH PRESENTATION (Exact existing accordion unchanged)  */}
      {/* ================================================================= */}
      <div className="faq-mobile-view max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#789B63]/30 bg-[#101510]/80 backdrop-blur-md mb-4 shadow-[0_0_15px_rgba(120,155,99,0.15)]">
            <HelpCircle className="w-3.5 h-3.5 text-[#A8C58B]" />
            <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#A8C58B]">
              CLEARANCE INTEL
            </span>
          </div>

          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-[#F0EEE6] mb-4">
            FREQUENTLY ASKED{" "}
            <span className="bg-gradient-to-r from-[#A8C58B] via-[#C3D5A4] to-[#789B63] bg-clip-text text-transparent">
              QUESTIONS
            </span>
          </h2>

          <div className="w-24 h-1 bg-gradient-to-r from-transparent via-[#789B63]/60 to-transparent mx-auto rounded-full shadow-[0_0_10px_rgba(120,155,99,0.3)]" />

          <p className="mt-4 text-xs sm:text-sm font-mono text-[#C5C7BD] uppercase tracking-widest">
            Everything you need to know before initiating the protocol
          </p>
        </div>

        {/* Accordions List */}
        <div className="flex flex-col gap-4">
          {FAQS.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
                  isOpen
                    ? "border-[#789B63]/50 bg-[#101510]/90 shadow-[0_4px_25px_rgba(0,0,0,0.5)]"
                    : "border-[#789B63]/15 bg-[#080A09]/70 hover:border-[#789B63]/30 hover:bg-[#101510]/60"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleAccordion(index)}
                  className="w-full flex items-center justify-between p-5 sm:p-6 text-left cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Sparkles
                      className={`w-4 h-4 transition-colors ${
                        isOpen ? "text-[#A8C58B]" : "text-[#596157]"
                      }`}
                    />
                    <span
                      className={`text-sm sm:text-base font-mono font-bold tracking-wide uppercase transition-colors ${
                        isOpen ? "text-[#F0EEE6]" : "text-[#C5C7BD]"
                      }`}
                    >
                      {faq.question}
                    </span>
                  </div>

                  <div
                    className={`w-8 h-8 rounded-full border border-[#789B63]/30 flex items-center justify-center transition-transform duration-300 ${
                      isOpen
                        ? "rotate-180 bg-[#789B63]/20 text-[#A8C58B] border-[#789B63]/50"
                        : "text-[#858B80]"
                    }`}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 sm:px-6 pb-6 pt-1 text-xs sm:text-sm text-[#C5C7BD] font-light leading-relaxed border-t border-[#19231C]/60">
                    <p>{faq.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ================================================================= */}
      {/* DESKTOP MOUSE PRESENTATION                                        */}
      {/* Only visible when (min-width: 768px) & (hover: hover) & (pointer: fine) */}
      {/* ================================================================= */}
      <div className="faq-desktop-view relative z-10 w-full">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 mb-10">
          <h2
            className={`${russoOne.className} text-4xl lg:text-5xl text-[#F0EEE6] tracking-tight text-left`}
          >
            FREQUENTLY ASKED QUESTIONS
          </h2>
        </div>

        <div
          className="faq-desktop-list w-full"
          onMouseLeave={handleDesktopListLeave}
        >
          {FAQS.map((faq, index) => {
            const isPinned = pinnedIndex === index;
            const isCardOpen = activeIndex === index;
            const isRowActive = isCardOpen || isPinned;

            return (
              <div
                key={faq.question}
                ref={(el) => {
                  rowRefs.current[index] = el;
                }}
                data-active={isRowActive ? "true" : "false"}
                data-card-open={isCardOpen ? "true" : "false"}
                className="faq-row-wrap"
                onMouseEnter={() => handleDesktopHover(index)}
              >
                <button
                  type="button"
                  id={`faq-q-${index}`}
                  aria-expanded={isPinned}
                  aria-controls={`faq-a-${index}`}
                  onClick={() => handleDesktopRowClick(index)}
                  onFocus={(e) => {
                    if (e.currentTarget.matches(":focus-visible")) {
                      setFocusedIndex(index);
                    }
                  }}
                  onBlur={() =>
                    setFocusedIndex((prev) => (prev === index ? null : prev))
                  }
                  className="faq-row-btn"
                >
                  <span className="faq-row-inner">
                    <span className="faq-rune" aria-hidden="true">
                      <svg
                        viewBox="0 0 36 36"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="faq-rune-svg"
                      >
                        {faq.runeCircle && (
                          <circle
                            cx={faq.runeCircle.cx}
                            cy={faq.runeCircle.cy}
                            r={faq.runeCircle.r}
                          />
                        )}
                        {faq.runePaths.map((d) => (
                          <path key={d} d={d} />
                        ))}
                      </svg>
                    </span>
                    <span className={`${russoOne.className} faq-row-text`}>
                      {faq.question}
                    </span>
                  </span>
                </button>

                {/* Always mounted in DOM; closed state hidden with visibility:hidden & opacity:0 */}
                <div className="faq-card-pos" aria-hidden={!isCardOpen}>
                  <div
                    ref={(el) => {
                      anchorRefs.current[index] = el;
                    }}
                    className="faq-card-anchor"
                  >
                    {/* Character pop-in + subtle float beside the comic cloud */}
                    <div className="faq-char-slot" aria-hidden="true">
                      <div className="faq-char-float">
                        <Image
                          src={faq.characterSrc}
                          alt=""
                          width={faq.characterW}
                          height={faq.characterH}
                          className="faq-char-img"
                          loading="eager"
                        />
                      </div>
                    </div>

                    <div
                      ref={(el) => {
                        cardRefs.current[index] = el;
                      }}
                      id={`faq-a-${index}`}
                      role="region"
                      aria-labelledby={`faq-q-${index}`}
                      className="faq-card font-sans"
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 460 250"
                        preserveAspectRatio="none"
                        className="faq-cloud-svg"
                      >
                        <path
                          d="M 74,30 C 96,4 158,4 184,24 C 214,2 278,4 304,26 C 336,6 402,14 416,52 C 454,66 456,118 432,146 C 454,182 424,226 376,222 C 348,246 286,246 260,224 C 226,246 160,244 138,220 C 90,232 42,204 52,160 C 18,142 18,86 50,66 C 40,36 58,20 74,30 Z"
                          fill="#EFECE2"
                          stroke="#07130A"
                          strokeWidth="2.5"
                          vectorEffect="non-scaling-stroke"
                        />
                        <circle
                          cx="28"
                          cy="194"
                          r="11"
                          fill="#EFECE2"
                          stroke="#07130A"
                          strokeWidth="2.5"
                          vectorEffect="non-scaling-stroke"
                        />
                        <circle
                          cx="10"
                          cy="214"
                          r="6.5"
                          fill="#EFECE2"
                          stroke="#07130A"
                          strokeWidth="2.5"
                          vectorEffect="non-scaling-stroke"
                        />
                      </svg>
                      <p className="faq-card-body">{faq.answer}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
