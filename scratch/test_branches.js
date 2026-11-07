// Small node script to test timeline drawing logic using node-canvas or math verification
console.log('Verifying branch geometry math...');
const events = [
  { day: 1, time: "05:00 PM", title: "Welcome & Briefing", desc: "Opening ceremony & rules", originX: 220, targetX: 290, targetY: 340, color: "#f59e0b" },
  { day: 1, time: "06:00 PM", title: "PS Release", desc: "Problem statements unlocked", originX: 340, targetX: 420, targetY: 740, color: "#fbbf24" },
  { day: 1, time: "06:45 PM", title: "Hacking Begins!", desc: "Timer starts, git repos live", originX: 460, targetX: 540, targetY: 220, color: "#f59e0b" },
  { day: 1, time: "09:30 PM", title: "Mentorship Round 1", desc: "Architecture & stack review", originX: 580, targetX: 660, targetY: 860, color: "#fbbf24" },
  { day: 2, time: "09:00 AM", title: "Mid-Eval Checkpoint", desc: "Core logic audit", originX: 780, targetX: 860, targetY: 320, color: "#38bdf8" },
  { day: 2, time: "02:00 PM", title: "Mentorship Round 2", desc: "API & optimization tuning", originX: 920, targetX: 1000, targetY: 760, color: "#00ff9c" },
  { day: 2, time: "08:00 PM", title: "Pitch Deck Dry Run", desc: "Demo flow & slide reviews", originX: 1060, targetX: 1140, targetY: 200, color: "#38bdf8" },
  { day: 2, time: "11:30 PM", title: "Midnight Sprint", desc: "Late-night bug triage", originX: 1200, targetX: 1280, targetY: 880, color: "#00ff9c" },
  { day: 3, time: "09:00 AM", title: "Final Code Freeze", desc: "Devfolio submission locked", originX: 1400, targetX: 1480, targetY: 260, color: "#c084fc" },
  { day: 3, time: "11:00 AM", title: "Grand Jury Defense", desc: "Live project demonstrations", originX: 1540, targetX: 1640, targetY: 800, color: "#ec4899" },
  { day: 3, time: "03:00 PM", title: "Closing Ceremony", desc: "Winners & bounties declared", originX: 1720, targetX: 1820, targetY: 360, color: "#fbbf24" },
];
console.log('Events count:', events.length);
events.forEach((e, i) => {
  console.log(`Event ${i+1}: Day ${e.day} [${e.time}] -> ${e.title} at (${e.targetX}, ${e.targetY})`);
});
