import React from "react";
import { Scale, Target, TrendingUp, CalendarCheck } from "lucide-react";
import { motion } from "framer-motion";
import { useTheme } from "../../context/ThemeContext";

export default function WeeklyNutritionOverviewCard() {
  const { isDark } = useTheme();

  const currentCal = 1600;
  const targetCal = 2000;
  const percent = Math.round((currentCal / targetCal) * 100);

  // SVG ring parameters
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percent / 100) * circumference;

  return (
    <div
      className={`rounded-3xl border p-5 sm:p-6 transition-all duration-300 shadow-xl flex flex-col justify-between ${
        isDark
          ? "bg-[#18130E] border-white/10 shadow-black/30"
          : "bg-white border-[#EFE6D9] shadow-orange-950/5"
      }`}
    >
      {/* ── Header ── */}
      <div className="flex items-start gap-2.5 mb-4">
        <div className="w-8 h-8 rounded-xl bg-[#FF922E]/15 border border-[#FF922E]/30 flex items-center justify-center text-[#FF922E] shrink-0 mt-0.5">
          <Scale className="w-4 h-4" />
        </div>
        <div>
          <h3
            className={`text-sm font-bold tracking-tight ${
              isDark ? "text-stone-100" : "text-stone-900"
            }`}
          >
            Weekly Nutrition Overview
          </h3>
          <p className={`text-[11px] mt-0.5 ${isDark ? "text-stone-400" : "text-stone-500"}`}>
            Your average daily intake vs target
          </p>
        </div>
      </div>

      {/* ── Content: Left Circular Gauge | Right Stats ── */}
      <div className="flex items-center justify-between gap-4 pt-1">
        {/* Animated Circular Gauge */}
        <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
          <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 110 110">
            <circle
              cx="55"
              cy="55"
              r={radius}
              className={isDark ? "stroke-white/10" : "stroke-stone-200"}
              strokeWidth="9"
              fill="none"
            />
            <motion.circle
              cx="55"
              cy="55"
              r={radius}
              stroke="url(#weeklyCalorieGrad)"
              strokeWidth="9"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 1, ease: "easeOut" }}
              strokeLinecap="round"
              fill="none"
            />
            <defs>
              <linearGradient id="weeklyCalorieGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#10B981" />
                <stop offset="100%" stopColor="#FF922E" />
              </linearGradient>
            </defs>
          </svg>

          {/* Centered label */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span
              className={`text-base font-extrabold tracking-tight ${
                isDark ? "text-[#FFF8EF]" : "text-stone-900"
              }`}
            >
              1,600
            </span>
            <span className="text-[10px] font-bold text-[#FF922E] -mt-0.5">kcal</span>
            <span className={`text-[9.5px] font-medium ${isDark ? "text-stone-400" : "text-stone-500"}`}>
              of 2,000 kcal
            </span>
          </div>
        </div>

        {/* 3 Right stats */}
        <div className="space-y-2.5 flex-1 pl-2">
          {/* Goal Achieved */}
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-[#FF922E]/15 flex items-center justify-center text-[#FF922E] shrink-0">
              <Target className="w-3 h-3" />
            </div>
            <div>
              <span className={`text-xs font-bold block leading-none ${isDark ? "text-stone-200" : "text-stone-800"}`}>
                80%
              </span>
              <span className="text-[10px] text-stone-400 leading-none">Goal Achieved</span>
            </div>
          </div>

          {/* Weekly Average */}
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-emerald-500/15 flex items-center justify-center text-emerald-400 shrink-0">
              <TrendingUp className="w-3 h-3" />
            </div>
            <div>
              <span className={`text-xs font-bold block leading-none ${isDark ? "text-stone-200" : "text-stone-800"}`}>
                1,850 kcal
              </span>
              <span className="text-[10px] text-stone-400 leading-none">Weekly Average</span>
            </div>
          </div>

          {/* Days Tracked */}
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-blue-500/15 flex items-center justify-center text-blue-400 shrink-0">
              <CalendarCheck className="w-3 h-3" />
            </div>
            <div>
              <span className={`text-xs font-bold block leading-none ${isDark ? "text-stone-200" : "text-stone-800"}`}>
                6 / 7 days
              </span>
              <span className="text-[10px] text-stone-400 leading-none">Tracked</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
