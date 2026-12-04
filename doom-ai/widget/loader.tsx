import { createRoot } from "react-dom/client";
import { languages, type LanguagePreference } from "../lib/knowledge";
import { Chat } from "./Chat";

type DoomApi = { mount: (options?: { language?: LanguagePreference }) => () => void };
declare global {
  interface Window { HackSyncDoomAI?: DoomApi }
}

const script = document.currentScript as HTMLScriptElement | null;
if (script?.src) {
  const base = new URL(script.src).origin;
  if (!window.HackSyncDoomAI) {
    let instance: { host: HTMLElement; dispose: () => void; owners: number } | undefined;
    window.HackSyncDoomAI = {
      mount(options = {}) {
        if (!instance) {
          const host = document.createElement("hacksync-doom-ai");
          host.hidden = true;
          host.setAttribute("data-lenis-prevent", "");
          const shadow = host.attachShadow({ mode: "open" });
          const stylesheet = document.createElement("link");
          stylesheet.rel = "stylesheet";
          stylesheet.href = `${base}/doom-ai/widget.css`;
          stylesheet.addEventListener("load", () => { host.hidden = false; }, { once: true });
          stylesheet.addEventListener("error", () => {
            console.error("[DOOM AI] The widget stylesheet could not load.");
          }, { once: true });

          const container = document.createElement("div");
          shadow.append(stylesheet, container);
          document.documentElement.append(host);
          const root = createRoot(container);
          root.render(<Chat base={base} preference={options.language ?? "auto"} />);
          instance = { host, dispose: () => root.unmount(), owners: 0 };
        }
        instance.owners++;
        const mounted = instance;
        let released = false;
        return () => {
          if (released) return;
          released = true;
          if (--mounted.owners === 0) {
            mounted.dispose();
            mounted.host.remove();
            instance = undefined;
          }
        };
      },
    };
  }

  if (!script.hasAttribute("data-manual") && !document.querySelector("hacksync-doom-ai[data-auto]")) {
    const language = languages.find((item) => item === script.dataset.language) ?? "auto";
    window.HackSyncDoomAI.mount({ language });
    document.querySelector("hacksync-doom-ai")?.setAttribute("data-auto", "");
  }
}
