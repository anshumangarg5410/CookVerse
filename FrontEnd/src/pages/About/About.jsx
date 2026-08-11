import Navbar from "../../components/layout/Navbar";
import AboutHero from "./components/AboutHero";
import ImpactStats from "./components/ImpactStats";
import OurStory from "./components/OurStory";
import CoreValues from "./components/CoreValues";
import IntelligenceEngine from "./components/IntelligenceEngine";
import CtaBanner from "../Home/components/CtaBanner";
import Footer from "../../components/layout/Footer";

export default function About() {
  return (
    <div className="bg-[#0b0a09] min-h-screen">
      <Navbar />
      <AboutHero />
      <ImpactStats />
      <OurStory />
      <CoreValues />
      <IntelligenceEngine />
      <CtaBanner />
      <Footer />
    </div>
  );
}
