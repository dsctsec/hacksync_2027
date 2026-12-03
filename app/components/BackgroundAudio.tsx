"use client";

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import "./background-audio.css";

const BARS = [
  { dur: "0.62s", delay: "0s" },
  { dur: "0.48s", delay: "0.14s" },
  { dur: "0.72s", delay: "0.06s" },
  { dur: "0.54s", delay: "0.22s" },
  { dur: "0.66s", delay: "0.1s" },
] as const;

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

export default function BackgroundAudio() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const userStoppedRef = useRef(false);
  const introActiveRef = useRef(true);

  const introDone = useSyncExternalStore(
    subscribeIntroReady,
    getIntroReadySnapshot,
    getIntroReadyServerSnapshot
  );
  const [isPlaying, setIsPlaying] = useState(false);

  const attemptPlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || userStoppedRef.current || introActiveRef.current) return;

    if (audio.paused) {
      audio.volume = 0.45;
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Autoplay blocked until next user gesture; unlock listener below handles it
          setIsPlaying(false);
        });
      }
    }
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);

    // Check if intro already finished before mount
    const win = window as unknown as {
      __hacksync_intro_done?: boolean;
      __hacksync_intro_active?: boolean;
    };
    if (win.__hacksync_intro_done && !win.__hacksync_intro_active) {
      introActiveRef.current = false;
      attemptPlay();
    }

    const handleIntroComplete = () => {
      introActiveRef.current = false;
      attemptPlay();
    };

    const handleIntroPlay = () => {
      introActiveRef.current = true;
      if (!audio.paused) {
        audio.pause();
      }
    };

    // Fallback unlock if browser blocked unmuted autoplay when intro auto-ended without click
    const handleFirstGesture = () => {
      if (!introActiveRef.current && !userStoppedRef.current && audio.paused) {
        attemptPlay();
      }
    };

    window.addEventListener("hacksync-intro-complete", handleIntroComplete);
    window.addEventListener("hacksync-play-intro", handleIntroPlay);
    window.addEventListener("pointerdown", handleFirstGesture, {
      capture: true,
      passive: true,
    });
    window.addEventListener("keydown", handleFirstGesture, {
      capture: true,
      passive: true,
    });

    return () => {
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
      window.removeEventListener("hacksync-intro-complete", handleIntroComplete);
      window.removeEventListener("hacksync-play-intro", handleIntroPlay);
      window.removeEventListener("pointerdown", handleFirstGesture, {
        capture: true,
      });
      window.removeEventListener("keydown", handleFirstGesture, {
        capture: true,
      });
    };
  }, [attemptPlay]);

  const handleToggle = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      userStoppedRef.current = true;
      audio.pause();
    } else {
      userStoppedRef.current = false;
      audio.volume = 0.45;
      audio.play().catch(() => {
        setIsPlaying(false);
      });
    }
  };

  return (
    <>
      <audio
        ref={audioRef}
        src="/theme.mp3"
        loop
        preload="auto"
        playsInline
        aria-hidden="true"
      />

      {introDone && (
        <button
          type="button"
          onClick={handleToggle}
          data-playing={isPlaying ? "true" : "false"}
          aria-pressed={isPlaying}
          aria-label={
            isPlaying ? "Stop background music" : "Play background music"
          }
          title={isPlaying ? "Mute theme music" : "Play theme music"}
          className={`bg-audio-btn fixed bottom-[86px] right-5 sm:bottom-[90px] sm:right-6 z-40 flex items-center justify-center w-11 h-11 rounded-full border backdrop-blur-md cursor-pointer transition-all duration-300 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00f293] ${
            isPlaying
              ? "bg-[#080A09]/85 border-[#00f293]/55 shadow-[0_0_18px_rgba(0,242,147,0.28)]"
              : "bg-[#080A09]/80 border-[#789B63]/35 hover:border-[#A8C58B]/60 shadow-lg"
          }`}
        >
          <span
            aria-hidden="true"
            className="flex items-end justify-center gap-[3px] h-4"
          >
            {BARS.map((bar, idx) => (
              <span
                key={idx}
                className={`bg-audio-bar w-[2.5px] h-4 rounded-full ${
                  isPlaying ? "bg-[#00f293]" : "bg-[#858B80]"
                }`}
                style={
                  {
                    "--bar-dur": bar.dur,
                    "--bar-delay": bar.delay,
                  } as React.CSSProperties
                }
              />
            ))}
          </span>
        </button>
      )}
    </>
  );
}
