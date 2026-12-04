import type { Language } from "../lib/knowledge";

type Labels = {
  tagline: string; open: string; close: string; clear: string; language: string;
  welcome: string; intro: string; suggested: string; transcript: string;
  placeholder: string; send: string; typing: string; faq: string; visitor: string;
  registration: string; domains: string; schedule: string; contact: string;
};

export const copy: Record<Language, Labels> = {
  en: {
    tagline: "HackSync 2027 assistant", open: "Open DOOM AI", close: "Close chat", clear: "Clear chat history",
    language: "Reply language", welcome: "Doom is listening.", intro: "Ask me about HackSync 2027.",
    suggested: "Suggested questions", transcript: "Chat history", placeholder: "Ask about HackSync…",
    send: "Send question", typing: "Doom is finding an answer", faq: "Static FAQ mode",
    visitor: "You", registration: "Registration", domains: "Domains", schedule: "Schedule", contact: "Contact organisers",
  },
  hi: {
    tagline: "HackSync 2027 सहायक", open: "DOOM AI खोलें", close: "चैट बंद करें", clear: "चैट इतिहास मिटाएँ",
    language: "जवाब की भाषा", welcome: "डूम सुन रहा है।", intro: "HackSync 2027 के बारे में पूछें।",
    suggested: "सुझाए गए सवाल", transcript: "चैट इतिहास", placeholder: "HackSync के बारे में पूछें…",
    send: "सवाल भेजें", typing: "डूम जवाब ढूँढ रहा है", faq: "स्थिर FAQ मोड", visitor: "आप",
    registration: "रजिस्ट्रेशन", domains: "डोमेन", schedule: "शेड्यूल", contact: "आयोजकों से संपर्क",
  },
  hinglish: {
    tagline: "HackSync 2027 assistant", open: "DOOM AI kholo", close: "Chat band karo", clear: "Chat history hatao",
    language: "Reply ki language", welcome: "Doom sun raha hai.", intro: "HackSync 2027 ke baare mein poochho.",
    suggested: "Sujhaaye gaye sawaal", transcript: "Chat history", placeholder: "HackSync ke baare mein poochho…",
    send: "Sawaal bhejo", typing: "Doom jawab dhoondh raha hai", faq: "Static FAQ mode", visitor: "Aap",
    registration: "Registration", domains: "Domains", schedule: "Schedule", contact: "Organisers se contact",
  },
};
