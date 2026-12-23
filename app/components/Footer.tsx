import React from "react";
import Image from "next/image";

export default function Footer() {
  return (
    <footer className="relative w-full bg-transparent border-t border-[#789B63]/20 overflow-hidden select-none">
      {/* Subtle top edge glow */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#789B63]/40 to-transparent shadow-[0_0_15px_rgba(120,155,99,0.2)] pointer-events-none" />

      {/* Ambient glass tint that preserves the dark particle void */}
      <div className="absolute inset-0 bg-[#080A09]/40 backdrop-blur-[2px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
        {/* Top Columns Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 md:gap-12 mb-10 md:mb-14">
          {/* Brand & Socials Column */}
          <div className="lg:col-span-2 text-center sm:text-left flex flex-col items-center sm:items-start">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs font-mono uppercase tracking-[0.3em] text-[#A8C58B] flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#A8C58B] animate-pulse" />
                HackSync <span className="text-[#A8C58B] font-bold">· 3rd Edition</span>
              </span>
            </div>

            <h3 className="text-3xl md:text-4xl lg:text-5xl font-black tracking-wider uppercase text-[#F0EEE6] drop-shadow-[0_0_25px_rgba(120,155,99,0.25)] mb-3">
              HackSync <span className="text-[#A8C58B]">3.0</span>
            </h3>

            <p className="text-[#C5C7BD] text-sm md:text-base leading-relaxed mb-6 max-w-md">
              A 24-hour hackathon bringing together the finest minds to build,
              innovate, and conquer the digital frontier.
            </p>

            {/* Social Icons */}
            <div className="flex gap-3 justify-center sm:justify-start flex-wrap">
              {/* Instagram */}
              <a
                href="https://www.instagram.com/gdg_tsec"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="group relative w-11 h-11 rounded-full border border-[#789B63]/30 bg-[#101510]/60 backdrop-blur-md flex items-center justify-center text-[#858B80] transition-all duration-300 hover:scale-110 hover:border-[#A8C58B] hover:text-[#A8C58B] hover:shadow-[0_0_20px_rgba(168,197,139,0.3)] overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-[#789B63]/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <svg
                  className="relative z-10 w-5 h-5 transition-transform duration-300 group-hover:scale-110"
                  stroke="currentColor"
                  fill="currentColor"
                  strokeWidth="0"
                  viewBox="0 0 448 512"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z" />
                </svg>
              </a>

              {/* LinkedIn */}
              <a
                href="https://www.linkedin.com/company/gdg-tsec/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="group relative w-11 h-11 rounded-full border border-[#789B63]/30 bg-[#101510]/60 backdrop-blur-md flex items-center justify-center text-[#858B80] transition-all duration-300 hover:scale-110 hover:border-[#A8C58B] hover:text-[#A8C58B] hover:shadow-[0_0_20px_rgba(168,197,139,0.3)] overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-[#789B63]/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <svg
                  className="relative z-10 w-5 h-5 transition-transform duration-300 group-hover:scale-110"
                  stroke="currentColor"
                  fill="currentColor"
                  strokeWidth="0"
                  viewBox="0 0 448 512"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M416 32H31.9C14.3 32 0 46.5 0 64.3v383.4C0 465.5 14.3 480 31.9 480H416c17.6 0 32-14.5 32-32.3V64.3c0-17.8-14.4-32.3-32-32.3zM135.4 416H69V202.2h66.5V416zm-33.2-243c-21.3 0-38.5-17.3-38.5-38.5S80.9 96 102.2 96c21.2 0 38.5 17.3 38.5 38.5 0 21.3-17.2 38.5-38.5 38.5zm282.1 243h-66.4V312c0-24.8-.5-56.7-34.5-56.7-34.6 0-39.9 27-39.9 54.9V416h-66.4V202.2h63.7v29.2h.9c8.9-16.8 30.6-34.5 62.9-34.5 67.2 0 79.7 44.3 79.7 101.9V416z" />
                </svg>
              </a>

              {/* Email */}
              <a
                href="mailto:dsctsec@gmail.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Email"
                className="group relative w-11 h-11 rounded-full border border-[#789B63]/30 bg-[#101510]/60 backdrop-blur-md flex items-center justify-center text-[#858B80] transition-all duration-300 hover:scale-110 hover:border-[#A8C58B] hover:text-[#A8C58B] hover:shadow-[0_0_20px_rgba(168,197,139,0.3)] overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-[#789B63]/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <svg
                  className="relative z-10 w-5 h-5 transition-transform duration-300 group-hover:scale-110"
                  stroke="currentColor"
                  fill="currentColor"
                  strokeWidth="0"
                  viewBox="0 0 512 512"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M502.3 190.8c3.9-3.1 9.7-.2 9.7 4.7V400c0 26.5-21.5 48-48 48H48c-26.5 0-48-21.5-48-48V195.6c0-5 5.7-7.8 9.7-4.7 22.4 17.4 52.1 39.5 154.1 113.6 21.1 15.4 56.7 47.8 92.2 47.6 35.7.3 72-32.8 92.3-47.6 102-74.1 131.6-96.3 154-113.7zM256 320c23.2.4 56.6-29.2 73.4-41.4 132.7-96.3 142.8-104.7 173.4-128.7 5.8-4.5 9.2-11.5 9.2-18.9v-19c0-26.5-21.5-48-48-48H48C21.5 64 0 85.5 0 112v19c0 7.4 3.4 14.3 9.2 18.9 30.6 23.9 40.7 32.4 173.4 128.7 16.8 12.2 50.2 41.8 73.4 41.4z" />
                </svg>
              </a>

              {/* WhatsApp */}
              <a
                href="https://chat.whatsapp.com/BsLBWWGIAcz379C9BSRuIM"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="group relative w-11 h-11 rounded-full border border-[#789B63]/30 bg-[#101510]/60 backdrop-blur-md flex items-center justify-center text-[#858B80] transition-all duration-300 hover:scale-110 hover:border-[#A8C58B] hover:text-[#A8C58B] hover:shadow-[0_0_20px_rgba(168,197,139,0.3)] overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-[#789B63]/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <svg
                  className="relative z-10 w-5 h-5 transition-transform duration-300 group-hover:scale-110"
                  stroke="currentColor"
                  fill="currentColor"
                  strokeWidth="0"
                  viewBox="0 0 448 512"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Quick Links Column */}
          <div className="text-center sm:text-left">
            <h4 className="text-xs font-mono uppercase tracking-[0.25em] text-[#A8C58B] mb-4 drop-shadow-[0_0_10px_rgba(168,197,139,0.25)]">
              Quick Links
            </h4>
            <ul className="space-y-3 font-mono text-sm">
              {[
                { name: "Home", href: "#home" },
                { name: "About", href: "#about" },
                { name: "Domains", href: "#domains" },
                { name: "Timeline", href: "#timeline" },
              ].map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    className="group inline-flex items-center gap-1.5 text-[#C5C7BD] hover:text-[#A8C58B] transition-all duration-200"
                  >
                    <span className="relative">
                      {link.name}
                      <span className="absolute bottom-0 left-0 w-0 h-px bg-[#A8C58B] group-hover:w-full transition-all duration-300 shadow-[0_0_8px_rgba(168,197,139,0.6)]" />
                    </span>
                    <span className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 text-[#A8C58B] text-xs">
                      →
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources Column */}
          <div className="text-center sm:text-left">
            <h4 className="text-xs font-mono uppercase tracking-[0.25em] text-[#A8C58B] mb-4 drop-shadow-[0_0_10px_rgba(168,197,139,0.25)]">
              Resources
            </h4>
            <ul className="space-y-3 font-mono text-sm">
              {[
                { name: "Sponsors", href: "#sponsors" },
                { name: "FAQ", href: "#faq" },
                { name: "Gallery", href: "#gallery" },
                { name: "Contact Us", href: "mailto:dsctsec@gmail.com" },
              ].map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    className="group inline-flex items-center gap-1.5 text-[#C5C7BD] hover:text-[#A8C58B] transition-all duration-200"
                  >
                    <span className="relative">
                      {link.name}
                      <span className="absolute bottom-0 left-0 w-0 h-px bg-[#A8C58B] group-hover:w-full transition-all duration-300 shadow-[0_0_8px_rgba(168,197,139,0.6)]" />
                    </span>
                    <span className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 text-[#A8C58B] text-xs">
                      →
                    </span>
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="tel:+917057525222"
                  className="text-[#858B80] hover:text-[#A8C58B] transition-colors text-xs"
                >
                  Mayank Heda: +91 70575 25222
                </a>
              </li>
              <li>
                <a
                  href="tel:+919272112791"
                  className="text-[#858B80] hover:text-[#A8C58B] transition-colors text-xs"
                >
                  Rachit Sikchi: +91 92721 12791
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider with Doctor Doom Mask Emblem replacing the star */}
        <div className="relative my-8 md:my-12">
          {/* Subtle glowing horizontal divider line */}
          <div className="absolute inset-0 flex items-center">
            <div className="w-full h-px bg-gradient-to-r from-transparent via-[#789B63]/35 to-transparent shadow-[0_0_12px_rgba(120,155,99,0.2)]" />
          </div>

          {/* Centered Doctor Doom Mask Box */}
          <div className="relative flex justify-center">
            <div className="group relative p-1.5 rounded-xl bg-[#101510]/90 border border-[#789B63]/40 backdrop-blur-md shadow-[0_0_25px_rgba(0,0,0,0.5)] hover:border-[#A8C58B] hover:shadow-[0_0_35px_rgba(168,197,139,0.3)] transition-all duration-300">
              <div className="relative w-10 h-10 md:w-12 md:h-12 overflow-hidden rounded-lg">
                <Image
                  src="/doom_mask.jpg"
                  alt="Doctor Doom Mask"
                  width={48}
                  height={48}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Powered By GDG TSEC Badge */}
        <div className="flex justify-center mb-8">
          <div className="group relative inline-flex items-center gap-3 px-6 py-2.5 rounded-full border border-[#789B63]/30 bg-[#101510]/70 backdrop-blur-md shadow-[0_0_20px_rgba(0,0,0,0.4)] hover:border-[#A8C58B]/60 hover:shadow-[0_0_30px_rgba(120,155,99,0.25)] transition-all duration-300">
            <span className="text-xs font-mono uppercase tracking-[0.2em] text-[#858B80] group-hover:text-[#C5C7BD] transition-colors">
              Powered by
            </span>
            <Image
              src="/gdg_tsec_logo.png"
              alt="GDG TSEC Logo"
              width={32}
              height={32}
              className="w-5 h-5 object-contain group-hover:scale-110 transition-transform duration-300 drop-shadow-[0_0_8px_rgba(168,197,139,0.3)]"
            />
            <span className="text-xs md:text-sm font-semibold tracking-wider text-[#A8C58B] drop-shadow-[0_0_10px_rgba(168,197,139,0.25)]">
              GDG TSEC
            </span>
          </div>
        </div>

        {/* Bottom Copyright & Branding Line */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-6 border-t border-[#19231C]/60 text-xs font-mono text-[#858B80] text-center sm:text-left">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[#C5C7BD] tracking-wider">
              GDG TSEC
            </span>
            <span className="text-[#789B63]/60">•</span>
            <span>© 2027 HackSync (3rd Edition). All rights reserved.</span>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2 text-[#596157] text-[11px] tracking-widest uppercase">
            <span>Hero artwork: ZENLESSACE</span>
            <span className="text-[#789B63]/40">•</span>
            <span>Designed for HackSync 3rd Edition</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
