import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Sparkles, X } from "lucide-react";
import IngredientCard from "./IngredientCard";

export default function HeroSection() {
  const [showDemoVideo, setShowDemoVideo] = useState(false);

  return (
    <div
      className="relative w-full min-h-[90vh] lg:min-h-screen overflow-hidden flex flex-col justify-between select-none bg-[#0B0F17]"
    >
      {/* ── 1. Cinematic Background Atmosphere ── */}
      <div className="absolute inset-0 w-full h-full z-0 pointer-events-none overflow-hidden">
        {/* High-res Chef & Kitchen Atmosphere */}
        <img
          src="/landingpage/bg_Dark.png"
          alt="CookVerse Robot Chef in Kitchen"
          className="absolute inset-0 w-full h-full object-cover object-[70%_center] lg:object-center filter brightness-[0.88] contrast-[1.04]"
        />

        {/* Ambient Dark Overlays for Readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0F17] via-[#0B0F17]/85 to-transparent w-full lg:w-[55%]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F17] via-transparent to-[#0B0F17]/60" />
        <div className="absolute inset-0 bg-[#0B0F17]/35 lg:bg-transparent" />

        {/* Ambient Key Lights behind the Robot */}
        <div className="absolute top-[40%] right-[18%] -translate-y-1/2 w-[480px] h-[480px] rounded-full bg-[#FF8A24]/15 blur-[120px]" />
        <div className="absolute top-[30%] left-[8%] w-[400px] h-[400px] rounded-full bg-[#FF8A24]/10 blur-[130px]" />
      </div>

      {/* ── 2. Main Hero Composition ── */}
      <div className="relative z-10 w-full max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-12 flex-1 flex items-center pt-28 sm:pt-32 lg:pt-36 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 w-full items-center gap-10 lg:gap-8">
          
          {/* ══════════════════════════════════════════════════════════
              LEFT COLUMN: Headline, Value Proposition, Input Box (~45-50%)
              ══════════════════════════════════════════════════════════ */}
          <div className="lg:col-span-6 xl:col-span-6 flex flex-col justify-center text-left">
            
            {/* Eyebrow Pill */}
            <motion.div
              initial={{ y: -12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF8A24]/12 border border-[#FF8A24]/30 w-fit mb-4"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#FF8A24]" />
              <span className="text-[10px] sm:text-[11px] font-mono font-bold tracking-[0.2em] uppercase text-[#FFAD45]">
                YOUR AI CHEF, ALWAYS WITH YOU
              </span>
            </motion.div>

            {/* Imposing Bold Main Headline */}
            <motion.h1
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="text-4xl sm:text-5xl lg:text-[58px] xl:text-[66px] font-black font-heading leading-[1.06] tracking-tight text-[#F8F7F4]"
            >
              AI That<br />
              Cooks <span className="text-[#FF8A24] drop-shadow-[0_0_35px_rgba(255,138,36,0.45)]">Smarter.</span>
            </motion.h1>

            {/* Subtitle Description */}
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="text-sm sm:text-base lg:text-[16px] font-normal leading-relaxed text-[#A7A9B1] max-w-[500px] mt-4 mb-6"
            >
              Generate recipes from ingredients, plan meals, calculate nutrition,
              and cook with step-by-step AI guidance.
            </motion.p>

            {/* Primary Action: Ingredient Search Prompt Card */}
            <IngredientCard />

            {/* Watch Demo Trigger */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 flex items-center gap-3 group cursor-pointer w-fit"
              onClick={() => setShowDemoVideo(true)}
            >
              <div className="w-9 h-9 rounded-full bg-white/[0.08] border border-white/15 flex items-center justify-center text-white backdrop-blur-md transition-all group-hover:bg-[#FF8A24] group-hover:text-black group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(255,138,36,0.6)]">
                <Play size={13} className="fill-current ml-0.5" />
              </div>
              <span className="text-xs sm:text-sm font-semibold text-[#A7A9B1] group-hover:text-[#F8F7F4] transition-colors">
                Watch Demo
              </span>
            </motion.div>
          </div>

          {/* ══════════════════════════════════════════════════════════
              RIGHT COLUMN: Space allocated for the Robot Chef
              ══════════════════════════════════════════════════════════ */}
          <div className="hidden lg:flex lg:col-span-6 xl:col-span-6 min-h-[480px] sm:min-h-[560px] pointer-events-none items-center justify-end" />

        </div>
      </div>

      {/* Bottom Spacing */}
      <div className="h-4 sm:h-6 pointer-events-none" />

      {/* ── Demo Video Modal ── */}
      <AnimatePresence>
        {showDemoVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4"
            onClick={() => setShowDemoVideo(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-3xl rounded-2xl bg-[#151A23] border border-white/15 overflow-hidden shadow-2xl p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#FF8A24]/20 flex items-center justify-center text-[#FF8A24]">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#F8F7F4]">CookVerse AI Demo</h3>
                    <p className="text-xs text-[#A7A9B1]">See how CookVerse creates recipes from your kitchen ingredients</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDemoVideo(false)}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Video or Interactive Walkthrough Container */}
              <div className="relative aspect-video rounded-xl overflow-hidden bg-[#0B0F17] border border-white/10 flex flex-col items-center justify-center text-center p-8">
                <div className="w-16 h-16 rounded-full bg-[#FF8A24]/20 border border-[#FF8A24]/40 flex items-center justify-center text-[#FF8A24] mb-4 shadow-[0_0_30px_rgba(255,138,36,0.3)]">
                  <Play className="w-7 h-7 fill-current ml-1" />
                </div>
                <h4 className="text-lg font-bold text-white mb-2">Interactive AI Cooking Experience</h4>
                <p className="text-xs sm:text-sm text-[#A7A9B1] max-w-md">
                  Explore our live interactive demo section below or enter ingredients right in the search box to get instant step-by-step guidance!
                </p>
                <a
                  href="#how-it-works"
                  onClick={() => setShowDemoVideo(false)}
                  className="mt-6 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#FF8A24] to-[#FFAD45] text-black font-bold text-xs uppercase tracking-wider hover:opacity-95 transition-opacity"
                >
                  Explore How It Works ↓
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
