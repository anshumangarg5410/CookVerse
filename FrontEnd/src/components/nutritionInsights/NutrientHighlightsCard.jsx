import React from "react";
import { Sparkles, ArrowUpRight, AlertTriangle, Info, ChevronRight } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function NutrientHighlightsCard() {
  const { isDark } = useTheme();

  const INSIGHTS = [
    {
      id: "protein",
      title: "Protein intake improved by 12%",
      subtitle: "(105g → 117g avg). Keep it up!",
      icon: ArrowUpRight,
      iconColor: "text-emerald-400",
      iconBg: "bg-emerald-500/15 border-emerald-500/30",
    },
    {
      id: "fiber",
      title: "Fibre intake is low (12g avg).",
      subtitle: "Try adding more fruits, veggies, or whole grains.",
      icon: AlertTriangle,
      iconColor: "text-amber-500",
      iconBg: "bg-amber-500/15 border-amber-500/30",
    },
    {
      id: "consistency",
      title: "Your calorie intake is consistent",
      subtitle: "(±5% this week). Great for your goal!",
      icon: Info,
      iconColor: "text-blue-400",
      iconBg: "bg-blue-500/15 border-blue-500/30",
    },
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
        <div className="w-8 h-8 rounded-xl bg-[#FF922E]/15 border border-[#FF922E]/30 flex items-center justify-center text-[#FF922E] shrink-0 mt-0.5">
          <Sparkles className="w-4 h-4" />
        </div>
        <div>
          <h3
            className={`text-sm font-bold tracking-tight ${
              isDark ? "text-stone-100" : "text-stone-900"
            }`}
          >
            Nutrient Highlights
          </h3>
          <p className={`text-[11px] mt-0.5 ${isDark ? "text-stone-400" : "text-stone-500"}`}>
            Key insights from your recent diet
          </p>
        </div>
      </div>

      {/* ── 3 Insight Rows ── */}
      <div className="space-y-2.5 flex-1 flex flex-col justify-around pt-1">
        {INSIGHTS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              className={`p-3 rounded-2xl border flex items-center justify-between gap-3 transition-all cursor-pointer group ${
                isDark
                  ? "bg-[#201913]/70 hover:bg-[#201913] border-white/8 hover:border-white/15"
                  : "bg-stone-50/80 hover:bg-orange-50/40 border-stone-200/80 hover:border-[#FF922E]/30 shadow-2xs"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-8 h-8 rounded-xl ${item.iconBg} border flex items-center justify-center shrink-0 ${item.iconColor}`}
                >
                  <Icon className="w-4 h-4 stroke-[2.2]" />
                </div>
                <div className="min-w-0">
                  <h4
                    className={`text-xs font-bold truncate ${
                      isDark ? "text-stone-200" : "text-stone-800"
                    }`}
                  >
                    {item.title}
                  </h4>
                  <p
                    className={`text-[11px] mt-0.5 truncate ${
                      isDark ? "text-stone-400" : "text-stone-500"
                    }`}
                  >
                    {item.subtitle}
                  </p>
                </div>
              </div>

              <ChevronRight className="w-4 h-4 text-stone-400 shrink-0 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
            </div>
          );
        })}
      </div>
    </div>
  );
}
