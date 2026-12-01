import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import AboutSection from "./components/AboutSection";
import DomainsSection from "./components/DomainsSection";
import TimelineSection from "./components/TimelineSection";
import SponsorsSection from "./components/SponsorsSection";
import FAQSection from "./components/FAQSection";
import StatsSection from "./components/StatsSection";
import GallerySection from "./components/GallerySection";
import Footer from "./components/Footer";
import IntroVideo from "./components/IntroVideo";

export default function Home() {
  return (
    <>
      {/* Cinematic Marvel Intro Video on First Entry */}
      <IntroVideo />

      <div className="relative flex-1 w-full flex flex-col justify-between min-h-screen bg-transparent select-none">
        {/* Floating Pill Navigation */}
        <Navbar />

      <main className="relative flex-1 w-full flex flex-col bg-transparent">
        {/* 1. Hero Section with Kinetic Obys Typography & Countdown */}
        <HeroSection />

        {/* 2. About Section with Bounty Cards & Parallax Core */}
        <AboutSection />

        {/* 3. Domains & Tracks with 3D Cyber Cards */}
        <DomainsSection />

        {/* 4. Timeline Schedule with Glowing Conduit & 3 Days */}
        <TimelineSection />

        {/* 5. Sponsors & Partners Network */}
        <SponsorsSection />

        {/* 6. FAQ Clearance Intel Accordions */}
        <FAQSection />

        {/* 7. By The Numbers Stats */}
        <StatsSection />

        {/* 8. Multiverse Character Dossiers Gallery */}
        <GallerySection />
      </main>

      {/* 9. HackSync 2.0 Footer with Doom Mask & GDG TSEC Emblem */}
      <Footer />
    </div>
    </>
  );
}
