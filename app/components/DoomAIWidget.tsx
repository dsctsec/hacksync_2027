"use client";

import { useEffect, useSyncExternalStore } from "react";

type Language = "auto" | "en" | "hi" | "hinglish";
type Api = { mount: (options: { language: Language }) => () => void };

let loader: { src: string; ready: Promise<Api> } | undefined;

function load(src: string): Promise<Api> {
  if (loader) {
    if (loader.src === src) return loader.ready;
    return Promise.reject(
      new Error("DOOM AI already uses another deployment on this page.")
    );
  }
  const getApi = () =>
    (window as Window & { HackSyncDoomAI?: Api }).HackSyncDoomAI;

  loader = {
    src,
    ready: new Promise<Api>((resolve, reject) => {
      const existing = getApi();
      if (existing) {
        resolve(existing);
        return;
      }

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

function subscribeIntroReady(cb: () => void) {
  window.addEventListener("hacksync-intro-complete", cb);
  window.addEventListener("hacksync-play-intro", cb);
  return () => {
    window.removeEventListener("hacksync-intro-complete", cb);
    window.removeEventListener("hacksync-play-intro", cb);
  };
}

function getIntroReadySnapshot() {
  const win = window as unknown as {
    __hacksync_intro_done?: boolean;
    __hacksync_intro_active?: boolean;
  };
  return Boolean(win.__hacksync_intro_done && !win.__hacksync_intro_active);
}

function getIntroReadyServerSnapshot() {
  return false;
}

export default function DoomAIWidget({
  origin,
  language = "auto",
}: {
  origin?: string;
  language?: Language;
}) {
  const introDone = useSyncExternalStore(
    subscribeIntroReady,
    getIntroReadySnapshot,
    getIntroReadyServerSnapshot
  );

  useEffect(() => {
    if (!introDone) return;

    let cancelled = false;
    let dispose: (() => void) | undefined;
    const base =
      origin || process.env.NEXT_PUBLIC_DOOM_AI_ORIGIN || window.location.origin;
    const src = new URL("/doom-ai/loader.js", base).href;

    void load(src)
      .then((api) => {
        if (!cancelled) {
          dispose = api.mount({ language });
        }
      })
      .catch((error) => {
        if (!cancelled) console.error(error);
      });

    return () => {
      cancelled = true;
      dispose?.();
    };
  }, [introDone, origin, language]);

  return null;
}
