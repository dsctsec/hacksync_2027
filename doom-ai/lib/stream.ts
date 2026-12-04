import type { ChatFrame } from "./protocol";

export function answerStream(text: string, mode: "grounded" | "faq") {
  const encoder = new TextEncoder();
  const chunks = text.match(/(?:\S+\s*|\s+){1,5}/gu) ?? [];
  let index = 0;
  let cancelled = false;
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      if (index > 0 && index < chunks.length) await new Promise((resolve) => setTimeout(resolve, 24));
      if (cancelled) return;
      const chunk = chunks[index++];
      const frame: ChatFrame = chunk === undefined ? { type: "done", mode } : { type: "delta", text: chunk };
      controller.enqueue(encoder.encode(JSON.stringify(frame) + "\n"));
      if (frame.type === "done") controller.close();
    },
    cancel() { cancelled = true; },
  });
}

export async function readAnswer(response: Response, onText: (text: string) => void) {
  if (!response.ok || !response.body || !response.headers.get("content-type")?.startsWith("application/x-ndjson")) {
    throw new Error("Chat unavailable");
  }
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let pending = "";
  let answer = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) throw new Error("Incomplete reply");
      pending += value;
      if (pending.length > 65_536) throw new Error("Oversized reply");
      const lines = pending.split("\n");
      pending = lines.pop() ?? "";
      for (const line of lines) {
        const frame: ChatFrame = JSON.parse(line);
        if (frame.type === "done" && answer.trim() && (frame.mode === "grounded" || frame.mode === "faq")) {
          return { text: answer, mode: frame.mode };
        }
        if (frame.type !== "delta" || typeof frame.text !== "string") throw new Error("Invalid reply");
        answer += frame.text;
        if (answer.length > 32_768) throw new Error("Oversized reply");
        onText(answer);
      }
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}
