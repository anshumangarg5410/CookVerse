import React from "react";
import { Sparkles, Check, Apple, Wheat, Drumstick, Cookie, ShieldAlert } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function FoodQualityScoreCard() {
  const { isDark } = useTheme();

  const METRICS = [
    { label: "Fruits & Vegetables", percent: 75, color: "bg-[#10B981]", icon: Apple },
    { label: "Whole Grains", percent: 88, color: "bg-[#10B981]", icon: Wheat },
    { label: "Protein Diversity", percent: 90, color: "bg-[#10B981]", icon: Drumstick },
    { label: "Added Sugar (Lower is better)", percent: 70, color: "bg-[#FF922E]", icon: Cookie },
    { label: "Saturated Fat (Lower is better)", percent: 85, color: "bg-[#FF922E]", icon: ShieldAlert },
  ];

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
        <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-500 shrink-0 mt-0.5">
          <Sparkles className="w-4 h-4" />
        </div>
        <div>
          <h3
            className={`text-sm font-bold tracking-tight ${
              isDark ? "text-stone-100" : "text-stone-900"
            }`}
          >
            Food Quality Score
          </h3>
          <p className={`text-[11px] mt-0.5 ${isDark ? "text-stone-400" : "text-stone-500"}`}>
            Illustrative dietary quality index based on whole foods intake
          </p>
        </div>
      </div>

      {/* ── Content: Left Circular Score | Right 5 Metrics ── */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center pt-1">
        {/* Left: Score Gauge */}
        <div className="sm:col-span-5 flex flex-col items-center justify-center text-center p-3 rounded-2xl bg-black/5 dark:bg-white/2 border border-stone-200/50 dark:border-white/5 space-y-2">
          {/* Circular Ring Gauge */}
          <div className="relative w-24 h-24 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="40"
                className={isDark ? "stroke-white/10" : "stroke-stone-200"}
                strokeWidth="8"
                fill="none"
              />
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="#10B981"
                strokeWidth="8"
                strokeDasharray={2 * Math.PI * 40}
                strokeDashoffset={2 * Math.PI * 40 * (1 - 82 / 100)}
                fill="none"
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-xl font-extrabold ${isDark ? "text-white" : "text-stone-900"}`}>
                82
              </span>
              <span className="text-[10px] text-stone-400 font-semibold -mt-0.5">/100</span>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
            <Check className="w-3 h-3 stroke-[3]" />
            <span>Good</span>
          </span>

          <p className={`text-[10.5px] leading-relaxed max-w-[170px] ${isDark ? "text-stone-400" : "text-stone-500"}`}>
            A balanced and nutrient-rich diet with room for small improvements.
          </p>
        </div>

        {/* Right: 5 Metrics Progress Bars */}
        <div className="sm:col-span-7 space-y-2.5">
          {METRICS.map((m, idx) => {
            const Icon = m.icon;
            return (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    <Icon className="w-3 h-3 text-stone-400" />
                    <span className={`text-[11px] font-semibold truncate ${isDark ? "text-stone-300" : "text-stone-700"}`}>
                      {m.label}
                    </span>
                  </div>
                  <span className={`text-[11px] font-bold ${isDark ? "text-stone-200" : "text-stone-800"}`}>
                    {m.percent}%
                  </span>
                </div>
                <div className={`h-1.5 rounded-full overflow-hidden ${isDark ? "bg-white/10" : "bg-stone-200"}`}>
                  <div
                    className={`h-full rounded-full ${m.color} transition-all duration-500`}
                    style={{ width: `${m.percent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
