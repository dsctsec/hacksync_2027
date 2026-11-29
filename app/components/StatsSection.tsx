
const STATS = [
  {
    value: "500+",
    label: "REGISTRATIONS",
    description: "Passionate engineers and designers competing from leading universities.",
  },
  {
    value: "45+",
    label: "PROJECTS MADE",
    description: "Fully functioning prototypes shipped and deployed in 24 hours.",
  },
  {
    value: "5+",
    label: "CITIES REPRESENTED",
    description: "Multiverse presence from major technological hubs across the nation.",
  },
  {
    value: "₹60K+",
    label: "BOUNTY POOL",
    description: "Cash prizes, sponsored tool credits, and premium hardware swags.",
  },
];

export default function StatsSection() {
  return <section id="stats" className="hs-comic hs-stats" aria-labelledby="stats-title"><header><p className="hs-chapter">HackSync, by the numbers</p><h2 id="stats-title">STRENGTH<br />IN NUMBERS.</h2></header><dl className="hs-statsLedger">{STATS.map(stat => <div key={stat.label}><dt>{stat.label.toLowerCase()}</dt><dd><strong>{stat.value}</strong><p>{stat.description}</p></dd></div>)}</dl></section>;
}
