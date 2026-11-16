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
  Video,
  ExternalLink,
  Globe,
  Tag,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { getRecipeImage } from "./recipeAssets";
import foodLogService from "../../services/foodLogService";
import { toast } from "sonner";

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

  const [isLogging, setIsLogging] = useState(false);

  const handleQuickLog = async () => {
    if (isLogging) return;
    setIsLogging(true);
    try {
      const today = new Date().toISOString().slice(0, 10);
      const servings = Number(recipe.servings) || 1;
      const totalCal =
        Number(recipe.nutritionalInformation?.calories ?? recipe.calories) || 350;
      const totalPro =
        Number(recipe.nutritionalInformation?.protein ?? recipe.protein) || 12;
      const totalCarbs =
        Number(recipe.nutritionalInformation?.carbohydrates ?? recipe.carbs) || 35;
      const totalFat =
        Number(recipe.nutritionalInformation?.fat ?? recipe.fat) || 10;

      // Guess meal category based on current hour:
      const hour = new Date().getHours();
      let mealType = "lunch";
      if (hour < 11) mealType = "breakfast";
      else if (hour >= 11 && hour < 15) mealType = "lunch";
      else if (hour >= 15 && hour < 18) mealType = "snacks";
      else mealType = "dinner";

      const itemData = {
        name: recipe.title || recipe.name || "Recipe",
        brand: "CookVerse Recipe",
        mealType,
        servingSize: `1 serving (of ${servings})`,
        quantity: 1,
        calories: Math.round(totalCal / servings),
        protein: Math.round((totalPro / servings) * 10) / 10,
        carbs: Math.round((totalCarbs / servings) * 10) / 10,
        fat: Math.round((totalFat / servings) * 10) / 10,
        source: recipe.isAI ? "ai_recipe" : "custom_recipe",
        sourceId: String(recipe.id || recipe.recipeId || ""),
        imageUrl: recipe.image || recipe.imageUrl || "",
        healthVerdict: "healthy",
        healthNotes: ["Nutritionally balanced home-cooked dish"],
      };

      await foodLogService.addItem(today, itemData);
      toast.success(`"${itemData.name}" logged to today's ${mealType.toUpperCase()}!`, {
        icon: "🔥",
      });
    } catch (err) {
      toast.error("Could not log to food diary.");
    } finally {
      setIsLogging(false);
    }
  };

  // Instructions format: array of step objects or raw string
  const rawInstructions = recipe.rawInstructions || (typeof recipe.instructions === "string" ? recipe.instructions : "");
  const instructionList = Array.isArray(recipe.instructions)
    ? recipe.instructions
    : rawInstructions
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter((s) => s.length > 5)
        .map((step, idx) => ({
          stepNumber: idx + 1,
          instruction: step.replace(/^\d+[.)]\s*/, ""),
        }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto bg-black/80 backdrop-blur-md transition-opacity">
      <div
        className={`relative w-full max-w-3xl rounded-3xl overflow-hidden border shadow-2xl my-6 transition-all max-h-[92vh] flex flex-col ${
          isDark
            ? "bg-[#141210] border-white/10 text-[#F8EFE3]"
            : "bg-[#FFFDFC] border-[#EFE6D9] text-[#2D2119]"
        }`}
      >
        {/* ── Hero Image & Floating Controls ── */}
        <div className="relative h-60 sm:h-72 w-full overflow-hidden bg-black/30 flex-shrink-0">
          <img
            src={recipeImgSrc}
            alt={recipe.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/50" />

          {/* Close & Action Buttons */}
          <div className="absolute top-4 inset-x-4 flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="p-2.5 rounded-full bg-black/60 hover:bg-black/80 text-white backdrop-blur-md transition-all cursor-pointer shadow-md"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleQuickLog}
                disabled={isLogging}
                className="px-3.5 py-2 rounded-full bg-[#FF922E] hover:bg-[#FF7A1A] text-black font-extrabold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-md disabled:opacity-50"
                title="Log to today's Food Diary"
              >
                <Flame className="w-3.5 h-3.5" />
                <span>{isLogging ? "Logged!" : "Log to Diary"}</span>
              </button>

              {recipe.isUserCreated && onEdit && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEdit(recipe);
                  }}
                  className="px-3.5 py-2 rounded-full bg-black/60 hover:bg-black/80 text-white backdrop-blur-md text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
                  title="Edit Recipe"
                >
                  <Pencil className="w-3.5 h-3.5 text-[#FF9828]" />
                  <span>Edit Recipe</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onToggleSave && onToggleSave(recipe)}
                className={`p-2.5 rounded-full bg-black/60 hover:bg-black/80 text-white backdrop-blur-md transition-all cursor-pointer shadow-md ${
                  isSaved ? "text-rose-500" : ""
                }`}
                title={isSaved ? "Remove from Favorites" : "Save Recipe"}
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
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#FF9828] text-white uppercase tracking-wider shadow">
                {recipe.category || "Recipe"}
              </span>

              {recipe.cuisine && (
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-white/20 backdrop-blur-md text-white flex items-center gap-1">
                  <Globe className="w-3 h-3 text-[#FF9828]" />
                  {recipe.cuisine}
                </span>
              )}

              {recipe.dietaryLabel && (
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-bold border backdrop-blur-md ${
                    recipe.dietaryLabel === "Vegan" || recipe.dietaryLabel === "Vegetarian"
                      ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                      : "bg-amber-500/20 text-amber-300 border-amber-500/40"
                  }`}
                >
                  ✓ {recipe.dietaryLabel}
                </span>
              )}

              {recipe.isUserCreated ? (
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500 text-white flex items-center gap-1 shadow">
                  <ChefHat className="w-3.5 h-3.5" />
                  My Creation
                </span>
              ) : recipe.provider === "TheMealDB" ? (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-black/40 backdrop-blur-md text-white/80 border border-white/10">
                  TheMealDB
                </span>
              ) : null}
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-white drop-shadow-md">
              {recipe.title}
            </h2>
          </div>
        </div>

        {/* ── Modal Body Content (Scrollable) ── */}
        <div className="p-6 sm:p-8 space-y-6 overflow-y-auto flex-1">
          {/* Description */}
          {recipe.description && (
            <p className="text-xs sm:text-sm opacity-80 leading-relaxed">
              {recipe.description}
            </p>
          )}

          {/* Meta Strip */}
          <div
            className={`grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4 p-4 rounded-2xl border text-center ${
              isDark
                ? "bg-[#1B1917] border-white/10"
                : "bg-white border-[#EFE6D9] shadow-sm"
            }`}
          >
            <div>
              <Clock className="w-4 h-4 mx-auto mb-1 text-[#FF9828]" />
              <p className="text-xs sm:text-sm font-bold">
                {recipe.time || (recipe.cookTimeMinutes ? `${recipe.cookTimeMinutes} mins` : "20-30 mins")}
              </p>
              <p className="text-[10px] opacity-60">Estimated Time</p>
            </div>

            {recipe.calories ? (
              <div>
                <Flame className="w-4 h-4 mx-auto mb-1 text-rose-500" />
                <p className="text-xs sm:text-sm font-bold">{recipe.calories} kcal</p>
                <p className="text-[10px] opacity-60">Calories</p>
              </div>
            ) : (
              <div>
                <Globe className="w-4 h-4 mx-auto mb-1 text-blue-400" />
                <p className="text-xs sm:text-sm font-bold">{recipe.area || recipe.cuisine || "Global"}</p>
                <p className="text-[10px] opacity-60">Origin / Area</p>
              </div>
            )}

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

          {/* AI Chef Tip Card (if present) */}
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
                <h3 className="text-sm sm:text-base font-bold flex items-center gap-2">
                  <span>Ingredients Checklist</span>
                  <span className="text-[11px] font-normal px-2 py-0.5 rounded-full bg-orange-500/10 text-[#FF9828]">
                    {recipe.ingredients.length} items
                  </span>
                </h3>
                <span className="text-[11px] opacity-60">Click item to check off</span>
              </div>

              <div
                className={`divide-y rounded-2xl border overflow-hidden ${
                  isDark
                    ? "bg-[#1B1917] border-white/10 divide-white/10"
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
                        checked ? "opacity-45 line-through" : "hover:bg-[#FF9828]/5"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {checked ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 opacity-40 flex-shrink-0" />
                        )}
                        <span className="font-medium capitalize">{ingName}</span>
                      </div>
                      {ingAmount && (
                        <span className="opacity-75 text-xs font-semibold px-2 py-0.5 rounded-md bg-white/5">
                          {ingAmount}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── Cooking Instructions ── */}
          {instructionList && instructionList.length > 0 && (
            <div>
              <h3 className="text-sm sm:text-base font-bold mb-3">Cooking Instructions</h3>
              <div className="space-y-3">
                {instructionList.map((step, idx) => {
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
                          ? "bg-[#1B1917] border-white/10"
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

          {/* ── External Links (YouTube, Source) ── */}
          {(recipe.youtubeUrl || recipe.sourceUrl) && (
            <div className="pt-2 flex flex-wrap items-center gap-3">
              {recipe.youtubeUrl && (
                <a
                  href={recipe.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 bg-red-600/90 hover:bg-red-600 text-white shadow-md shadow-red-500/20 transition-all cursor-pointer"
                >
                  <Video className="w-4 h-4" />
                  Watch Video on YouTube
                </a>
              )}
              {recipe.sourceUrl && (
                <a
                  href={recipe.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`px-4 py-2.5 rounded-2xl text-xs font-semibold flex items-center gap-2 border transition-all cursor-pointer ${
                    isDark
                      ? "bg-white/5 border-white/10 hover:bg-white/10 text-white"
                      : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700"
                  }`}
                >
                  <ExternalLink className="w-3.5 h-3.5 text-[#FF9828]" />
                  Original Source Link
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
