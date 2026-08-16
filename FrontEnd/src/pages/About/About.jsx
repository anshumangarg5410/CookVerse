import AboutHero from "./components/AboutHero";
import VisionSection from "./components/VisionSection";
import TeamSection from "./components/TeamSection";
import LabStats from "./components/LabStats";
import FinalCta from "./components/FinalCta";
import heroBg from "../../assets/bg3.jpg";

export default function About() {
  return (
    <div className="w-full text-ink font-sans">
      <div className="relative">
        <div
          className="absolute inset-0 bg-repeat bg-center opacity-[0.12] pointer-events-none"
          style={{
            backgroundImage: `url(${heroBg})`,
          }}
        />

        <div className="relative z-10">
          <AboutHero />
          <VisionSection />
          <TeamSection />
          <LabStats />
          <FinalCta />
        </div>
      </div>
    </div>
  );
}
