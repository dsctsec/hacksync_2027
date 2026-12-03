import dns from "node:dns";
import fs from "node:fs";
import path from "node:path";
import {
  OPTIONS as doomOptions,
  POST as doomPost,
} from "../../../doom-ai/app/api/chat/route";

try {
  dns.setDefaultResultOrder("ipv4first");
} catch {
  // Ignore on runtimes that disallow changing DNS order
}

export const maxDuration = 25;

let envLoaded = false;

function ensureDoomEnv() {
  if (envLoaded) return;
  envLoaded = true;
  if (process.env.GEMINI_API_KEY && process.env.GEMINI_MODEL) return;

  const doomEnvPath = path.join(process.cwd(), "doom-ai", ".env.local");
  if (fs.existsSync(doomEnvPath) && typeof process.loadEnvFile === "function") {
    try {
      process.loadEnvFile(doomEnvPath);
    } catch {
      // Ignore if unreadable; DOOM AI gracefully serves local static FAQ fallback
    }
  }
}

export function OPTIONS(request: Request) {
  ensureDoomEnv();
  return doomOptions(request);
}

export async function POST(request: Request) {
  ensureDoomEnv();
  return doomPost(request);
}
