"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import type { DomainItem } from "@/app/data/domains";

interface DomainCardModalProps {
  domain: DomainItem | null;
  originPercent: { x: number; y: number };
  displayFontClass: string;
  onClose: () => void;
}

export default function DomainCardModal({
  domain,
  originPercent,
  displayFontClass,
  onClose,
}: DomainCardModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!domain) return;

    // Move keyboard focus into the dialog on open
    const focusTimer = setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 30);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      // Keep Tab focus trapped inside the dialog
      if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last || !dialogRef.current.contains(document.activeElement)) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [domain, onClose]);

  if (!domain) return null;

  const ox = `${originPercent.x.toFixed(1)}%`;
  const oy = `${originPercent.y.toFixed(1)}%`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 pointer-events-auto"
      role="presentation"
    >
      {/* Dimmed Backdrop */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className="absolute inset-0 bg-[#080A09]/78 backdrop-blur-sm transition-opacity duration-300"
      />

      {/* Accessible Focus-Trapped Dialog with Circular Clip-Path Expand */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`domain-card-title-${domain.id}`}
        style={{
          ["--clip-origin-x" as string]: ox,
          ["--clip-origin-y" as string]: oy,
          borderColor: `${domain.cardAccent}55`,
          boxShadow: `0 28px 80px rgba(0, 0, 0, 0.85), 0 0 0 1px ${domain.cardAccent}30`,
        }}
        className="domain-modal-reveal relative z-10 w-full max-w-xl rounded-2xl border bg-[#0E180B]/95 p-6 sm:p-9 text-[#F0EEE6] overflow-hidden"
      >
        {/* Top Accent Stripe (Card theme color; never applied to orb) */}
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 right-0 h-1.5"
          style={{
            background: domain.cardSecondaryAccent
              ? `linear-gradient(90deg, ${domain.cardAccent}, ${domain.cardSecondaryAccent})`
              : domain.cardAccent,
          }}
        />

        {/* Close Button */}
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label={`Close ${domain.title} details`}
          className="absolute top-4 right-4 w-9 h-9 rounded-full border border-white/15 bg-black/40 text-[#C5C7BD] hover:text-[#F0EEE6] hover:border-white/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EFFFE6] flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Title */}
        <h3
          id={`domain-card-title-${domain.id}`}
          className={`${displayFontClass} text-3xl sm:text-4xl tracking-wide text-[#F0EEE6] pr-10 mb-3`}
          style={{ color: domain.cardAccent }}
        >
          {domain.title}
        </h3>

        {/* One-line description */}
        <p className="font-sans text-sm sm:text-base text-[#C5C7BD] leading-relaxed mb-6">
          {domain.description}
        </p>

        {/* Tech Tags */}
        <div className="flex flex-wrap gap-2 mb-7">
          {domain.tags.map((tag) => (
            <span
              key={tag}
              className="font-mono text-xs px-3 py-1 rounded-md border bg-black/35 text-[#F0EEE6]"
              style={{ borderColor: `${domain.cardAccent}45` }}
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Footer: Bounty + Apply Action */}
        <div
          className="pt-5 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          style={{ borderColor: `${domain.cardAccent}28` }}
        >
          <div>
            <div className="font-mono text-xs text-[#C5C7BD]/80 mb-0.5">Bounty</div>
            <div
              className={`${displayFontClass} text-2xl sm:text-3xl`}
              style={{ color: domain.cardSecondaryAccent ?? domain.cardAccent }}
            >
              {domain.bounty}
            </div>
          </div>

          <a
            href={domain.applyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center px-6 py-3 rounded-lg font-mono text-sm font-bold text-[#080A09] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EFFFE6] transition-opacity hover:opacity-90"
            style={{ backgroundColor: domain.cardAccent }}
          >
            Apply for this track
          </a>
        </div>
      </div>

      <style jsx>{`
        .domain-modal-reveal {
          animation: domainCardCircleReveal 0.42s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        @keyframes domainCardCircleReveal {
          0% {
            clip-path: circle(
              24px at var(--clip-origin-x, 50%) var(--clip-origin-y, 50%)
            );
            opacity: 0.4;
          }
          100% {
            clip-path: circle(
              150% at var(--clip-origin-x, 50%) var(--clip-origin-y, 50%)
            );
            opacity: 1;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .domain-modal-reveal {
            animation: none;
            clip-path: none;
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}
