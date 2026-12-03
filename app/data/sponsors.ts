export type SponsorLevel = "featured" | "ecosystem";

export interface SponsorItem {
  id: string;
  name: string;
  monogram: string;
  tier: string;
  category: string;
  level: SponsorLevel;
  description: string;
  url: string;
  accent: string;
}

export const SPONSOR_CONTACT_EMAIL = "dsctsec@gmail.com";

export const SPONSORS: SponsorItem[] = [
  {
    id: "devfolio",
    name: "Devfolio",
    monogram: "DF",
    tier: "Title Platform Partner",
    category: "PLATFORM",
    level: "featured",
    description:
      "India's largest hackathon and developer application ecosystem powering seamless team submissions and judging.",
    url: "https://devfolio.co",
    accent: "#B99A60",
  },
  {
    id: "ethindia",
    name: "ETHIndia",
    monogram: "ΞI",
    tier: "Web3 Innovation Sponsor",
    category: "BLOCKCHAIN",
    level: "featured",
    description:
      "Asia's biggest Ethereum hackathon and decentralized developer community fueling Web3 breakthroughs.",
    url: "https://ethindia.co",
    accent: "#D4BE8A",
  },
  {
    id: "thedevarmy",
    name: "TheDevArmy",
    monogram: "DA",
    tier: "Community Partner",
    category: "COMMUNITY",
    level: "ecosystem",
    description:
      "Elite community of engineers, open-source contributors, and builders.",
    url: "https://thedevarmy.com",
    accent: "#A8C58B",
  },
  {
    id: "interviewbuddy",
    name: "InterviewBuddy",
    monogram: "IB",
    tier: "Career Evaluation Partner",
    category: "CAREER",
    level: "ecosystem",
    description:
      "Mock technical interview prep platform with seasoned industry mentors.",
    url: "https://interviewbuddy.net",
    accent: "#789B63",
  },
  {
    id: "wolfram",
    name: "Wolfram Language",
    monogram: "WL",
    tier: "Computational Technology",
    category: "COMPUTE",
    level: "ecosystem",
    description:
      "World-class computation engine and mathematical modeling software.",
    url: "https://wolfram.com",
    accent: "#B99A60",
  },
  {
    id: "fyregig",
    name: "Fyre Gig",
    monogram: "FG",
    tier: "Gifting & Swag Partner",
    category: "SWAG",
    level: "ecosystem",
    description:
      "Exclusive creator merchandising and hacker swags for winners.",
    url: "https://fyregig.com",
    accent: "#A8C58B",
  },
  {
    id: "tcglobal",
    name: "TC Global",
    monogram: "TC",
    tier: "Global Education Partner",
    category: "EDUCATION",
    level: "ecosystem",
    description:
      "Empowering global higher education and international career pathways.",
    url: "https://tcglobal.com",
    accent: "#C3D5A4",
  },
];
