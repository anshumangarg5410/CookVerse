import React, { useState, useEffect, useMemo, useRef } from "react";
import { useLocation } from "react-router-dom";
import {
  LayoutGrid,
  List,
  Sparkles,
  ChevronDown,
  Loader2,
  PackageOpen,
  ArrowUp,
} from "lucide-react";
import { motion } from "framer-motion";
import Skeleton from "react-loading-skeleton";
import { toast } from "sonner";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import DashboardLayout from "../components/dashboard/DashboardLayout";
import AiRecipeHero from "../components/recipes/AiRecipeHero";
import AiRecipeGeneratorCard from "../components/recipes/AiRecipeGeneratorCard";
import AiRecipeFilterBar from "../components/recipes/AiRecipeFilterBar";
import AiRecipeCard from "../components/recipes/AiRecipeCard";
import RecipeDetailModal from "../components/recipes/RecipeDetailModal";
import {
  fetchGeneratedRecipes,
  generateAiRecipe,
  saveGeneratedRecipe,
} from "../services/aiRecipeService";
import { fetchSyncData, toggleSavedRecipe } from "../services/syncService";

// Initial seed chips matching the reference design for visual inspiration
const DEFAULT_INGREDIENTS = [
  "Tomato",
  "Onion",
  "Garlic",
  "Paneer",
  "Capsicum",
  "Oats",
];

