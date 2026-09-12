import { motion } from "framer-motion";
import { Play } from "lucide-react";
import Navbar from "../layout/Navbar";
import IngredientCard from "./IngredientCard";
import FloatingStats from "./FloatingStats";
import FeatureStrip from "./FeatureStrip";

export default function HeroSection() {
  return (
    <div className="relative w-full h-screen max-h-screen overflow-hidden flex flex-col justify-between bg-[#0B0F17] select-none">
      {/* 1. Background Image from /public/bg.png */}
      <div className="absolute inset-0 w-full h-full z-0 pointer-events-none">
        <img
          src="/bg.png"
          alt="CookVerse AI Robot Chef"
          className="w-full h-full object-cover object-center"
        />

        {/* Subtle Dark Gradient Overlay (35–45%) to ensure perfect readability while keeping the robot & kitchen bright */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0F17]/85 via-[#0B0F17]/40 to-transparent w-[55%] z-1" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F17]/90 via-transparent to-[#0B0F17]/60 z-1" />
        <div className="absolute inset-0 bg-black/20 z-1" />
      </div>

      {/* 2. Top Transparent Navbar */}
      <Navbar />

      {/* 3. Floating Stats positioned accurately around the Robot in 3D Space */}
      <FloatingStats />

      {/* 4. Main Hero Viewport Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 flex-1 flex items-center pt-20 pb-2">
        <div className="grid grid-cols-1 md:grid-cols-12 w-full items-center">
          {/* Left Column (~42% on desktop) */}
          <div className="md:col-span-6 lg:col-span-5 flex flex-col justify-center text-left">
            {/* Upper Tracker Tag */}
            <motion.div
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="text-[10px] sm:text-[11px] font-mono font-bold tracking-[0.2em] text-[#B7BDC7] uppercase mb-3"
            >
              YOUR AI CHEF, ALWAYS WITH YOU
            </motion.div>

            {/* Main Bold Headline */}
            <motion.h1
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="text-4xl sm:text-5xl lg:text-[58px] xl:text-[64px] font-black text-white font-heading leading-[1.04] tracking-tight"
            >
              AI That<br />
              Cooks <span className="text-[#FF9F43]">Smarter.</span>
            </motion.h1>

            {/* Subtitle Description */}
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="text-xs sm:text-sm lg:text-[15px] text-[#B7BDC7] font-normal leading-relaxed max-w-[430px] mt-4 mb-6"
            >
              Generate recipes from ingredients, plan meals, calculate nutrition,
              and cook with step-by-step AI guidance.
            </motion.p>

            {/* Premium Glassmorphic Ingredient Prompt Card */}
            <IngredientCard />

            {/* Watch Demo Play Button */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 flex items-center gap-3 group cursor-pointer w-fit"
            >
              <div className="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center backdrop-blur-md text-white group-hover:bg-[#FF9F43] group-hover:text-black group-hover:scale-110 group-hover:shadow-[0_0_15px_rgba(255,159,67,0.5)] transition-all">
                <Play size={12} className="fill-current ml-0.5" />
              </div>
              <span className="text-xs sm:text-sm font-semibold text-neutral-200 group-hover:text-white transition-colors">
                Watch Demo
              </span>
            </motion.div>
          </div>

          {/* Right Column (Open canvas for background Robot) */}
          <div className="hidden md:block md:col-span-6 lg:col-span-7 h-full pointer-events-none" />
        </div>
      </div>

      {/* 5. Bottom Full-Width Feature Strip */}
      <FeatureStrip />
    </div>
  );
}
