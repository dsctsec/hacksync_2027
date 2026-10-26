"use client";

import { useState } from "react";
import { Clock, CheckCircle2, ChevronRight, CalendarDays } from "lucide-react";

interface TimelineEvent {
  time: string;
  title: string;
  description: string;
  status?: "upcoming" | "active" | "completed";
}

const TIMELINE_DATA: Record<string, { label: string; date: string; events: TimelineEvent[] }> = {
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
  const [activeDay, setActiveDay] = useState<"day1" | "day2" | "day3">("day1");

  const currentSchedule = TIMELINE_DATA[activeDay];

  return (
    <section
      id="timeline"
      className="relative w-full py-24 sm:py-32 px-4 sm:px-6 lg:px-8 bg-transparent overflow-hidden"
    >
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-emerald-900/60 bg-emerald-950/20 backdrop-blur-md mb-4 shadow-[0_0_15px_rgba(0,255,156,0.1)]">
            <CalendarDays className="w-3.5 h-3.5 text-[#00ff9c]" />
            <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#00ff9c]">
              OPERATION PROTOCOL
            </span>
          </div>

          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-white mb-4">
            MISSION <span className="bg-gradient-to-r from-[#00ff9c] to-emerald-400 bg-clip-text text-transparent">TIMELINE</span>
          </h2>

          <div className="w-24 h-1 bg-gradient-to-r from-transparent via-[#00ff9c] to-transparent mx-auto rounded-full shadow-[0_0_10px_#00ff9c]" />

          <p className="mt-4 text-xs sm:text-sm font-mono text-zinc-400 uppercase tracking-widest">
            24 Hours of Precision-Engineered Execution
          </p>
        </div>

        {/* Day Selector Tabs */}
        <div className="flex justify-center mb-16">
          <div className="inline-flex p-1.5 rounded-2xl border border-emerald-900/50 bg-black/80 backdrop-blur-xl shadow-[0_0_30px_rgba(0,255,156,0.1)]">
            {(["day1", "day2", "day3"] as const).map((dayKey) => {
              const day = TIMELINE_DATA[dayKey];
              const isActive = activeDay === dayKey;
              return (
                <button
                  key={dayKey}
                  type="button"
                  onClick={() => setActiveDay(dayKey)}
                  className={`relative px-5 sm:px-8 py-2.5 rounded-xl font-mono text-xs sm:text-sm uppercase tracking-wider font-bold transition-all duration-300 cursor-pointer ${
                    isActive
                      ? "text-black bg-[#00ff9c] shadow-[0_0_20px_rgba(0,255,156,0.5)] scale-105"
                      : "text-zinc-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <span>{day.label}</span>
                  <span className="block text-[10px] opacity-75 font-normal tracking-tight">
                    {day.date.split(" ")[0]} JAN
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Timeline Flow */}
        <div className="relative">
          {/* Central Laser Energy Conduit */}
          <div className="absolute left-6 md:left-1/2 -translate-x-1/2 top-4 bottom-4 w-[2px] bg-gradient-to-b from-transparent via-[#00ff9c] to-transparent shadow-[0_0_12px_#00ff9c]" />

          <div className="flex flex-col gap-10">
            {currentSchedule.events.map((event, idx) => {
              const isEven = idx % 2 === 0;
              return (
                <div
                  key={idx}
                  className={`relative flex flex-col md:flex-row items-start ${
                    isEven ? "md:flex-row-reverse" : ""
                  } gap-6 md:gap-12 pl-14 md:pl-0`}
                >
                  {/* Glowing Node Pulse on Center Conduit */}
                  <div className="absolute left-6 md:left-1/2 -translate-x-1/2 top-6 w-5 h-5 rounded-full bg-black border-2 border-[#00ff9c] flex items-center justify-center shadow-[0_0_15px_#00ff9c] z-10">
                    <div className="w-2 h-2 rounded-full bg-[#00ff9c] animate-pulse" />
                  </div>

                  {/* Event Card */}
                  <div
                    className={`w-full md:w-[calc(50%-2rem)] rounded-3xl border border-emerald-500/20 bg-zinc-950/75 backdrop-blur-xl p-6 sm:p-7 shadow-[0_0_25px_rgba(0,255,156,0.06)] hover:border-emerald-500/50 hover:shadow-[0_0_35px_rgba(0,255,156,0.15)] transition-all duration-300 ${
                      isEven ? "md:text-left" : "md:text-left"
                    }`}
                  >
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-emerald-500/30 bg-emerald-950/40 text-[#00ff9c] font-mono text-xs font-semibold mb-3 shadow-[0_0_10px_rgba(0,255,156,0.2)]">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{event.time}</span>
                    </div>

                    <h4 className="text-xl sm:text-2xl font-bold font-mono text-white mb-2 tracking-tight">
                      {event.title}
                    </h4>

                    <p className="text-zinc-400 text-xs sm:text-sm font-light leading-relaxed">
                      {event.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Motivational Lore Quote from HackSync */}
        <div className="mt-20 text-center">
          <p className="font-serif italic text-sm sm:text-base text-zinc-400 tracking-wide max-w-xl mx-auto">
            &ldquo;The <span className="text-[#00ff9c] font-semibold not-italic">multiverse</span> yields only to those bold enough to <span className="text-white font-semibold not-italic">conquer</span> it.&rdquo;
          </p>
        </div>
      </div>
    </section>
  );
}
