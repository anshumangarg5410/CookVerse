import React from "react";
import { motion } from "framer-motion";
import { Leaf, Sparkles, Play, Flame, Target, BarChart2 } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function NutritionInsightsHero({ onAskAi, onHowItWorks }) {
  const { isDark } = useTheme();

  return (
    <section
      aria-label="Nutrition Insights Hero"
      className={`relative w-full rounded-3xl sm:rounded-[32px] border p-6 sm:p-8 lg:p-10 overflow-hidden transition-all duration-300 shadow-xl ${
        isDark
          ? "bg-gradient-to-br from-[#1C1611] via-[#16120D] to-[#120E0A] border-white/10 shadow-black/40"
          : "bg-gradient-to-br from-[#FFFBF5] via-[#FFF5EB] to-[#FFEBD6] border-[#F2E5D5] shadow-orange-950/5"
      }`}
    >
      {/* Ambient Lighting */}
      <div className="absolute top-0 right-1/4 w-[420px] h-[420px] rounded-full pointer-events-none blur-3xl opacity-25 bg-[#FF922E]/20" />
      <div className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full pointer-events-none blur-3xl opacity-15 bg-[#10B981]/20" />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* ── Left Column: Heading & CTAs (7 Cols) ── */}
        <div className="lg:col-span-7 flex flex-col items-start space-y-5">
          {/* Badge */}
          <div
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase transition-colors ${
              isDark
                ? "bg-[#FF922E]/15 border border-[#FF922E]/30 text-[#FF922E]"
                : "bg-[#FFF0E0] border border-[#FF922E]/35 text-[#E67E22] shadow-2xs"
            }`}
          >
            <Leaf className="w-3.5 h-3.5 text-[#FF922E]" />
            <span>NUTRITION INSIGHTS</span>
          </div>

          {/* Title */}
          <h1
            className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.12] font-serif ${
              isDark ? "text-[#FFF8EF]" : "text-stone-900"
            }`}
          >
            Your Diet, <span className="text-[#FF922E]">Decoded</span>
          </h1>

          {/* Subtitle */}
          <p
            className={`text-xs sm:text-sm leading-relaxed max-w-xl font-normal ${
              isDark ? "text-stone-300/85" : "text-stone-600"
            }`}
          >
            Deep nutritional analysis, trends, and personalized insights to help
            you eat better, stay healthier, and reach your goals.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onAskAi}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-[#FF922E] hover:bg-[#E67E22] active:scale-[0.98] text-white font-bold text-xs sm:text-sm tracking-wide shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 transition-all duration-200 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 stroke-[2.2]" />
              <span>Ask CookVerse AI</span>
            </button>

            <button
              type="button"
              onClick={onHowItWorks}
              className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-bold text-xs sm:text-sm border transition-all duration-200 cursor-pointer ${
                isDark
                  ? "bg-white/5 hover:bg-white/10 text-stone-200 border-white/10"
                  : "bg-white/90 hover:bg-white text-stone-700 hover:text-stone-900 border-[#E5D7C7] shadow-2xs"
              }`}
            >
              <Play className="w-3.5 h-3.5 fill-current opacity-80" />
              <span>How It Works</span>
            </button>
          </div>
        </div>

        {/* ── Right Column: Chef Robot Illustration with 3 Floating Stat Badges (5 Cols) ── */}
        <div className="lg:col-span-5 flex items-center justify-center relative">
          <div className="relative w-full max-w-[340px] sm:max-w-[400px] flex items-center justify-center">
            {/* Floating Badge 1 (Top Right): Protein 109g */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className={`absolute top-2 -right-2 sm:-right-4 z-20 px-3 py-1.5 rounded-2xl border shadow-lg backdrop-blur-md flex items-center gap-2 text-xs font-bold ${
                isDark
                  ? "bg-[#201913]/90 border-white/15 text-stone-100 shadow-black/50"
                  : "bg-white/95 border-[#EFE2D2] text-stone-800 shadow-orange-950/10"
              }`}
            >
              <div className="w-6 h-6 rounded-lg bg-[#FF922E]/20 flex items-center justify-center text-[#FF922E]">
                <Flame className="w-3.5 h-3.5" />
              </div>
              <div className="flex flex-col text-left leading-none">
                <span className="text-[9.5px] uppercase tracking-wider text-stone-400">Protein</span>
                <span className="text-xs font-extrabold mt-0.5">109g</span>
              </div>
              {/* Mini visual indicator bars */}
              <div className="flex items-end gap-0.5 h-3 ml-1">
                <div className="w-1 h-1.5 rounded-xs bg-[#FF922E]/50" />
                <div className="w-1 h-2.5 rounded-xs bg-[#FF922E]/80" />
                <div className="w-1 h-3 rounded-xs bg-[#FF922E]" />
              </div>
            </motion.div>

            {/* Floating Badge 2 (Middle Right): Calories 1,600 kcal */}
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.25 }}
              className={`absolute top-1/2 -right-4 sm:-right-8 z-20 px-3 py-1.5 rounded-2xl border shadow-lg backdrop-blur-md flex items-center gap-2 text-xs font-bold ${
                isDark
                  ? "bg-[#201913]/90 border-white/15 text-stone-100 shadow-black/50"
                  : "bg-white/95 border-[#EFE2D2] text-stone-800 shadow-orange-950/10"
              }`}
            >
              <div className="w-5 h-5 rounded-full border-2 border-emerald-400 border-t-amber-400 flex items-center justify-center" />
              <div className="flex flex-col text-left leading-none">
                <span className="text-[9.5px] uppercase tracking-wider text-stone-400">Calories</span>
                <span className="text-xs font-extrabold mt-0.5">1,600 <span className="font-normal text-[10px]">kcal</span></span>
              </div>
            </motion.div>

            {/* Floating Badge 3 (Bottom Right): Goals 84% */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.35 }}
              className={`absolute bottom-3 right-0 sm:right-2 z-20 px-3 py-1.5 rounded-2xl border shadow-lg backdrop-blur-md flex items-center gap-2 text-xs font-bold ${
                isDark
                  ? "bg-[#201913]/90 border-white/15 text-stone-100 shadow-black/50"
                  : "bg-white/95 border-[#EFE2D2] text-stone-800 shadow-orange-950/10"
              }`}
            >
              <div className="w-6 h-6 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                <Target className="w-3.5 h-3.5" />
              </div>
              <div className="flex flex-col text-left leading-none">
                <span className="text-[9.5px] uppercase tracking-wider text-stone-400">Goals</span>
                <span className="text-xs font-extrabold text-emerald-400 mt-0.5">84%</span>
              </div>
            </motion.div>

            {/* Main Robot Chef Illustration */}
            <img
              src="/dashboard/hero_robot_chef_clean.png"
              alt="CookVerse Nutrition Analytics Robot Chef"
              className="w-full h-auto object-contain max-h-[280px] sm:max-h-[310px] drop-shadow-2xl select-none"
              onError={(e) => {
                e.currentTarget.src = "/assets/meal-planner/meal_planner_hero_checklist_chef.png";
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