export default function RecipesPage() {
  const { isDark } = useTheme();
  const { user } = useAuth();
  const location = useLocation();
  const generatorRef = useRef(null);

  // ── State Management ──
  const [recipes, setRecipes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSavingRecipe, setIsSavingRecipe] = useState(false);
  const [previewRecipe, setPreviewRecipe] = useState(null);
  const [lastGeneratedOptions, setLastGeneratedOptions] = useState(null);
  const [insufficientGuidance, setInsufficientGuidance] = useState(null);
  const [selectedIngredients, setSelectedIngredients] = useState([]);
  const [userInventory, setUserInventory] = useState([]);

  // Filtering & Sorting
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedDietary, setSelectedDietary] = useState([]);
  const [sortBy, setSortBy] = useState("newest"); // 'newest' | 'oldest' | 'time' | 'protein' | 'calories'
  const [viewMode, setViewMode] = useState("grid"); // 'grid' | 'list'
  const [searchQuery, setSearchQuery] = useState("");

  // Saved recipes tracking map
  const [savedMap, setSavedMap] = useState({});

  // Modal inspection state
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  // ── 1. Fetch initial generated recipes & user inventory ──
  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      setIsLoading(true);
      try {
        // Fetch generated recipes and user sync data in parallel
        const [genRes, syncRes] = await Promise.all([
          fetchGeneratedRecipes(),
          fetchSyncData(),
        ]);

        if (isMounted) {
          if (genRes.success && Array.isArray(genRes.recipes)) {
            setRecipes(genRes.recipes);
          }

          if (syncRes.success && syncRes.data) {
            // Build saved recipes lookup map
            const savedLookup = {};
            (syncRes.data.savedRecipes || []).forEach((r) => {
              savedLookup[String(r.id)] = true;
              if (r.mealId) savedLookup[String(r.mealId)] = true;
            });
            setSavedMap(savedLookup);

            // Extract inventory items from shoppingList & scanHistory
            const items = [];
            (syncRes.data.shoppingList || []).forEach((item) => {
              if (item.name) {
                items.push({
                  name: item.name,
                  category: item.category || "Pantry",
                  quantity: item.quantity || "Available",
                });
              }
            });
            (syncRes.data.scanHistory || []).forEach((item) => {
              const name = item.productName || item.name;
              if (name && !items.some((i) => i.name.toLowerCase() === name.toLowerCase())) {
                items.push({
                  name,
                  category: "Scanned Food",
                  quantity: "1 pack",
                });
              }
            });
            setUserInventory(items);
          }
        }
      } catch (err) {
        console.error("Failed to load AI recipes:", err);
        toast.error("Could not sync with recipe storage. Please try again.");
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  // ── 2. Handle URL Search Query Parameter ──
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get("q");
    if (q) {
      setSearchQuery(q);
    }
  }, [location.search]);

  // ── 3. Add & Remove Ingredients ──
  const handleAddIngredient = (name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const exists = selectedIngredients.some(
      (item) => item.toLowerCase() === trimmed.toLowerCase()
    );
    if (exists) {
      toast.info(`"${trimmed}" is already in your selection.`);
      return;
    }
    setSelectedIngredients((prev) => [...prev, trimmed]);
  };

  const handleRemoveIngredient = (name) => {
    setSelectedIngredients((prev) =>
      prev.filter((item) => item.toLowerCase() !== name.toLowerCase())
    );
  };

  // ── 4. Recipe Generation (User Triggered) ──
  const handleGenerate = async (options = {}) => {
    const payload = {
      ingredients: options.ingredients ?? selectedIngredients,
      ingredientMode: options.ingredientMode || "strict",
      dietaryPreference: options.dietaryPreference,
      mealType: options.mealType,
      cookingTime: options.cookingTime,
      servings: options.servings,
      customInstructions: options.customInstructions,
    };

    if (
      (!payload.ingredients || payload.ingredients.length === 0) &&
      (!payload.customInstructions || !payload.customInstructions.trim())
    ) {
      toast.warning("Please select at least one ingredient or specify instructions to generate a recipe.");
      return;
    }

    setIsGenerating(true);
    setLastGeneratedOptions(payload);
    toast.loading("Chef AI is formulating your recipe...", {
      id: "gen-toast",
    });

    try {
      const res = await generateAiRecipe(payload);

      if (res.success && res.canProduceRecipe === false) {
        setPreviewRecipe(null);
        setInsufficientGuidance({
          reason: res.insufficientReason,
          suggestedIngredients: res.suggestedIngredients || [],
          ingredientMode: res.ingredientMode || payload.ingredientMode,
        });
        toast.dismiss("gen-toast");
        toast.info("More ingredients needed for a practical standalone recipe.", {
          id: "gen-toast",
        });
        return;
      }

      if (res.success && res.recipe) {
        setInsufficientGuidance(null);
        setPreviewRecipe(res.recipe);
        toast.success(
          `Crafted "${res.recipe.title}"! Review preview below.`,
          { id: "gen-toast" }
        );

        // Smoothly scroll to the generated preview card
        setTimeout(() => {
          const section = document.getElementById("ai-recipe-preview-card");
          if (section) {
            section.scrollIntoView({ behavior: "smooth", block: "center" });
          }
        }, 120);
      } else {
        toast.error(res.message || "Failed to generate recipe. Please try again.", {
          id: "gen-toast",
        });
      }
    } catch (err) {
      toast.error("AI service is currently busy. Please try again in a moment.", {
        id: "gen-toast",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  // ── 4b. Explicit Recipe Saving from Preview ──
  const handleSavePreviewRecipe = async (recipe) => {
    if (!recipe) return;
    setIsSavingRecipe(true);

    try {
      const res = await saveGeneratedRecipe(recipe);
      if (res.success) {
        const savedItem = { ...recipe, isSaved: true };
        setPreviewRecipe(savedItem);
        setSavedMap((prev) => ({
          ...prev,
          [String(recipe.id)]: true,
        }));
        setRecipes((prev) => [
          savedItem,
          ...prev.filter((r) => String(r.id) !== String(recipe.id)),
        ]);
        toast.success(`"${recipe.title}" saved to your cookbook!`);
      } else {
        toast.error(res.message || "Could not save recipe to server.");
      }
    } catch (err) {
      toast.error("Failed to save recipe. Please try again.");
    } finally {
      setIsSavingRecipe(false);
    }
  };

  // ── 5. Bookmark / Save Toggle ──
  const handleToggleSave = async (recipe) => {
    const idStr = String(recipe.id);
    const isCurrentlySaved = Boolean(savedMap[idStr] || recipe.isSaved);

    // Optimistic UI update
    setSavedMap((prev) => ({
      ...prev,
      [idStr]: !isCurrentlySaved,
    }));

    setRecipes((prev) =>
      prev.map((r) =>
        String(r.id) === idStr ? { ...r, isSaved: !isCurrentlySaved } : r
      )
    );

    if (isCurrentlySaved) {
      toast.info(`"${recipe.title || "Recipe"}" removed from saved.`);
    } else {
      toast.success(`"${recipe.title || "Recipe"}" saved to your cookbook!`);
    }

    try {
      await toggleSavedRecipe(recipe);
    } catch (err) {
      // Revert if request fails
      setSavedMap((prev) => ({
        ...prev,
        [idStr]: isCurrentlySaved,
      }));
      toast.error("Could not update saved recipe on server.");
    }
  };

  // ── 6. Filtering & Sorting Logic ──
  const filteredRecipes = useMemo(() => {
    return recipes.filter((recipe) => {
      // Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = (recipe.title || recipe.name || "")
          .toLowerCase()
          .includes(q);
        const matchesDesc = (recipe.description || "").toLowerCase().includes(q);
        const matchesIng = (recipe.ingredients || []).some((i) =>
          (i.name || "").toLowerCase().includes(q)
        );
        if (!matchesTitle && !matchesDesc && !matchesIng) return false;
      }

      // Active Pill Category Filter
      if (activeFilter === "quick") {
        const minutes = recipe.cookTimeMinutes || recipe.readyInMinutes || 25;
        const hasTag = (recipe.tags || []).some((t) =>
          t.toLowerCase().includes("quick")
        );
        if (minutes > 20 && !hasTag) return false;
      } else if (activeFilter === "protein") {
        const isHighProtein =
          (recipe.protein && recipe.protein >= 15) ||
          (recipe.dietaryTags || []).some((t) =>
            t.toLowerCase().includes("protein")
          );
        if (!isHighProtein) return false;
      } else if (activeFilter === "vegetarian") {
        const isVeg = (recipe.dietaryTags || []).some(
          (t) => t.toLowerCase() === "vegetarian" || t.toLowerCase() === "vegan"
        );
        if (!isVeg) return false;
      } else if (activeFilter === "vegan") {
        const isVegan = (recipe.dietaryTags || []).some(
          (t) => t.toLowerCase() === "vegan"
        );
        if (!isVegan) return false;
      } else if (activeFilter === "under30") {
        const minutes = recipe.cookTimeMinutes || recipe.readyInMinutes || 20;
        if (minutes > 30) return false;
      } else if (activeFilter === "breakfast") {
        const match =
          recipe.mealType === "Breakfast" ||
          (recipe.tags || []).some((t) => t.toLowerCase().includes("breakfast"));
        if (!match) return false;
      } else if (activeFilter === "lunch") {
        const match =
          recipe.mealType === "Lunch" ||
          (recipe.tags || []).some((t) => t.toLowerCase().includes("lunch"));
        if (!match) return false;
      } else if (activeFilter === "dinner") {
        const match =
          recipe.mealType === "Dinner" ||
          (recipe.tags || []).some((t) => t.toLowerCase().includes("dinner"));
        if (!match) return false;
      } else if (activeFilter === "snacks") {
        const match =
          recipe.mealType === "Snacks" ||
          (recipe.tags || []).some((t) => t.toLowerCase().includes("snack"));
        if (!match) return false;
      }

      // Extra Dietary Modal filters
      if (selectedDietary.length > 0) {
        const allTags = [
          ...(recipe.dietaryTags || []),
          ...(recipe.tags || []),
        ].map((t) => t.toLowerCase());
        const hasAll = selectedDietary.every((d) =>
          allTags.some((t) => t.includes(d.toLowerCase()))
        );
        if (!hasAll) return false;
      }

      return true;
    });
  }, [recipes, searchQuery, activeFilter, selectedDietary]);

  // Apply sorting
  const sortedRecipes = useMemo(() => {
    const list = [...filteredRecipes];
    if (sortBy === "newest") {
      return list.sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );
    }
    if (sortBy === "oldest") {
      return list.sort(
        (a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0)
      );
    }
    if (sortBy === "time") {
      return list.sort(
        (a, b) =>
          (a.cookTimeMinutes || a.readyInMinutes || 20) -
          (b.cookTimeMinutes || b.readyInMinutes || 20)
      );
    }
    if (sortBy === "protein") {
      return list.sort((a, b) => (b.protein || 0) - (a.protein || 0));
    }
    if (sortBy === "calories") {
      return list.sort((a, b) => (a.calories || 0) - (b.calories || 0));
    }
    return list;
  }, [filteredRecipes, sortBy]);

  const scrollToGenerator = () => {
    if (generatorRef.current) {
      generatorRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 sm:space-y-7 pb-12">
        {/* ── 1. Hero Banner: AI Recipe Generator ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <AiRecipeHero onScrollToGenerator={scrollToGenerator} />
        </motion.div>

        {/* ── 2. Ingredient-Based Recipe Generator Card ── */}
        <motion.div
          ref={generatorRef}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.08 }}
        >
          <AiRecipeGeneratorCard
            selectedIngredients={selectedIngredients}
            onAddIngredient={handleAddIngredient}
            onRemoveIngredient={handleRemoveIngredient}
            onGenerate={handleGenerate}
            isGenerating={isGenerating}
            userInventory={userInventory}
            userDefaultDiet={
              user?.preferences?.dietaryPreference ||
              user?.dietaryPreferences?.[0] ||
              ""
            }
            generatedRecipe={previewRecipe}
            onSaveRecipe={handleSavePreviewRecipe}
            onRegenerate={() =>
              lastGeneratedOptions && handleGenerate(lastGeneratedOptions)
            }
            isSaving={isSavingRecipe}
            isRecipeSaved={Boolean(
              previewRecipe &&
                (savedMap[String(previewRecipe.id)] || previewRecipe.isSaved)
            )}
            insufficientGuidance={insufficientGuidance}
            onClearGuidance={() => setInsufficientGuidance(null)}
          />
        </motion.div>

        {/* ── 3. Horizontal Filter Bar ── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.12 }}
        >
          <AiRecipeFilterBar
            activeFilter={activeFilter}
            onSelectFilter={setActiveFilter}
            selectedDietary={selectedDietary}
            onToggleDietary={(tag) => {
              setSelectedDietary((prev) =>
                prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
              );
            }}
          />
        </motion.div>

        {/* ── 4. Main Collection Header: Title + Sorting + View Toggles ── */}
        <div
          id="ai-recipes-collection"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2"
        >
          {/* Section Heading & Subtitle */}
          <div>
            <h2
              className={`text-xl sm:text-2xl font-bold tracking-tight ${
                isDark ? "text-[#FFF8EF]" : "text-stone-900"
              }`}
            >
              AI Generated Recipes
            </h2>
            <p
              className={`text-xs sm:text-sm mt-0.5 ${
                isDark ? "text-stone-400" : "text-stone-500"
              }`}
            >
              Delicious recipes created just for you based on your ingredients and
              preferences.
            </p>
          </div>

          {/* Right Controls: Sort Dropdown + Grid/List View Toggle */}
          <div className="flex items-center gap-3 shrink-0 self-start sm:self-auto">
            {/* Sort Dropdown */}
            <div className="relative flex items-center">
              <span className="text-xs text-stone-400 mr-2 font-medium hidden sm:inline">
                Sort by:
              </span>
              <div
                className={`relative flex items-center rounded-2xl border px-3 py-1.5 text-xs font-semibold ${
                  isDark
                    ? "bg-[#18130E] border-white/10 text-stone-200"
                    : "bg-white border-stone-200 text-stone-800 shadow-2xs"
                }`}
              >
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-transparent border-none outline-none appearance-none pr-5 text-xs font-semibold cursor-pointer text-inherit"
                  aria-label="Sort AI recipes"
                >
                  <option value="newest" className={isDark ? "bg-[#18130E]" : "bg-white"}>
                    Newest
                  </option>
                  <option value="oldest" className={isDark ? "bg-[#18130E]" : "bg-white"}>
                    Oldest
                  </option>
                  <option value="time" className={isDark ? "bg-[#18130E]" : "bg-white"}>
                    Shortest Cooking Time
                  </option>
                  <option value="protein" className={isDark ? "bg-[#18130E]" : "bg-white"}>
                    Highest Protein
                  </option>
                  <option value="calories" className={isDark ? "bg-[#18130E]" : "bg-white"}>
                    Lowest Calories
                  </option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-stone-400 pointer-events-none absolute right-2.5" />
              </div>
            </div>

            {/* View Mode Toggle: Grid vs List */}
            <div
              className={`flex items-center p-1 rounded-2xl border ${
                isDark ? "bg-[#18130E] border-white/10" : "bg-white border-stone-200 shadow-2xs"
              }`}
            >
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`p-1.5 rounded-xl transition-all cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-[#FF922E] text-white shadow-2xs"
                    : isDark
                    ? "text-stone-400 hover:text-white"
                    : "text-stone-500 hover:text-stone-900"
                }`}
                title="Grid View"
                aria-label="Switch to grid view"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`p-1.5 rounded-xl transition-all cursor-pointer ${
                  viewMode === "list"
                    ? "bg-[#FF922E] text-white shadow-2xs"
                    : isDark
                    ? "text-stone-400 hover:text-white"
                    : "text-stone-500 hover:text-stone-900"
                }`}
                title="List View"
                aria-label="Switch to list view"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* ── 5. AI Generated Recipes Responsive Grid / List ── */}
        {isLoading ? (
          /* Skeletons while loading */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {[1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className={`rounded-3xl p-4 border ${
                  isDark ? "bg-[#18130E] border-white/10" : "bg-white border-stone-200"
                }`}
              >
                <Skeleton height={180} borderRadius={20} className="mb-4" />
                <Skeleton height={20} width="70%" className="mb-2" />
                <Skeleton height={14} width="40%" className="mb-3" />
                <Skeleton height={36} className="mb-4" />
                <Skeleton height={40} borderRadius={16} />
              </div>
            ))}
          </div>
        ) : sortedRecipes.length > 0 ? (
          viewMode === "grid" ? (
            /* 4-Column Responsive Grid matching reference layout */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
              {sortedRecipes.map((recipe) => (
                <AiRecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  onView={(r) => setSelectedRecipe(r)}
                  onToggleSave={handleToggleSave}
                  isSaved={Boolean(savedMap[String(recipe.id)] || recipe.isSaved)}
                  viewMode="grid"
                />
              ))}
            </div>
          ) : (
            /* List View */
            <div className="space-y-4">
              {sortedRecipes.map((recipe) => (
                <AiRecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  onView={(r) => setSelectedRecipe(r)}
                  onToggleSave={handleToggleSave}
                  isSaved={Boolean(savedMap[String(recipe.id)] || recipe.isSaved)}
                  viewMode="list"
                />
              ))}
            </div>
          )
        ) : (
          /* Empty State */
          <div
            className={`w-full rounded-3xl p-8 sm:p-12 text-center border flex flex-col items-center justify-center transition-all ${
              isDark
                ? "bg-[#18130E] border-white/10"
                : "bg-white border-stone-200/90 shadow-2xs"
            }`}
          >
            <div className="relative mb-4">
              <img
                src="/assets/ai-recipes/ingredient_basket.png"
                alt="Empty ingredient basket"
                className="w-28 sm:w-36 h-auto object-contain mx-auto opacity-80"
              />
            </div>
            <h3
              className={`text-lg sm:text-xl font-bold ${
                isDark ? "text-[#FFF8EF]" : "text-stone-900"
              }`}
            >
              {recipes.length === 0
                ? "No AI recipes generated yet"
                : "No AI recipes match your filters"}
            </h3>
            <p
              className={`text-xs sm:text-sm max-w-md mt-1.5 mb-5 ${
                isDark ? "text-stone-400" : "text-stone-500"
              }`}
            >
              {recipes.length === 0
                ? "Add your ingredients in the generator above and click \"Generate Recipes\" to create personalized chef recipes!"
                : "Try adjusting or clearing your dietary filters and search keywords above."}
            </p>
            <button
              type="button"
              onClick={scrollToGenerator}
              className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#FF922E] hover:bg-[#E67E22] text-white font-bold text-xs sm:text-sm transition-all duration-200 cursor-pointer shadow-sm hover:shadow-[0_4px_14px_rgba(255,146,46,0.35)]"
            >
              <ArrowUp className="w-4 h-4" />
              <span>Generate Your First Recipe</span>
            </button>
          </div>
        )}
      </div>

      {/* ── Recipe Details Full Screen Modal ── */}
      {selectedRecipe && (
        <RecipeDetailModal
          recipe={selectedRecipe}
          isOpen={Boolean(selectedRecipe)}
          onClose={() => setSelectedRecipe(null)}
          isSaved={Boolean(savedMap[String(selectedRecipe.id)] || selectedRecipe.isSaved)}
          onToggleSave={() => handleToggleSave(selectedRecipe)}
        />
      )}
    </DashboardLayout>
  );
}
