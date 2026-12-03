import type { LanguagePreference } from "./knowledge";

export const maxQuestionLength = 500;
export const maxQuestions = 7;
export const maxBodyBytes = 24 * 1024;

export type ChatRequest = { questions: string[]; preference: LanguagePreference };
export type ChatFrame =
  | { type: "delta"; text: string }
  | { type: "done"; mode: "grounded" | "faq" };
