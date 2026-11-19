import React, { useState } from "react";
import { X, Search, Plus, Sparkles, Flame, Check } from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "../../context/ThemeContext";
import { RECIPES_FOR_PICKER } from "./defaultMealPlanData";

export default function AddMealFoodModal({
  isOpen,
  onClose,
  targetMealType = "breakfast",
  onAddFood,
}) {
  const { isDark } = useTheme();
  const [activeTab, setActiveTab] = useState("recipes"); // "recipes" | "custom"
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMealSlot, setSelectedMealSlot] = useState(targetMealType);

  // Custom food state
  const [customName, setCustomName] = useState("");
  const [customServing, setCustomServing] = useState("1 serving");
  const [customCal, setCustomCal] = useState("");
  const [customPro, setCustomPro] = useState("");
  const [customCarb, setCustomCarb] = useState("");
  const [customFat, setCustomFat] = useState("");

  if (!isOpen) return null;

  const filteredRecipes = RECIPES_FOR_PICKER.filter((r) =>
    r.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddExistingRecipe = (recipe) => {
    const item = {
      id: `add-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      name: recipe.name,
      calories: recipe.calories,
      protein: recipe.protein,
      carbs: recipe.carbs,
      fat: recipe.fat,
      servingSize: recipe.servingSize,
      image: recipe.image,
      healthScore: 95,
    };

    onAddFood(selectedMealSlot, item);
    toast.success(`Added "${recipe.name}" to ${selectedMealSlot.toUpperCase()}! 🍽️`);
    onClose();
  };

  const handleAddCustom = (e) => {
    e.preventDefault();
    if (!customName.trim()) {
      toast.error("Please enter a food name.");
      return;
    }
    const cal = parseFloat(customCal);
    if (isNaN(cal) || cal <= 0) {
      toast.error("Please enter valid calories.");
      return;
    }

    const item = {
      id: `custom-${Date.now()}`,
      name: customName.trim(),
      calories: Math.round(cal),
      protein: parseFloat(customPro) || 0,
      carbs: parseFloat(customCarb) || 0,
      fat: parseFloat(customFat) || 0,
      servingSize: customServing.trim() || "1 serving",
      image: "/dashboard/recipe_salad_clean.jpg",
      healthScore: 90,
    };

    onAddFood(selectedMealSlot, item);
    toast.success(`Added "${item.name}" to ${selectedMealSlot.toUpperCase()}! 🍽️`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div
        className={`w-full max-w-lg rounded-3xl border p-6 shadow-2xl transition-all max-h-[90vh] flex flex-col ${
          isDark
            ? "bg-[#18130E] border-white/15 text-[#FFF8EF]"
            : "bg-white border-stone-200 text-stone-900"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-200/60 dark:border-white/10 shrink-0">
          <div>
            <h3 className="font-bold text-base sm:text-lg">Add Food to Meal Plan</h3>
            <p className="text-xs text-stone-400">Choose from recipes or enter custom nutrition</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-full text-stone-400 hover:text-stone-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Meal Slot Selector */}
        <div className="pt-4 pb-2 shrink-0">
          <label className="text-[11px] font-bold uppercase tracking-wider block opacity-75 mb-1.5">
            Target Meal Slot
          </label>
          <div className="grid grid-cols-4 gap-2">
            {["breakfast", "lunch", "snacks", "dinner"].map((slot) => (
              <button
                key={slot}
                type="button"
                onClick={() => setSelectedMealSlot(slot)}
                className={`py-1.5 px-2 rounded-xl text-xs font-bold capitalize border transition-colors cursor-pointer ${
                  selectedMealSlot === slot
                    ? "bg-[#FF922E] border-[#FF922E] text-white"
                    : isDark
                    ? "bg-white/5 border-white/10 text-stone-300"
                    : "bg-stone-50 border-stone-200 text-stone-700"
                }`}
              >
                {slot}
              </button>
            ))}
          </div>
        </div>

        {/* Sub-tabs: From Recipes | Custom Food */}
        <div className="flex border-b border-stone-200/60 dark:border-white/10 mt-3 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("recipes")}
            className={`pb-2 px-3 text-xs font-bold border-b-2 cursor-pointer transition-colors ${
              activeTab === "recipes"
                ? "border-[#FF922E] text-[#FF922E]"
                : "border-transparent text-stone-400"
            }`}
          >
            CookVerse Recipes
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("custom")}
            className={`pb-2 px-3 text-xs font-bold border-b-2 cursor-pointer transition-colors ${
              activeTab === "custom"
                ? "border-[#FF922E] text-[#FF922E]"
                : "border-transparent text-stone-400"
            }`}
          >
            Custom Meal Item
          </button>
        </div>

        {/* Body Content */}
        {activeTab === "recipes" ? (
          <div className="flex-1 overflow-y-auto space-y-3 pt-3">
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-stone-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search recipe by name..."
                className={`w-full pl-9 pr-4 py-2 rounded-xl text-xs border outline-none ${
                  isDark
                    ? "bg-white/5 border-white/10 text-white"
                    : "bg-stone-50 border-stone-200"
                }`}
              />
            </div>

            {/* Recipes List */}
            <div className="space-y-2 pt-1">
              {filteredRecipes.map((r) => (
                <div
                  key={r.id}
                  className={`flex items-center justify-between p-2.5 rounded-2xl border transition-colors ${
                    isDark
                      ? "bg-white/3 border-white/8 hover:bg-white/6"
                      : "bg-stone-50 border-stone-200 hover:bg-orange-50/40"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={r.image}
                      alt={r.name}
                      className="w-11 h-11 rounded-xl object-cover border border-white/10 shrink-0"
                    />
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold truncate">{r.name}</h4>
                      <div className="flex items-center gap-2 text-[10.5px] text-stone-400 mt-0.5">
                        <span className="text-[#FF922E] font-semibold">{r.calories} kcal</span>
                        <span>•</span>
                        <span>P: {r.protein}g</span>
                        <span>C: {r.carbs}g</span>
                        <span>F: {r.fat}g</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAddExistingRecipe(r)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FF922E] hover:bg-[#E67E22] text-white text-xs font-bold shrink-0 cursor-pointer shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <form onSubmit={handleAddCustom} className="flex-1 overflow-y-auto space-y-3 pt-3">
            <div>
              <label className="text-[11px] font-bold block mb-1">Food / Dish Name *</label>
              <input
                type="text"
                required
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="e.g. Scrambled Eggs with Spinach"
                className={`w-full px-3 py-2 rounded-xl text-xs border outline-none ${
                  isDark ? "bg-white/5 border-white/10 text-white" : "bg-stone-50 border-stone-200"
                }`}
              />
            </div>

            <div>
              <label className="text-[11px] font-bold block mb-1">Serving Size</label>
              <input
                type="text"
                value={customServing}
                onChange={(e) => setCustomServing(e.target.value)}
                placeholder="e.g. 1 bowl (200g)"
                className={`w-full px-3 py-2 rounded-xl text-xs border outline-none ${
                  isDark ? "bg-white/5 border-white/10 text-white" : "bg-stone-50 border-stone-200"
                }`}
              />
            </div>

            <div className="grid grid-cols-4 gap-2">
              <div>
                <label className="text-[10px] font-bold block text-[#FF922E] mb-1">Calories *</label>
                <input
                  type="number"
                  required
                  value={customCal}
                  onChange={(e) => setCustomCal(e.target.value)}
                  placeholder="kcal"
                  className={`w-full px-2 py-1.5 text-center rounded-xl text-xs border outline-none ${
                    isDark ? "bg-white/5 border-white/10 text-white" : "bg-stone-50 border-stone-200"
                  }`}
                />
              </div>

              <div>
                <label className="text-[10px] font-bold block text-[#10B981] mb-1">Protein (g)</label>
                <input
                  type="number"
                  value={customPro}
                  onChange={(e) => setCustomPro(e.target.value)}
                  placeholder="0g"
                  className={`w-full px-2 py-1.5 text-center rounded-xl text-xs border outline-none ${
                    isDark ? "bg-white/5 border-white/10 text-white" : "bg-stone-50 border-stone-200"
                  }`}
                />
              </div>

              <div>
                <label className="text-[10px] font-bold block text-[#F59E0B] mb-1">Carbs (g)</label>
                <input
                  type="number"
                  value={customCarb}
                  onChange={(e) => setCustomCarb(e.target.value)}
                  placeholder="0g"
                  className={`w-full px-2 py-1.5 text-center rounded-xl text-xs border outline-none ${
                    isDark ? "bg-white/5 border-white/10 text-white" : "bg-stone-50 border-stone-200"
                  }`}
                />
              </div>

              <div>
                <label className="text-[10px] font-bold block text-[#EC4899] mb-1">Fat (g)</label>
                <input
                  type="number"
                  value={customFat}
                  onChange={(e) => setCustomFat(e.target.value)}
                  placeholder="0g"
                  className={`w-full px-2 py-1.5 text-center rounded-xl text-xs border outline-none ${
                    isDark ? "bg-white/5 border-white/10 text-white" : "bg-stone-50 border-stone-200"
                  }`}
                />
              </div>
            </div>

            <div className="pt-3">
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#FF922E] hover:bg-[#E67E22] text-white text-xs font-bold shadow-md cursor-pointer"
              >
                Add Custom Food to {selectedMealSlot.toUpperCase()}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
