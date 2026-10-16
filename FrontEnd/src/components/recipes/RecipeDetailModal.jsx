import React, { useState } from "react";
import {
  X,
  Heart,
  Clock,
  Flame,
  Users,
  ChefHat,
  Sparkles,
  CheckCircle2,
  Circle,
  Pencil,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { getRecipeImage } from "./recipeAssets";

export default function RecipeDetailModal({
  recipe,
  isOpen,
  onClose,
  isSaved,
  onToggleSave,
  onEdit,
}) {
  const { isDark } = useTheme();
  const [checkedIngredients, setCheckedIngredients] = useState({});

  if (!isOpen || !recipe) return null;

  const toggleIngredient = (id) => {
    setCheckedIngredients((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const recipeImgSrc = getRecipeImage(recipe);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-black/75 backdrop-blur-sm">
      <div
        className={`relative w-full max-w-3xl rounded-3xl overflow-hidden border shadow-2xl my-8 transition-all ${
          isDark
            ? "bg-[#181512] border-white/10 text-[#F8EFE3]"
            : "bg-[#FFF7EC] border-[#EFE6D9] text-[#2D2119]"
        }`}
      >
        {/* ── Hero Image & Floating Controls ── */}
        <div className="relative h-64 sm:h-80 w-full overflow-hidden bg-black/30">
          <img
            src={recipeImgSrc}
            alt={recipe.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/50" />

          {/* Close & Action Buttons */}
          <div className="absolute top-4 inset-x-4 flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="p-2.5 rounded-full bg-black/60 hover:bg-black/80 text-white backdrop-blur-md transition-all cursor-pointer"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              {recipe.isUserCreated && onEdit && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEdit(recipe);
                  }}
                  className="px-3.5 py-2 rounded-full bg-black/60 hover:bg-black/80 text-white backdrop-blur-md text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                  title="Edit Recipe"
                >
                  <Pencil className="w-3.5 h-3.5 text-[#FF9828]" />
                  <span>Edit Recipe</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onToggleSave && onToggleSave(recipe)}
                className="p-2.5 rounded-full bg-black/60 hover:bg-black/80 text-white backdrop-blur-md transition-all cursor-pointer"
                title="Save Recipe"
              >
                <Heart
                  className={`w-5 h-5 ${
                    isSaved ? "text-rose-500 fill-rose-500" : "text-white"
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Category Pill & Title on Banner */}
          <div className="absolute bottom-4 left-4 right-4">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#FF9828] text-white uppercase tracking-wider">
                {recipe.category || "Recipe"}
              </span>
              {recipe.isUserCreated && (
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/90 text-white flex items-center gap-1">
                  <ChefHat className="w-3.5 h-3.5" />
                  My Creation
                </span>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white mt-2 drop-shadow-md">
              {recipe.title}
            </h2>
          </div>
        </div>

        {/* ── Modal Body Content ── */}
        <div className="p-6 sm:p-8 space-y-6 max-h-[calc(85vh-20rem)] overflow-y-auto">
          {/* Description */}
          {recipe.description && (
            <p className="text-sm opacity-80 leading-relaxed">
              {recipe.description}
            </p>
          )}

          {/* Meta Strip */}
          <div
            className={`grid grid-cols-4 gap-2 sm:gap-4 p-4 rounded-2xl border text-center ${
              isDark
                ? "bg-[#1B1917] border-[#282522]"
                : "bg-white border-[#EFE6D9] shadow-sm"
            }`}
          >
            <div>
              <Clock className="w-4 h-4 mx-auto mb-1 text-[#FF9828]" />
              <p className="text-xs sm:text-sm font-bold">
                {recipe.cookTimeMinutes
                  ? `${recipe.cookTimeMinutes} min`
                  : recipe.time || "20 min"}
              </p>
              <p className="text-[10px] opacity-60">Cook Time</p>
            </div>
            <div>
              <Flame className="w-4 h-4 mx-auto mb-1 text-rose-500" />
              <p className="text-xs sm:text-sm font-bold">
                {recipe.calories ? `${recipe.calories} kcal` : "350 kcal"}
              </p>
              <p className="text-[10px] opacity-60">Calories</p>
            </div>
            <div>
              <Users className="w-4 h-4 mx-auto mb-1 text-blue-500" />
              <p className="text-xs sm:text-sm font-bold">{recipe.servings || 2}</p>
              <p className="text-[10px] opacity-60">Servings</p>
            </div>
            <div>
              <ChefHat className="w-4 h-4 mx-auto mb-1 text-emerald-500" />
              <p className="text-xs sm:text-sm font-bold">{recipe.difficulty || "Easy"}</p>
              <p className="text-[10px] opacity-60">Level</p>
            </div>
          </div>

          {/* AI Chef Tip Card */}
          {recipe.aiChefTip && (
            <div
              className={`p-4 rounded-2xl border ${
                isDark
                  ? "bg-[#FF9828]/10 border-[#FF9828]/30 text-[#F8EFE3]"
                  : "bg-amber-50 border-amber-200 text-[#2D2119]"
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#FF9828] mb-1">
                <Sparkles className="w-4 h-4" /> Chef AI Pro Tip
              </div>
              <p className="text-xs opacity-80">{recipe.aiChefTip}</p>
            </div>
          )}

          {/* ── Ingredients Checklist ── */}
          {recipe.ingredients && recipe.ingredients.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-bold">Ingredients Checklist</h3>
                <span className="text-xs opacity-60">
                  {recipe.ingredients.length} items
                </span>
              </div>
              <div
                className={`divide-y rounded-2xl border overflow-hidden ${
                  isDark
                    ? "bg-[#1B1917] border-[#282522] divide-[#282522]"
                    : "bg-white border-[#EFE6D9] divide-[#EFE6D9]"
                }`}
              >
                {recipe.ingredients.map((ing, idx) => {
                  const ingId =
                    typeof ing === "object" && ing !== null
                      ? ing.id || `ing_${idx}`
                      : `ing_${idx}`;
                  const ingName =
                    typeof ing === "object" && ing !== null
                      ? ing.name || ing.title || ""
                      : String(ing);
                  const ingAmount =
                    typeof ing === "object" && ing !== null ? ing.amount || "" : "";
                  const checked = !!checkedIngredients[ingId];

                  return (
                    <div
                      key={ingId}
                      onClick={() => toggleIngredient(ingId)}
                      className={`flex items-center justify-between p-3 text-xs sm:text-sm cursor-pointer transition-colors ${
                        checked ? "opacity-50 line-through" : "hover:bg-[#FF9828]/5"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {checked ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        ) : (
                          <Circle className="w-4 h-4 opacity-40" />
                        )}
                        <span className="font-medium">{ingName}</span>
                      </div>
                      {ingAmount && (
                        <span className="opacity-70 text-xs">{ingAmount}</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── Cooking Instructions ── */}
          {recipe.instructions && recipe.instructions.length > 0 && (
            <div>
              <h3 className="text-base font-bold mb-3">Cooking Instructions</h3>
              <div className="space-y-3">
                {recipe.instructions.map((step, idx) => {
                  const stepNumber =
                    typeof step === "object" && step !== null
                      ? step.stepNumber || idx + 1
                      : idx + 1;
                  const stepInstruction =
                    typeof step === "object" && step !== null
                      ? step.instruction || step.step || step.text || ""
                      : String(step);

                  return (
                    <div
                      key={stepNumber}
                      className={`flex items-start gap-3 p-4 rounded-2xl border ${
                        isDark
                          ? "bg-[#1B1917] border-[#282522]"
                          : "bg-white border-[#EFE6D9] shadow-sm"
                      }`}
                    >
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[#FF9828]/20 text-[#FF9828] font-bold text-xs flex items-center justify-center">
                        {stepNumber}
                      </span>
                      <p className="text-xs sm:text-sm opacity-90 leading-relaxed">
                        {stepInstruction}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
