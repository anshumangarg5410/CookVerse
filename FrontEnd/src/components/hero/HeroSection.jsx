import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Sparkles, X } from "lucide-react";
import IngredientCard from "./IngredientCard";
import { useTheme } from "../../context/ThemeContext";

export default function HeroSection() {
  const { isDark } = useTheme();
  const [showDemoVideo, setShowDemoVideo] = useState(false);

  return (
    <div
      className={`relative w-full min-h-[90vh] lg:min-h-screen overflow-hidden flex flex-col justify-between select-none transition-colors duration-500 ${
        isDark ? "bg-[#0B0F17]" : "bg-[#FAF7F2]"
      }`}
    >
      {/* ── 1. Cinematic Background Atmosphere ── */}
      <div className="absolute inset-0 w-full h-full z-0 pointer-events-none overflow-hidden">
        {/* High-res Chef & Kitchen Atmosphere (Switches between Dark & Light Backgrounds) */}
        <img
          src={isDark ? "/landingpage/bg_Dark.png" : "/landingpage/bg_Light.png"}
          alt="CookVerse Robot Chef in Kitchen"
          className={`absolute inset-0 w-full h-full object-cover object-[70%_center] lg:object-center filter transition-all duration-700 ${
            isDark
              ? "brightness-[0.88] contrast-[1.04]"
              : "brightness-[0.98] contrast-[1.02]"
          }`}
        />

        {/* Ambient Overlays for Readability */}
        <div
          className={`absolute inset-0 bg-gradient-to-r ${
            isDark
              ? "from-[#0B0F17] via-[#0B0F17]/85 to-transparent"
              : "from-[#FAF7F2] via-[#FAF7F2]/90 to-transparent"
          } w-full lg:w-[58%] transition-colors duration-500`}
        />
        <div
          className={`absolute inset-0 bg-gradient-to-t ${
            isDark
              ? "from-[#0B0F17] via-transparent to-[#0B0F17]/60"
              : "from-[#FAF7F2] via-transparent to-[#FAF7F2]/50"
          } transition-colors duration-500`}
        />
        <div
          className={`absolute inset-0 ${
            isDark ? "bg-[#0B0F17]/35 lg:bg-transparent" : "bg-[#FAF7F2]/25 lg:bg-transparent"
          } transition-colors duration-500`}
        />

        {/* Ambient Key Lights behind the Robot */}
        <div
          className={`absolute top-[40%] right-[18%] -translate-y-1/2 w-[480px] h-[480px] rounded-full ${
            isDark ? "bg-[#FF8A24]/15" : "bg-[#FF8A24]/10"
          } blur-[120px] pointer-events-none transition-colors duration-500`}
        />
        <div
          className={`absolute top-[30%] left-[8%] w-[400px] h-[400px] rounded-full ${
            isDark ? "bg-[#FF8A24]/10" : "bg-[#FF8A24]/08"
          } blur-[130px] pointer-events-none transition-colors duration-500`}
        />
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
              className={`text-4xl sm:text-5xl lg:text-[58px] xl:text-[66px] font-black font-heading leading-[1.06] tracking-tight transition-colors duration-500 ${
                isDark ? "text-[#F8F7F4]" : "text-stone-900"
              }`}
            >
              AI That<br />
              Cooks <span className="text-[#FF8A24] drop-shadow-[0_0_35px_rgba(255,138,36,0.45)]">Smarter.</span>
            </motion.h1>

            {/* Subtitle Description */}
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className={`text-sm sm:text-base lg:text-[16px] font-normal leading-relaxed max-w-[500px] mt-4 mb-6 transition-colors duration-500 ${
                isDark ? "text-[#A7A9B1]" : "text-stone-600"
              }`}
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
              <div
                className={`w-9 h-9 rounded-full border flex items-center justify-center backdrop-blur-md transition-all group-hover:bg-[#FF8A24] group-hover:text-black group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(255,138,36,0.6)] ${
                  isDark
                    ? "bg-white/[0.08] border-white/15 text-white"
                    : "bg-white border-stone-300 text-stone-700 shadow-sm"
                }`}
              >
                <Play size={13} className="fill-current ml-0.5" />
              </div>
              <span
                className={`text-xs sm:text-sm font-semibold transition-colors ${
                  isDark
                    ? "text-[#A7A9B1] group-hover:text-[#F8F7F4]"
                    : "text-stone-600 group-hover:text-stone-900"
                }`}
              >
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
              className={`relative w-full max-w-3xl rounded-2xl border overflow-hidden shadow-2xl p-6 transition-colors duration-300 ${
                isDark
                  ? "bg-[#151A23] border-white/15"
                  : "bg-white border-stone-200"
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#FF8A24]/20 flex items-center justify-center text-[#FF8A24]">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className={`text-base font-bold ${isDark ? "text-[#F8F7F4]" : "text-stone-900"}`}>
                      CookVerse AI Demo
                    </h3>
                    <p className={`text-xs ${isDark ? "text-[#A7A9B1]" : "text-stone-500"}`}>
                      See how CookVerse creates recipes from your kitchen ingredients
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDemoVideo(false)}
                  className={`p-1.5 rounded-lg transition-colors ${
                    isDark ? "bg-white/5 hover:bg-white/10 text-white" : "bg-stone-100 hover:bg-stone-200 text-stone-700"
                  }`}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Video or Interactive Walkthrough Container */}
              <div className={`relative aspect-video rounded-xl overflow-hidden border flex flex-col items-center justify-center text-center p-8 ${
                isDark ? "bg-[#0B0F17] border-white/10" : "bg-stone-50 border-stone-200"
              }`}>
                <div className="w-16 h-16 rounded-full bg-[#FF8A24]/20 border border-[#FF8A24]/40 flex items-center justify-center text-[#FF8A24] mb-4 shadow-[0_0_30px_rgba(255,138,36,0.3)]">
                  <Play className="w-7 h-7 fill-current ml-1" />
                </div>
                <h4 className={`text-lg font-bold mb-2 ${isDark ? "text-white" : "text-stone-900"}`}>
                  Interactive AI Cooking Experience
                </h4>
                <p className={`text-xs sm:text-sm max-w-md ${isDark ? "text-[#A7A9B1]" : "text-stone-600"}`}>
                  Explore our live interactive demo section below or enter ingredients right in the search box to get instant step-by-step guidance!
                </p>
                <a
                  href="#how-it-works"
                  onClick={(e) => {
                    e.preventDefault();
                    setShowDemoVideo(false);
                    const element = document.getElementById("how-it-works");
                    if (element) {
                      const navbarOffset = 96;
                      const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
                      window.scrollTo({
                        top: Math.max(0, elementPosition - navbarOffset),
                        behavior: "smooth",
                      });
                      window.history.pushState(null, "", "#how-it-works");
                    }
                  }}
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
