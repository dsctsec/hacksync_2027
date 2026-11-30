"use client";

import { useState } from "react";
import { HelpCircle, ChevronDown, Sparkles } from "lucide-react";

interface FAQItem {
  question: string;
  answer: string;
}

const FAQS: FAQItem[] = [
  {
    question: "WHEN AND WHERE WILL 'HACKSYNC 2026' TAKE PLACE?",
    answer:
      "HackSync 2.0 takes place from January 14th to 16th, 2026. The intensive 24-hour hackathon will be hosted at Thadomal Shahani Engineering College (TSEC), Bandra West, Mumbai, with full support for hybrid team collaboration.",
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

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section
      id="faq"
      className="relative w-full py-24 sm:py-32 px-4 sm:px-6 lg:px-8 bg-transparent overflow-hidden"
    >
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#789B63]/30 bg-[#101510]/80 backdrop-blur-md mb-4 shadow-[0_0_15px_rgba(120,155,99,0.15)]">
            <HelpCircle className="w-3.5 h-3.5 text-[#A8C58B]" />
            <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#A8C58B]">
              CLEARANCE INTEL
            </span>
          </div>

          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-[#F0EEE6] mb-4">
            FREQUENTLY ASKED <span className="bg-gradient-to-r from-[#A8C58B] via-[#C3D5A4] to-[#789B63] bg-clip-text text-transparent">QUESTIONS</span>
          </h2>

          <div className="w-24 h-1 bg-gradient-to-r from-transparent via-[#789B63]/60 to-transparent mx-auto rounded-full shadow-[0_0_10px_rgba(120,155,99,0.3)]" />

          <p className="mt-4 text-xs sm:text-sm font-mono text-[#C5C7BD] uppercase tracking-widest">
            Everything you need to know before initiating the protocol
          </p>
        </div>

        {/* Accordions List */}
        <div className="flex flex-col gap-4">
          {FAQS.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
                  isOpen
                    ? "border-[#789B63]/50 bg-[#101510]/90 shadow-[0_4px_25px_rgba(0,0,0,0.5)]"
                    : "border-[#789B63]/15 bg-[#080A09]/70 hover:border-[#789B63]/30 hover:bg-[#101510]/60"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleAccordion(index)}
                  className="w-full flex items-center justify-between p-5 sm:p-6 text-left cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Sparkles
                      className={`w-4 h-4 transition-colors ${
                        isOpen ? "text-[#A8C58B]" : "text-[#596157]"
                      }`}
                    />
                    <span
                      className={`text-sm sm:text-base font-mono font-bold tracking-wide uppercase transition-colors ${
                        isOpen ? "text-[#F0EEE6]" : "text-[#C5C7BD]"
                      }`}
                    >
                      {faq.question}
                    </span>
                  </div>

                  <div
                    className={`w-8 h-8 rounded-full border border-[#789B63]/30 flex items-center justify-center transition-transform duration-300 ${
                      isOpen
                        ? "rotate-180 bg-[#789B63]/20 text-[#A8C58B] border-[#789B63]/50"
                        : "text-[#858B80]"
                    }`}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 sm:px-6 pb-6 pt-1 text-xs sm:text-sm text-[#C5C7BD] font-light leading-relaxed border-t border-[#19231C]/60">
                    <p>{faq.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
