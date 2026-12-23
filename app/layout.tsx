import type { Metadata } from "next";
import "./globals.css";
import ParticleBackground from "./components/ParticleBackground";
import SmoothScroll from "./components/SmoothScroll";

export const metadata: Metadata = {
  title: "HackSync | 3rd Edition",
  description: "HackSync (3rd Edition) - Uniting Coders, Igniting Innovation. A 24-hour hybrid hackathon organized by GDG TSEC, Thadomal Shahani Engineering College, Bandra, Mumbai.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased bg-[#080A09]"
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;800;900&family=IBM+Plex+Mono:wght@400;500;600;700&family=IBM+Plex+Sans:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#080A09] text-[#F0EEE6] selection:bg-[#789B63]/30 selection:text-[#F0EEE6]">
        {/* Full-page persistent background with dark void and floating green particles */}
        <ParticleBackground />

        {/* Smooth scroll container with GSAP ScrollTrigger synchronization */}
        <SmoothScroll>
          <div className="relative z-10 w-full min-h-screen bg-transparent flex flex-col">
            {children}
          </div>
        </SmoothScroll>
      </body>
    </html>
  );
}
