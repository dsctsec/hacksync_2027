"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./TVATimeline.module.css";
import type { createTimelineScene } from "./TVATimelineScene";

type Milestone = { day: string; date: string; title: string; time: string; description: string };
const REVEAL_START = 0.45;
const REVEAL_END = 0.95;
const clamp = gsap.utils.clamp;
const smooth = (value: number) => {
  const t = clamp(0, 1, value);
  return t * t * (3 - 2 * t);
};

export default function TVATimeline({ milestones }: { milestones: Milestone[] }) {
  const track = useRef<HTMLDivElement>(null);
  const station = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const display = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const cue = useRef<HTMLParagraphElement>(null);
  const progressBar = useRef<HTMLDivElement>(null);
  const labels = useRef<Array<HTMLLIElement | null>>([]);
  const lines = useRef<Array<SVGPathElement | null>>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "archive">("loading");
  const [cinematic, setCinematic] = useState(false);
  const count = milestones.length;

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const journey = track.current!;
    const frame = station.current!;
    const surface = canvas.current!;
    const monitor = display.current!;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const abort = new AbortController();
    const playhead = { value: 0 };
    let scrub: gsap.core.Tween | undefined;
    let scene: Awaited<ReturnType<typeof createTimelineScene>> | undefined;
    let visible = false;
    let requested = false;
    let frameId = 0;
    let width = 0;
    let height = 0;
    let lastPaint = -Infinity;
    let shown = -2;

    function tick(now: number) {
      frameId = 0;
      if (!visible || !scene || document.hidden || (motion.matches && !cinematic)) return;
      requestFrame();
      if (!width || !height || now - lastPaint < 26) return;
      lastPaint = now;

      const progress = playhead.value;
      const sequence = clamp(0, count, (progress - REVEAL_START) / (REVEAL_END - REVEAL_START) * count);
      const active = progress < REVEAL_START ? -1 : Math.min(count - 1, Math.floor(sequence + 1e-8));
      const exit = smooth((progress - REVEAL_END) / (1 - REVEAL_END));
      const narrow = width < 640;
      monitor.style.opacity = String(1 - exit);
      cue.current!.style.opacity = String(1 - smooth((progress - 0.10) / 0.10));
      progressBar.current!.style.transform = `scaleX(${progress})`;
      monitor.style.setProperty("--scan", String(smooth((progress - 0.39) / 0.06) * 0.36));
      if (shown !== active) {
        shown = active;
        counter.current!.textContent = active < 0
          ? "Monitor standby"
          : `${String(active + 1).padStart(2, "0")} / ${String(count).padStart(2, "0")}`;
      }

      scene.render(progress, sequence, active, now / 1000, (index, x, y, branchX, branchY) => {
        const label = labels.current[index];
        const line = lines.current[index];
        if (!label || !line) return;
        const current = index === active;
        const inFrame = x > 14 && x < width - 14 && y > 40 && y < height - 36;
        const show = monitor.style.opacity !== "0" && index <= active && inFrame && (current || (!narrow && index >= active - 1));
        label.hidden = !show;
        line.style.display = show ? "" : "none";
        if (!show) return;

        const alpha = smooth((sequence - index) * 3.2);
        const above = narrow || index % 2 === 0;
        const labelWidth = label.offsetWidth;
        const labelHeight = label.offsetHeight;
        const inset = narrow ? 18 : 28;
        const left = clamp(inset, Math.max(inset, width - labelWidth - inset), branchX - labelWidth / 2);
        const gap = narrow ? 38 : 30;
        const restingY = above ? Math.min(y - gap - labelHeight, branchY - labelHeight - 12) : Math.max(y + gap, branchY + 12);
        const top = clamp(46, Math.max(46, height - labelHeight - 35), restingY + (above ? 1 : -1) * (1 - alpha) * 16);
        const edge = above ? top + labelHeight : top;
        const tipX = clamp(left + 8, left + labelWidth - 8, branchX);
        const elbowY = y + (edge - y) * 0.65;
        line.setAttribute("d", `M ${x} ${y} V ${elbowY} L ${tipX} ${edge}`);
        line.style.opacity = String(alpha * (current ? 0.85 : 0.44));
        label.style.transform = `translate3d(${left}px, ${top}px, 0)`;
        label.style.opacity = String(alpha * (current ? 1 : 0.66));
      });
    }

    function requestFrame() {
      if (!frameId && visible && scene && !document.hidden && !(motion.matches && !cinematic)) frameId = requestAnimationFrame(tick);
    }

    function syncMotion() {
      if ((motion.matches && !cinematic)) {
        scrub?.scrollTrigger?.kill();
        scrub?.kill();
        scrub = undefined;
        setStatus("archive");
        return;
      }
      if (!scrub) {
        scrub = gsap.to(playhead, {
          value: 1,
          ease: "none",
          scrollTrigger: {
            trigger: journey,
            start: () => `top ${getComputedStyle(frame).top}`,
            end: () => `+=${Math.max(1, journey.offsetHeight - frame.offsetHeight)}`,
            scrub: 0.35,
            invalidateOnRefresh: true,
          },
        });
      }
      setStatus(scene ? "ready" : "loading");
      requestFrame();
    }

    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      requestFrame();
    });
    view.observe(frame);
    const resize = new ResizeObserver(() => {
      width = surface.clientWidth;
      height = surface.clientHeight;
      if (!width || !height) return;
      scene?.resize(width, height);
      scrub?.scrollTrigger?.refresh();
      requestFrame();
    });
    resize.observe(surface);

    function load() {
      if ((motion.matches && !cinematic) || requested || abort.signal.aborted) return;
      requested = true;
      prefetch.disconnect();
      import("./TVATimelineScene")
        .then(({ createTimelineScene }) => createTimelineScene(surface, count, abort.signal))
        .then((loaded) => {
          if (abort.signal.aborted) {
            loaded.dispose();
            return;
          }
          scene = loaded;
          if (width && height) scene.resize(width, height);
          if (!(motion.matches && !cinematic)) setStatus("ready");
          requestFrame();
        })
        .catch(() => {
          if (!abort.signal.aborted) contextLost();
        });
    }

    const prefetch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) load();
    }, { rootMargin: "600px" });

    function motionChanged() {
      if (abort.signal.aborted) return;
      syncMotion();
      if (!(motion.matches && !cinematic) && !scene) prefetch.observe(frame);
    }

    function contextLost(event?: Event) {
      event?.preventDefault();
      abort.abort();
      scrub?.scrollTrigger?.kill();
      scrub?.kill();
      scene?.dispose();
      scene = undefined;
      setStatus("archive");
    }

    motion.addEventListener("change", motionChanged);
    document.addEventListener("visibilitychange", requestFrame);
    surface.addEventListener("webglcontextlost", contextLost);
    motionChanged();

    return () => {
      abort.abort();
      scrub?.scrollTrigger?.kill();
      scrub?.kill();
      prefetch.disconnect();
      view.disconnect();
      resize.disconnect();
      motion.removeEventListener("change", motionChanged);
      document.removeEventListener("visibilitychange", requestFrame);
      surface.removeEventListener("webglcontextlost", contextLost);
      cancelAnimationFrame(frameId);
      scene?.dispose();
    };
  }, [count, cinematic]);

  const archive = (
    <ol className={styles.archiveList} data-cinematic={cinematic} data-status={status}>
      {milestones.map((item) => (
        <li key={item.title}>
          <p>{item.day} / {item.date} / {item.time}</p>
          <h3>{item.title}</h3>
          <p>{item.description}</p>
        </li>
      ))}
    </ol>
  );

  return (
    <>
      <div ref={track} className={styles.journey} data-cinematic={cinematic} data-status={status} style={{ "--events": count } as React.CSSProperties}>
        <div ref={station} className={styles.station}>
          <div ref={display} className={styles.display}>
            <canvas ref={canvas} aria-hidden="true" />
            <div className={styles.scanlines} aria-hidden="true" />
            <div className={styles.hud}>
              <span><i /> TVA Sacred Timeline</span>
              <span ref={counter}>Monitor standby</span>
            </div>
            {status === "loading" && (
              <div className={styles.preview}>
                <Image src="/3d_models/tva-monitor-preview.jpg" alt="Vintage TVA television" width={830} height={690} unoptimized />
                <p className={styles.loading} role="status">Connecting to the live CRT</p>
              </div>
            )}
            <p ref={cue} className={styles.cue}><span aria-hidden="true">↓</span> Scroll to enter the monitor</p>
            <div className={styles.progressRail} aria-hidden="true"><div ref={progressBar} /></div>
            <svg className={styles.connections} aria-hidden="true">
              {milestones.map((item, index) => <path key={item.title} ref={(element) => { lines.current[index] = element; }} />)}
            </svg>
            <ol className={styles.labels} aria-label="Revealed schedule milestones">
              {milestones.map((item, index) => (
                <li key={item.title} hidden ref={(element) => { labels.current[index] = element; }}>
                  <p>{item.date} / {item.time}</p>
                  <h3>{item.title}</h3>
                  <p className={styles.description}>{item.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
      <figure className={styles.archivePreview} data-cinematic={cinematic} data-status={status}>
        <Image src="/3d_models/tva-monitor-preview.jpg" alt="Vintage TVA television" width={830} height={690} unoptimized />
        <figcaption>Archived schedule · 14–16 January 2026. HackSync 2027 takes place 22–23 January.</figcaption>
      </figure>
      <div className={styles.motionChoice} data-cinematic={cinematic}>
        <p>Your device requests reduced motion. Play the cinematic version to enter the television and scroll through its timeline.</p>
        <button type="button" onClick={() => setCinematic(true)}>Play cinematic timeline</button>
      </div>
      {archive}
      <noscript><style>{`.${styles.journey}{display:none!important}.${styles.archiveList}{display:grid!important}.${styles.archivePreview}{display:grid!important}`}</style></noscript>
    </>
  );
}
