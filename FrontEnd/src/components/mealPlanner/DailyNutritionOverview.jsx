import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Plus,
  MoreVertical,
  Trash2,
  Edit2,
  ExternalLink,
  Flame,
  Utensils,
  Sparkles,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

const MEAL_CATEGORIES = [
  { id: "breakfast", label: "Breakfast", icon: "🌅" },
  { id: "lunch", label: "Lunch", icon: "☀️" },
  { id: "snacks", label: "Snacks", icon: "🍎" },
  { id: "dinner", label: "Dinner", icon: "🌙" },
];

export default function DailyNutritionOverview({
  dayData,
  dayTitle = "Wed, Nov 19",
  onOpenAddFood,
  onRemoveFood,
  onViewRecipe,
}) {
  const { isDark } = useTheme();
  const [activeMenuSlot, setActiveMenuSlot] = useState(null);

  const targetCal = dayData?.targetCalories || 2000;
  const targetPro = dayData?.targetProtein || 130;
  const targetCarb = dayData?.targetCarbs || 220;
  const targetFat = dayData?.targetFat || 65;

  // Dynamically compute totals from meals
  const allItems = [
    ...(dayData?.meals?.breakfast || []),
    ...(dayData?.meals?.lunch || []),
    ...(dayData?.meals?.snacks || []),
    ...(dayData?.meals?.dinner || []),
  ];

  let totalCalories = 0;
  let totalProtein = 0;
  let totalCarbs = 0;
  let totalFat = 0;

  allItems.forEach((it) => {
    totalCalories += Number(it.calories) || 0;
    totalProtein += Number(it.protein) || 0;
    totalCarbs += Number(it.carbs) || 0;
    totalFat += Number(it.fat) || 0;
  });

  totalCalories = Math.round(totalCalories);
  totalProtein = Math.round(totalProtein);
  totalCarbs = Math.round(totalCarbs);
  totalFat = Math.round(totalFat);

  const remainingCal = Math.max(0, targetCal - totalCalories);
  const calPercent = Math.min(100, Math.round((totalCalories / targetCal) * 100));

  const proPercent = Math.min(100, Math.round((totalProtein / targetPro) * 100));
  const carbPercent = Math.min(100, Math.round((totalCarbs / targetCarb) * 100));
  const fatPercent = Math.min(100, Math.round((totalFat / targetFat) * 100));

  // SVG ring parameters
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (calPercent / 100) * circumference;

  return (
    <div
      className={`rounded-3xl border p-5 sm:p-7 transition-all duration-300 shadow-xl ${
        isDark
          ? "bg-[#18130E] border-white/10 shadow-black/30"
          : "bg-white border-[#EFE6D9] shadow-orange-950/5"
      }`}
    >
      {/* ── Day Header ── */}
      <div className="flex items-center justify-between pb-5 border-b border-stone-200/60 dark:border-white/8 mb-6">
        <div className="flex items-center gap-3">
          <h3
            className={`text-lg sm:text-xl font-extrabold tracking-tight font-serif ${
              isDark ? "text-[#FFF8EF]" : "text-stone-900"
            }`}
          >
            {dayTitle}
          </h3>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
            <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Planned</span>
          </span>
        </div>

        <span className="text-xs font-semibold text-stone-400">
          Target: {targetCal} kcal
        </span>
      </div>

      {/* ── Grid: Left Circular Gauge & Macros | Right: 4 Meal Category Rows ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* ── LEFT: Circular Calorie Gauge + 3 Horizontal Macro Bars (5 Cols) ── */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center p-3 sm:p-4 rounded-2xl bg-black/5 dark:bg-white/2 border border-stone-200/50 dark:border-white/5 space-y-6">
          {/* Animated SVG Ring */}
          <div className="relative w-36 h-36 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 130 130">
              <circle
                cx="65"
                cy="65"
                r={radius}
                className={isDark ? "stroke-white/10" : "stroke-stone-200"}
                strokeWidth="10"
                fill="none"
              />
              <motion.circle
                cx="65"
                cy="65"
                r={radius}
                stroke="url(#plannerCalorieGradient)"
                strokeWidth="10"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset }}
                transition={{ duration: 0.9, ease: "easeOut" }}
                strokeLinecap="round"
                fill="none"
              />
              <defs>
                <linearGradient id="plannerCalorieGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10B981" />
                  <stop offset="100%" stopColor="#FF922E" />
                </linearGradient>
              </defs>
            </svg>

            {/* Inner Content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span
                className={`text-xl font-extrabold tracking-tight ${
                  isDark ? "text-[#FFF8EF]" : "text-stone-900"
                }`}
              >
                {totalCalories.toLocaleString()} kcal
              </span>
              <span className={`text-[11px] font-medium ${isDark ? "text-stone-400" : "text-stone-500"}`}>
                of {targetCal.toLocaleString()} kcal
              </span>
            </div>
          </div>

          {/* ── 3 Horizontal Macro Bars ── */}
          <div className="w-full space-y-3 pt-1">
            {/* Protein */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-bold text-[#10B981]">
                  <span className="text-[10px]">◆</span> Protein
                </span>
                <span className={`font-semibold ${isDark ? "text-stone-300" : "text-stone-700"}`}>
                  {totalProtein} g ({proPercent}%)
                </span>
              </div>
              <div
                className={`h-2 rounded-full overflow-hidden ${
                  isDark ? "bg-white/10" : "bg-stone-200"
                }`}
              >
                <div
                  className="h-full rounded-full bg-[#10B981] transition-all duration-500"
                  style={{ width: `${proPercent}%` }}
                />
              </div>
            </div>

            {/* Carbs */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-bold text-[#F59E0B]">
                  <span className="text-[10px]">◆</span> Carbs
                </span>
                <span className={`font-semibold ${isDark ? "text-stone-300" : "text-stone-700"}`}>
                  {totalCarbs} g ({carbPercent}%)
                </span>
              </div>
              <div
                className={`h-2 rounded-full overflow-hidden ${
                  isDark ? "bg-white/10" : "bg-stone-200"
                }`}
              >
                <div
                  className="h-full rounded-full bg-[#F59E0B] transition-all duration-500"
                  style={{ width: `${carbPercent}%` }}
                />
              </div>
            </div>

            {/* Fats */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-bold text-[#EC4899]">
                  <span className="text-[10px]">★</span> Fats
                </span>
                <span className={`font-semibold ${isDark ? "text-stone-300" : "text-stone-700"}`}>
                  {totalFat} g ({fatPercent}%)
                </span>
              </div>
              <div
                className={`h-2 rounded-full overflow-hidden ${
                  isDark ? "bg-white/10" : "bg-stone-200"
                }`}
              >
                <div
                  className="h-full rounded-full bg-[#EC4899] transition-all duration-500"
                  style={{ width: `${fatPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* ── RIGHT: 4 Meal Slots (7 Cols) ── */}
        <div className="lg:col-span-7 space-y-3">
          {MEAL_CATEGORIES.map((category) => {
            const items = dayData?.meals?.[category.id] || [];
            const hasItems = items.length > 0;

            return (
              <div
                key={category.id}
                className={`p-3.5 rounded-2xl border transition-all duration-200 ${
                  isDark
                    ? "bg-[#201913]/70 hover:bg-[#201913] border-white/8"
                    : "bg-[#FFF9F3] hover:bg-white border-[#F2E5D5] shadow-2xs"
                }`}
              >
                {/* Category Header */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs">{category.icon}</span>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#FF922E]">
                      {category.label}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenAddFood(category.id)}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#FF922E] hover:underline cursor-pointer"
                  >
                    <Plus className="w-3 h-3 stroke-[3]" />
                    <span>Add Item</span>
                  </button>
                </div>

                {/* Items in this category */}
                {hasItems ? (
                  <div className="space-y-2">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 p-2 rounded-xl bg-black/10 dark:bg-white/3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={item.image || "/dashboard/mediterranean_grain_bowl.jpg"}
                            alt={item.name}
                            className="w-12 h-12 rounded-xl object-cover shrink-0 border border-white/10"
                            onError={(e) => {
                              e.currentTarget.src = "/dashboard/mediterranean_grain_bowl.jpg";
                            }}
                          />
                          <div className="min-w-0">
                            <h4
                              className={`text-xs sm:text-sm font-bold truncate ${
                                isDark ? "text-stone-200" : "text-stone-800"
                              }`}
                            >
                              {item.name}
                            </h4>
                            <p
                              className={`text-[11px] truncate ${
                                isDark ? "text-stone-400" : "text-stone-500"
                              }`}
                            >
                              {item.servingSize || "1 serving"}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <span
                            className={`text-xs font-extrabold ${
                              isDark ? "text-[#FFF8EF]" : "text-stone-900"
                            }`}
                          >
                            {item.calories} kcal
                          </span>

                          {/* Action Menu Toggle */}
                          <div className="relative">
                            <button
                              type="button"
                              onClick={() =>
                                setActiveMenuSlot(
                                  activeMenuSlot === item.id ? null : item.id
                                )
                              }
                              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                                isDark
                                  ? "bg-white/5 hover:bg-white/15 border-white/10 text-stone-300"
                                  : "bg-white hover:bg-stone-100 border-stone-200 text-stone-700"
                              }`}
                            >
                              <MoreVertical className="w-3.5 h-3.5" />
                            </button>

                            {/* Dropdown Menu */}
                            {activeMenuSlot === item.id && (
                              <div
                                className={`absolute right-0 top-8 z-30 w-36 rounded-xl border p-1.5 shadow-xl backdrop-blur-md ${
                                  isDark
                                    ? "bg-[#1C1611]/95 border-white/15 text-stone-200"
                                    : "bg-white/95 border-stone-200 text-stone-800"
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveMenuSlot(null);
                                    onViewRecipe(item);
                                  }}
                                  className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium hover:bg-[#FF922E]/15 hover:text-[#FF922E] flex items-center gap-2 cursor-pointer"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                  <span>View Recipe</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveMenuSlot(null);
                                    onRemoveFood(category.id, item.id);
                                  }}
                                  className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium hover:bg-rose-500/15 hover:text-rose-500 text-rose-400 flex items-center gap-2 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Remove Item</span>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-3 text-center rounded-xl border border-dashed border-stone-300/60 dark:border-white/10">
                    <p className={`text-xs ${isDark ? "text-stone-400" : "text-stone-500"}`}>
                      No meal scheduled yet.
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenAddFood(category.id)}
                      className="mt-1.5 text-xs text-[#FF922E] font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3 stroke-[3]" />
                      <span>Add food to {category.label}</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
