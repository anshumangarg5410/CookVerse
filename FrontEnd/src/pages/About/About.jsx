import Navbar from "../../components/layout/Navbar";
import AboutHero from "./components/AboutHero";
import ImpactStats from "./components/ImpactStats";
import OurStory from "./components/OurStory";
import CoreValues from "./components/CoreValues";
import IntelligenceEngine from "./components/IntelligenceEngine";
import CtaBanner from "../Home/components/CtaBanner";
import Footer from "../../components/layout/Footer";
import heroBg from "../../assets/bg3.jpg";

export default function About() {
  return (
    <div className="min-h-screen w-full bg-[#0b0a09] text-white font-sans overflow-x-clip">
      <div className="relative">
        <div
          className="absolute inset-0 bg-repeat bg-center opacity-[0.12] pointer-events-none"
          style={{
            backgroundImage: `url(${heroBg})`,
          }}
        />

        <div className="relative z-10">
          <Navbar />
          <AboutHero />
          <ImpactStats />
          <OurStory />
          <CoreValues />
          <IntelligenceEngine />
          <CtaBanner />
        </div>
      </div>

      <Footer />
    </div>
  );
}
