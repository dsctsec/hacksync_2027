"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function IntroVideo() {
  const overlayRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isActive, setIsActive] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const isExitingRef = useRef(false);

  useEffect(() => {
    // Quick skip check for testing / repeat visits
    if (typeof window !== "undefined") {
      const search = window.location.search;
      if (search.includes("skip_intro=true") || search.includes("skip_intro=1")) {
        (window as unknown as { __hacksync_intro_done?: boolean }).__hacksync_intro_done = true;
        (window as unknown as { __hacksync_intro_active?: boolean }).__hacksync_intro_active = false;
        document.body.style.overflow = "";
        setIsActive(false);
        window.dispatchEvent(new CustomEvent("hacksync-intro-complete"));
        return;
      }
    }

    // Lock page scrolling and mark intro as active to sleep background 3D/canvas systems
    document.body.style.overflow = "hidden";
    if (typeof window !== "undefined") {
      (window as unknown as { __hacksync_intro_active?: boolean }).__hacksync_intro_active = true;
    }

    const video = videoRef.current;
    if (video) {
      // Play with sound by default
      video.muted = false;
      video.defaultMuted = false;
      setIsMuted(false);

      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // In case the browser autoplay policy blocks unmuted audio on cold load,
          // fallback to muted so the video continues without blocking,
          // allowing the user to unmute via the sound logo or screen tap.
          video.muted = true;
          setIsMuted(true);
          video.play().catch(console.warn);
        });
      }
    }

    // Listen for manual replay events if requested by other components
    const handleReplay = () => {
      setIsActive(true);
      isExitingRef.current = false;
      document.body.style.overflow = "hidden";
      if (typeof window !== "undefined") {
        (window as unknown as { __hacksync_intro_active?: boolean }).__hacksync_intro_active = true;
      }
      if (overlayRef.current) {
        gsap.set(overlayRef.current, { opacity: 1, scale: 1, filter: "none" });
      }
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.muted = false;
        setIsMuted(false);
        videoRef.current.play().catch(() => {
          if (videoRef.current) {
            videoRef.current.muted = true;
            setIsMuted(true);
            videoRef.current.play();
          }
        });
      }
    };

    window.addEventListener("hacksync-play-intro", handleReplay);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("hacksync-play-intro", handleReplay);
    };
  }, []);

  const handleExit = () => {
    if (isExitingRef.current) return;
    isExitingRef.current = true;

    if (typeof window !== "undefined") {
      (window as unknown as { __hacksync_intro_active?: boolean }).__hacksync_intro_active = false;
      (window as unknown as { __hacksync_intro_done?: boolean }).__hacksync_intro_done = true;
    }

    // Dispatch event immediately so hero / website can orchestrate entrance
    window.dispatchEvent(new CustomEvent("hacksync-intro-complete"));

    if (overlayRef.current) {
      gsap.to(overlayRef.current, {
        opacity: 0,
        scale: 1.04,
        duration: 0.85,
        ease: "power2.inOut",
        onComplete: () => {
          setIsActive(false);
          document.body.style.overflow = "";
          if (typeof window !== "undefined") {
            ScrollTrigger.refresh();
          }
        },
      });
    } else {
      setIsActive(false);
      document.body.style.overflow = "";
    }
  };

  const handleToggleSound = (e: React.MouseEvent) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;

    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);

    if (!nextMuted && video.paused) {
      video.play().catch(console.warn);
    }
  };

  const handleScreenClick = () => {
    const video = videoRef.current;
    if (!video) return;

    // Unmute on screen tap if currently muted
    if (video.muted) {
      video.muted = false;
      setIsMuted(false);
    }
  };

  if (!isActive) return null;

  return (
    <div
      ref={overlayRef}
      onClick={handleScreenClick}
      className="fixed inset-0 z-[9999] bg-black flex items-center justify-center overflow-hidden select-none cursor-pointer"
      style={{ touchAction: "none" }}
    >
      {/* Cinematic Full-Bleed Video Canvas */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        preload="auto"
        onEnded={handleExit}
        className="w-full h-full object-contain pointer-events-none"
      >
        <source src="/marvel.mp4" type="video/mp4" />
      </video>

      {/* Bottom Minimalist Bar: Sound Logo on Left, Small Skip Button on Right */}
      <div className="absolute bottom-8 left-16 sm:left-10 right-8 sm:right-10 z-30 pointer-events-none flex items-center justify-between">
        {/* Sound Logo to enable or disable audio */}
        <button
          type="button"
          onClick={handleToggleSound}
          className="pointer-events-auto p-2.5 sm:p-3 rounded-full border border-white/20 bg-black/60 backdrop-blur-md hover:bg-black/90 hover:border-[#00ff9c]/50 text-white transition-all duration-300 shadow-lg flex items-center justify-center group active:scale-95"
          title={isMuted ? "Enable sound" : "Disable sound"}
          aria-label={isMuted ? "Enable sound" : "Disable sound"}
        >
          {isMuted ? (
            <VolumeX className="w-5 h-5 text-zinc-400 group-hover:text-rose-400 transition-colors" />
          ) : (
            <Volume2 className="w-5 h-5 text-[#00ff9c] group-hover:scale-110 transition-transform" />
          )}
        </button>

        {/* Small Skip Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleExit();
          }}
          className="pointer-events-auto px-4 py-2 rounded-full border border-white/20 bg-black/60 backdrop-blur-md hover:bg-black/90 hover:border-[#00ff9c]/50 text-xs font-mono uppercase tracking-widest text-zinc-300 hover:text-white transition-all duration-300 shadow-lg active:scale-95"
        >
          Skip
        </button>
      </div>
    </div>
  );
}
