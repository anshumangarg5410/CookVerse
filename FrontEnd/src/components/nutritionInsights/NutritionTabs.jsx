import React from "react";
import { LayoutGrid, BarChart2, TrendingUp, Leaf, Sparkles, Calendar, ChevronRight } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function NutritionTabs({ activeTab, onSelectTab, onDateRangeClick }) {
  const { isDark } = useTheme();

  const TABS = [
    { id: "overview", label: "Overview", icon: LayoutGrid },
    { id: "breakdown", label: "Detailed Breakdown", icon: BarChart2 },
    { id: "trends", label: "Trends & Analytics", icon: TrendingUp },
    { id: "quality", label: "Food Quality", icon: Leaf },
    { id: "ai-summary", label: "AI Summary", icon: Sparkles },
  ];

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-1">
      {/* ── Tabs Navigation ── */}
      <div
        role="tablist"
        aria-label="Nutrition Insights Sections"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold tracking-tight transition-all duration-200 shrink-0 cursor-pointer ${
                isActive
                  ? isDark
                    ? "bg-[#281A10] text-[#FF922E] border border-[#FF922E]/40 shadow-md shadow-orange-950/20"
                    : "bg-[#FFF4E8] text-[#E67E22] border border-[#FF922E]/40 shadow-xs"
                  : isDark
                  ? "bg-white/5 text-stone-400 hover:text-stone-200 border border-transparent hover:bg-white/10"
                  : "bg-white/80 text-stone-600 hover:text-stone-900 border border-stone-200/80 hover:bg-white"
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? "text-[#FF922E]" : "opacity-70"}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ── Date Range Pill on Right ── */}
      <button
        type="button"
        onClick={onDateRangeClick}
        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-semibold border transition-colors self-start sm:self-auto cursor-pointer shrink-0 ${
          isDark
            ? "bg-[#18130E] border-white/10 hover:border-white/20 text-stone-200"
            : "bg-white border-stone-200 hover:border-stone-300 text-stone-800 shadow-2xs"
        }`}
      >
        <Calendar className="w-3.5 h-3.5 text-[#FF922E]" />
        <span>This Week Nov 17 – Nov 23</span>
        <ChevronRight className="w-3.5 h-3.5 text-stone-400 opacity-70" />
      </button>
    </div>
  );
}
