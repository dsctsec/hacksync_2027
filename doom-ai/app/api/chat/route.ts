import dns from "node:dns";
import { answerQuestion } from "../../../lib/gemini";
import { corsHeaders, createRateLimiter, readChatRequest, RequestError, trustedClientIp } from "../../../lib/http";
import { answerStream } from "../../../lib/stream";

try {
  dns.setDefaultResultOrder("ipv4first");
} catch {
  // Ignore on runtimes that disallow changing DNS order
}

export const runtime = "nodejs";
export const maxDuration = 25;

const admit = createRateLimiter();

function forbidden() {
  return Response.json({ error: "Origin not allowed." }, {
    status: 403,
    headers: { Vary: "Origin", "Cache-Control": "no-store" },
  });
}

export function OPTIONS(request: Request) {
  const headers = corsHeaders(request);
  if (!headers) return forbidden();
  const method = request.headers.get("access-control-request-method");
  const requested = request.headers.get("access-control-request-headers")?.split(",")
    .map((header) => header.trim().toLowerCase()) ?? [];
  if ((method && method !== "POST") || requested.some((header) => header !== "content-type")) return forbidden();
  headers.set("Vary", "Origin, Access-Control-Request-Method, Access-Control-Request-Headers");
  headers.set("Access-Control-Max-Age", "600");
  return new Response(null, { status: 204, headers });
}

export async function POST(request: Request) {
  const headers = corsHeaders(request);
  if (!headers) return forbidden();
  const retryAfter = admit(trustedClientIp(request));
  if (retryAfter) {
    headers.set("Retry-After", String(retryAfter));
    return Response.json({ error: "Too many chat requests." }, { status: 429, headers });
  }
  try {
    const { questions, preference } = await readChatRequest(request);
    const { text, mode } = await answerQuestion(questions, preference, request.signal);
    headers.set("Content-Type", "application/x-ndjson; charset=utf-8");
    headers.set("X-Accel-Buffering", "no");
    headers.set("X-Content-Type-Options", "nosniff");
    return new Response(answerStream(text, mode), { headers });
  } catch (error) {
    if (error instanceof RequestError) {
      return Response.json({ error: error.message }, { status: error.status, headers });
    }
    if (request.signal.aborted) return new Response(null, { status: 408, headers });
    return Response.json({ error: "Chat is temporarily unavailable." }, { status: 503, headers });
  }
}
