import "./components/Comic.css";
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
        {/* Section-aware Navigation */}
        <Navbar />

      <main className="relative flex-1 w-full flex flex-col bg-transparent">
        {/* 1. Hero Section with Kinetic Obys Typography & Countdown */}
        <HeroSection />

        {/* 2. Origin Story & Prize Treasury */}
        <AboutSection />

        {/* 3. Domains & Tracks with 3D Cyber Cards */}
        <DomainsSection />

        {/* 4. Chronological Comic Timeline */}
        <TimelineSection />

        {/* 5. Sponsors & Partners Network */}
        <SponsorsSection />

        {/* 6. Accessible FAQ Dossier */}
        <FAQSection />

        {/* 7. By The Numbers Stats */}
        <StatsSection />

        {/* 8. Multiverse Comic Gallery */}
        <GallerySection />
      </main>

      {/* 9. Closing Panel & Event Links */}
      <Footer />
    </div>
    </>
  );
}
