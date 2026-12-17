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
          boxShadow: "0 12px 32px rgba(0, 0, 0, 0.5)",
        }}
        className="domain-modal-reveal relative z-10 w-full max-w-xl rounded-lg border border-white/15 bg-[#0E180B]/95 p-6 sm:p-9 text-[#F0EEE6] overflow-hidden"
      >
        {/* Close Button */}
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label={`Close ${domain.title} details`}
          className="absolute top-4 right-4 w-8 h-8 rounded-md border border-white/15 text-[#C5C7BD] hover:text-[#F0EEE6] hover:border-white/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EFFFE6] flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Title */}
        <h3
          id={`domain-card-title-${domain.id}`}
          className={`${displayFontClass} text-3xl sm:text-4xl tracking-wide text-[#F0EEE6] pr-10 mb-3`}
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
              className="font-mono text-xs px-3 py-1 rounded-sm border border-white/15 text-[#F0EEE6]"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Footer: Bounty + Apply Action */}
        <div className="pt-5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="font-mono text-xs text-[#C5C7BD]/80 mb-0.5">Bounty</div>
            <div className={`${displayFontClass} text-2xl sm:text-3xl text-[#F0EEE6]`}>
              {domain.bounty}
            </div>
          </div>

          <a
            href={domain.applyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center px-6 py-3 rounded-md font-mono text-sm font-bold text-[#080A09] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EFFFE6] transition-opacity hover:opacity-90"
            style={{ backgroundColor: "var(--accent-primary)" }}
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