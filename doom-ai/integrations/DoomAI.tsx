"use client";

import { useEffect } from "react";

type Language = "auto" | "en" | "hi" | "hinglish";
type Api = { mount: (options: { language: Language }) => () => void };

let loader: { src: string; ready: Promise<Api> } | undefined;

function load(src: string): Promise<Api> {
  if (loader) {
    if (loader.src === src) return loader.ready;
    return Promise.reject(new Error("DOOM AI already uses another deployment on this page."));
  }
  const getApi = () => (window as Window & { HackSyncDoomAI?: Api }).HackSyncDoomAI;
  loader = {
    src,
    ready: new Promise<Api>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.setAttribute("data-manual", "");
      script.onload = () => {
        const api = getApi();
        if (api) resolve(api);
        else reject(new Error("DOOM AI did not initialise."));
      };
      script.onerror = () => {
        script.remove();
        reject(new Error("DOOM AI could not load."));
      };
      document.head.append(script);
    }).catch((error: unknown) => {
      loader = undefined;
      throw error;
    }),
  };
  return loader.ready;
}

export function DoomAI({ origin, language = "auto" }: { origin?: string; language?: Language }) {
  useEffect(() => {
    let cancelled = false;
    let dispose: (() => void) | undefined;
    const src = new URL("/doom-ai/loader.js", origin ?? window.location.origin).href;
    void load(src).then((api) => {
      if (!cancelled) dispose = api.mount({ language });
    }).catch((error) => {
      if (!cancelled) console.error(error);
    });
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, [origin, language]);

  return null;
}
