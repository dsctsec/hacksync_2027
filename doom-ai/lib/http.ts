import { isIP } from "node:net";
import { languages } from "./knowledge";
import { maxBodyBytes, maxQuestionLength, maxQuestions, type ChatRequest } from "./protocol";

export function corsHeaders(request: Request) {
  const headers = new Headers({ Vary: "Origin", "Cache-Control": "no-store" });
  const origin = request.headers.get("origin");
  if (!origin) return headers;
  const allowed = (process.env.DOOM_ALLOWED_ORIGINS ?? "").split(",").map((value) => value.trim());
  const ownOrigin = process.env.DOOM_PUBLIC_ORIGIN || new URL(request.url).origin;
  if (origin === "null" || (origin !== ownOrigin && !allowed.includes(origin))) return null;

  headers.set("Access-Control-Allow-Origin", origin);
  headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  headers.set("Access-Control-Allow-Headers", "Content-Type");
  return headers;
}

export class RequestError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
  }
}

export async function readChatRequest(request: Request): Promise<ChatRequest> {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    throw new RequestError(415, "Expected application/json.");
  }
  if (Number(request.headers.get("content-length")) > maxBodyBytes) {
    throw new RequestError(413, "The request is too large.");
  }
  const reader = request.body?.getReader();
  if (!reader) throw new RequestError(400, "A question is required.");
  const signal = AbortSignal.any([request.signal, AbortSignal.timeout(5000)]);
  const cancel = () => { void reader.cancel().catch(() => {}); };
  signal.addEventListener("abort", cancel, { once: true });
  if (signal.aborted) cancel();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let body = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (signal.aborted) throw new RequestError(408, "The request timed out.");
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBodyBytes) {
        cancel();
        throw new RequestError(413, "The request is too large.");
      }
      body += decoder.decode(value, { stream: true });
    }
    const data: unknown = JSON.parse(body + decoder.decode());
    if (!data || typeof data !== "object" || !("questions" in data) || !("preference" in data)) {
      throw new Error("Invalid object");
    }
    const { questions, preference } = data;
    if (!Array.isArray(questions) || questions.length === 0 || questions.length > maxQuestions ||
      questions.some((question) => typeof question !== "string" || !question.trim() || question.length > maxQuestionLength) ||
      (preference !== "auto" && !languages.some((language) => language === preference))) {
      throw new Error("Invalid fields");
    }
    return { questions: questions.map((question: string) => question.trim()), preference: preference as ChatRequest["preference"] };
  } catch (error) {
    if (error instanceof RequestError) throw error;
    throw new RequestError(400, "Invalid chat request.");
  } finally {
    signal.removeEventListener("abort", cancel);
    reader.releaseLock();
  }
}

type Bucket = { count: number; expires: number };

export function createRateLimiter(now = Date.now, aggregateLimit = 240, clientLimit = 12) {
  const windowMs = 60_000;
  let total: Bucket = { count: 0, expires: 0 };
  const clients = new Map<string, number>();

  return (client: string | undefined) => {
    const time = now();
    if (time >= total.expires) {
      total = { count: 0, expires: time + windowMs };
      clients.clear();
    }
    const count = client ? clients.get(client) ?? 0 : 0;
    if (total.count >= aggregateLimit || count >= clientLimit) {
      return Math.max(1, Math.ceil((total.expires - time) / 1000));
    }
    total.count += 1;
    if (client) clients.set(client, count + 1);
    return 0;
  };
}

export function trustedClientIp(request: Request) {
  const name = process.env.DOOM_CLIENT_IP_HEADER?.trim();
  if (!name || !/^[\w-]+$/.test(name)) return undefined;
  const value = request.headers.get(name)?.trim();
  return value && isIP(value) ? value : undefined;
}
