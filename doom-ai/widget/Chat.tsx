import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { LazyMotion, domAnimation, m, useReducedMotion } from "framer-motion";
import Markdown from "react-markdown";
import { actions, detectLanguage, faq, offlineAnswer, safeLink, suggestions, type LanguagePreference } from "../lib/knowledge";
import { maxQuestionLength, maxQuestions } from "../lib/protocol";
import { readAnswer } from "../lib/stream";
import { copy } from "./copy";

type Turn = { question: string; answer: string };
const maxSavedTurns = 20;

function loadHistory(key: string): Turn[] {
  try {
    const rows: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    if (!Array.isArray(rows)) return [];
    return rows.slice(-maxSavedTurns).filter((turn): turn is Turn =>
      turn && typeof turn.question === "string" && turn.question.length <= maxQuestionLength &&
      typeof turn.answer === "string" && turn.answer.length <= 32_768);
  } catch {
    return [];
  }
}

function Icon({ kind }: { kind: "close" | "send" | "clear" }) {
  const paths = {
    close: "M5 5l10 10M15 5L5 15",
    send: "M3 4l14 6-14 6 2-6-2-6zm2 6h12",
    clear: "M4 6h12m-10 0 1 11h6l1-11m-6 0V3h4v3",
  };
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[kind]} />
    </svg>
  );
}

function Reply({ text }: { text: string }) {
  return (
    <div className="doom-markdown">
      <Markdown skipHtml
        urlTransform={(url) => safeLink(url) ?? ""}
        components={{
          img: () => null,
          a: ({ href, children }) => href
            ? <a href={href} target={href.startsWith("https:") ? "_blank" : undefined} rel="noopener noreferrer">{children}</a>
            : <>{children}</>,
        }}>{text}</Markdown>
    </div>
  );
}

