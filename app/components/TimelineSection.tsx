"use client";

import { useState, useRef, useEffect } from "react";
import {
  CalendarDays,
  Clock,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Flame,
  Radio,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import VintageTVMonitor from "./VintageTVMonitor";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface TimelineEvent {
  time: string;
  title: string;
  description: string;
  status?: "upcoming" | "active" | "completed";
}

const TIMELINE_DATA: Record<
  string,
  { label: string; date: string; events: TimelineEvent[] }
> = {
  day1: {
    label: "DAY 1",
    date: "14TH JANUARY 2026",
    events: [
      {
        time: "05:00 – 05:30 PM",
        title: "Welcome and further instructions",
        description:
          "Opening ceremony, rules disclosure, platform orientation, and guidelines briefed by GDG TSEC core team.",
      },
      {
        time: "06:00 PM",
        title: "PS Release and PS form Submission",
        description:
          "Problem statements unlocked across Web, AI/ML, Blockchain, and Open Innovation domains.",
      },
      {
        time: "06:45 PM",
        title: "Final PS allocation and Hacking Begins!",
        description:
          "Official timer initiated. Git repositories initialized and live hacking commencing across teams.",
      },
      {
        time: "09:30 PM",
        title: "Mentorship Round 1: Architecture Review",
        description:
          "Domain specialists assess initial system architecture, tech stack suitability, and feasibility.",
      },
    ],
  },
  day2: {
    label: "DAY 2",
    date: "15TH JANUARY 2026",
    events: [
      {
        time: "09:00 AM",
        title: "Mid-Evaluation Checkpoint & Progress Audit",
        description:
          "Core logic verification, baseline feature inspection, and technical milestone evaluations.",
      },
      {
        time: "02:00 PM",
        title: "Mentorship Round 2: Refinement & Polishing",
        description:
          "One-on-one debugging assistance, API integration reviews, and optimization feedback.",
      },
      {
        time: "08:00 PM",
        title: "Pitch Deck Preparation & Dry Run",
        description:
          "Mentors critique demo flow, pitch structure, slide decks, and live prototype stability.",
      },
      {
        time: "11:30 PM",
        title: "Midnight Sprint & Energy Check",
        description:
          "Late-night developer lounge, coffee refills, and critical bug triage before final morning crunch.",
      },
    ],
  },
  day3: {
    label: "DAY 3",
    date: "16TH JANUARY 2026",
    events: [
      {
        time: "09:00 AM",
        title: "Final Code Freeze & Devfolio Submission",
        description:
          "All commits pushed. Final video demos, documentation, and live deployments locked on Devfolio.",
      },
      {
        time: "11:00 AM",
        title: "Grand Jury Defense & Project Demonstrations",
        description:
          "Teams present their solutions live before an esteemed panel of industry leaders and judges.",
      },
      {
        time: "03:00 PM",
        title: "Closing Ceremony & Winner Declaration",
        description:
          "Announcing domain victors, runner-ups, sponsor bounties, and concluding HackSync 2.0.",
      },
    ],
  },
};

export default function TimelineSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeDay, setActiveDay] = useState<"day1" | "day2" | "day3">("day1");
  const [showFullDossier, setShowFullDossier] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    // Respect user's motion preferences
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) {
      setPrefersReducedMotion(true);
      return;
    }

    const ctx = gsap.context(() => {
      const section = sectionRef.current;
      if (!section) return;

      // Pinned scrubbed ScrollTrigger mapping scroll directly to the 3D TV & timeline branches
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => `+=${Math.round(window.innerHeight * 4.8)}`,
        pin: true,
        pinSpacing: true,
        scrub: 1.0,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          setScrollProgress(self.progress);
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const currentSchedule = TIMELINE_DATA[activeDay];

  // If reduced motion is requested, render the accessible timeline cards directly
  if (prefersReducedMotion) {
    return (
      <section
        id="timeline"
        className="relative w-full py-24 sm:py-32 px-4 sm:px-6 lg:px-8 bg-transparent"
      >
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-[#F0EEE6] mb-4">
              MISSION{" "}
              <span className="bg-gradient-to-r from-[#A8C58B] via-[#C3D5A4] to-[#789B63] bg-clip-text text-transparent">
                TIMELINE
              </span>
            </h2>
            <p className="text-xs sm:text-sm font-mono text-[#C5C7BD] uppercase tracking-widest">
              24 Hours of Precision-Engineered Execution
            </p>
          </div>

          <div className="flex justify-center mb-12">
            <div className="inline-flex p-1.5 rounded-2xl border border-[#789B63]/25 bg-[#101510]/90">
              {(["day1", "day2", "day3"] as const).map((dayKey) => {
                const day = TIMELINE_DATA[dayKey];
                const isActive = activeDay === dayKey;
                return (
                  <button
                    key={dayKey}
                    type="button"
                    onClick={() => setActiveDay(dayKey)}
                    className={`px-5 py-2 rounded-xl font-mono text-xs uppercase font-bold transition-all ${
                      isActive
                        ? "text-[#080A09] bg-[#A8C58B]"
                        : "text-[#858B80] hover:text-[#F0EEE6]"
                    }`}
                  >
                    {day.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-6">
            {currentSchedule.events.map((evt, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl border border-[#789B63]/20 bg-[#101510]/80 text-left"
              >
                <div className="text-xs font-mono text-[#A8C58B] mb-2 font-bold">
                  {evt.time}
                </div>
                <h3 className="text-lg font-bold text-[#F0EEE6] mb-2">{evt.title}</h3>
                <p className="text-sm text-[#C5C7BD]">{evt.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Active Phase Label based on scroll progress
  let activePhaseLabel = "TVA SURVEILLANCE // ENTERING SECTOR";
  if (scrollProgress >= 0.16 && scrollProgress < 0.32) {
    activePhaseLabel = "INITIATING SACRED TIMELINE";
  } else if (scrollProgress >= 0.32 && scrollProgress < 0.52) {
    activePhaseLabel = "DAY 01 // INCEPTION BRANCHES FORMING";
  } else if (scrollProgress >= 0.52 && scrollProgress < 0.70) {
    activePhaseLabel = "DAY 02 // ACCELERATION & MENTORSHIP";
  } else if (scrollProgress >= 0.70 && scrollProgress < 0.80) {
    activePhaseLabel = "DAY 03 // CLIMAX & VICTORY CEREMONY";
  } else if (scrollProgress >= 0.80) {
    activePhaseLabel = "TIMELINE STABILIZED // TRANSITIONING";
  }

  return (
    <section
      id="timeline"
      ref={sectionRef}
      className="relative z-10 w-full h-screen min-h-[100svh] bg-transparent overflow-hidden select-none"
    >
      {/* 
        3D TVA Monitor Viewport:
        Renders the real 3D vintage_tv.glb model centered in the 3D scene.
        Its CRT screen contains the animated Sacred Timeline & growing branches.
      */}
      <div className="absolute inset-0 w-full h-full z-10">
        <VintageTVMonitor progress={scrollProgress} className="w-full h-full" />
      </div>

      {/* Floating Header UI: Fades smoothly as TV enlarges into full focus */}
      <div
        className="absolute top-0 left-0 right-0 z-30 pointer-events-none pt-20 sm:pt-24 px-6 sm:px-10 flex flex-col items-center text-center transition-opacity duration-300"
        style={{
          opacity: Math.max(0, 1 - scrollProgress * 6),
          transform: `translateY(${scrollProgress * -20}px)`,
        }}
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#806B45]/40 bg-[#101510]/80 backdrop-blur-md mb-2 shadow-[0_0_15px_rgba(185,154,96,0.15)]">
          <CalendarDays className="w-3.5 h-3.5 text-[#B99A60]" />
          <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#B99A60] font-bold">
            TVA PROTOCOL // SACRED TIMELINE
          </span>
        </div>

        <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight text-[#F0EEE6] drop-shadow-[0_4px_25px_rgba(0,0,0,0.95)]">
          MISSION{" "}
          <span className="bg-gradient-to-r from-[#B99A60] via-[#D4BE8A] to-[#A8C58B] bg-clip-text text-transparent">
            TIMELINE
          </span>
        </h2>
      </div>

      {/* Bottom Floating Telemetry & Dossier Access HUD */}
      <div
        className="absolute bottom-6 sm:bottom-8 left-0 right-0 z-30 px-6 sm:px-12 flex items-center justify-between pointer-events-none transition-all duration-300"
        style={{
          opacity: scrollProgress > 0.78 ? Math.max(0, 1 - (scrollProgress - 0.78) / 0.12) : 1,
          transform: scrollProgress > 0.78 ? `translateY(${(scrollProgress - 0.78) * 80}px)` : "none",
        }}
      >
        {/* Left: Live Chrono Status */}
        <div className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-white/10 bg-[#101510]/85 backdrop-blur-md shadow-lg pointer-events-auto">
          <Radio className="w-3.5 h-3.5 text-[#A8C58B] animate-pulse" />
          <span className="text-[10px] sm:text-xs font-mono font-bold text-[#C5C7BD] tracking-wider">
            {activePhaseLabel}
          </span>
        </div>

        {/* Right: Full Event Dossier Drawer Toggle */}
        <button
          type="button"
          onClick={() => setShowFullDossier(!showFullDossier)}
          className="group inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#806B45]/40 bg-[#101510]/80 hover:bg-[#19231C]/60 hover:border-[#B99A60] text-xs font-mono font-bold text-[#D4BE8A] transition-all shadow-[0_0_20px_rgba(185,154,96,0.15)] pointer-events-auto cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#B99A60] group-hover:scale-110 transition-transform" />
          <span className="text-[#D4BE8A]">
            {showFullDossier ? "Close Dossier" : "Event Dossier"}
          </span>
          {showFullDossier ? (
            <ChevronDown className="w-3.5 h-3.5 text-[#C5C7BD]" />
          ) : (
            <ChevronUp className="w-3.5 h-3.5 text-[#C5C7BD]" />
          )}
        </button>
      </div>

      {/* 
        Slide-up Full Event Dossier Modal:
        Allows users to inspect complete detailed descriptions of all 11 events 
        across Day 1, Day 2, and Day 3 without leaving the 3D monitor experience.
      */}
      {showFullDossier && (
        <div className="absolute inset-x-4 sm:inset-x-auto sm:right-8 sm:w-[480px] bottom-20 z-40 max-h-[70vh] flex flex-col rounded-3xl border border-[#806B45]/30 bg-[#080A09]/95 backdrop-blur-2xl p-5 sm:p-6 shadow-[0_10px_40px_rgba(0,0,0,0.8)] animate-in fade-in slide-in-from-bottom-4 duration-300 overflow-hidden">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#789B63]/15">
            <div>
              <h3 className="text-sm font-mono font-black uppercase text-[#F0EEE6] tracking-wider flex items-center gap-2">
                <Flame className="w-4 h-4 text-[#B99A60]" />
                <span>CHRONOLOGICAL DOSSIER</span>
              </h3>
              <p className="text-[10px] font-mono text-[#858B80]">
                11 Precision-Engineered Hackathon Milestones
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowFullDossier(false)}
              className="text-xs font-mono text-[#C5C7BD] hover:text-[#F0EEE6] px-2 py-1 rounded-md bg-white/5"
            >
              ✕
            </button>
          </div>

          {/* Day Selector Pills */}
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#101510] border border-[#789B63]/15 mb-4">
            {(["day1", "day2", "day3"] as const).map((dayKey) => {
              const day = TIMELINE_DATA[dayKey];
              const isActive = activeDay === dayKey;
              return (
                <button
                  key={dayKey}
                  type="button"
                  onClick={() => setActiveDay(dayKey)}
                  className={`py-1.5 rounded-lg font-mono text-[11px] font-bold uppercase transition-all ${
                    isActive
                      ? "bg-[#B99A60] text-[#080A09] shadow-sm"
                      : "text-[#C5C7BD] hover:text-[#F0EEE6]"
                  }`}
                >
                  {day.label}
                </button>
              );
            })}
          </div>

          {/* Scrollable Event List */}
          <div className="flex-1 overflow-y-auto pr-1 space-y-3.5 custom-scrollbar">
            {currentSchedule.events.map((evt, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-2xl border border-[#789B63]/20 bg-[#101510]/85 hover:border-[#789B63]/40 transition-colors"
              >
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-[#806B45]/30 bg-[#19231C]/60 text-[#D4BE8A] font-mono text-[10px] font-bold mb-1.5">
                  <Clock className="w-3 h-3" />
                  <span>{evt.time}</span>
                </div>

                <h4 className="text-xs sm:text-sm font-bold font-mono text-[#F0EEE6] mb-1">
                  {evt.title}
                </h4>

                <p className="text-[11px] text-[#C5C7BD] font-light leading-relaxed">
                  {evt.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
