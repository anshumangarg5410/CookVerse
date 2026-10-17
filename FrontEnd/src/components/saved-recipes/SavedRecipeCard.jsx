import React, { useState, useRef, useEffect } from "react";
import {
  Clock,
  Heart,
  Flame,
  Utensils,
  MoreHorizontal,
  ShoppingCart,
  Calendar,
  Pencil,
  Trash2,
  ExternalLink,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { getRecipeImage } from "../recipes/recipeAssets";

export default function SavedRecipeCard({
  recipe,
  onView,
  onRemove,
  onEdit,
  onAddToShoppingList,
  onAddToMealPlan,
  viewMode = "grid",
}) {
  const { isDark } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [menuOpen]);

  const imageSrc = getRecipeImage(recipe);
  const timeLabel =
    recipe.cookTime || recipe.time || `${recipe.cookTimeMinutes || 20} mins`;
  const caloriesLabel = recipe.calories ? `${recipe.calories} kcal` : "320 kcal";
  const proteinLabel = recipe.protein ? `${recipe.protein}g protein` : "15g protein";

  const tags =
    recipe.dietaryTags && recipe.dietaryTags.length > 0
      ? recipe.dietaryTags
      : recipe.tags && recipe.tags.length > 0
      ? recipe.tags.slice(0, 2)
      : ["Favorite", "Saved"];

  const getTagStyle = (tag = "") => {
    const lower = String(tag).toLowerCase();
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

  // ── List View Mode ──
  if (viewMode === "list") {
    return (
      <div
        className={`w-full rounded-3xl p-4 sm:p-5 border transition-all duration-300 flex flex-col sm:flex-row items-center gap-5 group shadow-xs hover:shadow-md ${
          isDark
            ? "bg-[#18130E] border-white/10 hover:border-[#FF922E]/40"
            : "bg-white border-stone-200/90 hover:border-orange-300"
        }`}
      >
        <div
          onClick={() => onView(recipe)}
          className="relative w-full sm:w-48 h-40 rounded-2xl overflow-hidden shrink-0 bg-stone-100 dark:bg-black/40 cursor-pointer"
        >
          <img
            src={imageSrc}
            alt={recipe.title || "Recipe"}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-white text-[10px] font-semibold flex items-center gap-1">
            <Clock className="w-3 h-3 text-[#FF922E]" />
            <span>{timeLabel}</span>
          </div>
        </div>

        <div className="flex-1 min-w-0 w-full">
          <div className="flex items-center gap-2 flex-wrap mb-1.5">
            {tags.map((tag, idx) => (
              <span
                key={idx}
                className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${getTagStyle(
                  tag
                )}`}
              >
                {tag}
              </span>
            ))}
          </div>

          <h3
            onClick={() => onView(recipe)}
            className={`text-base sm:text-lg font-bold tracking-tight truncate cursor-pointer group-hover:text-[#FF922E] transition-colors ${
              isDark ? "text-[#FFF8EF]" : "text-stone-900"
            }`}
          >
            {recipe.title || recipe.name}
          </h3>

          <p
            className={`text-xs mt-1 line-clamp-2 leading-relaxed ${
              isDark ? "text-stone-400" : "text-stone-500"
            }`}
          >
            {recipe.description ||
              "A delicious and wholesome recipe saved to your personal vault."}
          </p>

          <div className="flex items-center gap-4 mt-3 text-xs font-semibold">
            <span className="flex items-center gap-1 text-orange-400">
              <Flame className="w-3.5 h-3.5" />
              <span>{caloriesLabel}</span>
            </span>
            <span className="flex items-center gap-1 text-emerald-500">
              <Utensils className="w-3.5 h-3.5" />
              <span>{proteinLabel}</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
          {/* Heart toggle / remove */}
          <button
            type="button"
            onClick={() => onRemove(recipe)}
            className="p-3 rounded-2xl border transition-all cursor-pointer bg-rose-500/15 border-rose-500/40 text-rose-500 hover:bg-rose-500/25"
            title="Remove from saved"
          >
            <Heart className="w-4 h-4 fill-rose-500" />
          </button>

          {/* Quick options menu */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                isDark
                  ? "bg-white/5 border-white/10 text-stone-400 hover:text-white"
                  : "bg-stone-50 border-stone-200 text-stone-600 hover:text-stone-900"
              }`}
              title="More Options"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            {menuOpen && (
              <div
                className={`absolute right-0 mt-2 w-52 rounded-2xl border shadow-xl z-30 p-1.5 overflow-hidden animate-in fade-in zoom-in-95 duration-150 ${
                  isDark
                    ? "bg-[#1C1611] border-white/10 text-stone-200"
                    : "bg-white border-stone-200 text-stone-800"
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onAddToShoppingList?.(recipe);
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                    isDark ? "hover:bg-white/5" : "hover:bg-stone-50"
                  }`}
                >
                  <ShoppingCart className="w-3.5 h-3.5 text-[#FF922E]" />
                  <span>Add to Shopping List</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onAddToMealPlan?.(recipe);
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                    isDark ? "hover:bg-white/5" : "hover:bg-stone-50"
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Plan in Meals</span>
                </button>

                {recipe.isUserCreated && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onEdit?.(recipe);
                    }}
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                      isDark ? "hover:bg-white/5" : "hover:bg-stone-50"
                    }`}
                  >
                    <Pencil className="w-3.5 h-3.5 text-blue-400" />
                    <span>Edit Recipe</span>
                  </button>
                )}

                <div className="h-px bg-white/10 my-1" />

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onRemove(recipe);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-rose-500 hover:bg-rose-500/10 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove from Saved</span>
                </button>
              </div>
            )}
          </div>

          {/* View Recipe primary button */}
          <button
            type="button"
            onClick={() => onView(recipe)}
            className="flex-1 sm:flex-initial px-5 py-3 rounded-2xl bg-[#FF922E] hover:bg-[#E67E22] text-white font-bold text-xs sm:text-sm transition-all duration-200 cursor-pointer shadow-xs"
          >
            <span>View Recipe</span>
            <span className="ml-1 text-base leading-none">→</span>
          </button>
        </div>
      </div>
    );
  }

  // ── Grid View Mode (4-Columns matching dashboard design) ──
  return (
    <div
      className={`rounded-3xl overflow-hidden border transition-all duration-300 group flex flex-col justify-between shadow-xs hover:shadow-xl hover:-translate-y-1 ${
        isDark
          ? "bg-[#18130E] border-white/10 hover:border-[#FF922E]/40"
          : "bg-white border-stone-200/90 hover:border-orange-300"
      }`}
    >
      <div>
        {/* Top Image Container */}
        <div
          onClick={() => onView(recipe)}
          className="relative w-full aspect-[16/10] overflow-hidden bg-stone-100 dark:bg-black/30 cursor-pointer"
        >
          <img
            src={imageSrc}
            alt={recipe.title || "Recipe dish"}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />

          {/* Cooking Time Badge (Floating top-left) */}
          <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/90 dark:bg-black/75 backdrop-blur-md shadow-xs border border-white/20 text-stone-800 dark:text-stone-200 text-xs font-semibold flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#FF922E]" />
            <span>{timeLabel}</span>
          </div>

          {/* Remove / Heart button (Floating top-right) */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRemove(recipe);
            }}
            className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-all cursor-pointer shadow-xs border bg-rose-500 text-white border-rose-500 hover:scale-110"
            title="Remove from saved"
          >
            <Heart className="w-4 h-4 fill-white" />
          </button>
        </div>

        {/* Card Body */}
        <div className="p-4 sm:p-5">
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

          {/* Title */}
          <h3
            onClick={() => onView(recipe)}
            className={`text-base sm:text-lg font-bold leading-snug tracking-tight mb-2 group-hover:text-[#FF922E] transition-colors line-clamp-1 cursor-pointer ${
              isDark ? "text-[#FFF8EF]" : "text-stone-900"
            }`}
            title={recipe.title || recipe.name}
          >
            {recipe.title || recipe.name}
          </h3>

          {/* Description */}
          <p
            className={`text-xs leading-relaxed line-clamp-2 mb-4 ${
              isDark ? "text-stone-400" : "text-stone-500"
            }`}
          >
            {recipe.description ||
              "Delicious, nutritious recipe saved to your personal favorites vault."}
          </p>

          {/* Nutrition Mini Badges */}
          <div className="flex items-center gap-3 pt-3 border-t border-stone-200/60 dark:border-white/10 text-xs font-semibold">
            <span className="flex items-center gap-1 text-orange-400">
              <Flame className="w-3.5 h-3.5" />
              <span>{caloriesLabel}</span>
            </span>
            <span className="flex items-center gap-1 text-emerald-500">
              <Utensils className="w-3.5 h-3.5" />
              <span>{proteinLabel}</span>
            </span>
          </div>
        </div>
      </div>

      {/* ── Footer Actions ── */}
      <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-0 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onView(recipe)}
          className="flex-1 py-2.5 px-4 rounded-2xl bg-[#FF922E] hover:bg-[#E67E22] text-white font-bold text-xs sm:text-sm transition-all duration-200 cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
        >
          <span>View Recipe</span>
          <span className="text-sm">→</span>
        </button>

        {/* More options menu */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className={`p-2.5 rounded-2xl border transition-all cursor-pointer ${
              isDark
                ? "bg-white/5 border-white/10 text-stone-400 hover:text-white"
                : "bg-stone-50 border-stone-200 text-stone-600 hover:text-stone-900"
            }`}
            title="More Options"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {menuOpen && (
            <div
              className={`absolute right-0 bottom-full mb-2 w-52 rounded-2xl border shadow-xl z-30 p-1.5 overflow-hidden animate-in fade-in zoom-in-95 duration-150 ${
                isDark
                  ? "bg-[#1C1611] border-white/10 text-stone-200"
                  : "bg-white border-stone-200 text-stone-800"
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onAddToShoppingList?.(recipe);
                }}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                  isDark ? "hover:bg-white/5" : "hover:bg-stone-50"
                }`}
              >
                <ShoppingCart className="w-3.5 h-3.5 text-[#FF922E]" />
                <span>Add to Shopping List</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onAddToMealPlan?.(recipe);
                }}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                  isDark ? "hover:bg-white/5" : "hover:bg-stone-50"
                }`}
              >
                <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                <span>Plan in Meals</span>
              </button>

              {recipe.isUserCreated && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onEdit?.(recipe);
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                    isDark ? "hover:bg-white/5" : "hover:bg-stone-50"
                  }`}
                >
                  <Pencil className="w-3.5 h-3.5 text-blue-400" />
                  <span>Edit Recipe</span>
                </button>
              )}

              <div className="h-px bg-white/10 my-1" />

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onRemove(recipe);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-rose-500 hover:bg-rose-500/10 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove from Saved</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
