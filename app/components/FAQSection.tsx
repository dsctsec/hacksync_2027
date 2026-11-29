"use client";
import { useState } from "react";
import Image from "next/image";

interface FAQItem {
  question: string;
  answer: string;
}

const FAQS: FAQItem[] = [
  {
    question: "When and where will HackSync 2027 take place?",
    answer:
      "HackSync 2.0 takes place from January 22nd to 23rd, 2027. The intensive 24-hour hackathon will be hosted at Thadomal Shahani Engineering College (TSEC), Bandra West, Mumbai, with full support for hybrid team collaboration.",
  },
  {
    question: "CAN WE FORM INTER-COLLEGE TEAMS?",
    answer:
      "Yes, absolutely! We strongly encourage inter-college collaboration. You are free to form teams with students from different institutions, academic branches, and graduation years.",
  },
  {
    question: "WHAT IS THE TEAM SIZE LIMIT?",
    answer:
      "Teams can consist of 2 to 4 members. Solo hacking is not permitted in order to encourage balanced cross-functional collaboration between frontend, backend, AI, and design specialists.",
  },
  {
    question: "WILL THERE BE PRIZES?",
    answer:
      "Yes! A total bounty pool of ₹60,000+ will be awarded, featuring ₹15,000 for each domain winner, ₹5,000 for runners-up in each track, along with partner bounties, sponsored API credits, and certificates.",
  },
  {
    question: "IS SELECTION BASED ON RESUME?",
    answer:
      "Selection is based on a holistic review of your Devfolio application, public GitHub repositories, past projects, and enthusiasm. We look for passionate builders who love shipping software.",
  },
  {
    question: "ARE BEGINNERS WELCOME TO PARTICIPATE?",
    answer:
      "100% yes! HackSync is designed for all skill levels. We provide round-the-clock mentors, workshops, debugging support, and guidance to ensure every team can bring their vision to life.",
  },
];

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  return <section id="faq" className="hs-comic hs-faq" aria-labelledby="faq-title">
    <header className="hs-faqHeading"><p className="hs-chapter">Before you enter</p><h2 id="faq-title">THE<br />DOSSIER.</h2><p>Frequently asked questions</p><Image src="/doom_mask.jpg" alt="" width={180} height={226} className="hs-dossierSeal" /></header>
    <div className="hs-questions">{FAQS.map((faq, index) => <div key={faq.question} className="hs-question">
      <h3><button type="button" id={`question-${index}`} aria-expanded={openIndex === index} aria-controls={`answer-${index}`} onClick={() => setOpenIndex(openIndex === index ? null : index)}><span className="hs-questionNumber">{String(index + 1).padStart(2, "0")}</span><span>{index === 0 ? faq.question : faq.question.charAt(0) + faq.question.slice(1).toLowerCase()}</span><span className="hs-questionToggle" aria-hidden="true">{openIndex === index ? "−" : "+"}</span></button></h3>
      <div id={`answer-${index}`} role="region" aria-labelledby={`question-${index}`} hidden={openIndex !== index} className="hs-answer"><p>{faq.answer}</p></div>
    </div>)}</div>
  </section>;
}
