import React from "react";
import {
  Clock,
  Bookmark,
  Flame,
  Utensils,
  BarChart2,
  Check,
  Heart,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function AiRecipeCard({
  recipe,
  onView,
  onToggleSave,
  isSaved,
  viewMode = "grid", // 'grid' | 'list'
}) {
  const { isDark } = useTheme();

  // Helper for dietary tag coloring
  const getTagStyle = (tag = "") => {
    const lower = tag.toLowerCase();
    if (lower.includes("veg") && !lower.includes("non")) {
      return isDark
        ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
        : "bg-emerald-50 text-emerald-700 border-emerald-200";
    }
    if (lower.includes("protein")) {
      return isDark
        ? "bg-orange-500/15 text-[#FF922E] border-orange-500/30"
        : "bg-orange-50 text-orange-700 border-orange-200";
    }
    if (lower.includes("fiber")) {
      return isDark
        ? "bg-sky-500/15 text-sky-400 border-sky-500/30"
        : "bg-sky-50 text-sky-700 border-sky-200";
    }
    if (lower.includes("gluten")) {
      return isDark
        ? "bg-purple-500/15 text-purple-400 border-purple-500/30"
        : "bg-purple-50 text-purple-700 border-purple-200";
    }
    return isDark
      ? "bg-white/10 text-stone-300 border-white/10"
      : "bg-stone-100 text-stone-700 border-stone-200";
  };

  const imageSrc =
    recipe.image ||
    recipe.imageUrl ||
    recipe.thumbnail ||
    "/assets/ai-recipes/dish_tomato_pasta.png";

  const timeLabel = recipe.cookTime || `${recipe.cookTimeMinutes || 20} mins`;
  const caloriesLabel = recipe.calories ? `${recipe.calories} kcal` : "320 kcal";
  const proteinLabel = recipe.protein ? `${recipe.protein}g protein` : "15g protein";

  const tags =
    recipe.dietaryTags && recipe.dietaryTags.length > 0
      ? recipe.dietaryTags
      : recipe.tags && recipe.tags.length > 0
      ? recipe.tags.slice(0, 2)
      : ["Vegetarian", "Quick & Easy"];

  if (viewMode === "list") {
    return (
      <div
        className={`w-full rounded-3xl p-4 sm:p-5 border transition-all duration-300 flex flex-col sm:flex-row items-center gap-5 group shadow-xs hover:shadow-md ${
          isDark
            ? "bg-[#18130E] border-white/10 hover:border-[#FF922E]/40"
            : "bg-white border-stone-200/90 hover:border-orange-300"
        }`}
      >
        {/* Image thumbnail */}
        <div className="relative w-full sm:w-48 h-40 rounded-2xl overflow-hidden shrink-0 bg-stone-100 dark:bg-black/40">
          <img
            src={imageSrc}
            alt={recipe.title || "Recipe dish"}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
          <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[11px] font-semibold flex items-center gap-1">
            <Clock className="w-3 h-3 text-[#FF922E]" />
            <span>{timeLabel}</span>
          </div>
        </div>

        {/* Content body */}
        <div className="flex-1 w-full min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1.5">
            {tags.map((tag, idx) => (
              <span
                key={idx}
                className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold border ${getTagStyle(
                  tag
                )}`}
              >
                {tag}
              </span>
            ))}
          </div>

          <h3
            className={`text-lg sm:text-xl font-bold truncate ${
              isDark ? "text-[#FFF8EF]" : "text-stone-900"
            }`}
          >
            {recipe.title || recipe.name}
          </h3>

          <p
            className={`text-xs sm:text-sm mt-1 line-clamp-2 ${
              isDark ? "text-stone-400" : "text-stone-500"
            }`}
          >
            {recipe.description}
          </p>

          <div className="flex items-center gap-4 mt-3 text-xs font-semibold text-stone-400">
            <span className="flex items-center gap-1 text-[#FF922E]">
              <Flame className="w-3.5 h-3.5" />
              <span>{caloriesLabel}</span>
            </span>
            <span className="flex items-center gap-1 text-emerald-500">
              <Utensils className="w-3.5 h-3.5" />
              <span>{proteinLabel}</span>
            </span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
          <button
            type="button"
            onClick={() => onToggleSave(recipe)}
            className={`p-3 rounded-2xl border transition-all cursor-pointer ${
              isSaved
                ? "bg-[#FF922E]/15 border-[#FF922E] text-[#FF922E]"
                : isDark
                ? "bg-white/5 border-white/10 text-stone-400 hover:text-white"
                : "bg-stone-50 border-stone-200 text-stone-600 hover:text-stone-900"
            }`}
            title={isSaved ? "Saved to Favorites" : "Save Recipe"}
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? "fill-[#FF922E]" : ""}`} />
          </button>

          <button
            type="button"
            onClick={() => onView(recipe)}
            className="flex-1 sm:flex-initial px-5 py-3 rounded-2xl bg-[#FF922E] hover:bg-[#E67E22] text-white font-bold text-xs sm:text-sm transition-all duration-200 cursor-pointer shadow-xs hover:shadow-[0_4px_14px_rgba(255,146,46,0.35)]"
          >
            <span>View Recipe</span>
            <span className="ml-1 text-base leading-none">→</span>
          </button>
        </div>
      </div>
    );
  }

  // Grid View Mode (Matches 4-column card from reference image)
  return (
    <div
      className={`rounded-3xl overflow-hidden border transition-all duration-300 group flex flex-col justify-between shadow-xs hover:shadow-xl hover:-translate-y-1 ${
        isDark
          ? "bg-[#18130E] border-white/10 hover:border-[#FF922E]/40"
          : "bg-white border-stone-200/90 hover:border-orange-300"
      }`}
    >
      <div>
        {/* ── Top Image Container ── */}
        <div className="relative w-full aspect-[16/10] overflow-hidden bg-stone-100 dark:bg-black/30">
          <img
            src={imageSrc}
            alt={recipe.title || "AI Dish"}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />

          {/* Cooking Time Badge (Floating top-left) */}
          <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/90 dark:bg-black/75 backdrop-blur-md shadow-xs border border-white/20 text-stone-800 dark:text-stone-200 text-xs font-semibold flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#FF922E]" />
            <span>{timeLabel}</span>
          </div>

          {/* Bookmark Button (Floating top-right) */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(recipe);
            }}
            className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-all cursor-pointer shadow-xs border ${
              isSaved
                ? "bg-[#FF922E] text-white border-[#FF922E]"
                : "bg-white/80 dark:bg-black/60 text-stone-600 dark:text-stone-300 border-white/20 hover:scale-110"
            }`}
            title={isSaved ? "Saved" : "Save Recipe"}
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? "fill-white" : ""}`} />
          </button>
        </div>

        {/* ── Card Content Body ── */}
        <div className="p-4 sm:p-5">
          {/* Title */}
          <h3
            className={`text-base sm:text-lg font-bold leading-snug tracking-tight mb-2 group-hover:text-[#FF922E] transition-colors line-clamp-1 ${
              isDark ? "text-[#FFF8EF]" : "text-stone-900"
            }`}
            title={recipe.title || recipe.name}
          >
            {recipe.title || recipe.name}
          </h3>

          {/* Dietary Tag Badges */}
          <div className="flex items-center gap-1.5 flex-wrap mb-2.5">
            {tags.map((tag, idx) => (
              <span
                key={idx}
                className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold border ${getTagStyle(
                  tag
                )}`}
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Description */}
          <p
            className={`text-xs leading-relaxed line-clamp-2 min-h-[2rem] ${
              isDark ? "text-stone-400" : "text-stone-500"
            }`}
          >
            {recipe.description}
          </p>

          {/* Nutritional Indicators */}
          <div className="flex items-center justify-between pt-3 mt-3 border-t border-stone-200/60 dark:border-white/10 text-xs font-semibold">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1 text-[#FF922E]">
                <Flame className="w-3.5 h-3.5 text-[#FF922E]" />
                <span>{caloriesLabel}</span>
              </span>
              <span className="flex items-center gap-1 text-stone-600 dark:text-stone-300">
                <Utensils className="w-3.5 h-3.5 text-stone-400" />
                <span>{proteinLabel}</span>
              </span>
            </div>

            <BarChart2 className="w-3.5 h-3.5 text-stone-400 opacity-60" />
          </div>
        </div>
      </div>

      {/* ── Bottom Action Row ── */}
      <div className="p-4 sm:p-5 pt-0 flex items-center gap-2">
        {/* Primary View Recipe Button */}
        <button
          type="button"
          onClick={() => onView(recipe)}
          className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-2xl bg-[#FF922E] hover:bg-[#E67E22] text-white font-bold text-xs sm:text-sm transition-all duration-200 cursor-pointer shadow-xs hover:shadow-[0_4px_14px_rgba(255,146,46,0.35)] active:scale-[0.98]"
        >
          <span>View Recipe</span>
          <span className="text-base leading-none">→</span>
        </button>

        {/* Secondary Save Recipe Button */}
        <button
          type="button"
          onClick={() => onToggleSave(recipe)}
          className={`p-2.5 rounded-2xl border transition-all cursor-pointer ${
            isSaved
              ? "bg-[#FF922E]/15 border-[#FF922E] text-[#FF922E]"
              : isDark
              ? "bg-white/5 hover:bg-white/10 border-white/10 text-stone-400 hover:text-white"
              : "bg-stone-50 hover:bg-stone-100 border-stone-200 text-stone-600 hover:text-stone-900"
          }`}
          title={isSaved ? "Saved" : "Save Recipe"}
        >
          <Bookmark className={`w-4 h-4 ${isSaved ? "fill-[#FF922E]" : ""}`} />
        </button>
      </div>
    </div>
  );
}
