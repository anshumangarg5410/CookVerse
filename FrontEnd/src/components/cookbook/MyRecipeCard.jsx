import React, { useState, useRef, useEffect } from "react";
import {
  Clock,
  Heart,
  Flame,
  Utensils,
  BarChart2,
  MoreHorizontal,
  Pencil,
  Trash2,
  FolderPlus,
  ExternalLink,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { getRecipeImage } from "../recipes/recipeAssets";

export default function MyRecipeCard({
  recipe,
  onView,
  onEdit,
  onDelete,
  onToggleFavorite,
  onAssignCollection,
  isFavorite,
  viewMode = "grid",
  collections = [],
}) {
  const { isDark } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [collectionSubmenuOpen, setCollectionSubmenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
        setCollectionSubmenuOpen(false);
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
  const timeLabel = recipe.cookTime || recipe.time || `${recipe.cookTimeMinutes || 20} mins`;
  const caloriesLabel = recipe.calories ? `${recipe.calories} kcal` : "320 kcal";
  const proteinLabel = recipe.protein ? `${recipe.protein}g protein` : "14g protein";

  const tags =
    recipe.dietaryTags && recipe.dietaryTags.length > 0
      ? recipe.dietaryTags
      : recipe.tags && recipe.tags.length > 0
      ? recipe.tags.slice(0, 2)
      : ["Vegetarian", "Homemade"];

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
        <div className="relative w-full sm:w-48 h-40 rounded-2xl overflow-hidden shrink-0 bg-stone-100 dark:bg-black/40">
          <img
            src={imageSrc}
            alt={recipe.title || "Dish"}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
          <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[11px] font-semibold flex items-center gap-1">
            <Clock className="w-3 h-3 text-[#FF922E]" />
            <span>{timeLabel}</span>
          </div>
        </div>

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
            {recipe.collection && recipe.collection !== "Uncategorized" && (
              <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-stone-100 dark:bg-white/10 text-stone-600 dark:text-stone-300">
                📁 {recipe.collection}
              </span>
            )}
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
            {recipe.description || "A delicious homemade recipe."}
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

        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
          <button
            type="button"
            onClick={() => onToggleFavorite(recipe)}
            className={`p-3 rounded-2xl border transition-all cursor-pointer ${
              isFavorite
                ? "bg-rose-500/15 border-rose-500 text-rose-500"
                : isDark
                ? "bg-white/5 border-white/10 text-stone-400 hover:text-white"
                : "bg-stone-50 border-stone-200 text-stone-600 hover:text-stone-900"
            }`}
            title={isFavorite ? "Favorite" : "Add to Favorites"}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? "fill-rose-500" : ""}`} />
          </button>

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

  // ── Grid View Mode (4-Columns matching reference design) ──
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
            alt={recipe.title || "Recipe dish"}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />

          {/* Cooking Time Badge (Floating top-left) */}
          <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/90 dark:bg-black/75 backdrop-blur-md shadow-xs border border-white/20 text-stone-800 dark:text-stone-200 text-xs font-semibold flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#FF922E]" />
            <span>{timeLabel}</span>
          </div>

          {/* Favorite Heart Button (Floating top-right) */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(recipe);
            }}
            className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-all cursor-pointer shadow-xs border ${
              isFavorite
                ? "bg-rose-500 text-white border-rose-500 scale-105"
                : "bg-white/80 dark:bg-black/60 text-stone-600 dark:text-stone-300 border-white/20 hover:scale-110"
            }`}
            title={isFavorite ? "Favorite Recipe" : "Add to Favorites"}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? "fill-white" : ""}`} />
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
            {recipe.collection && recipe.collection !== "Uncategorized" && (
              <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-stone-100 dark:bg-white/10 text-stone-600 dark:text-stone-300">
                📁 {recipe.collection}
              </span>
            )}
          </div>

          {/* Description */}
          <p
            className={`text-xs leading-relaxed line-clamp-2 min-h-[2rem] ${
              isDark ? "text-stone-400" : "text-stone-500"
            }`}
          >
            {recipe.description || "A delicious homemade recipe."}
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
      <div className="p-4 sm:p-5 pt-0 flex items-center gap-2 relative">
        {/* Primary View Recipe Button */}
        <button
          type="button"
          onClick={() => onView(recipe)}
          className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-2xl bg-[#FF922E] hover:bg-[#E67E22] text-white font-bold text-xs sm:text-sm transition-all duration-200 cursor-pointer shadow-xs hover:shadow-[0_4px_14px_rgba(255,146,46,0.35)] active:scale-[0.98]"
        >
          <span>View Recipe</span>
          <span className="text-base leading-none">→</span>
        </button>

        {/* Three-Dot Secondary Action Menu */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className={`p-2.5 rounded-2xl border transition-all cursor-pointer ${
              menuOpen
                ? "bg-[#FF922E] text-white border-[#FF922E]"
                : isDark
                ? "bg-white/5 hover:bg-white/10 border-white/10 text-stone-400 hover:text-white"
                : "bg-stone-50 hover:bg-stone-100 border-stone-200 text-stone-600 hover:text-stone-900"
            }`}
            title="Recipe options"
            aria-label="Recipe actions"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {/* Dropdown Menu */}
          {menuOpen && (
            <div
              className={`absolute right-0 bottom-full mb-2 w-48 rounded-2xl border shadow-xl z-30 p-1.5 transition-all ${
                isDark
                  ? "bg-[#1C1610] border-white/15 text-[#FFF8EF]"
                  : "bg-white border-stone-200 text-stone-900 shadow-xl"
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onEdit(recipe);
                }}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors ${
                  isDark ? "hover:bg-white/10" : "hover:bg-orange-50"
                }`}
              >
                <Pencil className="w-3.5 h-3.5 text-[#FF922E]" />
                <span>Edit Recipe</span>
              </button>

              <button
                type="button"
                onClick={() => setCollectionSubmenuOpen(!collectionSubmenuOpen)}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
                  isDark ? "hover:bg-white/10" : "hover:bg-orange-50"
                }`}
              >
                <span className="flex items-center gap-2">
                  <FolderPlus className="w-3.5 h-3.5 text-amber-500" />
                  <span>Set Collection</span>
                </span>
                <span className="text-[10px] text-stone-400">›</span>
              </button>

              {/* Submenu for Collections */}
              {collectionSubmenuOpen && (
                <div
                  className={`mt-1 p-1 rounded-xl border max-h-36 overflow-y-auto ${
                    isDark ? "bg-[#140F0A] border-white/10" : "bg-stone-50 border-stone-200"
                  }`}
                >
                  {collections.map((col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => {
                        onAssignCollection(recipe, col);
                        setMenuOpen(false);
                      }}
                      className={`w-full text-left px-2.5 py-1 rounded-lg text-[11px] truncate transition-colors ${
                        recipe.collection === col
                          ? "bg-[#FF922E] text-white font-bold"
                          : isDark
                          ? "hover:bg-white/10 text-stone-300"
                          : "hover:bg-orange-100 text-stone-700"
                      }`}
                    >
                      {col}
                    </button>
                  ))}
                </div>
              )}

              {recipe.sourceUrl && (
                <a
                  href={recipe.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors ${
                    isDark ? "hover:bg-white/10" : "hover:bg-orange-50"
                  }`}
                >
                  <ExternalLink className="w-3.5 h-3.5 text-sky-400" />
                  <span>Original Source</span>
                </a>
              )}

              <div className="my-1 border-t border-stone-200/60 dark:border-white/10" />

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onDelete(recipe);
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 text-rose-500 hover:bg-rose-500/10 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Recipe</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
