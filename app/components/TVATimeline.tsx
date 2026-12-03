"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { INFINITY_STONE_THEMES } from "./TVAStoneThemes";
import type { createTimelineScene } from "./TVATimelineScene";

type Milestone = { day: string; date: string; title: string; time: string; description: string };
const REVEAL_START = 0.05;
const REVEAL_END = 0.94;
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
    let approach: gsap.core.Tween | undefined;
    let scrub: gsap.core.Tween | undefined;
    let scene: Awaited<ReturnType<typeof createTimelineScene>> | undefined;
    let visible = false;
    let requested = false;
    let frameId = 0;
    let width = surface.clientWidth || window.innerWidth;
    let height = surface.clientHeight || window.innerHeight;
    let lastPaint = -Infinity;
    let shown = -2;
    let lastOpaque = false;

    const setBgOcclusion = (opaque: boolean) => {
      if (opaque === lastOpaque) return;
      lastOpaque = opaque;
      window.dispatchEvent(
        new CustomEvent("hacksync-bg-occlusion", {
          detail: { source: "timeline", opaque },
        })
      );
    };

    function tick(now: number) {
      frameId = 0;
      if (!visible || !scene || document.hidden || (motion.matches && !cinematic)) return;
      requestFrame();
      if (!width || !height) return;
      if (width < 640 && now - lastPaint < 24) return;
      lastPaint = now;

      const progress = playhead.value;
      const sequence = clamp(
        0,
        count,
        ((progress - REVEAL_START) / (REVEAL_END - REVEAL_START)) * count
      );
      const active =
        progress < REVEAL_START ? -1 : Math.min(count - 1, Math.floor(sequence + 1e-8));
      const narrow = width < 640;

      cue.current!.style.opacity = String(1 - smooth((progress - 0.04) / 0.08));
      progressBar.current!.style.transform = `scaleX(${progress})`;
      monitor.style.setProperty("--scan", String(0.24 + smooth(progress / 0.14) * 0.14));

      if (shown !== active) {
        shown = active;
        counter.current!.textContent =
          active < 0
            ? "MONITOR STANDBY"
            : `${String(active + 1).padStart(2, "0")} / ${String(count).padStart(2, "0")}`;
      }

      scene.render(progress, sequence, active, motion.matches ? 0 : now / 1000, (index, x, y, branchX, branchY) => {
        const label = labels.current[index];
        if (!label) return { show: false, tipX: 0, edge: 0 };
        const current = index === active;
        const safeTop = narrow ? 126 : 146;
        const safeBottom = narrow ? 40 : 44;
        const inFrame = x > 14 && x < width - 14 && y > safeTop - 24 && y < height - safeBottom;
        const show =
          index <= active && inFrame && (current || (!narrow && index >= active - 1));
        label.hidden = !show;
        if (!show) return { show: false, tipX: 0, edge: 0 };

        // Card emerges smoothly right as the glowing Infinity Stone branch reaches its border
        const alpha = smooth((sequence - index - 0.16) * 3.1);
        const above = index % 2 === 0;
        const labelWidth = label.offsetWidth;
        const labelHeight = label.offsetHeight;
        const inset = narrow ? 16 : 28;
        const left = clamp(
          inset,
          Math.max(inset, width - labelWidth - inset),
          branchX - labelWidth / 2
        );
        const gap = narrow ? 56 : 68;
        const restingY = above
          ? Math.min(y - gap - labelHeight, branchY - labelHeight)
          : Math.max(y + gap, branchY);
        const top = clamp(
          safeTop,
          Math.max(safeTop, height - labelHeight - safeBottom),
          restingY + (above ? 1 : -1) * (1 - alpha) * 14
        );
        label.dataset.current = current ? "true" : "false";
        label.style.clipPath = above
          ? `inset(${(1 - alpha) * 100}% 0 0 0)`
          : `inset(0 0 ${(1 - alpha) * 100}% 0)`;
        const edge = above ? top + labelHeight : top;
        const tipX = clamp(left + 12, left + labelWidth - 12, branchX);
        label.style.transform = `translate3d(${left}px, ${top}px, 0)`;
        label.style.opacity = String(alpha * (current ? 1 : 0.72));

        return { show: true, tipX, edge };
      });
    }

    function requestFrame() {
      if (!frameId && visible && scene && !document.hidden && !(motion.matches && !cinematic)) {
        frameId = requestAnimationFrame(tick);
      }
    }

    function syncMotion() {
      if (motion.matches && !cinematic) {
        approach?.scrollTrigger?.kill();
        approach?.kill();
        approach = undefined;
        scrub?.scrollTrigger?.kill();
        scrub?.kill();
        scrub = undefined;
        setBgOcclusion(false);
        setStatus("archive");
        return;
      }

      if (!approach) {
        gsap.set(monitor, { scale: 0.96, opacity: 0.6, transformOrigin: "center center" });
        approach = gsap.fromTo(
          monitor,
          { scale: 0.96, opacity: 0.6 },
          {
            scale: 1,
            opacity: 1,
            ease: "power1.out",
            scrollTrigger: {
              trigger: journey,
              start: "top 95%",
              end: "top 18%",
              scrub: true,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                if (self.isActive) {
                  setBgOcclusion(self.progress >= 0.85);
                }
              },
              onLeaveBack: () => setBgOcclusion(false),
            },
          }
        );
      }

      if (!scrub) {
        scrub = gsap.fromTo(
          playhead,
          { value: 0 },
          {
            value: 1,
            ease: "none",
            scrollTrigger: {
              trigger: journey,
              start: "top top",
              end: () => `+=${Math.max(1, count) * Math.max(220, window.innerHeight * 0.38)}`,
              pin: frame,
              pinSpacing: true,
              anticipatePin: 1,
              scrub: 0.35,
              invalidateOnRefresh: true,
              onToggle: (self) => setBgOcclusion(self.isActive),
            },
          }
        );
      }

      setStatus(scene ? "ready" : "loading");
      requestFrame();
      requestAnimationFrame(() => {
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      });
    }

    const view = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        requestFrame();
      },
      { rootMargin: "200px" }
    );
    view.observe(frame);

    const resize = new ResizeObserver(() => {
      width = surface.clientWidth;
      height = surface.clientHeight;
      if (!width || !height) return;
      scene?.resize(width, height);
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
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

    const prefetch = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) load();
      },
      { rootMargin: "700px" }
    );

    function motionChanged() {
      if (abort.signal.aborted) return;
      syncMotion();
      if (!(motion.matches && !cinematic) && !scene) prefetch.observe(frame);
    }

    function contextLost(event?: Event) {
      event?.preventDefault();
      abort.abort();
      approach?.scrollTrigger?.kill();
      approach?.kill();
      scrub?.scrollTrigger?.kill();
      scrub?.kill();
      scene?.dispose();
      scene = undefined;
      setBgOcclusion(false);
      cancelAnimationFrame(frameId);
      frameId = 0;
      setStatus("archive");
      requestAnimationFrame(() => ScrollTrigger.refresh());
    }

    motion.addEventListener("change", motionChanged);
    document.addEventListener("visibilitychange", requestFrame);
    surface.addEventListener("webglcontextlost", contextLost);
    motionChanged();

    return () => {
      abort.abort();
      approach?.scrollTrigger?.kill();
      approach?.kill();
      scrub?.scrollTrigger?.kill();
      scrub?.kill();
      prefetch.disconnect();
      view.disconnect();
      resize.disconnect();
      motion.removeEventListener("change", motionChanged);
      document.removeEventListener("visibilitychange", requestFrame);
      surface.removeEventListener("webglcontextlost", contextLost);
      setBgOcclusion(false);
      cancelAnimationFrame(frameId);
      scene?.dispose();
    };
  }, [count, cinematic]);

  const archive = (
    <ol className="tva-archive-list" data-cinematic={cinematic} data-status={status}>
      {milestones.map((item) => (
        <li key={`${item.day}-${item.time}-${item.title}`}>
          <p>{item.day} / {item.date} / {item.time}</p>
          <h3>{item.title}</h3>
          <p>{item.description}</p>
        </li>
      ))}
    </ol>
  );

  return (
    <>
      <div ref={track} className="tva-journey" data-cinematic={cinematic} data-status={status}>
        <div ref={station} className="tva-station">
          <div ref={display} className="tva-display">
            <canvas ref={canvas} aria-hidden="true" />
            <div className="tva-crt-vignette" aria-hidden="true" />
            <div className="tva-scanlines" aria-hidden="true" />
            <div className="tva-hud">
              <span><i /> TVA Sacred Timeline</span>
              <span ref={counter}>MONITOR STANDBY</span>
            </div>
            <p ref={cue} className="tva-cue"><span aria-hidden="true">↓</span> Scroll to trace the timeline</p>
            <div className="tva-progress-rail" aria-hidden="true"><div ref={progressBar} /></div>
            <ol className="tva-labels" aria-label="Revealed schedule milestones">
              {milestones.map((item, index) => {
                const stone = INFINITY_STONE_THEMES[index % INFINITY_STONE_THEMES.length];
                return (
                  <li
                    key={`${item.day}-${item.time}-${item.title}`}
                    hidden
                    style={
                      {
                        "--stone-accent": stone.cssAccent,
                        "--stone-soft": stone.cssSoft,
                      } as CSSProperties
                    }
                    ref={(element) => {
                      labels.current[index] = element;
                    }}
                  >
                    <p>{item.date} / {item.time}</p>
                    <h3>{item.title}</h3>
                    <p className="tva-description">{item.description}</p>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
      <div className="tva-motion-choice" data-cinematic={cinematic}>
        <p>Your device requests reduced motion. Play the cinematic version to view the interactive timeline screen.</p>
        <button type="button" onClick={() => setCinematic(true)}>Play cinematic timeline</button>
      </div>
      {archive}
      <noscript><style>{`.tva-journey{display:none!important}.tva-archive-list{display:grid!important}`}</style></noscript>
    </>
  );
}
