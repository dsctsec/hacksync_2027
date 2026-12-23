"use client";

import { useRef, useEffect } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const GALLERY_IMAGES = [
  {
    id: 1,
    name: "HackSync II opening briefing at TSEC auditorium",
    image: "/gallary/20260116_114548.jpg",
    accent: "#A8C58B",
  },
  {
    id: 2,
    name: "HackSync II TechSprint banner at TSEC",
    image: "/gallary/20260116_114835.jpg",
    accent: "#B99A60",
  },
  {
    id: 3,
    name: "HackSync II Web/App track winner award presentation",
    image: "/gallary/20260116_163055.jpg",
    accent: "#789B63",
  },
  {
    id: 4,
    name: "HackSync II Web/App track runner-up award presentation",
    image: "/gallary/20260116_163117.jpg",
    accent: "#C3D5A4",
  },
  {
    id: 5,
    name: "HackSync II AI-ML track runner-up award presentation",
    image: "/gallary/20260116_163151.jpg",
    accent: "#A8C58B",
  },
  {
    id: 6,
    name: "HackSync II AI-ML track winner Team 1Hp Clutch",
    image: "/gallary/20260116_163225(0).jpg",
    accent: "#B99A60",
  },
  {
    id: 7,
    name: "HackSync II Blockchain track runner-up Team AAA Battery",
    image: "/gallary/20260116_163302.jpg",
    accent: "#789B63",
  },
  {
    id: 8,
    name: "HackSync II Blockchain track winner Team Status 200",
    image: "/gallary/20260116_163338.jpg",
    accent: "#C3D5A4",
  },
];

export default function GallerySection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imageRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const section = sectionRef.current;
      if (!section) return;

      const totalSlides = GALLERY_IMAGES.length;
      if (totalSlides <= 1) return;

      // 1. Initial GSAP state initialization:
      // Slide 0 starts at yPercent: 0 (visible base layer).
      // Subsequent slides (1, 2, ...) start staged offscreen BELOW the viewport at yPercent: 100.
      slideRefs.current.forEach((slide, idx) => {
        if (!slide) return;
        if (idx === 0) {
          gsap.set(slide, { yPercent: 0, xPercent: 0 });
        } else {
          gsap.set(slide, { yPercent: 100, xPercent: 0 });
        }
      });

      // Photographs initial states (vertical offset for counter-parallax):
      imageRefs.current.forEach((img, idx) => {
        if (!img) return;
        if (idx === 0) {
          gsap.set(img, { yPercent: 0, xPercent: 0, scale: 1.0 });
        } else {
          gsap.set(img, { yPercent: -8, xPercent: 0, scale: 1.08 });
        }
      });

      const stepDuration = 1.4;
      const pauseDuration = 0.5;
      const stepTotal = stepDuration + pauseDuration;

      // 2. Pinned Scrubbed ScrollTrigger Timeline:
      // Pinned stage with vertical scroll driving vertical overlapping transitions at a leisurely, cinematic pace.
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () =>
            `+=${Math.round(window.innerHeight * ((totalSlides - 1) * 1.35 + 0.6))}`,
          pin: true,
          pinSpacing: true,
          scrub: 1.0,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // 3. Construct vertical overlapping transition sequence
      for (let i = 1; i < totalSlides; i++) {
        const startTime = (i - 1) * stepTotal;
        const prevIdx = i - 1;
        const currentSlide = slideRefs.current[i];
        const currentImage = imageRefs.current[i];
        const prevImage = imageRefs.current[prevIdx];

        // Outgoing photograph: recedes gently in depth (scale 1.0 -> 0.96, slight upward drift)
        // Remains visible underneath until covered by the incoming vertical layer.
        if (prevImage) {
          tl.to(
            prevImage,
            {
              scale: 0.96,
              yPercent: -4,
              ease: "none",
              duration: stepDuration,
            },
            startTime
          );
        }

        // Incoming slide: slides UP from the bottom (yPercent: 100 -> 0) directly covering the previous slide
        // With higher z-index, it visibly layers on top of the outgoing photograph.
        if (currentSlide) {
          tl.to(
            currentSlide,
            {
              yPercent: 0,
              ease: "none",
              duration: stepDuration,
            },
            startTime
          );
        }

        // Incoming photograph: vertical counter-parallax inside its frame + gentle settling scale
        if (currentImage) {
          tl.to(
            currentImage,
            {
              yPercent: 0,
              scale: 1.0,
              ease: "none",
              duration: stepDuration,
            },
            startTime
          );
        }
      }

      // Hold briefly so the final slide settles completely at full screen before unpinning
      tl.to({}, { duration: 0.7 });

      const handleResize = () => {
        ScrollTrigger.refresh();
      };
      window.addEventListener("resize", handleResize);

      return () => {
        window.removeEventListener("resize", handleResize);
      };
    }, sectionRef);

    const rafRefresh = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(rafRefresh);
      ctx.revert();
    };
  }, []);

  return (
    <section
      id="gallery"
      ref={sectionRef}
      className="relative z-10 w-full h-screen min-h-[100svh] bg-[#080A09] overflow-hidden select-none"
    >
      {/* 
        Full-Screen Gallery Stage:
        Only the images and the "Multiverse Gallery" title. No character info or extra text.
      */}
      <div className="relative w-full h-full overflow-hidden">
        {/* Floating Top Header: Only "MULTIVERSE GALLERY" with contrast scrim for bright venue photos */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 right-0 h-44 z-40 bg-gradient-to-b from-[#080A09]/80 via-[#080A09]/30 to-transparent"
        />
        <div className="absolute top-0 left-0 right-0 z-50 pointer-events-none pt-20 sm:pt-24 px-6 sm:px-10 md:px-14 flex items-center justify-between">
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight text-[#F0EEE6] drop-shadow-[0_4px_25px_rgba(0,0,0,0.95)]">
            MULTIVERSE{" "}
            <span className="bg-gradient-to-r from-[#A8C58B] via-[#C3D5A4] to-[#789B63] bg-clip-text text-transparent">
              GALLERY
            </span>
          </h2>
        </div>

        {/* 
          Full-Screen Vertical Overlapping Layer Slides:
          Each slide is positioned absolutely across the full stage with escalating z-indices.
          Incoming slides enter vertically from the bottom (yPercent: 100 -> 0) and cover previous slides progressively.
        */}
        <div className="relative z-10 isolate w-full h-full overflow-hidden">
          {GALLERY_IMAGES.map((item, index) => (
            <div
              key={item.id}
              ref={(el) => {
                slideRefs.current[index] = el;
              }}
              className="fullscreen-gallery-slide absolute inset-0 w-full h-full overflow-hidden bg-[#080A09] will-change-transform"
              style={{
                zIndex: 10 + index * 10,
              }}
            >
              {/* 
                Full-Bleed Oversized Parallax Photograph Layer:
                110% width & 130% height with vertical offsets to guarantee zero edge gaps or blank strips.
              */}
              <div
                ref={(el) => {
                  imageRefs.current[index] = el;
                }}
                className="fullscreen-parallax-image absolute -top-[15%] -left-[5%] w-[110%] h-[130%] will-change-transform pointer-events-none"
              >
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="100vw"
                  className="object-cover object-center"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
