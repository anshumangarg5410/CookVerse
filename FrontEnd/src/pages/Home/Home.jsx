import HeroSection from "./components/HeroSection";
import EcosystemFeatures from "./components/EcosystemFeatures";
import RecipeLab from "./components/RecipeLab";
import PopularRecipes from "./components/PopularRecipes";
import StatsCounter from "./components/StatsCounter";
import Testimonials from "./components/Testimonials";
import NeuralMarquee from "./components/NeuralMarquee";

export default function Home() {
  return (
    <div className="w-full text-white font-sans selection:bg-accent selection:text-white grid-bg">
      <HeroSection />
      <EcosystemFeatures />
      <RecipeLab />
      <PopularRecipes />
      <StatsCounter />
      <Testimonials />
      <NeuralMarquee />
    </div>
  );
}
