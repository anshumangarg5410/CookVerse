import React from "react";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

/**
 * Format a date string (YYYY-MM-DD) into readable human title
 */
function formatDisplayDate(dateStr) {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-").map(Number);
  const targetDate = new Date(year, month - 1, day);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const diffTime = targetDate.getTime() - today.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

  const options = { weekday: "short", month: "short", day: "numeric" };
  const formattedStr = targetDate.toLocaleDateString("en-US", options);

  if (diffDays === 0) return `Today, ${formattedStr}`;
  if (diffDays === -1) return `Yesterday, ${formattedStr}`;
  if (diffDays === 1) return `Tomorrow, ${formattedStr}`;
  return formattedStr;
}

export default function DateNavigator({ selectedDate, onDateChange }) {
  const { isDark } = useTheme();

  const handlePrevDay = () => {
    const [year, month, day] = selectedDate.split("-").map(Number);
    const d = new Date(year, month - 1, day);
    d.setDate(d.getDate() - 1);
    const prevStr = d.toISOString().slice(0, 10);
    onDateChange(prevStr);
  };

  const handleNextDay = () => {
    const [year, month, day] = selectedDate.split("-").map(Number);
    const d = new Date(year, month - 1, day);
    d.setDate(d.getDate() + 1);
    const nextStr = d.toISOString().slice(0, 10);
    onDateChange(nextStr);
  };

  const handleToday = () => {
    onDateChange(new Date().toISOString().slice(0, 10));
  };

  const isToday = selectedDate === new Date().toISOString().slice(0, 10);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
      {/* ── Left: Date Navigation Arrows & Human Label ── */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handlePrevDay}
          title="Previous day"
          className={`p-2 rounded-xl border transition-all cursor-pointer ${
            isDark
              ? "bg-[#140F0A] border-white/10 text-stone-300 hover:text-white hover:border-[#FF922E]/50 hover:bg-[#1E1610]"
              : "bg-white border-stone-200 text-stone-700 hover:text-stone-900 hover:border-[#FF922E] hover:bg-stone-50 shadow-sm"
          }`}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border font-semibold text-sm select-none ${
            isDark
              ? "bg-[#140F0A] border-white/10 text-[#FFF8EF]"
              : "bg-white border-stone-200 text-stone-900 shadow-sm"
          }`}
        >
          <CalendarIcon className="w-4 h-4 text-[#FF922E]" />
          <span>{formatDisplayDate(selectedDate)}</span>
        </div>

        <button
          type="button"
          onClick={handleNextDay}
          title="Next day"
          className={`p-2 rounded-xl border transition-all cursor-pointer ${
            isDark
              ? "bg-[#140F0A] border-white/10 text-stone-300 hover:text-white hover:border-[#FF922E]/50 hover:bg-[#1E1610]"
              : "bg-white border-stone-200 text-stone-700 hover:text-stone-900 hover:border-[#FF922E] hover:bg-stone-50 shadow-sm"
          }`}
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        {!isToday && (
          <button
            type="button"
            onClick={handleToday}
            className="px-3 py-1.5 rounded-xl text-xs font-bold text-[#FF922E] bg-[#FF922E]/10 border border-[#FF922E]/30 hover:bg-[#FF922E]/20 transition-all cursor-pointer"
          >
            Go to Today
          </button>
        )}
      </div>

      {/* ── Right: Calendar Date Input ── */}
      <div className="flex items-center gap-2">
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => {
              if (e.target.value) onDateChange(e.target.value);
            }}
            className={`px-3 py-1.5 rounded-xl border text-xs font-semibold outline-none transition-all cursor-pointer ${
              isDark
                ? "bg-[#140F0A] border-white/10 text-stone-300 focus:border-[#FF922E]"
                : "bg-white border-stone-200 text-stone-700 focus:border-[#FF922E] shadow-sm"
            }`}
          />
        </label>
      </div>
    </div>
  );
}
