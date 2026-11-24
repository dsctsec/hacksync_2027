import Image from "next/image";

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
  let milestone = 0;
  return (
    <section id="timeline" className="hs-comic hs-timeline" aria-labelledby="timeline-title">
      <header className="hs-timelineHeading"><p className="hs-chapter">From the first idea to the final reveal</p><h2 id="timeline-title">THE PLOT<br />UNFOLDS.</h2><p className="hs-scheduleNote">Existing schedule · 14–16 January 2026<br />Retained for reference; the 2027 event is 22–23 January.</p></header>
      <div className="hs-timelineJourney">
        {Object.entries(TIMELINE_DATA).map(([key, day], dayIndex) => (
          <div className="hs-timelineDay" key={key}>
            <div className="hs-dayHeading"><span>{day.label}</span><h3>{day.date}</h3></div>
            <ol className="hs-milestones" start={milestone + 1}>
              {day.events.map((event, index) => {
                milestone += 1;
                return <li key={event.title} className="hs-milestone">
                  <svg className="hs-routeSegment" viewBox="0 0 1000 240" preserveAspectRatio="none" aria-hidden="true"><path d="M500 0 C500 60 825 30 825 120 S500 180 500 240" /></svg>
                  <span className="hs-milestoneNumber">{String(milestone).padStart(2, "0")}</span>
                  <article className="hs-milestoneCaption"><span className="hs-eventTime">{event.time}</span><h4>{event.title}</h4><p>{event.description}</p></article>
                  {index === 1 && <div className="hs-timelineArt"><Image src={dayIndex === 0 ? "/gallary/Tony Star ( marvel).jpg" : dayIndex === 1 ? "/gallary/Thor.jpg" : "/gallary/spiderman.jpg"} alt="" fill sizes="(max-width: 700px) 1px, 36vw" /></div>}
                </li>;
              })}
            </ol>
          </div>
        ))}
      </div>
    </section>
  );
}
