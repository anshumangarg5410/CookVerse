import React from "react";
import Navbar from "../../components/layout/Navbar";
import HeroSection from "./components/HeroSection";
import FeatureStrip from "./components/FeatureStrip";
import FoodieFeatures from "./components/FoodieFeatures";
import PopularRecipes from "./components/PopularRecipes";
import Testimonials from "./components/Testimonials";
import CtaBanner from "./components/CtaBanner";
import Footer from "../../components/layout/Footer";
import heroBg from "../../assets/bg3.jpg";

/**
 * Main Home Landing Page Component.
 */
export default function Home() {
  return (
    <div className="min-h-screen w-full bg-[#0b0a09] text-white font-sans overflow-x-hidden">
      {/* Ambient Background */}
      <div className="relative">
        <div
          className="absolute inset-0 bg-repeat bg-center opacity-[0.12]"
          style={{
            backgroundImage: `url(${heroBg})`,
          }}
        />

        <div className="relative z-10">
          <Navbar />
          <HeroSection />
          <FeatureStrip />
          <FoodieFeatures />
          <PopularRecipes />
          <Testimonials />
          <CtaBanner />
        </div>
      </div>

      <Footer />

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
      `}</style>
    </div>
  );
}


