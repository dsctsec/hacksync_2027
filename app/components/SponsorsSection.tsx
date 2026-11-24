
interface Sponsor {
  name: string;
  tier: string;
  category: string;
  description: string;
  url: string;
}

const SPONSORS: Sponsor[] = [
  {
    name: "Devfolio",
    tier: "Title Platform Partner",
    category: "PLATFORM",
    description: "India's largest hackathon and developer application ecosystem.",
    url: "https://devfolio.co",
  },
  {
    name: "ETHIndia",
    tier: "Web3 Innovation Sponsor",
    category: "BLOCKCHAIN",
    description: "Asia's biggest Ethereum hackathon and decentralized developer community.",
    url: "https://ethindia.co",
  },
  {
    name: "TheDevArmy",
    tier: "Community Partner",
    category: "COMMUNITY",
    description: "Elite community of engineers, open-source contributors, and builders.",
    url: "https://thedevarmy.com",
  },
  {
    name: "InterviewBuddy",
    tier: "Career Evaluation Partner",
    category: "CAREER",
    description: "Mock technical interview prep platform with seasoned industry mentors.",
    url: "https://interviewbuddy.net",
  },
  {
    name: "Wolfram Language",
    tier: "Computational Technology",
    category: "COMPUTE",
    description: "World-class computation engine and mathematical modeling software.",
    url: "https://wolfram.com",
  },
  {
    name: "Fyre Gig",
    tier: "Gifting & Swag Partner",
    category: "SWAG",
    description: "Exclusive creator merchandising and hacker swags for winners.",
    url: "https://fyregig.com",
  },
  {
    name: "TC Global",
    tier: "Global Education Partner",
    category: "EDUCATION",
    description: "Empowering global higher education and international career pathways.",
    url: "https://tcglobal.com",
  },
];

export default function SponsorsSection() {
  return <section id="sponsors" className="hs-comic hs-sponsors" aria-labelledby="sponsors-title">
    <header className="hs-sponsorHeading"><h2 id="sponsors-title">GREAT MINDS.<br />STRONG ALLIES.</h2><p>Previous & current partners</p></header>
    <div className="hs-partnerList">{SPONSORS.map(sponsor => <a key={sponsor.name} href={sponsor.url} target="_blank" rel="noopener noreferrer" className="hs-partner">
      <h3>{sponsor.name}</h3><div><span>{sponsor.tier}</span><p>{sponsor.description}</p></div><span className="hs-partnerVisit" aria-label="Visit partner website">↗</span>
    </a>)}</div>
    <div className="hs-sponsorContact"><div><h3>Interested in sponsoring HackSync 2.0?</h3><p>Connect with 500+ pre-vetted engineers, launch API challenges, hire top tech talent, and elevate your brand presence.</p></div><a className="hs-inkButton" href="mailto:dsctsec@gmail.com">Partner with us</a></div>
  </section>;
}
