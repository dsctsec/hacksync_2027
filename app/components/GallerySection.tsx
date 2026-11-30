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
    name: "Doctor Doom",
    image: "/gallary/Tony Star ( marvel).jpg",
    accent: "#A8C58B",
  },
  {
    id: 2,
    name: "Thor Odinson",
    image: "/gallary/Thor.jpg",
    accent: "#B99A60",
  },
  {
    id: 3,
    name: "Incredible Hulk",
    image: "/gallary/hulk.jpg",
    accent: "#789B63",
  },
  {
    id: 4,
    name: "Spider-Man",
    image: "/gallary/spiderman.jpg",
    accent: "#C3D5A4",
  },
];

export default function GallerySection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imageRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    // Respect reduced motion preferences
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      return;
    }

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
            `+=${Math.round(window.innerHeight * ((totalSlides - 1) * 2.2 + 0.8))}`,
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

      const handleResize = () => {
        ScrollTrigger.refresh();
      };
      window.addEventListener("resize", handleResize);

      return () => {
        window.removeEventListener("resize", handleResize);
      };
    }, sectionRef);

    return () => ctx.revert();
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
        {/* Floating Top Header: Only "MULTIVERSE GALLERY" */}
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
        <div className="relative w-full h-full overflow-hidden">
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
                  priority={index === 0}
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
