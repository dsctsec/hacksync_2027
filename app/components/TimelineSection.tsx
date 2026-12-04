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
  { label: string; date: string; events: TimelineEvent[] }
> = {
  day1: {
    label: "DAY 1",
    date: "22 JAN 2027",
    events: [
      {
        time: "8:00 A.M.",
        title: "Reporting",
        description:
          "Team check-in at Thadomal Shahani Engineering College, Bandra, with valid college ID and registration confirmation.",
      },
      {
        time: "9:00 A.M.",
        title: "Problem Statements Allocation",
        description:
          "Organizer-curated problem statements released across Web, AI/ML, and Blockchain; each team selects one and begins the 24-hour build.",
      },
      {
        time: "1:00 P.M.",
        title: "Lunch",
        description:
          "Midday refueling break on campus as teams architect core systems and initial prototypes.",
      },
      {
        time: "6:30 P.M.",
        title: "Mentor Interaction",
        description:
          "One-on-one technical guidance, architecture review, and debugging feedback with mentors.",
      },
      {
        time: "8:30 P.M.",
        title: "Dinner",
        description:
          "Evening meal before the overnight 24-hour development sprint at the venue.",
      },
    ],
  },
  day2: {
    label: "DAY 2",
    date: "23 JAN 2027",
    events: [
      {
        time: "8:00 A.M.",
        title: "Breakfast",
        description:
          "Morning fuel as teams finalize repositories, live demos, and presentation decks.",
      },
      {
        time: "9:00 A.M.",
        title: "Hackathon Concludes, Submission Closes",
        description:
          "The 24-hour build window concludes; final repositories and demo presentations are locked before the deadline.",
      },
      {
        time: "9:30 A.M.",
        title: "Judging Round 1",
        description:
          "Internal panel evaluates every team on innovation, technical complexity, feasibility, impact, and presentation.",
      },
      {
        time: "1:00 P.M.",
        title: "Top 15 Teams Announced",
        description:
          "The top 15 finalist teams advancing from internal evaluation to the grand finale are revealed.",
      },
      {
        time: "2:00 P.M.",
        title: "Judging Round 2",
        description:
          "The 15 finalists present live before an external panel of industry experts.",
      },
      {
        time: "4:00 P.M.",
        title: "Winners Declared",
        description:
          "External judges announce the champions and conclude HackSync 3.0.",
      },
    ],
  },
};

export default function TimelineSection() {
  const milestones = Object.values(TIMELINE_DATA).flatMap(({ label, date, events }) =>
    events.map((event) => ({ ...event, day: label, date })),
  );

  return (
    <section id="timeline" className="tva-section" aria-labelledby="timeline-title">
      <header className="tva-heading">
        <p className="tva-channel">TVA <span /> Temporal archives</p>
        <h2 id="timeline-title">Sacred<br />Timeline<span>.</span></h2>
        <p className="tva-archive">HackSync 3.0 · 22–23 January 2027<br />Offline 24-hour hackathon at TSEC, Bandra.</p>
      </header>
      <TVATimeline milestones={milestones} />
    </section>
  );
}
