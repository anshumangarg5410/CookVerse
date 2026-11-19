import React from "react";
import { motion } from "framer-motion";
import { Calendar, Plus, Play, Sparkles, Mail } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function MealPlannerHero({ onCreateNewPlan, onHowItWorks }) {
  const { isDark } = useTheme();

  return (
    <section
      aria-label="Meal Planner Hero"
      className={`relative w-full rounded-3xl sm:rounded-[32px] border p-6 sm:p-8 lg:p-10 overflow-hidden transition-all duration-300 shadow-xl ${
        isDark
          ? "bg-gradient-to-br from-[#1C1611] via-[#16120D] to-[#120E0A] border-white/10 shadow-black/40"
          : "bg-gradient-to-br from-[#FFFBF5] via-[#FFF5EB] to-[#FFEBD6] border-[#F2E5D5] shadow-orange-950/5"
      }`}
    >
      {/* Ambient Lighting */}
      <div className="absolute top-0 right-1/4 w-[420px] h-[420px] rounded-full pointer-events-none blur-3xl opacity-25 bg-[#FF922E]/20" />
      <div className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full pointer-events-none blur-3xl opacity-15 bg-[#10B981]/20" />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* ── Left Column: Heading & Actions (7 Cols) ── */}
        <div className="lg:col-span-7 flex flex-col items-start space-y-5">
          {/* Badge */}
          <div
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase transition-colors ${
              isDark
                ? "bg-[#FF922E]/15 border border-[#FF922E]/30 text-[#FF922E]"
                : "bg-[#FFF0E0] border border-[#FF922E]/35 text-[#E67E22] shadow-2xs"
            }`}
          >
            <Calendar className="w-3.5 h-3.5 text-[#FF922E]" />
            <span>MEAL PLANNER</span>
          </div>

          {/* Title */}
          <h1
            className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.12] font-serif ${
              isDark ? "text-[#FFF8EF]" : "text-stone-900"
            }`}
          >
            Plan Your <br />
            Meals <span className="text-[#FF922E]">Smartly</span>
          </h1>

          {/* Description */}
          <p
            className={`text-xs sm:text-sm leading-relaxed max-w-xl font-normal ${
              isDark ? "text-stone-300/85" : "text-stone-600"
            }`}
          >
            Create personalized meal plans, track your nutrition, and get the
            complete plan delivered to your email — so you never miss a meal.
          </p>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onCreateNewPlan}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-[#FF922E] hover:bg-[#E67E22] active:scale-[0.98] text-white font-bold text-xs sm:text-sm tracking-wide shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 transition-all duration-200 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Create New Plan</span>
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
              <span>How it Works</span>
            </button>
          </div>
        </div>

        {/* ── Right Column: 3D Chef Robot with Weekly Plan Checklist & Letter (5 Cols) ── */}
        <div className="lg:col-span-5 flex items-center justify-center relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="relative w-full max-w-[340px] sm:max-w-[400px] lg:max-w-none flex items-center justify-center"
          >
            <img
              src="/assets/meal-planner/meal_planner_hero_checklist_chef.png"
              alt="CookVerse Robot Chef with Weekly Meal Checklist"
              className="w-full h-auto object-contain max-h-[300px] sm:max-h-[340px] drop-shadow-2xl select-none transition-transform duration-300 hover:scale-[1.02]"
              loading="eager"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
