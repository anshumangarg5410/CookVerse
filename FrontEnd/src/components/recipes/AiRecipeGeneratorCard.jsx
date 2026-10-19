import React, { useState } from "react";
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
};

export function getIngredientEmoji(name = "") {
  const clean = name.toLowerCase().replace(/[^a-z]/g, "");
  return INGREDIENT_EMOJIS[clean] || "🥗";
}

// Common staples for the "+ Add More" drawer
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

export default function AiRecipeGeneratorCard({
  selectedIngredients,
  onAddIngredient,
  onRemoveIngredient,
  onGenerate,
  isGenerating,
  userInventory = [],
}) {
  const { isDark } = useTheme();
  const [mode, setMode] = useState("my_ingredients"); // 'my_ingredients' | 'custom'
  const [inputValue, setInputValue] = useState("");
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  const handleInputSubmit = (e) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onAddIngredient(inputValue.trim());
      setInputValue("");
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
        {/* Left: Icon & Title */}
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
              Generate Recipe
            </h2>
            <p
              className={`text-xs sm:text-sm mt-0.5 ${
                isDark ? "text-stone-400" : "text-stone-500"
              }`}
            >
              Select the ingredients you have or type them manually. Our AI will
              suggest delicious recipes you can make!
            </p>
          </div>
        </div>

        {/* Right: Mode Switcher Pills */}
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

      {/* ── Middle Controls: Search/Input Bar + Generate Button ── */}
      <div className="pt-5 pb-4">
        <form
          onSubmit={handleInputSubmit}
          className="flex flex-col sm:flex-row items-stretch gap-3"
        >
          {/* Search / Text Input */}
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
                  ? "Search and add ingredients from your available items..."
                  : "Type custom ingredient (e.g. Paneer, Tomato, Basil) and press Enter..."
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

          {/* Quick Add Custom Button (if user typed something in custom mode) */}
          {mode === "custom" && inputValue.trim() && (
            <button
              type="submit"
              className="px-4 py-2.5 rounded-2xl bg-stone-200 dark:bg-white/10 hover:bg-stone-300 dark:hover:bg-white/20 font-semibold text-xs sm:text-sm transition-all flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          )}

          {/* Primary Action: Generate Recipes Button */}
          <button
            type="button"
            onClick={onGenerate}
            disabled={isGenerating || selectedIngredients.length === 0}
            className={`flex items-center justify-center gap-2 px-6 py-3 rounded-2xl font-bold text-xs sm:text-sm transition-all duration-200 cursor-pointer shadow-md shrink-0 ${
              isGenerating || selectedIngredients.length === 0
                ? "bg-[#FF922E]/50 text-white/80 cursor-not-allowed"
                : "bg-[#FF922E] hover:bg-[#E67E22] text-white hover:shadow-[0_4px_16px_rgba(255,146,46,0.35)] active:scale-[0.98]"
            }`}
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Crafting Recipes...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate Recipes</span>
                <span className="text-base leading-none">→</span>
              </>
            )}
          </button>
        </form>

        {/* Inventory Autocomplete Suggestions (in "From My Ingredients" mode) */}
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
                No matching item in your inventory.{" "}
                <button
                  type="button"
                  onClick={() => {
                    onAddIngredient(inputValue.trim());
                    setInputValue("");
                  }}
                  className="text-[#FF922E] font-semibold underline ml-1"
                >
                  Add "{inputValue.trim()}" as custom?
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Bottom Section: Active Ingredient Chips & "+ Add More" ── */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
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
              className="text-stone-400 hover:text-rose-500 transition-colors ml-0.5"
              aria-label={`Remove ${ing}`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </span>
        ))}

        {/* "+ Add More" Button */}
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
            <span>Add More</span>
          </button>

          {/* Quick Staple Picker Popover */}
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
                  Quick Add Staples
                </span>
                <button
                  type="button"
                  onClick={() => setIsPickerOpen(false)}
                  className="text-stone-400 hover:text-stone-200 text-xs"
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
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-all ${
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
    </div>
  );
}
