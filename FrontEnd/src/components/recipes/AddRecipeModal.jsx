import React, { useState, useEffect } from "react";
import { X, Clock, Users, ChefHat, Sparkles, Image as ImageIcon, Plus, Check } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { PRESET_RECIPE_IMAGES, RECIPE_ARTWORKS } from "./recipeAssets";

const CATEGORIES = [
  "Quick & Easy",
  "Vegetarian",
  "High Protein",
  "Indian",
  "Breakfast",
  "Healthy",
  "Vegan",
  "Dinner",
  "Seafood",
];

export default function AddRecipeModal({
  isOpen,
  onClose,
  onSave,
  initialRecipe = null,
}) {
  const { isDark } = useTheme();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Quick & Easy");
  const [prepTime, setPrepTime] = useState("10 mins");
  const [cookTime, setCookTime] = useState("20 mins");
  const [servings, setServings] = useState("2");
  const [difficulty, setDifficulty] = useState("Easy");
  const [selectedImageId, setSelectedImageId] = useState("pasta");
  const [customImageUrl, setCustomImageUrl] = useState("");
  const [ingredientsText, setIngredientsText] = useState("");
  const [instructionsText, setInstructionsText] = useState("");
  const [chefTip, setChefTip] = useState("");
  const [calories, setCalories] = useState("350");
  const [protein, setProtein] = useState("14");
  const [collection, setCollection] = useState("Uncategorized");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (initialRecipe) {
      setTitle(initialRecipe.title || "");
      setDescription(initialRecipe.description || "");
      setCategory(initialRecipe.category || "Quick & Easy");
      setPrepTime(
        initialRecipe.prepTime ||
          (initialRecipe.prepTimeMinutes ? `${initialRecipe.prepTimeMinutes} mins` : "10 mins")
      );
      setCookTime(
        initialRecipe.time ||
          (initialRecipe.cookTimeMinutes ? `${initialRecipe.cookTimeMinutes} mins` : "20 mins")
      );
      setServings(String(initialRecipe.servings || 2));
      setCalories(String(initialRecipe.calories || 350));
      setProtein(String(initialRecipe.protein || 14));
      setCollection(initialRecipe.collection || "Uncategorized");
      setDifficulty(initialRecipe.difficulty || "Easy");
      setChefTip(initialRecipe.aiChefTip || "");
      setSelectedImageId(initialRecipe.imageId || initialRecipe.presetImageId || "pasta");
      setCustomImageUrl(initialRecipe.imageUrl || initialRecipe.image || "");

      // Ingredients string formatting
      if (initialRecipe.ingredients && Array.isArray(initialRecipe.ingredients)) {
        setIngredientsText(
          initialRecipe.ingredients
            .map((i) =>
              typeof i === "string"
                ? i
                : `${i.amount ? i.amount + " " : ""}${i.name || i.title || ""}`.trim()
            )
            .join("\n")
        );
      }

      // Instructions string formatting
      if (initialRecipe.instructions && Array.isArray(initialRecipe.instructions)) {
        setInstructionsText(
          initialRecipe.instructions
            .map((s, idx) =>
              typeof s === "string"
                ? s
                : `${s.stepNumber || idx + 1}. ${s.instruction || s.step || s.text || ""}`.trim()
            )
            .join("\n")
        );
      }
    } else {
      resetForm();
    }
  }, [initialRecipe, isOpen]);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setCategory("Quick & Easy");
    setPrepTime("10 mins");
    setCookTime("20 mins");
    setServings("2");
    setCalories("350");
    setProtein("14");
    setCollection("Uncategorized");
    setDifficulty("Easy");
    setSelectedImageId("pasta");
    setCustomImageUrl("");
    setIngredientsText("");
    setInstructionsText("");
    setChefTip("");
    setErrorMessage("");
  };

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      setErrorMessage("Please enter a recipe title.");
      return;
    }

    if (!ingredientsText.trim()) {
      setErrorMessage("Please add at least one ingredient.");
      return;
    }

    if (!instructionsText.trim()) {
      setErrorMessage("Please add cooking instructions.");
      return;
    }

    setErrorMessage("");
    setIsSubmitting(true);

    try {
      // Parse ingredients into object array
      const parsedIngredients = ingredientsText
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length > 0)
        .map((line, idx) => ({
          id: `ing_${Date.now()}_${idx + 1}`,
          name: line,
          amount: "",
        }));

      // Parse instructions into step objects
      const parsedInstructions = instructionsText
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length > 0)
        .map((line, idx) => {
          const cleanText = line.replace(/^\d+[\.\)]\s*/, "");
          return {
            stepNumber: idx + 1,
            instruction: cleanText,
          };
        });

      const selectedPreset = PRESET_RECIPE_IMAGES.find((p) => p.id === selectedImageId);
      const chosenImage = customImageUrl.trim() || selectedPreset?.src || "";

      const recipePayload = {
        title: title.trim(),
        description:
          description.trim() ||
          `Homemade ${title.trim()} prepared with delicious fresh ingredients.`,
        category,
        time: cookTime.trim() || "20 mins",
        cookTime: cookTime.trim() || "20 mins",
        prepTime: prepTime.trim() || "10 mins",
        cookTimeMinutes: parseInt(cookTime) || 20,
        prepTimeMinutes: parseInt(prepTime) || 10,
        servings: parseInt(servings) || 2,
        difficulty,
        tags: [category, "Homemade", "Chef Special"],
        dietaryTags: [
          category === "Vegetarian" || category === "Quick & Easy" ? "Vegetarian" : category === "Vegan" ? "Vegan" : "Vegetarian",
          parseInt(protein) >= 15 ? "High Protein" : "Quick & Easy",
        ],
        calories: parseInt(calories) || 320,
        protein: parseInt(protein) || 14,
        collection: collection || "Uncategorized",
        ingredients: parsedIngredients,
        instructions: parsedInstructions,
        aiChefTip:
          chefTip.trim() ||
          "Taste as you go and adjust seasoning right before serving for perfect balance.",
        imageId: selectedImageId,
        imageUrl: chosenImage,
        image: chosenImage,
        isUserCreated: true,
        isSaved: true,
      };

      const success = await onSave(recipePayload);
      if (success) {
        resetForm();
        onClose();
      }
    } catch (err) {
      setErrorMessage(err.message || "Failed to save recipe. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto backdrop-blur-md bg-black/60 transition-opacity">
      <div
        className={`relative w-full max-w-2xl rounded-3xl border shadow-2xl overflow-hidden transition-all duration-300 max-h-[92vh] flex flex-col ${
          isDark
            ? "bg-[#161A24] border-white/10 text-white"
            : "bg-[#FFFDFC] border-[#EFE6D9] text-slate-800"
        }`}
      >
        {/* ── Modal Header ── */}
        <div
          className={`flex items-center justify-between p-5 sm:p-6 border-b flex-shrink-0 ${
            isDark ? "border-white/10 bg-[#121620]" : "border-[#EFE6D9] bg-[#FFF9F2]"
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#FF9828]/15 border border-[#FF9828]/30 flex items-center justify-center overflow-hidden flex-shrink-0">
              <img
                src={RECIPE_ARTWORKS.addRecipeChef}
                alt="Chef"
                className="w-10 h-10 object-contain drop-shadow"
              />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold flex items-center gap-2">
                {initialRecipe ? "Edit Recipe" : "Create New Recipe"}
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FF9828]/20 text-[#FF9828] font-bold">
                  Personal Cookbook
                </span>
              </h2>
              <p className="text-xs opacity-60">
                {initialRecipe
                  ? "Update ingredients, timings, and instructions"
                  : "Save your secret home recipes, twists, and kitchen creations"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className={`p-2 rounded-full transition-colors cursor-pointer ${
              isDark ? "hover:bg-white/10 text-white/70" : "hover:bg-black/5 text-slate-500"
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ── Form with Fixed Footer ── */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="overflow-y-auto p-5 sm:p-6 space-y-5 flex-1">
            {errorMessage && (
              <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-semibold">
                {errorMessage}
              </div>
            )}

          {/* 1. Recipe Title */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 opacity-80">
              Recipe Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Creamy Garlic Fettuccine or Grandma's Dal"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={`w-full px-4 py-2.5 rounded-2xl text-sm border outline-none transition-colors ${
                isDark
                  ? "bg-[#1E2330] border-white/10 focus:border-[#FF9828] text-white"
                  : "bg-white border-slate-200 focus:border-[#FF9828] text-slate-800"
              }`}
            />
          </div>

          {/* 2. Category & Difficulty */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 opacity-80">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm border outline-none cursor-pointer ${
                  isDark
                    ? "bg-[#1E2330] border-white/10 text-white"
                    : "bg-white border-slate-200 text-slate-800"
                }`}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat} className={isDark ? "bg-[#161A24]" : "bg-white"}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 opacity-80">
                Difficulty Level
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm border outline-none cursor-pointer ${
                  isDark
                    ? "bg-[#1E2330] border-white/10 text-white"
                    : "bg-white border-slate-200 text-slate-800"
                }`}
              >
                <option value="Easy" className={isDark ? "bg-[#161A24]" : "bg-white"}>
                  Easy (Beginner friendly)
                </option>
                <option value="Medium" className={isDark ? "bg-[#161A24]" : "bg-white"}>
                  Medium (Intermediate)
                </option>
                <option value="Hard" className={isDark ? "bg-[#161A24]" : "bg-white"}>
                  Hard (Chef / Advanced)
                </option>
              </select>
            </div>
          </div>

          {/* 3. Prep Time, Cook Time, Servings, Calories, Protein */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider mb-1.5 opacity-80">
                Prep Time
              </label>
              <input
                type="text"
                placeholder="10 mins"
                value={prepTime}
                onChange={(e) => setPrepTime(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl text-xs border outline-none ${
                  isDark
                    ? "bg-[#1E2330] border-white/10 focus:border-[#FF9828] text-white"
                    : "bg-white border-slate-200 focus:border-[#FF9828] text-slate-800"
                }`}
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider mb-1.5 opacity-80">
                Cook Time
              </label>
              <input
                type="text"
                placeholder="20 mins"
                value={cookTime}
                onChange={(e) => setCookTime(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl text-xs border outline-none ${
                  isDark
                    ? "bg-[#1E2330] border-white/10 focus:border-[#FF9828] text-white"
                    : "bg-white border-slate-200 focus:border-[#FF9828] text-slate-800"
                }`}
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider mb-1.5 opacity-80">
                Servings
              </label>
              <input
                type="number"
                min="1"
                placeholder="2"
                value={servings}
                onChange={(e) => setServings(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl text-xs border outline-none ${
                  isDark
                    ? "bg-[#1E2330] border-white/10 focus:border-[#FF9828] text-white"
                    : "bg-white border-slate-200 focus:border-[#FF9828] text-slate-800"
                }`}
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider mb-1.5 opacity-80">
                Calories (kcal)
              </label>
              <input
                type="number"
                min="0"
                placeholder="350"
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl text-xs border outline-none ${
                  isDark
                    ? "bg-[#1E2330] border-white/10 focus:border-[#FF9828] text-white"
                    : "bg-white border-slate-200 focus:border-[#FF9828] text-slate-800"
                }`}
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider mb-1.5 opacity-80">
                Protein (g)
              </label>
              <input
                type="number"
                min="0"
                placeholder="14"
                value={protein}
                onChange={(e) => setProtein(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl text-xs border outline-none ${
                  isDark
                    ? "bg-[#1E2330] border-white/10 focus:border-[#FF9828] text-white"
                    : "bg-white border-slate-200 focus:border-[#FF9828] text-slate-800"
                }`}
              />
            </div>
          </div>

          {/* 4. Dish Artwork & Image Selection */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 opacity-80">
              Choose Dish Visual Style
            </label>
            <p className="text-[11px] opacity-60 mb-2.5">
              Select an illustrated dish card or paste an image web link.
            </p>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 mb-3">
              {PRESET_RECIPE_IMAGES.map((preset) => {
                const isSelected = selectedImageId === preset.id && !customImageUrl.trim();
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setSelectedImageId(preset.id);
                      setCustomImageUrl("");
                    }}
                    className={`relative rounded-xl p-1.5 border transition-all cursor-pointer flex flex-col items-center gap-1 ${
                      isSelected
                        ? "border-[#FF9828] bg-[#FF9828]/15 ring-2 ring-[#FF9828]/30 scale-105"
                        : isDark
                        ? "border-white/10 bg-[#1E2330] hover:border-white/30"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <img
                      src={preset.dishSrc || preset.src}
                      alt={preset.label}
                      className="w-10 h-10 object-contain drop-shadow"
                    />
                    <span className="text-[10px] font-medium opacity-80 truncate max-w-full">
                      {preset.label}
                    </span>
                    {isSelected && (
                      <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#FF9828] text-white flex items-center justify-center text-[9px] shadow">
                        ✓
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Custom Image URL alternative */}
            <div className="flex items-center gap-2">
              <input
                type="url"
                placeholder="Or paste custom image URL (https://...)"
                value={customImageUrl}
                onChange={(e) => setCustomImageUrl(e.target.value)}
                className={`w-full px-3.5 py-2 rounded-xl text-xs border outline-none ${
                  isDark
                    ? "bg-[#1E2330] border-white/10 focus:border-[#FF9828] text-white"
                    : "bg-white border-slate-200 focus:border-[#FF9828] text-slate-800"
                }`}
              />
            </div>
          </div>

          {/* 5. Short Description */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 opacity-80">
              Description / Flavor Profile
            </label>
            <textarea
              rows={2}
              placeholder="What makes this dish special? (e.g. Rich, tangy, comforting bowl with fresh herbs...)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={`w-full px-4 py-2.5 rounded-2xl text-xs sm:text-sm border outline-none resize-none transition-colors ${
                isDark
                  ? "bg-[#1E2330] border-white/10 focus:border-[#FF9828] text-white"
                  : "bg-white border-slate-200 focus:border-[#FF9828] text-slate-800"
              }`}
            />
          </div>

          {/* 6. Ingredients */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold uppercase tracking-wider opacity-80">
                Ingredients <span className="text-rose-500">*</span>
              </label>
              <span className="text-[10px] opacity-60">One item per line</span>
            </div>
            <textarea
              rows={4}
              required
              placeholder={`250g Paneer cubes\n2 large ripe tomatoes, pureed\n1 tsp Garam Masala\n2 tbsp Fresh cream or yogurt\nSalt and pepper to taste`}
              value={ingredientsText}
              onChange={(e) => setIngredientsText(e.target.value)}
              className={`w-full px-4 py-2.5 rounded-2xl text-xs sm:text-sm border outline-none font-mono resize-y transition-colors leading-relaxed ${
                isDark
                  ? "bg-[#1E2330] border-white/10 focus:border-[#FF9828] text-white"
                  : "bg-white border-slate-200 focus:border-[#FF9828] text-slate-800"
              }`}
            />
          </div>

          {/* 7. Cooking Instructions */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold uppercase tracking-wider opacity-80">
                Cooking Instructions <span className="text-rose-500">*</span>
              </label>
              <span className="text-[10px] opacity-60">One step per line</span>
            </div>
            <textarea
              rows={4}
              required
              placeholder={`Heat 1 tbsp oil in a skillet over medium flame.\nSaute aromatics and tomato puree until fragrant and oil separates.\nAdd the paneer cubes and simmer gently for 5 minutes.\nGarnish with fresh cilantro and serve hot.`}
              value={instructionsText}
              onChange={(e) => setInstructionsText(e.target.value)}
              className={`w-full px-4 py-2.5 rounded-2xl text-xs sm:text-sm border outline-none font-mono resize-y transition-colors leading-relaxed ${
                isDark
                  ? "bg-[#1E2330] border-white/10 focus:border-[#FF9828] text-white"
                  : "bg-white border-slate-200 focus:border-[#FF9828] text-slate-800"
              }`}
            />
          </div>

          {/* 8. Chef's Secret Tip */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 opacity-80 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#FF9828]" />
              Chef's Secret Tip (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Toast whole spices beforehand to unlock maximum aromatics."
              value={chefTip}
              onChange={(e) => setChefTip(e.target.value)}
              className={`w-full px-4 py-2 rounded-2xl text-xs border outline-none ${
                isDark
                  ? "bg-[#1E2330] border-white/10 focus:border-[#FF9828] text-white"
                  : "bg-white border-slate-200 focus:border-[#FF9828] text-slate-800"
              }`}
            />
            </div>
          </div>

          {/* ── Modal Footer (Sticky Bottom) ── */}
          <div
            className={`p-4 sm:px-6 sm:py-4 border-t flex items-center justify-end gap-3 flex-shrink-0 ${
              isDark ? "border-white/10 bg-[#121620]" : "border-[#EFE6D9] bg-[#FFFDFC]"
            }`}
          >
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className={`px-5 py-2.5 rounded-2xl text-xs font-semibold transition-colors cursor-pointer ${
                isDark
                  ? "hover:bg-white/10 text-white/70"
                  : "hover:bg-slate-100 text-slate-600"
              }`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 bg-[#FF9828] hover:bg-[#ff8c12] text-white shadow-lg shadow-orange-500/25 transition-all cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Saving Recipe...
                </>
              ) : initialRecipe ? (
                "Update Recipe"
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Save to Cookbook
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
