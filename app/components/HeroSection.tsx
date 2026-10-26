"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import { ArrowUpRight, ShieldCheck, Terminal, Sparkles, MapPin, Calendar } from "lucide-react";
import gsap from "gsap";

export default function HeroSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const imageWrapperRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subtextRef = useRef<HTMLParagraphElement>(null);
  const countdownRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);

  // Countdown timer state
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    // Target date for HackSync (Jan 14, 2026 or relative future date)
    const targetDate = new Date("2026-01-14T09:00:00+05:30").getTime();

    const updateCountdown = () => {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((difference % (1000 * 60)) / 1000),
        });
      } else {
        // Fallback live aesthetic numbers
        setTimeLeft({ days: 14, hours: 8, minutes: 42, seconds: 19 });
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  // Obys Format Kinetic Typography Reveal (coordinated with Intro Video)
  useEffect(() => {
    let played = false;

    const playHeroAnimation = () => {
      if (played) return;
      played = true;

      const ctx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { ease: "power4.out" } });

        tl.from(".hero-badge", {
          opacity: 0,
          y: -20,
          duration: 1,
          delay: 0.1,
        })
          .from(
            ".hero-line",
            {
              yPercent: 120,
              opacity: 0,
              duration: 1.2,
              stagger: 0.15,
              skewY: 3,
            },
            "-=0.6"
          )
          .from(
            subtextRef.current,
            {
              opacity: 0,
              y: 20,
              duration: 1,
            },
            "-=0.7"
          )
          .from(
            countdownRef.current,
            {
              opacity: 0,
              scale: 0.95,
              duration: 1,
            },
            "-=0.6"
          )
          .from(
            actionsRef.current,
            {
              opacity: 0,
              y: 25,
              duration: 0.9,
            },
            "-=0.6"
          );
      }, containerRef);

      return ctx;
    };

    // If intro was already completed, run immediately
    if (typeof window !== "undefined" && (window as unknown as { __hacksync_intro_done?: boolean }).__hacksync_intro_done) {
      playHeroAnimation();
    } else {
      window.addEventListener("hacksync-intro-complete", playHeroAnimation);
    }

    return () => {
      window.removeEventListener("hacksync-intro-complete", playHeroAnimation);
    };
  }, []);

  // Interactive Mouse Parallax for Doctor Doom Hero Background Image
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current || !imageWrapperRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();

      // Normalized coordinates (-1 to 1)
      const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

      // Subtle, cinematic parallax movement
      gsap.to(imageWrapperRef.current, {
        x: -x * 28,
        y: -y * 20,
        rotationZ: -x * 0.4,
        duration: 1.4,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    const handleMouseLeave = () => {
      if (!imageWrapperRef.current) return;
      gsap.to(imageWrapperRef.current, {
        x: 0,
        y: 0,
        rotationZ: 0,
        duration: 1.6,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener("mousemove", handleMouseMove);
      container.addEventListener("mouseleave", handleMouseLeave);
    }
    return () => {
      if (container) {
        container.removeEventListener("mousemove", handleMouseMove);
        container.removeEventListener("mouseleave", handleMouseLeave);
      }
    };
  }, []);

  return (
    <section
      id="home"
      ref={containerRef}
      className="relative min-h-[100svh] w-full flex flex-col justify-between items-center pt-32 pb-16 px-4 sm:px-6 lg:px-8 bg-transparent overflow-hidden"
    >
      {/* Doctor Doom Full-Width Background Image with Interactive Mouse Movement */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10 select-none">
        <div
          ref={imageWrapperRef}
          className="relative w-[112%] h-[112%] -top-[6%] -left-[6%] will-change-transform"
        >
          <Image
            src="/doom_hero.png"
            alt="Doctor Doom Latveria Throne"
            fill
            priority
            className="object-cover object-center opacity-100 sm:opacity-100"
          />

          {/* Seamless edge blend gradients into the dark cosmic particle void */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/70" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-transparent to-black/70" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_25%,rgba(0,0,0,0.85)_85%,#000000_100%)]" />

          {/* Emerald Latverian ambient atmospheric wash */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(0,255,156,0.12)_0%,transparent_65%)] mix-blend-screen" />
        </div>
      </div>

      {/* Main Hero Content */}
      <div className="flex-1 flex flex-col items-center justify-center text-center max-w-5xl mx-auto w-full z-10 my-auto">
        {/* Top Radar Protocol Pill */}
        <div className="hero-badge inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-emerald-500/30 bg-black/70 backdrop-blur-md shadow-[0_0_20px_rgba(0,255,156,0.15)] mb-6">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00ff9c] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00ff9c]"></span>
          </span>
          <span className="text-xs font-mono tracking-[0.25em] text-[#00ff9c] uppercase font-medium">
            GDG TSEC PRESENTS // THE DOOMSDAY PROTOCOL
          </span>
        </div>

        {/* Massive Kinetic Typography Headlines */}
        <div className="overflow-hidden mb-2">
          <h1
            ref={headlineRef}
            className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tight uppercase leading-[0.95]"
          >
            <span className="hero-line block bg-gradient-to-b from-white via-zinc-100 to-zinc-400 bg-clip-text text-transparent drop-shadow-[0_4px_30px_rgba(0,0,0,0.8)]">
              HACKSYNC <span className="text-[#00ff9c] drop-shadow-[0_0_35px_rgba(0,255,156,0.5)]">2.0</span>
            </span>
          </h1>
        </div>

        <div className="overflow-hidden mb-6">
          <h2 className="hero-line text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-wider uppercase font-mono bg-gradient-to-r from-emerald-400 via-[#00ff9c] to-teal-300 bg-clip-text text-transparent drop-shadow-[0_0_25px_rgba(0,255,156,0.3)]">
            CONQUER THE DOOMSDAY
          </h2>
        </div>

        {/* Narrative Tagline */}
        <p
          ref={subtextRef}
          className="text-sm sm:text-base md:text-lg text-zinc-300 font-light max-w-2xl mx-auto mb-8 leading-relaxed font-sans drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]"
        >
          A high-stakes 24-hour hackathon challenging the nation&apos;s sharpest minds
          to architect cutting-edge systems, conquer complex domains, and claim absolute victory.
        </p>

        {/* Hackathon Specs Metadata Strip */}
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-xs sm:text-sm font-mono text-zinc-200 mb-10">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-emerald-900/40 bg-zinc-950/80 backdrop-blur-sm shadow-[0_0_15px_rgba(0,0,0,0.5)]">
            <Calendar className="w-4 h-4 text-[#00ff9c]" />
            <span>14TH – 16TH JANUARY 2026</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-emerald-900/40 bg-zinc-950/80 backdrop-blur-sm shadow-[0_0_15px_rgba(0,0,0,0.5)]">
            <MapPin className="w-4 h-4 text-[#00ff9c]" />
            <span>TSEC, BANDRA, MUMBAI</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-emerald-900/40 bg-zinc-950/80 backdrop-blur-sm shadow-[0_0_15px_rgba(0,0,0,0.5)]">
            <ShieldCheck className="w-4 h-4 text-[#00ff9c]" />
            <span>₹60,000+ BOUNTY POOL</span>
          </div>
        </div>

        {/* Live Countdown Timer Grid */}
        <div
          ref={countdownRef}
          className="grid grid-cols-4 gap-2 sm:gap-4 max-w-xl w-full mx-auto mb-10"
        >
          {[
            { label: "DAYS", value: timeLeft.days },
            { label: "HOURS", value: timeLeft.hours },
            { label: "MINUTES", value: timeLeft.minutes },
            { label: "SECONDS", value: timeLeft.seconds },
          ].map((item) => (
            <div
              key={item.label}
              className="flex flex-col items-center justify-center p-3 sm:p-4 rounded-2xl border border-emerald-500/20 bg-zinc-950/80 backdrop-blur-md shadow-[0_0_25px_rgba(0,0,0,0.7)] group hover:border-emerald-500/40 transition-colors"
            >
              <span className="text-2xl sm:text-4xl md:text-5xl font-mono font-bold text-white group-hover:text-[#00ff9c] transition-colors tabular-nums drop-shadow-[0_0_10px_rgba(0,255,156,0.3)]">
                {String(item.value).padStart(2, "0")}
              </span>
              <span className="text-[10px] sm:text-xs font-mono text-emerald-400/90 tracking-widest mt-1">
                {item.label}
              </span>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div
          ref={actionsRef}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-md mx-auto"
        >
          <a
            href="https://apply.devfolio.co"
            target="_blank"
            rel="noopener noreferrer"
            className="group relative flex items-center justify-center gap-2.5 w-full sm:w-auto px-8 py-3.5 rounded-full font-mono text-sm uppercase tracking-widest font-bold text-black bg-gradient-to-r from-[#00ff9c] via-emerald-400 to-[#00ff9c] bg-[length:200%_auto] hover:bg-right shadow-[0_0_30px_rgba(0,255,156,0.45)] hover:shadow-[0_0_45px_rgba(0,255,156,0.7)] transition-all duration-300 hover:scale-105 active:scale-95"
          >
            <Terminal className="w-4 h-4 text-black" />
            <span>Apply with Devfolio</span>
            <ArrowUpRight className="w-4 h-4 text-black group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
          </a>

          <a
            href="#about"
            className="group flex items-center justify-center gap-2 w-full sm:w-auto px-7 py-3.5 rounded-full font-mono text-sm uppercase tracking-widest text-zinc-300 border border-emerald-900/50 bg-black/60 backdrop-blur-md hover:bg-emerald-950/40 hover:border-emerald-500/40 hover:text-white transition-all duration-300"
          >
            <Sparkles className="w-4 h-4 text-[#00ff9c]" />
            <span>Discover Intel</span>
          </a>
        </div>
      </div>

      {/* Kinetic Obys Marquee Strip */}
      <div className="w-full mt-12 py-3 border-y border-emerald-950/40 bg-black/60 backdrop-blur-md overflow-hidden select-none">
        <div className="flex whitespace-nowrap animate-[marquee_25s_linear_infinite] gap-8 font-mono text-xs uppercase tracking-[0.3em] text-emerald-500/70">
          <span>HACKSYNC 2.0</span>
          <span>•</span>
          <span>24 HOURS OF CODE</span>
          <span>•</span>
          <span>₹60,000 TOTAL BOUNTY</span>
          <span>•</span>
          <span>AI / ML & WEB3 DOMINION</span>
          <span>•</span>
          <span>LATVERIA PROTOCOL</span>
          <span>•</span>
          <span>GDG TSEC INNOVATION</span>
          <span>•</span>
          <span>HACKSYNC 2.0</span>
          <span>•</span>
          <span>24 HOURS OF CODE</span>
          <span>•</span>
          <span>₹60,000 TOTAL BOUNTY</span>
          <span>•</span>
          <span>AI / ML & WEB3 DOMINION</span>
          <span>•</span>
        </div>
      </div>
    </section>
  );
}
