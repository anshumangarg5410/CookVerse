import React from "react";
import {
  Sunrise,
  Sun,
  Cookie,
  Moon,
  Plus,
  Trash2,
  AlertTriangle,
  CheckCircle,
  HelpCircle,
  Sparkles,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

const MEAL_CONFIGS = [
  {
    key: "breakfast",
    label: "Breakfast",
    icon: Sunrise,
    gradient: "from-amber-500/10 to-orange-500/5",
    accent: "text-amber-500",
    borderHover: "hover:border-amber-500/40",
  },
  {
    key: "lunch",
    label: "Lunch",
    icon: Sun,
    gradient: "from-orange-500/10 to-emerald-500/5",
    accent: "text-[#FF922E]",
    borderHover: "hover:border-[#FF922E]/40",
  },
  {
    key: "snacks",
    label: "Snacks",
    icon: Cookie,
    gradient: "from-purple-500/10 to-pink-500/5",
    accent: "text-purple-400",
    borderHover: "hover:border-purple-500/40",
  },
  {
    key: "dinner",
    label: "Dinner",
    icon: Moon,
    gradient: "from-blue-500/10 to-indigo-500/5",
    accent: "text-blue-400",
    borderHover: "hover:border-blue-500/40",
  },
];

export default function DailyFoodDiary({
  entries = [],
  mealSummaries = {},
  onOpenAddModal,
  onDeleteItem,
}) {
  const { isDark } = useTheme();

  return (
    <div className="w-full space-y-5 my-6">
      <div className="flex items-center justify-between">
        <div>
          <h3
            className={`text-lg sm:text-xl font-bold tracking-tight ${
              isDark ? "text-[#FFF8EF]" : "text-stone-900"
            }`}
          >
            Daily Food Diary
          </h3>
          <p className="text-xs text-stone-400 mt-0.5">
            Log your daily meals and track personalized nutrition per item
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {MEAL_CONFIGS.map((meal) => {
          const Icon = meal.icon;
          const mealEntries = entries.filter((e) => e.mealType === meal.key);
          const mealSummary = mealSummaries[meal.key] || {
            calories: 0,
            protein: 0,
            carbs: 0,
            fat: 0,
          };

          return (
            <div
              key={meal.key}
              className={`rounded-2xl border p-5 flex flex-col justify-between transition-all duration-200 shadow-sm ${
                meal.borderHover
              } ${
                isDark
                  ? `bg-[#140F0A]/90 border-white/10 ${meal.gradient}`
                  : `bg-white border-stone-200 ${meal.gradient}`
              }`}
            >
              {/* ── Meal Header ── */}
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`p-2 rounded-xl bg-white/5 border border-white/10 ${meal.accent}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h4
                        className={`text-sm font-bold ${
                          isDark ? "text-white" : "text-stone-900"
                        }`}
                      >
                        {meal.label}
                      </h4>
                      <span className="text-[11px] text-stone-400 font-medium">
                        {mealEntries.length} {mealEntries.length === 1 ? "item" : "items"}
                      </span>
                    </div>
                  </div>

                  {/* Subtotal badge */}
                  <div className="text-right">
                    <span
                      className={`text-sm font-black ${
                        isDark ? "text-[#FF922E]" : "text-[#EA580C]"
                      }`}
                    >
                      {mealSummary.calories} kcal
                    </span>
                    <div className="text-[10px] text-stone-400 flex items-center gap-1.5 justify-end">
                      <span>P: {mealSummary.protein}g</span>
                      <span>•</span>
                      <span>C: {mealSummary.carbs}g</span>
                      <span>•</span>
                      <span>F: {mealSummary.fat}g</span>
                    </div>
                  </div>
                </div>

                {/* ── Food Items List ── */}
                <div className="py-3 space-y-2.5">
                  {mealEntries.length === 0 ? (
                    <div
                      className={`py-6 text-center rounded-xl border border-dashed ${
                        isDark ? "border-white/10 text-stone-500" : "border-stone-200 text-stone-400"
                      }`}
                    >
                      <p className="text-xs">No food logged for {meal.label} yet.</p>
                      <button
                        type="button"
                        onClick={() => onOpenAddModal(meal.key)}
                        className="mt-2 text-xs font-semibold text-[#FF922E] hover:underline cursor-pointer inline-flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> Log first item
                      </button>
                    </div>
                  ) : (
                    mealEntries.map((item) => (
                      <div
                        key={item._id}
                        className={`group relative flex items-center justify-between p-3 rounded-xl border transition-all ${
                          isDark
                            ? "bg-white/[0.03] border-white/5 hover:border-white/15"
                            : "bg-stone-50 border-stone-200/60 hover:border-stone-300"
                        }`}
                      >
                        <div className="flex-1 pr-3 min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-xs font-bold truncate ${
                                isDark ? "text-stone-200" : "text-stone-800"
                              }`}
                            >
                              {item.name}
                            </span>
                            {item.brand && (
                              <span className="text-[10px] text-stone-400 truncate">
                                ({item.brand})
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 mt-1">
                            <span className="text-[11px] text-stone-400">
                              {item.quantity > 1 ? `${item.quantity} × ` : ""}
                              {item.servingSize}
                            </span>

                            {/* Macro mini tags */}
                            <div className="flex items-center gap-1.5 text-[10px] text-stone-400">
                              <span>P: {item.protein}g</span>
                              <span>C: {item.carbs}g</span>
                              <span>F: {item.fat}g</span>
                            </div>

                            {/* Health Verdict Alert Pill if present */}
                            {item.healthVerdict === "healthy" && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                <CheckCircle className="w-2.5 h-2.5" /> Healthy
                              </span>
                            )}
                            {item.healthVerdict === "caution" && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                                <AlertTriangle className="w-2.5 h-2.5" /> High Sugar/Salt
                              </span>
                            )}
                            {item.healthVerdict === "alert" && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                                <AlertTriangle className="w-2.5 h-2.5" /> Allergen Alert
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Right: Calories & Delete Button */}
                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`text-xs font-extrabold ${
                              isDark ? "text-white" : "text-stone-900"
                            }`}
                          >
                            {item.calories} kcal
                          </span>

                          <button
                            type="button"
                            onClick={() => onDeleteItem(item._id)}
                            title="Remove food from diary"
                            className="p-1 rounded-lg text-stone-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors opacity-70 group-hover:opacity-100 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* ── Add Food Button ── */}
              <button
                type="button"
                onClick={() => onOpenAddModal(meal.key)}
                className={`w-full mt-3 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer border ${
                  isDark
                    ? "bg-white/5 border-white/10 text-stone-300 hover:text-white hover:border-[#FF922E]/40 hover:bg-[#FF922E]/10"
                    : "bg-white border-stone-200 text-stone-700 hover:text-stone-900 hover:border-[#FF922E] hover:bg-stone-50 shadow-sm"
                }`}
              >
                <Plus className="w-3.5 h-3.5 text-[#FF922E]" />
                <span>Add Food to {meal.label}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
