import React from "react";
import { PieChart } from "lucide-react";
import { motion } from "framer-motion";
import { useTheme } from "../../context/ThemeContext";

export default function MacronutrientDistributionCard() {
  const { isDark } = useTheme();

  // Donut chart math
  // Radius = 44, circumference = 2 * PI * 44 = ~276.46
  // Pro: 27% = 74.64
  // Carbs: 34% = 93.99
  // Fat: 31% = 85.70
  // Other/Remainder: 8% = 22.13
  const radius = 44;
  const circumference = 2 * Math.PI * radius;

  const proLen = (27 / 100) * circumference;
  const carbLen = (34 / 100) * circumference;
  const fatLen = (31 / 100) * circumference;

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
        <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 shrink-0 mt-0.5">
          <PieChart className="w-4 h-4" />
        </div>
        <div>
          <h3
            className={`text-sm font-bold tracking-tight ${
              isDark ? "text-stone-100" : "text-stone-900"
            }`}
          >
            Macronutrient Distribution
          </h3>
          <p className={`text-[11px] mt-0.5 ${isDark ? "text-stone-400" : "text-stone-500"}`}>
            Average daily intake
          </p>
        </div>
      </div>

      {/* ── Content: Donut Chart | Legend ── */}
      <div className="flex items-center justify-between gap-4 pt-1">
        {/* Donut Chart with Center Text */}
        <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
          <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 110 110">
            {/* Background track */}
            <circle
              cx="55"
              cy="55"
              r={radius}
              className={isDark ? "stroke-white/10" : "stroke-stone-200"}
              strokeWidth="10"
              fill="none"
            />

            {/* Protein Segment (Green) */}
            <circle
              cx="55"
              cy="55"
              r={radius}
              stroke="#10B981"
              strokeWidth="10"
              strokeDasharray={`${proLen} ${circumference}`}
              strokeDashoffset="0"
              fill="none"
              strokeLinecap="round"
            />

            {/* Carbs Segment (Orange) */}
            <circle
              cx="55"
              cy="55"
              r={radius}
              stroke="#FF922E"
              strokeWidth="10"
              strokeDasharray={`${carbLen} ${circumference}`}
              strokeDashoffset={-proLen}
              fill="none"
              strokeLinecap="round"
            />

            {/* Fats Segment (Pink/Rose) */}
            <circle
              cx="55"
              cy="55"
              r={radius}
              stroke="#EC4899"
              strokeWidth="10"
              strokeDasharray={`${fatLen} ${circumference}`}
              strokeDashoffset={-(proLen + carbLen)}
              fill="none"
              strokeLinecap="round"
            />
          </svg>

          {/* Centered Total Calorie Text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span
              className={`text-sm font-extrabold tracking-tight ${
                isDark ? "text-[#FFF8EF]" : "text-stone-900"
              }`}
            >
              1,600
            </span>
            <span className="text-[10px] text-stone-400 font-semibold -mt-0.5">kcal</span>
          </div>
        </div>

        {/* Legend */}
        <div className="space-y-2 flex-1 pl-1">
          {/* Protein */}
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
              <span className={`font-semibold ${isDark ? "text-stone-200" : "text-stone-800"}`}>
                Protein
              </span>
            </div>
            <span className={`text-[11px] font-bold ${isDark ? "text-stone-300" : "text-stone-700"}`}>
              109g <span className="opacity-70">(27%)</span>
            </span>
          </div>

          {/* Carbs */}
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-[#FF922E]" />
              <span className={`font-semibold ${isDark ? "text-stone-200" : "text-stone-800"}`}>
                Carbs
              </span>
            </div>
            <span className={`text-[11px] font-bold ${isDark ? "text-stone-300" : "text-stone-700"}`}>
              134g <span className="opacity-70">(34%)</span>
            </span>
          </div>

          {/* Fats */}
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-[#EC4899]" />
              <span className={`font-semibold ${isDark ? "text-stone-200" : "text-stone-800"}`}>
                Fats
              </span>
            </div>
            <span className={`text-[11px] font-bold ${isDark ? "text-stone-300" : "text-stone-700"}`}>
              54g <span className="opacity-70">(31%)</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
