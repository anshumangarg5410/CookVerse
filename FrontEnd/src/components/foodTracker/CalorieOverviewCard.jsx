import React from "react";
import { motion } from "framer-motion";
import { Flame, Sparkles, AlertCircle, TrendingUp } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function CalorieOverviewCard({
  summary = {},
  targets = {},
  remainingCalories = 0,
  calorieProgressPercent = 0,
}) {
  const { isDark } = useTheme();

  const totalCalories = summary.totalCalories || 0;
  const targetCalories = targets.dailyCalories || 2000;
  const isSurplus = totalCalories > targetCalories;
  const surplusAmount = totalCalories - targetCalories;

  const proteinGrams = summary.totalProtein || 0;
  const targetProtein = targets.proteinGrams || 120;
  const proteinPercent = Math.min(
    100,
    Math.round((proteinGrams / targetProtein) * 100) || 0
  );

  const carbsGrams = summary.totalCarbs || 0;
  const targetCarbs = targets.carbsGrams || 220;
  const carbsPercent = Math.min(
    100,
    Math.round((carbsGrams / targetCarbs) * 100) || 0
  );

  const fatGrams = summary.totalFat || 0;
  const targetFat = targets.fatGrams || 65;
  const fatPercent = Math.min(100, Math.round((fatGrams / targetFat) * 100) || 0);

  // SVG Circular progress math (Radius: 68, Circumference: 2 * Math.PI * 68 = ~427.25)
  const radius = 68;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (Math.min(100, calorieProgressPercent) / 100) * circumference;

  return (
    <section
      aria-label="Daily Calorie & Macronutrient Overview"
      className={`relative w-full rounded-[28px] overflow-hidden border transition-all duration-300 p-6 sm:p-8 shadow-[0_16px_40px_rgba(0,0,0,0.35)] ${
        isDark
          ? "bg-gradient-to-br from-[#17110B] via-[#1E1610] to-[#251A12] border-white/10"
          : "bg-gradient-to-br from-[#FFFBF7] via-[#FFF5EB] to-[#FFEEDC] border-[#EDE2D4]"
      }`}
    >
      {/* Warm Ambient Glow */}
      <div className="absolute top-0 right-0 w-[420px] h-[320px] bg-[#FF922E]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
        {/* ── Left Column: Circular Calorie Gauge ── */}
        <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-8 w-full lg:w-auto">
          {/* Animated SVG Ring */}
          <div className="relative w-44 h-44 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 160 160">
              {/* Background Track */}
              <circle
                cx="80"
                cy="80"
                r={radius}
                className={isDark ? "stroke-white/10" : "stroke-stone-200"}
                strokeWidth="12"
                fill="none"
              />
              {/* Dynamic Progress Stroke */}
              <motion.circle
                cx="80"
                cy="80"
                r={radius}
                stroke={isSurplus ? "#EF4444" : "url(#calorieGradient)"}
                strokeWidth="12"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset }}
                transition={{ duration: 1.1, ease: "easeOut" }}
                strokeLinecap="round"
                fill="none"
              />
              {/* Gradient definition */}
              <defs>
                <linearGradient id="calorieGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FF922E" />
                  <stop offset="100%" stopColor="#10B981" />
                </linearGradient>
              </defs>
            </svg>

            {/* Center Content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-2">
              <span
                className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${
                  isSurplus
                    ? "text-rose-500"
                    : isDark
                    ? "text-[#FFF8EF]"
                    : "text-stone-900"
                }`}
              >
                {isSurplus ? `+${surplusAmount}` : remainingCalories}
              </span>
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                {isSurplus ? "Kcal Over Goal" : "Kcal Remaining"}
              </span>
            </div>
          </div>

          {/* Calorie Stats Text */}
          <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#FF922E]/15 text-[#FF922E] border border-[#FF922E]/30">
                <Flame className="w-3.5 h-3.5" />
                <span>Daily Calorie Target</span>
              </span>
            </div>

            <h3
              className={`text-xl sm:text-2xl font-black ${
                isDark ? "text-[#FFF8EF]" : "text-stone-900"
              }`}
            >
              {totalCalories.toLocaleString()} /{" "}
              <span className="text-stone-400 font-semibold">
                {targetCalories.toLocaleString()} kcal
              </span>
            </h3>

            <p
              className={`text-xs sm:text-sm mt-1 max-w-xs ${
                isDark ? "text-stone-300" : "text-stone-600"
              }`}
            >
              {isSurplus
                ? `You've exceeded your daily energy goal by ${surplusAmount} kcal.`
                : `${calorieProgressPercent}% of your daily energy goal consumed today.`}
            </p>
          </div>
        </div>

        {/* ── Right Column: Macronutrient Bars (Protein, Carbs, Fats) ── */}
        <div className="w-full lg:max-w-md flex flex-col gap-3.5">
          {/* Header */}
          <div className="flex items-center justify-between pb-1 border-b border-white/10">
            <span
              className={`text-xs font-bold uppercase tracking-wider ${
                isDark ? "text-stone-300" : "text-stone-700"
              }`}
            >
              Macronutrient Breakdown
            </span>
            <span className="text-xs font-semibold text-[#FF922E]">
              Current / Target
            </span>
          </div>

          {/* 1. Protein */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-bold flex items-center gap-1.5 text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                Protein
              </span>
              <span className={`font-semibold ${isDark ? "text-white" : "text-stone-900"}`}>
                {proteinGrams}g{" "}
                <span className="text-stone-400">/ {targetProtein}g</span> ({proteinPercent}%)
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${proteinPercent}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              />
            </div>
          </div>

          {/* 2. Carbohydrates */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-bold flex items-center gap-1.5 text-amber-400">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                Carbohydrates
              </span>
              <span className={`font-semibold ${isDark ? "text-white" : "text-stone-900"}`}>
                {carbsGrams}g{" "}
                <span className="text-stone-400">/ {targetCarbs}g</span> ({carbsPercent}%)
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-amber-500 to-orange-400 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${carbsPercent}%` }}
                transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
              />
            </div>
          </div>

          {/* 3. Fats */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-bold flex items-center gap-1.5 text-rose-400">
                <span className="w-2 h-2 rounded-full bg-rose-400" />
                Fats
              </span>
              <span className={`font-semibold ${isDark ? "text-white" : "text-stone-900"}`}>
                {fatGrams}g{" "}
                <span className="text-stone-400">/ {targetFat}g</span> ({fatPercent}%)
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-rose-500 to-pink-400 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${fatPercent}%` }}
                transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
