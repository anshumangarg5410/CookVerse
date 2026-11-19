import React from "react";
import { Target, Dumbbell, Wheat, Droplet } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function GoalProgressCard() {
  const { isDark } = useTheme();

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
        <div className="w-8 h-8 rounded-xl bg-orange-500/15 border border-orange-500/30 flex items-center justify-center text-orange-500 shrink-0 mt-0.5">
          <Target className="w-4 h-4" />
        </div>
        <div>
          <h3
            className={`text-sm font-bold tracking-tight ${
              isDark ? "text-stone-100" : "text-stone-900"
            }`}
          >
            Goal Progress
          </h3>
          <p className={`text-[11px] mt-0.5 ${isDark ? "text-stone-400" : "text-stone-500"}`}>
            Your nutrition goals for the day
          </p>
        </div>
      </div>

      {/* ── 3 Horizontal Progress Bars with Nutrient Icons ── */}
      <div className="space-y-3.5 pt-1">
        {/* Protein */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 font-bold text-[#10B981]">
              <Dumbbell className="w-3.5 h-3.5" />
              <span>Protein</span>
            </div>
            <div className="flex items-center gap-1 text-[11px]">
              <span className={`font-semibold ${isDark ? "text-stone-300" : "text-stone-700"}`}>
                109g / 130g
              </span>
              <span className="font-bold text-[#10B981]">84%</span>
            </div>
          </div>
          <div className={`h-2 rounded-full overflow-hidden ${isDark ? "bg-white/10" : "bg-stone-200"}`}>
            <div className="h-full rounded-full bg-[#10B981] transition-all duration-500 w-[84%]" />
          </div>
        </div>

        {/* Carbs */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 font-bold text-[#F59E0B]">
              <Wheat className="w-3.5 h-3.5" />
              <span>Carbs</span>
            </div>
            <div className="flex items-center gap-1 text-[11px]">
              <span className={`font-semibold ${isDark ? "text-stone-300" : "text-stone-700"}`}>
                134g / 220g
              </span>
              <span className="font-bold text-[#F59E0B]">61%</span>
            </div>
          </div>
          <div className={`h-2 rounded-full overflow-hidden ${isDark ? "bg-white/10" : "bg-stone-200"}`}>
            <div className="h-full rounded-full bg-[#F59E0B] transition-all duration-500 w-[61%]" />
          </div>
        </div>

        {/* Fats */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 font-bold text-[#EC4899]">
              <Droplet className="w-3.5 h-3.5" />
              <span>Fats</span>
            </div>
            <div className="flex items-center gap-1 text-[11px]">
              <span className={`font-semibold ${isDark ? "text-stone-300" : "text-stone-700"}`}>
                54g / 65g
              </span>
              <span className="font-bold text-[#EC4899]">83%</span>
            </div>
          </div>
          <div className={`h-2 rounded-full overflow-hidden ${isDark ? "bg-white/10" : "bg-stone-200"}`}>
            <div className="h-full rounded-full bg-[#EC4899] transition-all duration-500 w-[83%]" />
          </div>
        </div>
      </div>
    </div>
  );
}
