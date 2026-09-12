import { motion } from "framer-motion";
import { Play } from "lucide-react";
import Navbar from "../layout/Navbar";
import IngredientCard from "./IngredientCard";
import FloatingStats from "./FloatingStats";
import FeatureStrip from "./FeatureStrip";

export default function HeroSection() {
  return (
    <div className="relative w-full h-screen max-h-screen overflow-hidden flex flex-col justify-between bg-[#0B0F17] select-none">
      {/* 1. Background Image from /public/bg.png (Shifted toward center) */}
      <div className="absolute inset-0 w-full h-full z-0 pointer-events-none">
        <img
          src="/bg.png"
          alt="CookVerse AI Robot Chef"
          className="w-full h-full object-cover object-[58%_center] lg:object-[60%_center] scale-[1.04]"
        />

        {/* Cinematic Ambient Radial Depth Lighting (Apple/Linear inspired) */}
        {/* Subtle Orange Radial Glow behind Robot */}
        <div className="absolute top-1/2 right-[20%] lg:right-[26%] -translate-y-1/2 w-[520px] h-[520px] rounded-full bg-[#FF9F43]/16 blur-[120px] z-1" />
        {/* Faint Blue Ambient Glow on Opposite Side */}
        <div className="absolute top-[35%] left-[8%] w-[480px] h-[480px] rounded-full bg-[#5AA9FF]/10 blur-[130px] z-1" />

        {/* Contrast Gradients for Crisp Readability while keeping Robot Vivid */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0F17]/90 via-[#0B0F17]/45 to-transparent w-[58%] z-2" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F17]/95 via-transparent to-[#0B0F17]/65 z-2" />
        <div className="absolute inset-0 bg-black/15 z-2" />
      </div>

      {/* 2. Top Floating Navbar */}
      <Navbar />

      {/* 3. Balanced Floating Stats Cards */}
      <FloatingStats />

      {/* 4. Main Hero Viewport Content (~45% Left Column, Tight Spacing) */}
      <div className="relative z-10 w-full max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-12 flex-1 flex items-center pt-24 sm:pt-28 pb-3">
        <div className="grid grid-cols-1 lg:grid-cols-12 w-full items-center gap-8">
          {/* Left Column (Occupying ~45% width, bold typography, wide prompt card) */}
          <div className="lg:col-span-6 xl:col-span-5 flex flex-col justify-center text-left">
            {/* Upper Tracker Tag */}
            <motion.div
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="text-[10px] sm:text-[11px] font-mono font-bold tracking-[0.22em] text-[#B7BDC7] uppercase mb-2.5"
            >
              YOUR AI CHEF, ALWAYS WITH YOU
            </motion.div>

            {/* Imposing Bold Main Headline */}
            <motion.h1
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="text-4xl sm:text-5xl lg:text-[56px] xl:text-[64px] font-black text-white font-heading leading-[1.03] tracking-tight"
            >
              AI That<br />
              Cooks <span className="text-[#FF9F43]">Smarter.</span>
            </motion.h1>

            {/* Subtitle Description */}
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="text-xs sm:text-sm lg:text-[15px] text-[#B7BDC7] font-normal leading-relaxed max-w-[460px] mt-3 sm:mt-4 mb-5"
            >
              Generate recipes from ingredients, plan meals, calculate nutrition,
              and cook with step-by-step AI guidance.
            </motion.p>

            {/* Primary Action: Expanded Ingredient Prompt Card */}
            <IngredientCard />

            {/* Watch Demo Trigger */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="mt-4 sm:mt-5 flex items-center gap-3 group cursor-pointer w-fit"
            >
              <div className="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center backdrop-blur-md text-white group-hover:bg-[#FF9F43] group-hover:text-black group-hover:scale-110 group-hover:shadow-[0_0_15px_rgba(255,159,67,0.5)] transition-all">
                <Play size={12} className="fill-current ml-0.5" />
              </div>
              <span className="text-xs sm:text-sm font-semibold text-neutral-200 group-hover:text-white transition-colors">
                Watch Demo
              </span>
            </motion.div>
          </div>

          {/* Right Column (Space for Centered Robot + Floating Stats) */}
          <div className="hidden lg:block lg:col-span-6 xl:col-span-7 h-full pointer-events-none" />
        </div>
      </div>

      {/* 5. Bottom Five Evenly Spaced Glass Feature Capsules */}
      <FeatureStrip />
    </div>
  );
}
