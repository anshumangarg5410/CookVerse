import React, { useState } from "react";
import {
  Sparkles,
  Clock,
  Dumbbell,
  Leaf,
  Sun,
  Utensils,
  Moon,
  Cookie,
  SlidersHorizontal,
  X,
  Check,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export const FILTER_PILLS = [
  { id: "all", label: "All Recipes", icon: Sparkles },
  { id: "quick", label: "Quick & Easy", icon: Clock },
  { id: "protein", label: "High Protein", icon: Dumbbell },
  { id: "vegetarian", label: "Vegetarian", icon: Leaf },
  { id: "vegan", label: "Vegan", icon: Leaf },
  { id: "under30", label: "Under 30 mins", icon: Clock },
  { id: "breakfast", label: "Breakfast", icon: Sun },
  { id: "lunch", label: "Lunch", icon: Utensils },
  { id: "dinner", label: "Dinner", icon: Moon },
  { id: "snacks", label: "Snacks", icon: Cookie },
];

export default function AiRecipeFilterBar({
  activeFilter,
  onSelectFilter,
  selectedDietary = [],
  onToggleDietary,
}) {
  const { isDark } = useTheme();
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  return (
    <div className="relative w-full">
      {/* ── Scrollable Horizontal Pills Container ── */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none scroll-smooth">
        {FILTER_PILLS.map((pill) => {
          const Icon = pill.icon;
          const isActive = activeFilter === pill.id;

          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => onSelectFilter(pill.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer shrink-0 border ${
                isActive
                  ? "bg-[#FF922E] text-white border-[#FF922E] shadow-[0_2px_10px_rgba(255,146,46,0.25)]"
                  : isDark
                  ? "bg-[#18130E] hover:bg-[#221B13] text-stone-300 hover:text-white border-white/10"
                  : "bg-white hover:bg-stone-50 text-stone-700 hover:text-stone-900 border-stone-200/90 shadow-2xs"
              }`}
            >
              <Icon
                className={`w-3.5 h-3.5 ${
                  isActive
                    ? "text-white"
                    : pill.id === "vegetarian" || pill.id === "vegan"
                    ? "text-emerald-500"
                    : pill.id === "protein"
                    ? "text-indigo-400"
                    : pill.id === "breakfast"
                    ? "text-amber-500"
                    : pill.id === "dinner"
                    ? "text-purple-400"
                    : "text-stone-400"
                }`}
              />
              <span>{pill.label}</span>
            </button>
          );
        })}

        {/* Filters Button (Secondary criteria popover) */}
        <button
          type="button"
          onClick={() => setIsFilterModalOpen(true)}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer shrink-0 border ${
            selectedDietary.length > 0
              ? "bg-[#FF922E]/15 text-[#FF922E] border-[#FF922E]/40"
              : isDark
              ? "bg-[#18130E] hover:bg-[#221B13] text-stone-300 hover:text-white border-white/10"
              : "bg-white hover:bg-stone-50 text-stone-700 hover:text-stone-900 border-stone-200/90 shadow-2xs"
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#FF922E]" />
          <span>Filters</span>
          {selectedDietary.length > 0 && (
            <span className="w-4 h-4 rounded-full bg-[#FF922E] text-white text-[10px] flex items-center justify-center font-bold">
              {selectedDietary.length}
            </span>
          )}
        </button>
      </div>

      {/* ── Optional Dietary Modal / Drawer ── */}
      {isFilterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div
            className={`w-full max-w-md rounded-3xl p-6 border shadow-2xl transition-all ${
              isDark ? "bg-[#1A140F] border-white/15 text-[#FFF8EF]" : "bg-white border-stone-200 text-stone-900"
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-stone-200/60 dark:border-white/10 mb-4">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#FF922E]" />
                <h3 className="font-bold text-base">Additional Dietary Filters</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsFilterModalOpen(false)}
                className="text-stone-400 hover:text-stone-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <p className="text-xs text-stone-400">
                Combine with active category to refine your recipe search:
              </p>

              <div className="grid grid-cols-2 gap-2">
                {[
                  "Gluten Free",
                  "Dairy Free",
                  "High Fiber",
                  "Low Calorie",
                  "Nut Free",
                  "Kid Friendly",
                ].map((tag) => {
                  const isChecked = selectedDietary.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => onToggleDietary(tag)}
                      className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                        isChecked
                          ? "bg-[#FF922E] text-white border-[#FF922E]"
                          : isDark
                          ? "bg-white/5 border-white/10 text-stone-300 hover:bg-white/10"
                          : "bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100"
                      }`}
                    >
                      <span>{tag}</span>
                      {isChecked && <Check className="w-3.5 h-3.5 ml-1" />}
                    </button>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-stone-200/60 dark:border-white/10 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    selectedDietary.forEach((t) => onToggleDietary(t));
                  }}
                  className="text-xs font-semibold text-stone-400 hover:text-stone-200"
                >
                  Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setIsFilterModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#FF922E] text-white font-bold text-xs"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
