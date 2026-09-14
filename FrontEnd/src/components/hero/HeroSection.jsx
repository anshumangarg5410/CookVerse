import { motion } from "framer-motion";
import { Play } from "lucide-react";
import Navbar from "../layout/Navbar";
import IngredientCard from "./IngredientCard";
import { useTheme } from "../../context/ThemeContext";

export default function HeroSection() {
  const { isDark } = useTheme();

  return (
    <div
      className={`relative w-full min-h-screen overflow-hidden flex flex-col justify-between select-none transition-colors duration-500 ${
        isDark ? "bg-[#0B0F17]" : "bg-[#F7F4EE]"
      }`}
    >
      {/* 1. Background Image Crossfade (400–500ms smooth transition) */}
      <div className="absolute inset-0 w-full h-full z-0 pointer-events-none overflow-hidden">
        {/* Dark Background */}
        <motion.img
          src="/landingpage/bg_Dark.png"
          alt="CookVerse AI Robot Chef Dark"
          initial={false}
          animate={{ opacity: isDark ? 1 : 0 }}
          transition={{ duration: 0.45, ease: "easeInOut" }}
          className="absolute inset-0 w-full h-full object-cover object-center scale-100"
        />

        {/* Light Background (Warm tones, rich depth, no overexposed wash) */}
        <motion.img
          src="/landingpage/bg_Light.png"
          alt="CookVerse AI Robot Chef Light"
          initial={false}
          animate={{ opacity: isDark ? 0 : 1 }}
          transition={{ duration: 0.45, ease: "easeInOut" }}
          className="absolute inset-0 w-full h-full object-cover object-center scale-100 filter brightness-[0.85] contrast-[0.96] saturate-[1.06]"
        />

        {/* ── Dark Mode Ambient Lighting & Overlays ── */}
        <motion.div
          initial={false}
          animate={{ opacity: isDark ? 1 : 0 }}
          transition={{ duration: 0.45, ease: "easeInOut" }}
          className="absolute inset-0 pointer-events-none"
        >
          {/* Subtle Orange Radial Glow behind Robot */}
          <div className="absolute top-1/2 right-[20%] lg:right-[26%] -translate-y-1/2 w-[520px] h-[520px] rounded-full bg-[#FF9F43]/16 blur-[120px]" />
          {/* Faint Blue Ambient Glow on Opposite Side */}
          <div className="absolute top-[35%] left-[8%] w-[480px] h-[480px] rounded-full bg-[#5AA9FF]/10 blur-[130px]" />

          {/* Contrast Gradients for Crisp Readability */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0F17]/90 via-[#0B0F17]/50 to-transparent w-[58%]" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F17]/95 via-transparent to-[#0B0F17]/65" />
          <div className="absolute inset-0 bg-black/15" />
        </motion.div>

        {/* ── Light Mode Warm Cinematic Depth & Left Shading ── */}
        <motion.div
          initial={false}
          animate={{ opacity: isDark ? 0 : 1 }}
          transition={{ duration: 0.45, ease: "easeInOut" }}
          className="absolute inset-0 pointer-events-none"
        >
          {/* Soft Warm Radial Key Lighting behind the Robot */}
          <div className="absolute top-[48%] right-[18%] lg:right-[24%] -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-[#FFA959]/16 blur-[130px]" />
          <div className="absolute top-[50%] right-[22%] lg:right-[26%] -translate-y-1/2 w-[440px] h-[440px] rounded-full bg-[#FFEAD0]/25 blur-[95px]" />
          {/* Subtle warm wash on the left */}
          <div className="absolute top-[30%] left-[10%] w-[500px] h-[500px] rounded-full bg-[#FFDFBA]/12 blur-[140px]" />

          {/* Subtle Corner Vignette for visual depth */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(0,0,0,0.12)_100%)]" />

          {/* Subtle Warm Darkening Gradient as we go Left for rich depth */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(28, 25, 23, 0.22) 0%, rgba(28, 25, 23, 0.12) 32%, rgba(28, 25, 23, 0.03) 54%, transparent 75%)",
            }}
          />
        </motion.div>
      </div>

      {/* 2. Top Floating Navbar */}
      <Navbar />

      {/* 3. Main Hero Viewport Content (~45% Left Column) */}
      <div className="relative z-10 w-full max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-12 flex-1 flex items-center pt-28 sm:pt-32 pb-3">
        <div className="grid grid-cols-1 lg:grid-cols-12 w-full items-center gap-8">
          {/* Left Column (Occupying ~45% width, bold typography, wide prompt card) */}
          <div className="lg:col-span-6 xl:col-span-5 flex flex-col justify-center text-left">
            {/* Upper Tracker Tag */}
            <motion.div
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className={`text-[10px] sm:text-[11px] font-mono font-bold tracking-[0.22em] uppercase mb-2.5 transition-colors duration-500 ${
                isDark ? "text-[#B7BDC7]" : "text-[#6B7280]"
              }`}
            >
              YOUR AI CHEF, ALWAYS WITH YOU
            </motion.div>

            {/* Imposing Bold Main Headline */}
            <motion.h1
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className={`text-4xl sm:text-5xl lg:text-[56px] xl:text-[64px] font-black font-heading leading-[1.08] tracking-tight transition-colors duration-500 ${
                isDark ? "text-white" : "text-[#111827]"
              }`}
            >
              AI That<br />
              Cooks <span className={isDark ? "text-[#FF9F43]" : "text-[#F59E42]"}>Smarter.</span>
            </motion.h1>

            {/* Subtitle Description */}
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className={`text-xs sm:text-sm lg:text-[15px] font-normal leading-relaxed max-w-[460px] mt-3 sm:mt-4 mb-5 transition-colors duration-500 ${
                isDark ? "text-[#B7BDC7]" : "text-[#4B5563]"
              }`}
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
              <div
                className={`w-8 h-8 rounded-full border flex items-center justify-center backdrop-blur-md transition-all ${
                  isDark
                    ? "bg-white/10 border-white/20 text-white group-hover:bg-[#FF9F43] group-hover:text-black group-hover:scale-110 group-hover:shadow-[0_0_15px_rgba(255,159,67,0.5)]"
                    : "bg-black/[0.04] border-black/10 text-[#111827] group-hover:bg-[#F59E42] group-hover:text-white group-hover:scale-110 group-hover:shadow-[0_4px_15px_rgba(245,158,66,0.35)]"
                }`}
              >
                <Play size={12} className="fill-current ml-0.5" />
              </div>
              <span
                className={`text-xs sm:text-sm font-semibold transition-colors ${
                  isDark
                    ? "text-neutral-200 group-hover:text-white"
                    : "text-[#374151] group-hover:text-[#111827]"
                }`}
              >
                Watch Demo
              </span>
            </motion.div>
          </div>

          {/* Right Column (Space for Centered Robot) */}
          <div className="hidden lg:block lg:col-span-6 xl:col-span-7 h-full pointer-events-none" />
        </div>
      </div>

      {/* Hero Content Bottom Spacing for Smooth Curved Transition */}
      <div className="h-20 sm:h-28 lg:h-36 pointer-events-none" />
    </div>
  );
}
