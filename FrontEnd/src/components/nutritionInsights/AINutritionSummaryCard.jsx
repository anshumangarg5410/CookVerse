import React from "react";
import { FileText, Sparkles } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function AINutritionSummaryCard() {
  const { isDark } = useTheme();

  return (
    <div
      className={`relative rounded-3xl border p-5 sm:p-6 transition-all duration-300 shadow-xl overflow-hidden flex flex-col justify-between ${
        isDark
          ? "bg-gradient-to-br from-[#1C1611] via-[#1A140F] to-[#201812] border-[#FF922E]/30 shadow-black/40"
          : "bg-gradient-to-br from-[#FFFBF7] via-[#FFF6ED] to-[#FFEEDB] border-[#FF922E]/40 shadow-orange-950/5"
      }`}
    >
      {/* Subtle Warm Amber Ambient Glow */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-[#FF922E]/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-40 h-40 bg-[#10B981]/10 rounded-full blur-2xl pointer-events-none" />

      {/* ── Header ── */}
      <div className="relative z-10 flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#FF922E]/20 border border-[#FF922E]/40 flex items-center justify-center text-[#FF922E] shrink-0">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <h3
              className={`text-sm font-bold tracking-tight ${
                isDark ? "text-stone-100" : "text-stone-900"
              }`}
            >
              AI Nutrition Summary
            </h3>
            <p className={`text-[11px] mt-0.5 ${isDark ? "text-stone-400" : "text-stone-500"}`}>
              Personalized weekly dietary synthesis
            </p>
          </div>
        </div>

        <span className="px-3 py-1 rounded-full text-[10.5px] font-bold bg-[#FF922E]/15 text-[#FF922E] border border-[#FF922E]/30">
          This Week
        </span>
      </div>

      {/* ── Body ── */}
      <div className="relative z-10 flex-1 flex flex-col justify-center py-2">
        <p
          className={`text-xs sm:text-sm leading-relaxed font-serif italic ${
            isDark ? "text-stone-200" : "text-stone-800"
          }`}
        >
          &ldquo;You&apos;re doing well! Your protein intake is up, calorie consumption is consistent,
          and your overall diet is balanced. Focus on increasing fibre and adding more
          vegetable variety to make it even better.&rdquo;
        </p>
      </div>

      {/* Decorative sparkle in bottom right */}
      <div className="relative z-10 flex justify-end pt-2">
        <Sparkles className="w-4 h-4 text-[#FF922E] opacity-75" />
      </div>
    </div>
  );
}
