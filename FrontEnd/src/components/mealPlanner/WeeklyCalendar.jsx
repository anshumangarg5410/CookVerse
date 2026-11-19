import React from "react";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Edit3 } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function WeeklyCalendar({
  days = [],
  selectedDayId = "wed",
  onSelectDay,
  weekRangeLabel = "Nov 17 – Nov 23, 2026",
  onPrevWeek,
  onNextWeek,
  onCustomize,
}) {
  const { isDark } = useTheme();

  return (
    <div className="space-y-4">
      {/* ── Header with Controls ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2
            className={`text-base sm:text-lg font-bold tracking-tight ${
              isDark ? "text-[#FFF8EF]" : "text-stone-900"
            }`}
          >
            This Week's Meal Plan
          </h2>
          <p className={`text-xs mt-0.5 ${isDark ? "text-stone-400" : "text-stone-500"}`}>
            Plan, customize, and schedule your meals for the week.
          </p>
        </div>

        {/* Controls: Prev/Next, Date Range, Customize */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onPrevWeek}
              aria-label="Previous Week"
              className={`p-1.5 rounded-xl border transition-colors cursor-pointer ${
                isDark
                  ? "bg-white/5 hover:bg-white/10 border-white/10 text-stone-300"
                  : "bg-white hover:bg-stone-50 border-stone-200 text-stone-700"
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onNextWeek}
              aria-label="Next Week"
              className={`p-1.5 rounded-xl border transition-colors cursor-pointer ${
                isDark
                  ? "bg-white/5 hover:bg-white/10 border-white/10 text-stone-300"
                  : "bg-white hover:bg-stone-50 border-stone-200 text-stone-700"
              }`}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold select-none ${
              isDark
                ? "bg-white/5 border-white/10 text-stone-200"
                : "bg-white border-stone-200 text-stone-800"
            }`}
          >
            <CalendarIcon className="w-3.5 h-3.5 text-[#FF922E]" />
            <span>{weekRangeLabel}</span>
          </div>

          <button
            type="button"
            onClick={onCustomize}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
              isDark
                ? "bg-white/5 hover:bg-white/10 border-white/10 text-[#FF922E]"
                : "bg-white hover:bg-orange-50/50 border-[#FF922E]/30 text-[#E67E22]"
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Customize</span>
          </button>
        </div>
      </div>

      {/* ── 7 Day Cards Row ── */}
      <div className="grid grid-cols-7 gap-2 sm:gap-3 overflow-x-auto no-scrollbar py-1">
        {days.map((day) => {
          const isSelected = selectedDayId === day.id;

          return (
            <button
              key={day.id}
              type="button"
              onClick={() => onSelectDay(day.id)}
              className={`relative flex flex-col items-center justify-center py-3 px-2 rounded-2xl border transition-all duration-200 cursor-pointer min-w-[54px] sm:min-w-0 ${
                isSelected
                  ? isDark
                    ? "bg-gradient-to-b from-[#2A1C12] to-[#1E140C] border-[#FF922E] shadow-md shadow-orange-950/40"
                    : "bg-gradient-to-b from-[#FFF5EC] to-[#FFEAD6] border-[#FF922E] shadow-xs"
                  : isDark
                  ? "bg-[#18130E] border-white/8 hover:border-white/20 text-stone-400 hover:text-stone-200"
                  : "bg-white border-stone-200 hover:border-stone-300 text-stone-600 hover:text-stone-900 shadow-2xs"
              }`}
            >
              <span
                className={`text-[11px] sm:text-xs uppercase font-extrabold tracking-wider ${
                  isSelected ? "text-[#FF922E]" : ""
                }`}
              >
                {day.shortDay}
              </span>
              <span
                className={`text-xs sm:text-sm font-semibold mt-0.5 ${
                  isSelected
                    ? isDark
                      ? "text-white"
                      : "text-stone-900"
                    : isDark
                    ? "text-stone-400"
                    : "text-stone-500"
                }`}
              >
                {day.dateStr}
              </span>

              {/* Active Dot / Glow */}
              {isSelected && (
                <div className="w-1.5 h-1.5 rounded-full bg-[#FF922E] mt-1 shadow-xs shadow-orange-500" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
