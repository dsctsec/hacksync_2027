import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ParticleBackground from "./components/ParticleBackground";
import SmoothScroll from "./components/SmoothScroll";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "HackSync 2.0 | The Doomsday Protocol",
  description: "HackSync 2.0 - Uniting Coders, Igniting Innovation. A 24-hour hackathon organized by GDG TSEC, Thadomal Shahani Engineering College, Bandra, Mumbai.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased bg-black`}
    >
      <body className="min-h-full flex flex-col bg-black text-white selection:bg-[#00ff9c]/30 selection:text-white">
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
