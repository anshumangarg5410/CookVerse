import React, { useState, useEffect } from "react";
import {
  Soup,
  Search,
  Sparkles,
  Plus,
  X,
  Loader2,
  Check,
  PackageCheck,
  Edit3,
  Clock,
  Users,
  Flame,
  Utensils,
  Bookmark,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  ShieldCheck,
  AlertCircle,
  ShoppingBag,
  Info,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

// Ingredient Emoji mapping for visual delight
const INGREDIENT_EMOJIS = {
  tomato: "🍅",
  onion: "🧅",
  garlic: "🧄",
  paneer: "🧀",
  capsicum: "🫑",
  bellpepper: "🫑",
  oats: "🥣",
  ginger: "🫚",
  potato: "🥔",
  potatoes: "🥔",
  spinach: "🥬",
  carrot: "🥕",
  carrots: "🥕",
  mushroom: "🍄",
  mushrooms: "🍄",
  egg: "🥚",
  eggs: "🥚",
  cheese: "🧀",
  rice: "🍚",
  pasta: "🍝",
  basil: "🌿",
  coriander: "🌿",
  cilantro: "🌿",
  chili: "🌶️",
  chillies: "🌶️",
  lemon: "🍋",
  broccoli: "🥦",
  avocado: "🥑",
  bread: "🍞",
  chicken: "🍗",
  tofu: "🧊",
  corn: "🌽",
  peas: "🫛",
  lentils: "🍲",
  dal: "🍲",
  chickpeas: "🧆",
  beans: "🫘",
};

export function getIngredientEmoji(name = "") {
  const clean = name.toLowerCase().replace(/[^a-z]/g, "");
  return INGREDIENT_EMOJIS[clean] || "🥗";
}

const COMMON_STAPLES = [
  "Tomato",
  "Onion",
  "Garlic",
  "Paneer",
  "Capsicum",
  "Oats",
  "Ginger",
  "Potato",
  "Spinach",
  "Carrot",
  "Mushrooms",
  "Eggs",
  "Cheese",
  "Rice",
  "Pasta",
  "Coriander",
  "Lemon",
  "Broccoli",
];

const DIETARY_OPTIONS = [
  "Vegetarian",
  "Vegan",
  "High-Protein",
  "Gluten-Free",
  "Lower-Calorie",
  "Indian Cuisine",
];

const MEAL_TYPES = ["Any", "Breakfast", "Lunch", "Dinner", "Snacks", "Dessert"];
const COOKING_TIMES = [15, 25, 35, 45, 60];
const SERVING_OPTIONS = [1, 2, 4, 6];

export default function AiRecipeGeneratorCard({
  selectedIngredients = [],
  onAddIngredient,
  onRemoveIngredient,
  onGenerate,
  isGenerating = false,
  userInventory = [],
  userDefaultDiet = "",
  generatedRecipe = null,
  onSaveRecipe,
  onRegenerate,
  isSaving = false,
  isRecipeSaved = false,
  insufficientGuidance = null,
  onClearGuidance,
}) {
  const { isDark } = useTheme();
  const [mode, setMode] = useState("my_ingredients"); // 'my_ingredients' | 'custom'
  const [ingredientMode, setIngredientMode] = useState("strict"); // 'strict' | 'allow_additional'
  const [inputValue, setInputValue] = useState("");
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Preference form state
  const [dietaryPreference, setDietaryPreference] = useState(userDefaultDiet || "");
  const [mealType, setMealType] = useState("Dinner");
  const [cookingTime, setCookingTime] = useState(25);
  const [servings, setServings] = useState(2);
  const [customInstructions, setCustomInstructions] = useState("");

  useEffect(() => {
    if (userDefaultDiet && !dietaryPreference) {
      setDietaryPreference(userDefaultDiet);
    }
  }, [userDefaultDiet]);

  const handleInputSubmit = (e) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onAddIngredient(inputValue.trim());
      setInputValue("");
      if (onClearGuidance) onClearGuidance();
    }
  };

  const handleTriggerGenerate = () => {
    if (onGenerate) {
      onGenerate({
        ingredients: selectedIngredients,
        ingredientMode,
        dietaryPreference,
        mealType: mealType === "Any" ? "" : mealType,
        cookingTime,
        servings,
        customInstructions,
      });
    }
  };

  // Filtered available items from user's inventory
  const filteredInventory = userInventory.filter(
    (item) =>
      item.name &&
      item.name.toLowerCase().includes(inputValue.toLowerCase()) &&
      !selectedIngredients.some(
        (sel) => sel.toLowerCase() === item.name.toLowerCase()
      )
  );

  const canGenerate =
    selectedIngredients.length > 0 || customInstructions.trim().length > 0;

  return (
    <div
      className={`relative w-full rounded-3xl p-5 sm:p-7 transition-all duration-300 border shadow-sm ${
        isDark
          ? "bg-[#18130E] border-white/10 shadow-[0_4px_24px_rgba(0,0,0,0.25)]"
          : "bg-white border-stone-200/90 shadow-[0_4px_20px_rgba(0,0,0,0.03)]"
      }`}
    >
      {/* ── Top Header Row: Icon, Title & Mode Switchers ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-stone-200/60 dark:border-white/10">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#FF922E]/15 border border-[#FF922E]/30 flex items-center justify-center shrink-0 text-[#FF922E]">
            <Soup className="w-6 h-6" />
          </div>
          <div>
            <h2
              className={`text-lg sm:text-xl font-bold ${
                isDark ? "text-[#FFF8EF]" : "text-stone-900"
              }`}
            >
              Generate Recipe with AI
            </h2>
            <p
              className={`text-xs sm:text-sm mt-0.5 ${
                isDark ? "text-stone-400" : "text-stone-500"
              }`}
            >
              Specify your ingredients, dietary constraints, and time limit. Our AI will craft a custom recipe for you!
            </p>
          </div>
        </div>

        {/* Mode Switcher Pills */}
        <div
          className={`inline-flex items-center p-1 rounded-2xl border shrink-0 self-start md:self-auto ${
            isDark ? "bg-[#100D08] border-white/10" : "bg-stone-100/80 border-stone-200"
          }`}
        >
          <button
            type="button"
            onClick={() => setMode("my_ingredients")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              mode === "my_ingredients"
                ? "bg-[#FF922E] text-white shadow-xs"
                : isDark
                ? "text-stone-400 hover:text-white"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            <PackageCheck className="w-4 h-4" />
            <span>From My Ingredients</span>
          </button>

          <button
            type="button"
            onClick={() => setMode("custom")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              mode === "custom"
                ? "bg-[#FF922E] text-white shadow-xs"
                : isDark
                ? "text-stone-400 hover:text-white"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            <Edit3 className="w-4 h-4" />
            <span>Custom Ingredients</span>
          </button>
        </div>
      </div>

      {/* ── Middle Controls: Search/Input Bar + Quick Action ── */}
      <div className="pt-5 pb-3">
        <form
          onSubmit={handleInputSubmit}
          className="flex flex-col sm:flex-row items-stretch gap-3"
        >
          <div
            className={`flex-1 flex items-center gap-3 px-4 py-2.5 rounded-2xl border transition-all ${
              isDark
                ? "bg-[#100D08] border-white/10 text-[#FFF8EF] focus-within:border-[#FF922E]/60 focus-within:shadow-[0_0_15px_rgba(255,146,46,0.15)]"
                : "bg-stone-50 border-stone-200 text-stone-900 focus-within:border-[#FF922E]/60 focus-within:bg-white shadow-2xs"
            }`}
          >
            <Search className="w-4 h-4 text-stone-400 shrink-0" />
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={
                mode === "my_ingredients"
                  ? "Search available ingredients (e.g. Paneer, Tomato, Onion)..."
                  : "Type custom ingredient and press Enter..."
              }
              className="bg-transparent border-none outline-none text-xs sm:text-sm w-full placeholder-stone-400 text-inherit"
            />
            {inputValue && (
              <button
                type="button"
                onClick={() => setInputValue("")}
                className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-200"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {mode === "custom" && inputValue.trim() && (
            <button
              type="submit"
              className="px-4 py-2.5 rounded-2xl bg-stone-200 dark:bg-white/10 hover:bg-stone-300 dark:hover:bg-white/20 font-semibold text-xs sm:text-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          )}

          {/* Prominent Generate Button */}
          <button
            type="button"
            id="generate-recipe-btn"
            onClick={handleTriggerGenerate}
            disabled={isGenerating || !canGenerate}
            className={`flex items-center justify-center gap-2 px-6 py-3 rounded-2xl font-bold text-xs sm:text-sm transition-all duration-200 cursor-pointer shadow-md shrink-0 ${
              isGenerating || !canGenerate
                ? "bg-[#FF922E]/50 text-white/80 cursor-not-allowed"
                : "bg-[#FF922E] hover:bg-[#E67E22] text-white hover:shadow-[0_4px_16px_rgba(255,146,46,0.35)] active:scale-[0.98]"
            }`}
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Crafting Recipe...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate Recipe</span>
                <span className="text-base leading-none">→</span>
              </>
            )}
          </button>
        </form>

        {/* Autocomplete dropdown for pantry */}
        {mode === "my_ingredients" && inputValue.trim() && (
          <div
            className={`mt-2 p-2 rounded-2xl border max-h-48 overflow-y-auto space-y-1 ${
              isDark ? "bg-[#100D08] border-white/10" : "bg-white border-stone-200 shadow-md"
            }`}
          >
            {filteredInventory.length > 0 ? (
              filteredInventory.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    onAddIngredient(item.name);
                    setInputValue("");
                  }}
                  className={`w-full text-left px-3 py-1.5 rounded-xl text-xs sm:text-sm flex items-center justify-between transition-colors ${
                    isDark
                      ? "hover:bg-white/10 text-stone-200"
                      : "hover:bg-orange-50 text-stone-800"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span>{getIngredientEmoji(item.name)}</span>
                    <span className="font-medium">{item.name}</span>
                  </span>
                  {item.quantity && (
                    <span className="text-xs text-stone-400">
                      {item.quantity}
                    </span>
                  )}
                </button>
              ))
            ) : (
              <div className="p-3 text-center text-xs text-stone-400">
                No matching item in pantry.{" "}
                <button
                  type="button"
                  onClick={() => {
                    onAddIngredient(inputValue.trim());
                    setInputValue("");
                  }}
                  className="text-[#FF922E] font-semibold underline ml-1 cursor-pointer"
                >
                  Add "{inputValue.trim()}" as custom ingredient?
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Active Ingredients Chips ── */}
      <div className="flex flex-wrap items-center gap-2 pt-1 pb-3">
        {selectedIngredients.length === 0 && (
          <span className="text-xs text-stone-400 dark:text-stone-500 italic">
            No ingredients added yet. Add items above or pick from quick staples:
          </span>
        )}
        {selectedIngredients.map((ing) => (
          <span
            key={ing}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all ${
              isDark
                ? "bg-[#251D16] text-[#FFF8EF] border border-[#FF922E]/30"
                : "bg-[#FFF6EF] text-stone-800 border border-[#FED7AA]"
            }`}
          >
            <span>{getIngredientEmoji(ing)}</span>
            <span>{ing}</span>
            <button
              type="button"
              onClick={() => onRemoveIngredient(ing)}
              className="text-stone-400 hover:text-rose-500 transition-colors ml-0.5 cursor-pointer"
              aria-label={`Remove ${ing}`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </span>
        ))}

        {/* "+ Add More" Popover */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsPickerOpen(!isPickerOpen)}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all border cursor-pointer ${
              isPickerOpen
                ? "bg-[#FF922E] text-white border-[#FF922E]"
                : isDark
                ? "bg-white/5 hover:bg-white/10 text-stone-300 border-white/10"
                : "bg-stone-100 hover:bg-stone-200/80 text-stone-700 border-stone-200"
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add More Staples</span>
          </button>

          {isPickerOpen && (
            <div
              className={`absolute left-0 bottom-full mb-2 w-72 sm:w-80 p-3.5 rounded-2xl border shadow-xl z-30 transition-all ${
                isDark
                  ? "bg-[#1C1610] border-white/15 text-[#FFF8EF]"
                  : "bg-white border-stone-200 text-stone-900 shadow-xl"
              }`}
            >
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-stone-200/60 dark:border-white/10">
                <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">
                  Quick Staples
                </span>
                <button
                  type="button"
                  onClick={() => setIsPickerOpen(false)}
                  className="text-stone-400 hover:text-stone-200 text-xs cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto p-0.5">
                {COMMON_STAPLES.map((staple) => {
                  const isSelected = selectedIngredients.some(
                    (s) => s.toLowerCase() === staple.toLowerCase()
                  );
                  return (
                    <button
                      key={staple}
                      type="button"
                      onClick={() => {
                        if (isSelected) {
                          onRemoveIngredient(staple);
                        } else {
                          onAddIngredient(staple);
                        }
                      }}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
                        isSelected
                          ? "bg-[#FF922E] text-white"
                          : isDark
                          ? "bg-white/10 hover:bg-white/15 text-stone-300"
                          : "bg-stone-100 hover:bg-stone-200 text-stone-700"
                      }`}
                    >
                      <span>{getIngredientEmoji(staple)}</span>
                      <span>{staple}</span>
                      {isSelected && <Check className="w-3 h-3 ml-0.5" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Ingredient Usage Preference ── */}
      <div
        className={`my-3 p-3.5 rounded-2xl border transition-all ${
          isDark
            ? "bg-[#140F0A] border-white/10"
            : "bg-stone-50/90 border-stone-200"
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-stone-800 dark:text-stone-200">
                Ingredient usage:
              </span>
              {ingredientMode === "strict" ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                  <ShieldCheck className="w-3 h-3" />
                  Strict: Exclusively Selected Ingredients
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FF922E]/15 text-[#FF922E] border border-[#FF922E]/30">
                  <Sparkles className="w-3 h-3" />
                  Flexible: Additional Items Allowed
                </span>
              )}
            </div>
            <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-relaxed">
              {ingredientMode === "strict"
                ? "The AI will exclusively use your selected ingredients. No unselected items, spices, oils, flour, eggs, or dairy will be added."
                : "The AI may suggest complementary ingredients to complete the recipe, clearly separated from what you already have."}
            </p>
          </div>

          {/* Toggle Pills */}
          <div
            className={`inline-flex items-center p-1 rounded-xl border shrink-0 self-start sm:self-auto ${
              isDark
                ? "bg-[#0D0A08] border-white/10"
                : "bg-white border-stone-200 shadow-2xs"
            }`}
          >
            <button
              type="button"
              onClick={() => {
                setIngredientMode("strict");
                if (onClearGuidance) onClearGuidance();
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                ingredientMode === "strict"
                  ? "bg-[#FF922E] text-white shadow-xs"
                  : isDark
                  ? "text-stone-400 hover:text-white"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              <span>Use only my selected ingredients</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIngredientMode("allow_additional");
                if (onClearGuidance) onClearGuidance();
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                ingredientMode === "allow_additional"
                  ? "bg-[#FF922E] text-white shadow-xs"
                  : isDark
                  ? "text-stone-400 hover:text-white"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Allow additional ingredients</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── Insufficient Ingredients Guidance Notice ── */}
      {insufficientGuidance && !generatedRecipe && (
        <div className="my-4 p-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 text-stone-800 dark:text-stone-200 transition-all">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
              <AlertCircle className="w-4 h-4" />
            </div>
            <div className="flex-1 space-y-2">
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-amber-700 dark:text-amber-300">
                  More Ingredients Needed for a Practical Recipe
                </h4>
                <p className="text-xs mt-1 text-stone-600 dark:text-stone-300 leading-relaxed">
                  {insufficientGuidance.reason}
                </p>
              </div>

              {insufficientGuidance.suggestedIngredients?.length > 0 && (
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 block mb-1.5">
                    Tap to add suggested ingredient:
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {insufficientGuidance.suggestedIngredients.map((item, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          onAddIngredient(item);
                          if (onClearGuidance) onClearGuidance();
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 hover:bg-amber-500/30 text-amber-700 dark:text-amber-300 border border-amber-500/30 transition-all cursor-pointer active:scale-95"
                      >
                        <Plus className="w-3 h-3" />
                        <span>{item}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-1 flex items-center gap-3 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    setIngredientMode("allow_additional");
                    if (onClearGuidance) onClearGuidance();
                    if (onGenerate) {
                      onGenerate({
                        ingredients: selectedIngredients,
                        ingredientMode: "allow_additional",
                        dietaryPreference,
                        mealType: mealType === "Any" ? "" : mealType,
                        cookingTime,
                        servings,
                        customInstructions,
                      });
                    }
                  }}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FF922E] hover:bg-[#E67E22] text-white text-xs font-bold shadow-xs transition-all cursor-pointer active:scale-98"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Allow Additional Ingredients & Generate</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Dietary Preferences & Recipe Settings (Expandable Drawer) ── */}
      <div className="pt-2 border-t border-stone-200/60 dark:border-white/10">
        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className={`flex items-center justify-between w-full py-2 text-xs font-bold transition-colors cursor-pointer ${
            isDark ? "text-stone-300 hover:text-white" : "text-stone-700 hover:text-stone-900"
          }`}
        >
          <span className="flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#FF922E]" />
            <span>Recipe Preferences & Custom Instructions</span>
            {dietaryPreference && (
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-[#FF922E]/15 text-[#FF922E] border border-[#FF922E]/30 font-semibold">
                {dietaryPreference}
              </span>
            )}
          </span>
          {showAdvanced ? (
            <ChevronUp className="w-4 h-4 text-stone-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-stone-400" />
          )}
        </button>

        {showAdvanced && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-3 pb-2 text-xs">
            {/* Dietary Preference */}
            <div>
              <label className="block font-bold mb-1.5 text-stone-500 dark:text-stone-400">
                Dietary Preference
              </label>
              <select
                value={dietaryPreference}
                onChange={(e) => setDietaryPreference(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl border text-xs font-medium outline-none cursor-pointer ${
                  isDark
                    ? "bg-[#100D08] border-white/10 text-stone-200"
                    : "bg-stone-50 border-stone-200 text-stone-800"
                }`}
              >
                <option value="">None / Any</option>
                {DIETARY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            {/* Meal Type */}
            <div>
              <label className="block font-bold mb-1.5 text-stone-500 dark:text-stone-400">
                Meal Type
              </label>
              <select
                value={mealType}
                onChange={(e) => setMealType(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl border text-xs font-medium outline-none cursor-pointer ${
                  isDark
                    ? "bg-[#100D08] border-white/10 text-stone-200"
                    : "bg-stone-50 border-stone-200 text-stone-800"
                }`}
              >
                {MEAL_TYPES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            {/* Max Cooking Time */}
            <div>
              <label className="block font-bold mb-1.5 text-stone-500 dark:text-stone-400">
                Max Cooking Time
              </label>
              <select
                value={cookingTime}
                onChange={(e) => setCookingTime(Number(e.target.value))}
                className={`w-full px-3 py-2 rounded-xl border text-xs font-medium outline-none cursor-pointer ${
                  isDark
                    ? "bg-[#100D08] border-white/10 text-stone-200"
                    : "bg-stone-50 border-stone-200 text-stone-800"
                }`}
              >
                {COOKING_TIMES.map((mins) => (
                  <option key={mins} value={mins}>
                    Under {mins} minutes
                  </option>
                ))}
              </select>
            </div>

            {/* Servings */}
            <div>
              <label className="block font-bold mb-1.5 text-stone-500 dark:text-stone-400">
                Servings
              </label>
              <select
                value={servings}
                onChange={(e) => setServings(Number(e.target.value))}
                className={`w-full px-3 py-2 rounded-xl border text-xs font-medium outline-none cursor-pointer ${
                  isDark
                    ? "bg-[#100D08] border-white/10 text-stone-200"
                    : "bg-stone-50 border-stone-200 text-stone-800"
                }`}
              >
                {SERVING_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s} {s === 1 ? "Person" : "People"}
                  </option>
                ))}
              </select>
            </div>

            {/* Additional instructions */}
            <div className="sm:col-span-2 lg:col-span-4 mt-1">
              <label className="block font-bold mb-1.5 text-stone-500 dark:text-stone-400">
                Special Instructions / Custom Prompt (Optional)
              </label>
              <input
                type="text"
                value={customInstructions}
                onChange={(e) => setCustomInstructions(e.target.value)}
                placeholder="e.g. Indian-style, high-protein, use minimal oil, extra spicy..."
                className={`w-full px-3.5 py-2 rounded-xl border text-xs font-medium outline-none ${
                  isDark
                    ? "bg-[#100D08] border-white/10 text-stone-200"
                    : "bg-stone-50 border-stone-200 text-stone-800"
                }`}
              />
            </div>
          </div>
        )}
      </div>

      {/* ── Generated Recipe Preview (Shown immediately when recipe is crafted) ── */}
      {generatedRecipe && (
        <div
          id="ai-recipe-preview-card"
          className={`mt-6 p-5 sm:p-7 rounded-3xl border transition-all duration-300 ${
            isDark
              ? "bg-[#1D1711] border-[#FF922E]/30 shadow-[0_4px_30px_rgba(255,146,46,0.12)]"
              : "bg-[#FFF9F3] border-[#FFD9B3] shadow-[0_4px_24px_rgba(255,146,46,0.12)]"
          }`}
        >
          {/* Preview Header Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-200/60 dark:border-white/10">
            <div>
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FF922E] text-white">
                  Freshly Generated Preview
                </span>
                {generatedRecipe.dietaryTags?.map((tag, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FF922E]/15 text-[#FF922E] border border-[#FF922E]/30"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <h3
                className={`text-xl sm:text-2xl font-extrabold ${
                  isDark ? "text-[#FFF8EF]" : "text-stone-900"
                }`}
              >
                {generatedRecipe.title}
              </h3>
              <p
                className={`text-xs sm:text-sm mt-1 leading-relaxed ${
                  isDark ? "text-stone-300" : "text-stone-600"
                }`}
              >
                {generatedRecipe.description}
              </p>
            </div>

            {/* Action buttons: Save & Regenerate */}
            <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-auto">
              <button
                type="button"
                onClick={onRegenerate}
                disabled={isGenerating}
                className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                  isDark
                    ? "bg-white/5 border-white/10 text-stone-300 hover:text-white hover:bg-white/10"
                    : "bg-white border-stone-200 text-stone-700 hover:bg-stone-50"
                }`}
                title="Regenerate with same preferences"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? "animate-spin" : ""}`} />
                <span>Regenerate</span>
              </button>

              <button
                type="button"
                id="save-recipe-preview-btn"
                onClick={() => onSaveRecipe && onSaveRecipe(generatedRecipe)}
                disabled={isSaving || isRecipeSaved}
                className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer shadow-sm ${
                  isRecipeSaved
                    ? "bg-emerald-600 text-white cursor-default"
                    : "bg-[#FF922E] hover:bg-[#E67E22] text-white hover:shadow-md"
                }`}
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : isRecipeSaved ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Saved to My Recipes</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>Save Recipe</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Key Metrics Chips */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 my-4">
            <div
              className={`p-3 rounded-2xl border text-center ${
                isDark ? "bg-[#140F0A] border-white/10" : "bg-white border-stone-200/80"
              }`}
            >
              <Clock className="w-4 h-4 mx-auto mb-1 text-[#FF922E]" />
              <div className="text-[10px] font-bold text-stone-400 uppercase">Prep Time</div>
              <div className="text-sm font-bold mt-0.5">
                {generatedRecipe.preparationTimeMinutes || 10} mins
              </div>
            </div>

            <div
              className={`p-3 rounded-2xl border text-center ${
                isDark ? "bg-[#140F0A] border-white/10" : "bg-white border-stone-200/80"
              }`}
            >
              <Clock className="w-4 h-4 mx-auto mb-1 text-[#FF922E]" />
              <div className="text-[10px] font-bold text-stone-400 uppercase">Cook Time</div>
              <div className="text-sm font-bold mt-0.5">
                {generatedRecipe.cookingTimeMinutes || 15} mins
              </div>
            </div>

            <div
              className={`p-3 rounded-2xl border text-center ${
                isDark ? "bg-[#140F0A] border-white/10" : "bg-white border-stone-200/80"
              }`}
            >
              <Users className="w-4 h-4 mx-auto mb-1 text-[#FF922E]" />
              <div className="text-[10px] font-bold text-stone-400 uppercase">Servings</div>
              <div className="text-sm font-bold mt-0.5">{generatedRecipe.servings || 2}</div>
            </div>

            <div
              className={`p-3 rounded-2xl border text-center ${
                isDark ? "bg-[#140F0A] border-white/10" : "bg-white border-stone-200/80"
              }`}
            >
              <Flame className="w-4 h-4 mx-auto mb-1 text-[#FF922E]" />
              <div className="text-[10px] font-bold text-stone-400 uppercase">Calories</div>
              <div className="text-sm font-bold mt-0.5">
                {generatedRecipe.nutritionPerServing?.calories || generatedRecipe.calories || "~320"} kcal
              </div>
            </div>
          </div>

          {/* Two-Column Details: Ingredients & Instructions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-4">
            {/* Ingredients Column */}
            <div
              className={`p-4 rounded-2xl border ${
                isDark ? "bg-[#140F0A] border-white/10" : "bg-white border-stone-200/80"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
                  <Utensils className="w-3.5 h-3.5 text-[#FF922E]" />
                  <span>Ingredients & Quantities</span>
                </h4>
                {generatedRecipe.ingredientMode === "strict" ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                    <ShieldCheck className="w-3 h-3" />
                    Strict: 100% Selected
                  </span>
                ) : generatedRecipe.hasAdditionalIngredients ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FF922E]/15 text-[#FF922E] border border-[#FF922E]/30">
                    <Sparkles className="w-3 h-3" />
                    Includes Additional Items
                  </span>
                ) : null}
              </div>

              {/* Categorized Ingredients for Allow Additional Mode */}
              {generatedRecipe.hasAdditionalIngredients ||
              (generatedRecipe.additionalIngredients &&
                generatedRecipe.additionalIngredients.length > 0) ? (
                <div className="space-y-4 text-xs">
                  {/* 1. User Ingredients */}
                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-2">
                      <Check className="w-3 h-3" />
                      <span>
                        Your Ingredients ({generatedRecipe.userIngredients?.length || 0})
                      </span>
                    </div>
                    <ul className="space-y-2">
                      {(
                        generatedRecipe.userIngredients ||
                        generatedRecipe.ingredients?.filter(
                          (i) => i.isUserIngredient !== false
                        )
                      )?.map((ing, i) => (
                        <li
                          key={i}
                          className="flex items-center justify-between pb-1.5 border-b border-stone-100 dark:border-white/5 last:border-none"
                        >
                          <span className="flex items-center gap-2">
                            <span>{getIngredientEmoji(ing.name)}</span>
                            <span className="font-semibold capitalize">{ing.name}</span>
                          </span>
                          <span className="text-stone-400 font-medium">
                            {ing.amount ||
                              (ing.quantity !== null && ing.quantity !== undefined
                                ? `${ing.quantity} ${ing.unit || ""}`.trim()
                                : ing.unit || "as needed")}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* 2. Additional Ingredients */}
                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider mb-1">
                      <ShoppingBag className="w-3 h-3" />
                      <span>
                        Additional Ingredients Needed (
                        {generatedRecipe.additionalIngredients?.length || 0})
                      </span>
                    </div>
                    <p className="text-[10px] text-stone-400 italic mb-2">
                      Suggested by AI to make this recipe practical and complete:
                    </p>
                    <ul className="space-y-2">
                      {generatedRecipe.additionalIngredients?.map((ing, i) => (
                        <li
                          key={i}
                          className="flex items-center justify-between pb-1.5 border-b border-stone-100 dark:border-white/5 last:border-none bg-amber-500/5 px-2 py-1 rounded-lg"
                        >
                          <span className="flex items-center gap-2">
                            <span>{getIngredientEmoji(ing.name)}</span>
                            <span className="font-semibold capitalize">{ing.name}</span>
                          </span>
                          <span className="text-amber-700 dark:text-amber-300 font-medium">
                            {ing.amount ||
                              (ing.quantity !== null && ing.quantity !== undefined
                                ? `${ing.quantity} ${ing.unit || ""}`.trim()
                                : ing.unit || "as needed")}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* 3. Optional Ingredients */}
                  {generatedRecipe.optionalIngredients?.length > 0 && (
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-stone-400 uppercase tracking-wider mb-2">
                        <Info className="w-3 h-3" />
                        <span>Optional Additions</span>
                      </div>
                      <ul className="space-y-2">
                        {generatedRecipe.optionalIngredients.map((ing, i) => (
                          <li
                            key={i}
                            className="flex items-center justify-between pb-1.5 border-b border-stone-100 dark:border-white/5 last:border-none text-stone-500"
                          >
                            <span className="flex items-center gap-2">
                              <span>{getIngredientEmoji(ing.name)}</span>
                              <span className="capitalize">{ing.name}</span>
                            </span>
                            <span className="font-medium text-[11px]">
                              {ing.amount || "optional"}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                /* Flat list for strict mode */
                <ul className="space-y-2 text-xs">
                  {generatedRecipe.ingredients?.map((ing, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between pb-1.5 border-b border-stone-100 dark:border-white/5 last:border-none"
                    >
                      <span className="flex items-center gap-2">
                        <span>{getIngredientEmoji(ing.name)}</span>
                        <span className="font-semibold capitalize">{ing.name}</span>
                      </span>
                      <span className="text-stone-400 font-medium">
                        {ing.quantity !== null && ing.quantity !== undefined
                          ? `${ing.quantity} ${ing.unit || ""}`.trim()
                          : ing.unit || ing.amount || "to taste"}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Instructions Column */}
            <div
              className={`p-4 rounded-2xl border ${
                isDark ? "bg-[#140F0A] border-white/10" : "bg-white border-stone-200/80"
              }`}
            >
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-3 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#FF922E]" />
                <span>Step-by-Step Instructions</span>
              </h4>
              <ol className="space-y-2.5 text-xs">
                {generatedRecipe.instructions?.map((step, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#FF922E]/20 text-[#FF922E] flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span className="leading-relaxed text-stone-600 dark:text-stone-300">
                      {typeof step === "string" ? step : step.instruction}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Nutrition Footer Bar */}
          <div
            className={`mt-4 p-3.5 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs ${
              isDark ? "bg-[#140F0A] border-white/10" : "bg-white border-stone-200/80"
            }`}
          >
            <div className="flex items-center gap-4 flex-wrap text-stone-500 dark:text-stone-400 font-semibold">
              <span className="text-stone-700 dark:text-stone-200">
                Estimated Nutrition (Per Serving):
              </span>
              <span className="text-[#FF922E]">
                Protein: {generatedRecipe.nutritionPerServing?.proteinGrams || generatedRecipe.protein || "—"}g
              </span>
              <span className="text-emerald-500">
                Carbs: {generatedRecipe.nutritionPerServing?.carbohydratesGrams || generatedRecipe.carbs || "—"}g
              </span>
              <span className="text-amber-500">
                Fat: {generatedRecipe.nutritionPerServing?.fatGrams || generatedRecipe.fat || "—"}g
              </span>
            </div>
            <span className="text-[11px] text-stone-400 italic">
              Estimated by AI; not laboratory verified.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
