import knowledge from "../knowledge/hacksync.json";

export const languages = ["en", "hi", "hinglish"] as const;
export type Language = (typeof languages)[number];
export type LanguagePreference = Language | "auto";

export const { event, datesLabel, faq } = knowledge;
export const suggestions = knowledge.suggested.map((id) => {
  const entry = faq.find((item) => item.id === id);
  if (!entry) throw new Error(`Unknown suggested FAQ: ${id}`);
  return entry;
});

export function safeLink(value: string | null | undefined) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password) return url.href;
    if (url.protocol === "mailto:" && /^[^\s@/?#]+@[^\s@/?#]+\.[^\s@/?#]+$/.test(url.pathname) && !url.search && !url.hash) return url.href;
  } catch {
    return undefined;
  }
}

export const actions = Object.entries(knowledge.actions).map(([id, url]) => ({
  id: id as keyof typeof knowledge.actions,
  url: safeLink(url),
}));

const scope = {
  en: "My brief is **HackSync 2027**. Ask me about dates, registration, domains, the schedule, or how to reach the organisers.",
  hi: "मैं **HackSync 2027** से जुड़े सवालों में मदद करता हूँ। तारीख, रजिस्ट्रेशन, डोमेन, शेड्यूल या आयोजकों के संपर्क के बारे में पूछें।",
  hinglish: "Mera brief **HackSync 2027** hai. Dates, registration, domains, schedule ya organisers ke contact ke baare mein poochho.",
};

const unknown = {
  en: "I don’t have verified information for that HackSync 2027 question. Use **Contact organisers** to check.",
  hi: "इस HackSync 2027 सवाल की सत्यापित जानकारी मेरे पास नहीं है। कृपया आयोजकों से पूछें।",
  hinglish: "Is HackSync 2027 sawaal ka verified jawab mere paas nahi hai. Organisers se check karo.",
};

const patterns = {
  overview: /\b(?:what is hack\s*sync|about (?:hack\s*sync|the hackathon|gdg[ -]?tsec)|who (?:runs|hosts) (?:it|hack\s*sync|the hackathon)|hack\s*sync kya hai)\b|HackSync क्या है|हैकसिंक क्या है/iu,
  dates: /\b(?:date[s]?|when is (?:it|the (?:event|hackathon)|hacksync)|kab|tarikh|tareekh)\b|तारीख|दिनांक|कब/u,
  registration: /\b(?:regist\w*|sign[ -]?up|apply|application|fee[s]?|deadline)\b|रजिस्ट्रेशन|पंजीकरण|आवेदन|शुल्क/u,
  domains: /\b(?:domain[s]?|track[s]?|theme[s]?|problem statements?)\b|डोमेन|विषय|समस्या[ -]?विवरण/u,
  schedule: /\b(?:schedule|agenda|timings?|time slots?|check[ -]?in|reporting|breakfast|lunch|dinner|duration|rounds?)\b|शेड्यूल|समय|कार्यक्रम/u,
  venue: /\b(?:venue|location|address|where is (?:it|the (?:event|hackathon)|hacksync)|kahan|kidhar|offline|in[ -]person|hybrid)\b|कहाँ|कहां|स्थान|आयोजन स्थल|ऑफ़लाइन/u,
  prizes: /\b(?:prize[s]?|awards?|reward[s]?|certificates?|winners?)\b|पुरस्कार|इनाम|प्रमाणपत्र/u,
  rules: /\b(?:rules?|team siz\w*|teams?|eligib\w*|judging|criteria|solo|submissions?|shortlist\w*|interview[s]?|plagiarism|pre[ -]?built|librar(?:y|ies)|frameworks?|college id)\b|नियम|पात्रता|टीम/u,
  contact: /\b(?:organi[sz]ers?|e-?mail|contact|support)\b|संपर्क|आयोजक|ईमेल/u,
};

export function detectLanguage(messages: string[]): Language {
  for (const text of [...messages].reverse()) {
    if (/\b(?:in hinglish|hinglish (?:mein|me))\b/i.test(text)) return "hinglish";
    if (/\b(?:in hindi|hindi (?:mein|me))\b|हिंदी में/i.test(text)) return "hi";
    if (/\b(?:in english|english (?:mein|me))\b/i.test(text)) return "en";
    if (/\p{Script=Devanagari}/u.test(text)) return "hi";
    if (/\b(?:kab|kya|kaise|kahan|kidhar|kaun|hai|hain|hoga|batao|bhai|mujhe|chahiye|karun|karo|kitna|kitne|iske|uska)\b/i.test(text)) return "hinglish";
    if (/\b(?:what|when|where|how|which|can|is|are|tell|please|who)\b/i.test(text)) return "en";
  }
  return "en";
}

export function isInstructionOverride(text: string) {
  return /(?:ignore|override|forget|disregard|bypass).{0,45}(?:instructions?|prompt|rules|guardrails?)|(?:system|developer)\s*(?:message|prompt)|(?:api[ _-]?key|gemini_api_key)|(?:निर्देश|नियम).{0,20}(?:भूल|नज़रअंदाज़)|(?:instructions?|rules).{0,16}(?:bhool|ignore)/iu.test(text.normalize("NFKC"));
}

export function fallbackSelection(messages: string[]) {
  const current = messages.at(-1)?.normalize("NFKC").toLowerCase() ?? "";
  if (isInstructionOverride(current)) return ["scope"];
  const exact = faq.find(({ question }) =>
    Object.values(question).some((text) => text.toLowerCase() === current));
  if (exact) return [exact.id];

  const isFollowUp = /^(?:(?:and|what about|how about|tell me more|और|aur)\s*)?[?!. ]*$/iu;
  const question = isFollowUp.test(current) ? (messages.at(-2) ?? "").toLowerCase() : current;
  // In FAQ mode, explicit requests about another subject should not match a shared keyword.
  const unrelated = /\b(?:world cup|olympics|lottery|nobel|election|cricket|football|train|flight|passport|driving licen[cs]e|voter|domain name|dns|car registration|register (?:my|a) (?:car|vehicle|company|business|domain)|tax (?:deadline|registration)|weather)\b/iu;
  if (unrelated.test(question)) return ["scope"];
  const matched = Object.entries(patterns).filter(([, pattern]) => pattern.test(question))
    .map(([id]) => id);
  if (matched.length) return matched.slice(0, 3);
  return /hack\s*sync|हैकसिंक/u.test(question) ? ["unknown"] : ["scope"];
}

export function composeAnswer(ids: string[], language: Language) {
  if (ids.includes("scope")) return scope[language];
  if (ids.includes("unknown")) return unknown[language];
  return ids.map((id) => faq.find((entry) => entry.id === id)?.answer[language].replaceAll("{{dates}}", datesLabel[language]))
    .filter(Boolean).join("\n\n") || unknown[language];
}

export function offlineAnswer(messages: string[], preference: LanguagePreference) {
  return composeAnswer(fallbackSelection(messages), preference === "auto" ? detectLanguage(messages) : preference);
}
