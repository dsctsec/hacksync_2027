import TVATimeline from "./TVATimeline";
import "./TVATimeline.css";

interface TimelineEvent {
  time: string;
  title: string;
  description: string;
  status?: "upcoming" | "active" | "completed";
}

const TIMELINE_DATA: Record<
  string,
  { label: string; date: string; mode: string; events: TimelineEvent[] }
> = {
  day1: {
    label: "DAY 1",
    date: "20 JAN 2027",
    mode: "ONLINE",
    events: [
      {
        time: "10:00 A.M.",
        title: "PS Release (Temporary)",
        description:
          "Provisional problem statements released across Web, AI/ML, and Blockchain so teams can start exploring ideas.",
      },
      {
        time: "6:00 P.M.",
        title: "Inauguration & PS Allocation",
        description:
          "Official inauguration ceremony followed by final problem statement allocation for shortlisted teams.",
      },
      {
        time: "7:00 P.M.",
        title: "Hackathon Starts",
        description:
          "The 24-hour online build round kicks off officially as teams initialize repositories and start building.",
      },
    ],
  },
  day2: {
    label: "DAY 2",
    date: "21 JAN 2027",
    mode: "ONLINE",
    events: [
      {
        time: "11:00 A.M.",
        title: "Mentoring Round",
        description:
          "Focused 5-minute mentoring sessions per team with technical mentors for architecture and implementation feedback.",
      },
      {
        time: "7:00 P.M.",
        title: "Hackathon Ends & Judging Begins",
        description:
          "The 24-hour online coding round concludes and internal judging begins to shortlist the top 15 finalist teams.",
      },
    ],
  },
  day3: {
    label: "DAY 3",
    date: "22 JAN 2027",
    mode: "OFFLINE · TSEC",
    events: [
      {
        time: "9:30 A.M.",
        title: "Hackathon Teams Reporting",
        description:
          "Top 15 shortlisted teams report offline at Thadomal Shahani Engineering College, Bandra.",
      },
      {
        time: "10:00 A.M.",
        title: "Judging Begins",
        description:
          "Offline Round 2 finale judging starts with live project demonstrations before external industry experts.",
      },
      {
        time: "1:00 P.M.",
        title: "Lunch Break",
        description:
          "Midday lunch break and refreshments on campus before the final afternoon presentations.",
      },
      {
        time: "2:00 P.M.",
        title: "Round 2 Ends",
        description:
          "Concluding offline finale pitches wrap up and final scores are compiled by the jury.",
      },
      {
        time: "2:30 – 3:00 P.M.",
        title: "Results",
        description:
          "Winners announced across domains, concluding HackSync 3rd Edition.",
      },
    ],
  },
};

export default function TimelineSection() {
  const milestones = Object.values(TIMELINE_DATA).flatMap(({ label, date, mode, events }) =>
    events.map((event) => ({ ...event, day: label, date, mode })),
  );

  return (
    <section id="timeline" className="tva-section" aria-labelledby="timeline-title">
      <header className="tva-heading">
        <p className="tva-channel">TVA <span /> Temporal archives</p>
        <h2 id="timeline-title">Sacred<br />Timeline<span>.</span></h2>
        <p className="tva-archive">HackSync (3rd Edition) · 20–22 January 2027<br />Hybrid hackathon — 24h Online (20–21 Jan) &amp; Offline Finale (22 Jan at TSEC, Bandra).</p>
      </header>
      <TVATimeline milestones={milestones} />
    </section>
  );
}
