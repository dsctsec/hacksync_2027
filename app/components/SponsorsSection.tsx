"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { SPONSORS, SPONSOR_CONTACT_EMAIL } from "@/app/data/sponsors";
import { ASSETS, MARKS } from "./sponsors/assets";
import { gateDesign, hingeProgress } from "./sponsors/gateDesign";
import type { createLatveria } from "./sponsors/latveriaScene";
import "./sponsors/latveria.css";

const mail = `mailto:${SPONSOR_CONTACT_EMAIL}`;
const gates = SPONSORS.length + 1;
const doomId = "ab4b9003adec4dfc86831a1b36d0100f";
const doomPage = `https://sketchfab.com/3d-models/doctor-doom-${doomId}`;


export default function SponsorsSection() {
  const root = useRef<HTMLElement>(null);
  const journey = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLCanvasElement>(null);
  const counter = useRef<HTMLElement>(null);
  const ledger = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"relief" | "live">("relief");
  const captions = useRef<Array<HTMLDivElement | null>>([]);
  const [loadViewer, setLoadViewer] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);


  useEffect(() => {
    const section = root.current!;
    const track = journey.current!;
    const stage = frame.current!;
    const canvas = surface.current!;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    gsap.registerPlugin(ScrollTrigger);
    let controller: AbortController | undefined;
    let scene: Awaited<ReturnType<typeof createLatveria>>;
    let lastBeat = -2;
    let lastGate = -1;
    let frameId = 0;
    let frameTime = 0;
    let visible = false;
    let nearby = false;
    let aimX = 0, aimY = 0;
    const progress = { value: 0 };
    let failed = false;


    let viewerActive = false;
    function updateViewer() {
      const active = visible && progress.value * gates >= gates - 1.75;
      if (active !== viewerActive) {
        viewerActive = active;
        setLoadViewer(active);
      }
    }

    function resize() {
      scene?.resize(stage.clientWidth, stage.clientHeight);
    }
    function paint(now: number) {
      frameId = 0;
      if (document.hidden || !visible) return;
      const dt = frameTime ? Math.min(50, now - frameTime) : 16.7;
      frameTime = now;
      const positionInGates = progress.value * gates;
      const index = Math.min(gates - 1, Math.floor(positionInGates));
      const local = positionInGates - index;
      const legibility = scene?.render(progress.value, now / 1000, dt, aimX, aimY).legibility ??
        hingeProgress(local - .27, .18) * (index === gates - 1 ? 1 : 1 - hingeProgress(local - .70, .21));
      if (!scene) {
        const design = gateDesign(index, index === gates - 1);
        const lead = hingeProgress(local, design.duration);
        const follow = hingeProgress(local, design.duration, design.delay);
        stage.style.setProperty("--gate-left", `${(index % 2 ? follow : lead) * 94}deg`);
        stage.style.setProperty("--gate-right", `${-(index % 2 ? lead : follow) * 94}deg`);
        stage.style.setProperty("--gate-approach", String(.29 + .71 * hingeProgress(local - .53, .47)));
        stage.style.setProperty("--gate-pass", String(1 + lead * .75));
      }
      updateViewer();
      stage.style.setProperty("--doom-reveal", String(index === gates - 1 ? hingeProgress(local - .28, .27) : 0));
      const reading = index === SPONSORS.length ? (local > .54 ? index : -2) : local > .27 && local < .91 ? index : -2;
      const position = progress.value < .028 ? -1 : reading;
      if (position !== lastBeat) {
        const outgoing = captions.current[lastBeat];
        const incoming = captions.current[position];
        if (outgoing) outgoing.hidden = true;
        if (incoming) incoming.hidden = false;
        lastBeat = position;
      }
      stage.style.setProperty("--latveria-reveal", String(legibility));
      stage.style.setProperty("--latveria-intro", String(Math.max(0, 1 - progress.value * 38)));
      stage.style.setProperty("--latveria-progress", String(progress.value));
      if (lastGate !== index) {
        stage.dataset.gate = String(index + 1);
        stage.querySelectorAll<HTMLElement>("[data-chamber]").forEach(mark => {
          mark.hidden = mark.dataset.chamber !== stage.dataset.gate;
        });
        stage.querySelectorAll<HTMLElement>("[data-door]").forEach((door, i) => {
          door.hidden = i !== index && i !== index + 1;
          door.dataset.near = String(i === index);
        });
        if (counter.current) counter.current.textContent = String(index + 1).padStart(2, "0");
        lastGate = index;
      }
      if (scene) requestFrame();
    }
    function requestFrame() {
      if (!frameId && visible && !document.hidden) frameId = requestAnimationFrame(paint);
    }
    function teardown() {
      controller?.abort();
      controller = undefined;
      cancelAnimationFrame(frameId);
      frameId = frameTime = 0;
      scene?.dispose();
      scene = null;
    }
    function fallback() {
      failed = true;
      teardown();
      setMode("relief");
      requestFrame();
    }
    async function load() {
      if (!nearby || media.matches || failed || controller) return;
      const request = new AbortController();
      controller = request;

      try {
        const { createLatveria } = await import("./sponsors/latveriaScene");
        const loaded = await createLatveria(canvas, SPONSORS, request.signal);
        if (!loaded) return;
        if (request.signal.aborted) { loaded.dispose(); return; }

        scene = loaded;
        resize();
        scene.render(progress.value, 0, 16.7, 0, 0);
        setMode("live");
        requestFrame();
      } catch {
        if (!request.signal.aborted) fallback();
      }
    }
    function onPreference() {
      if (media.matches) {
        teardown();
        setMode("relief");
        requestFrame();
      } else void load();
    }
    function point(event: PointerEvent) {
      const rect = stage.getBoundingClientRect();
      aimX = ((event.clientX - rect.left) / rect.width - .5) * 2;
      aimY = (.5 - (event.clientY - rect.top) / rect.height) * 2;
    }
    function leave() { aimX = aimY = 0; }
    const tween = gsap.to(progress, {
      value: 1,
      ease: "none",
      onUpdate: requestFrame,
      scrollTrigger: {
        trigger: track, start: "top top",
        end: () => `+=${gates * Math.max(450, window.innerHeight * .84)}`,
        pin: stage, scrub: true, anticipatePin: 1, invalidateOnRefresh: true,
      },
    });
    const prefetch = new IntersectionObserver(([entry]) => {
      nearby = entry.isIntersecting;
      void load();
    }, { rootMargin: "1000px 0px" });
    prefetch.observe(section);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updateViewer();
      if (visible) requestFrame();
      else frameTime = 0;
    }, { rootMargin: "48px" });
    visibility.observe(stage);
    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    const lost = (event: Event) => { event.preventDefault(); fallback(); };
    canvas.addEventListener("webglcontextlost", lost);
    stage.addEventListener("pointermove", point, { passive: true });
    stage.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", requestFrame);
    media.addEventListener("change", onPreference);
    return () => {
      tween?.scrollTrigger?.kill();
      tween?.kill();
      prefetch.disconnect();
      visibility.disconnect();
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      stage.removeEventListener("pointermove", point);
      stage.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", requestFrame);
      media.removeEventListener("change", onPreference);
      teardown();
    };
  }, []);

  useEffect(() => () => clearTimeout(copyTimer.current), []);
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(SPONSOR_CONTACT_EMAIL);
      setCopied(true);
      clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2200);
    } catch { window.location.href = mail; }
  }

  function skip() {
    ledger.current?.focus({ preventScroll: true });
    ledger.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }

  return <section id="sponsors" className="latveria" data-mode={mode} aria-labelledby="latveria-title" ref={root}>
    <div className="latveria-journey" ref={journey}>
      <div className="latveria-stage" ref={frame} data-gate="1">
        <div className="latveria-poster" aria-hidden="true">
          {SPONSORS.map((partner, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img hidden key={partner.id} data-chamber={i + 1} src={`${ASSETS}/${MARKS[partner.id]}`} alt="" />
          ))}
          {Array.from({ length: gates }, (_, i) => {
            const design = gateDesign(i, i === gates - 1);
            return <div key={i} data-door={i} data-near={i === 0} hidden={i > 1} className="latveria-relief-door">
              {["left", "right"].map(side => <div key={side} className={`latveria-leaf ${side}`}>
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" stroke={design.metal === "brass" ? "#ad9769" : "#a9b0a3"}>
                  {design.ribs.map((line, k) => <polyline key={k} points={line.map(([x,y]) => `${100*x},${100*(1-y)}`).join(" ")} />)}
                </svg>
              </div>)}
            </div>;
          })}
        </div>
        <canvas className="latveria-canvas" ref={surface} aria-hidden="true" />
        {loadViewer && <div className="latveria-doom-viewer" aria-hidden="true">
          <iframe title="Doctor Doom by patromes" tabIndex={-1}
            src={`https://sketchfab.com/models/${doomId}/embed?autostart=1&transparent=1&ui_controls=0&ui_infos=0&ui_stop=0`}
            allow="autoplay; fullscreen; xr-spatial-tracking" allowFullScreen />
        </div>}
        <div className="latveria-heading">
          <p>HackSync 2027 · Previous &amp; current partners</p>
          <h2 id="latveria-title">The Gates<br />of Latveria</h2>
          <p className="latveria-scroll-cue">Scroll to enter the fortress <span aria-hidden="true">↓</span></p>
        </div>
        <div className="latveria-hud">
          <span className="latveria-tracker" aria-hidden="true">Gate <i ref={counter}>01</i> / {String(gates).padStart(2, "0")}</span>
          <button type="button" onClick={skip}>Skip experience ↓</button>
        </div>
        {SPONSORS.map((partner, index) => <div key={partner.id} hidden
          ref={(element) => { captions.current[index] = element; }}
          className={`latveria-partner ${index % 2 ? "latveria-partner-right" : ""}`}>
          <p>{partner.tier}</p>
          <h3 data-long-name={partner.name.length > 13}>{partner.name}</h3>
          <p>{partner.category}</p>
        </div>)}
        <div className="latveria-call latveria-call-scene" hidden
          ref={(element) => { captions.current[SPONSORS.length] = element; }}>
          <a className="latveria-model-credit" href={doomPage} target="_blank" rel="noopener noreferrer">Doctor Doom by patromes · Sketchfab ↗</a>
          <h3>Every empire is built upon an alliance.</h3>
          <p>Power the next generation of builders.</p>
          <a className="latveria-cta" href={mail}>Join the Alliance <ArrowUpRight size={17} aria-hidden="true" /></a>
        </div>
        <div className="latveria-progress" aria-hidden="true"><span /></div>
      </div>
    </div>
    <div className="latveria-ledger" id="latveria-alliance" ref={ledger} tabIndex={-1}>
      <h3>Previous &amp; current partners</h3>
      <ul>
        {SPONSORS.map((sponsor) => <li key={sponsor.id}>
          <a href={sponsor.url} target="_blank" rel="noopener noreferrer">
            <span className="latveria-mark" data-light={sponsor.id === "ethindia"}>
              {MARKS[sponsor.id] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`${ASSETS}/${MARKS[sponsor.id]}`} alt="" width="52" height="52" loading="lazy" />
              ) : sponsor.monogram}
            </span>
            <span><strong>{sponsor.name}</strong><small>{sponsor.tier}</small></span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </li>)}
      </ul>
      <div className="latveria-call">
        <h3>Every empire is built upon an alliance.</h3>
        <p>Power the next generation of builders.</p>
        <div className="latveria-contact">
          <a className="latveria-cta" href={mail}>Join the Alliance <ArrowUpRight size={17} aria-hidden="true" /></a>
          <button type="button" onClick={copyEmail} aria-label="Copy sponsorship email">
            {copied ? <Check size={15} /> : <Copy size={15} />}
            <span role="status">{copied ? "Copied email" : SPONSOR_CONTACT_EMAIL}</span>
          </button>
        </div>
      </div>
    </div>
  </section>;
}
