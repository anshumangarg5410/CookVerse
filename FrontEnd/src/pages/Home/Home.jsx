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


export default function Home(props) {

    const { backendError } = props;

  return (
    <div className="min-h-screen w-full bg-[#0b0a09] text-white font-sans overflow-x-hidden">
      {/* BACKEND ERROR */}
      {backendError === -1 && (
        <div className="max-h-screen fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">

          <div className="w-[90%] max-w-md rounded-2xl border border-red-500/30 bg-[#16120e] p-6 text-center shadow-2xl">

            <h2 className="mb-2 text-xl font-bold text-red-400">
              Backend Not Loaded
            </h2>

            <p className="mb-2 text-sm text-neutral-400">
              Sorry, we couldn't connect to the CookVerse backend.
            </p>

          </div>

        </div>
      )}

      {/* BACKEND LOADING */}
      {backendError === 0 && (
        <div className="max-h-screen fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">

          <div className="w-[90%] max-w-md rounded-2xl border border-emerald-500/30 bg-[#16120e] p-6 text-center shadow-2xl">

            <h2 className="mb-2 text-xl font-bold text-emerald-400">
              Cooking.. Please Wait..
            </h2>

          </div>

        </div>
      )}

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