export function Chat({ base, preference: initialPreference }: { base: string; preference: LanguagePreference }) {
  const storageKey = `doom-ai:history:v1:${base}`;
  const [turns, setTurns] = useState(() => loadHistory(storageKey));
  const [preference, setPreference] = useState(initialPreference);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState<Turn | null>(null);
  const [mode, setMode] = useState<"grounded" | "faq">("grounded");
  const [announcement, setAnnouncement] = useState("");
  const widget = useRef<HTMLDivElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const transcript = useRef<HTMLDivElement>(null);
  const active = useRef<AbortController | null>(null);
  const followScroll = useRef(true);
  const reducedMotion = useReducedMotion();
  const language = preference === "auto" ? detectLanguage([...turns.map(({ question }) => question), pending?.question ?? ""]) : preference;
  const labels = copy[language];
  const avatar = `${base}/doom-ai/avatar.jpg`;

  useEffect(() => () => active.current?.abort(), []);
  useEffect(() => {
    if (open) closeButton.current?.focus({ preventScroll: true });
  }, [open]);
  useEffect(() => {
    if (open && (turns.length || pending) && followScroll.current && transcript.current) {
      transcript.current.scrollTop = transcript.current.scrollHeight;
    }
  }, [open, pending, turns]);

  useEffect(() => {
    const viewport = window.visualViewport;
    const shadow = widget.current?.getRootNode();
    if (!open || !viewport || !(shadow instanceof ShadowRoot) || !(shadow.host instanceof HTMLElement)) return;
    const { host } = shadow;
    function update() {
      if (!viewport || viewport.scale !== 1) return;
      const inset = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
      host.style.setProperty("--doom-viewport-height", `${viewport.height}px`);
      host.style.setProperty("--doom-viewport-inset", `${inset}px`);
    }
    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    return () => {
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
      host.style.removeProperty("--doom-viewport-height");
      host.style.removeProperty("--doom-viewport-inset");
    };
  }, [open]);

  function save(next: Turn[]) {
    setTurns(next);
    try {
      if (next.length) localStorage.setItem(storageKey, JSON.stringify(next));
      else localStorage.removeItem(storageKey);
    } catch {
      // History remains available in memory when browser storage is blocked or full.
    }
  }

  function close() {
    setOpen(false);
    launcher.current?.focus({ preventScroll: true });
  }

  function clear() {
    active.current?.abort();
    active.current = null;
    setPending(null);
    setAnnouncement("");
    setMode("grounded");
    setDraft("");
    save([]);
    input.current?.focus({ preventScroll: true });
  }

  async function send(text: string, focusInput = false) {
    const question = text.trim();
    if (!question || question.length > maxQuestionLength || active.current) return;
    if (focusInput) input.current?.focus({ preventScroll: true });
    const controller = new AbortController();
    active.current = controller;
    const questions = [...turns.map((turn) => turn.question), question].slice(-maxQuestions);
    const answerLanguage = preference === "auto" ? detectLanguage(questions) : preference;
    followScroll.current = true;
    setPending({ question, answer: "" });
    setDraft("");
    setAnnouncement(copy[answerLanguage].typing);
    let reply: Awaited<ReturnType<typeof readAnswer>>;
    try {
      const response = await fetch(`${base}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "omit",
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(25_000)]),
        body: JSON.stringify({ questions, preference }),
      });
      reply = await readAnswer(response, (answer) => {
        if (!controller.signal.aborted) setPending({ question, answer });
      });
    } catch {
      reply = { text: offlineAnswer(questions, preference), mode: "faq" };
    }
    if (controller.signal.aborted) return;

    save([...turns, { question, answer: reply.text }].slice(-maxSavedTurns));
    setMode(reply.mode);
    setPending(null);
    setAnnouncement(`DOOM AI. ${reply.text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*_`]/g, "")}`);
    active.current = null;
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void send(draft, true);
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== "Escape" || event.defaultPrevented || event.nativeEvent.isComposing) return;
    event.preventDefault();
    event.stopPropagation();
    close();
  }

  return (
    <LazyMotion features={domAnimation}>
      <div className="doom-widget" ref={widget} lang={language === "hi" ? "hi" : language === "hinglish" ? "hi-Latn" : "en"} dir="ltr">
        {open && (
          <m.section id="doom-panel" className="doom-panel" role="dialog" aria-labelledby="doom-title" onKeyDown={onKeyDown}
            initial={reducedMotion ? false : { opacity: 0, scale: 0.97, y: 8, clipPath: "inset(83% 0 0 0)" }}
            animate={{ opacity: 1, scale: 1, y: 0, clipPath: "inset(0% 0 0 0)" }}
            transition={{ duration: reducedMotion ? 0 : 0.36, ease: [0.16, 1, 0.3, 1] }}>
            <header className="doom-header flex items-center gap-3">
              <img className="doom-header-avatar" src={avatar} width="42" height="42" alt="" />
              <div className="doom-brand">
                <h2 id="doom-title">DOOM AI</h2>
                <p>{labels.tagline}</p>
              </div>
              <div className="doom-tools flex items-center gap-1">
                <select aria-label={labels.language} title={labels.language} value={preference}
                  onChange={(event) => setPreference(event.target.value as LanguagePreference)}>
                  <option value="auto">Auto</option>
                  <option value="en">English</option>
                  <option value="hi">हिन्दी</option>
                  <option value="hinglish">Hinglish</option>
                </select>
                <button type="button" className="doom-icon" onClick={clear} title={labels.clear} aria-label={labels.clear}><Icon kind="clear" /></button>
                <button type="button" ref={closeButton} className="doom-icon" onClick={close} title={labels.close} aria-label={labels.close}><Icon kind="close" /></button>
              </div>
            </header>
            <div className="doom-transcript" ref={transcript} role="region" aria-label={labels.transcript} tabIndex={0}
              onScroll={(event) => {
                const { scrollHeight, clientHeight, scrollTop } = event.currentTarget;
                followScroll.current = scrollHeight - clientHeight - scrollTop < 40;
              }}>
              {!turns.length && !pending && (
                <>
                  <div className="doom-intro">
                    <img src={avatar} width="78" height="78" alt="" />
                    <div><p className="doom-greeting">{labels.welcome}</p><p>{labels.intro}</p></div>
                  </div>
                  <div className="doom-suggestions grid grid-cols-2 gap-2" role="group" aria-label={labels.suggested}>
                    {suggestions.map(({ id, question }) =>
                      <button type="button" key={id} onClick={() => void send(question[language], true)}>
                        {question[language]} <span aria-hidden="true">↗</span>
                      </button>)}
                  </div>
                </>
              )}
              {turns.concat(pending ?? []).map((turn, index) => (
                <div className="doom-turn" key={index}>
                  <div className="doom-question"><span className="sr-only">{labels.visitor}: </span>{turn.question}</div>
                  <div className="doom-reply"><span className="sr-only">DOOM AI: </span>
                    {turn.answer ? <Reply text={turn.answer} /> : <span className="doom-dots" aria-label={labels.typing}><i /><i /><i /></span>}
                  </div>
                </div>
              ))}
            </div>
            <div className="sr-only" role="status" aria-atomic="true">{announcement}</div>
            <footer className="doom-footer">
              <div className="doom-actions flex flex-wrap gap-1">
                {actions.map(({ id, url }) => url ? (
                  <a key={id} href={url} target={url.startsWith("https:") ? "_blank" : undefined} rel="noopener noreferrer">
                    {labels[id]} <span aria-hidden="true">↗</span>
                  </a>
                ) : (
                  <button key={id} type="button" aria-disabled={Boolean(pending)}
                    onClick={() => void send(faq.find((item) => item.id === id)?.question[language] ?? "", true)}>{labels[id]}</button>
                ))}
              </div>
              <form className="doom-form flex items-center gap-2" onSubmit={onSubmit}>
                <input ref={input} type="text" aria-label={labels.placeholder} placeholder={labels.placeholder}
                  maxLength={maxQuestionLength} value={draft} onChange={(event) => setDraft(event.target.value)} />
                <button className="doom-send" type="submit" disabled={!draft.trim() || Boolean(pending)} aria-label={labels.send} title={labels.send}><Icon kind="send" /></button>
              </form>
              {mode === "faq" && <p className="doom-mode">{labels.faq}</p>}
            </footer>
          </m.section>
        )}
        <button ref={launcher} type="button" className="doom-launcher" aria-label={open ? labels.close : labels.open}
          aria-expanded={open} aria-controls={open ? "doom-panel" : undefined}
          onClick={() => { if (open) close(); else { followScroll.current = true; setOpen(true); } }}>
          <img src={avatar} width="42" height="42" alt="" />
          <span>DOOM AI</span>
          <span className="doom-light" aria-hidden="true" />
        </button>
      </div>
    </LazyMotion>
  );
}
