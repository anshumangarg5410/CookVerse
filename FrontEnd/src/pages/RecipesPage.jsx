import React, { useState, useEffect, useMemo } from "react";
import {
  Sparkles,
  Clock,
  Flame,
  Users,
  Search,
  Plus,
  Heart,
  ChefHat,
  Pencil,
  Trash2,
  BookOpen,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import FeatureLayout from "../components/layout/FeatureLayout";
import RecipeDetailModal from "../components/recipes/RecipeDetailModal";
import AddRecipeModal from "../components/recipes/AddRecipeModal";
import {
  fetchSyncData,
  toggleSavedRecipe,
  getCustomRecipes,
  createCustomRecipe,
  updateCustomRecipe,
  deleteCustomRecipe,
  deleteSavedRecipe,
} from "../services/syncService";
import {
  getRecipeImage,
  RECIPE_ARTWORKS,
} from "../components/recipes/recipeAssets";

export default function RecipesPage() {
  const { isDark } = useTheme();
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [savedIds, setSavedIds] = useState([]);
  const [savedRecipes, setSavedRecipes] = useState([]);
  const [customRecipes, setCustomRecipes] = useState([]);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Add / Edit Modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState(null);
  const [actionNotice, setActionNotice] = useState(null);

  // Load user data on mount
  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        setIsLoading(true);
        const syncRes = await fetchSyncData();
        if (isMounted && syncRes.success && syncRes.data) {
          const backendSaved = syncRes.data.savedRecipes || [];
          const backendCustom = syncRes.data.customRecipes || [];

          setSavedRecipes(backendSaved);
          setSavedIds(backendSaved.map((r) => String(r.id)));
          setCustomRecipes(backendCustom);
        }

        // Fetch custom recipes directly to ensure latest state
        const customRes = await getCustomRecipes();
        if (isMounted && customRes.success && customRes.data?.customRecipes) {
          setCustomRecipes(customRes.data.customRecipes);
        }
      } catch (err) {
        console.error("Failed to load recipes data:", err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  const showNotification = (msg) => {
    setActionNotice(msg);
    setTimeout(() => {
      setActionNotice(null);
    }, 3500);
  };

  // Combine user custom recipes and saved recipes without hardcoded/random mock recipes
  const allRecipes = useMemo(() => {
    const map = new Map();

    // Add saved recipes
    (savedRecipes || []).forEach((r) => {
      map.set(String(r.id), { ...r, isSaved: true });
    });

    // Add or enrich with custom recipes
    (customRecipes || []).forEach((r) => {
      const id = String(r.id);
      const existing = map.get(id) || {};
      map.set(id, {
        ...existing,
        ...r,
        isUserCreated: true,
        isSaved: true,
      });
    });

    return Array.from(map.values());
  }, [savedRecipes, customRecipes]);

  // Dynamically generate category filters based on user's actual recipes
  const dynamicCategories = useMemo(() => {
    const cats = new Set(["All"]);
    if (customRecipes.length > 0) {
      cats.add("My Recipes");
    }
    allRecipes.forEach((r) => {
      if (r.category && r.category.trim()) {
        cats.add(r.category.trim());
      }
    });
    return Array.from(cats);
  }, [allRecipes, customRecipes]);

  // Filter recipes according to active category and search keyword
  const filteredRecipes = useMemo(() => {
    return allRecipes.filter((r) => {
      let matchesCat = true;
      if (activeCategory === "My Recipes") {
        matchesCat = !!r.isUserCreated;
      } else if (activeCategory !== "All") {
        matchesCat =
          r.category && r.category.toLowerCase() === activeCategory.toLowerCase();
      }

      const q = searchQuery.toLowerCase().trim();
      if (!q) return matchesCat;

      const matchesSearch =
        (r.title && r.title.toLowerCase().includes(q)) ||
        (r.description && r.description.toLowerCase().includes(q)) ||
        (r.category && r.category.toLowerCase().includes(q)) ||
        (Array.isArray(r.tags) && r.tags.some((t) => t.toLowerCase().includes(q))) ||
        (Array.isArray(r.ingredients) &&
          r.ingredients.some((ing) => {
            const name = typeof ing === "string" ? ing : ing.name || ing.title || "";
            return name.toLowerCase().includes(q);
          }));

      return matchesCat && matchesSearch;
    });
  }, [allRecipes, activeCategory, searchQuery]);

  // Toggle Save handler
  const handleToggleSave = async (recipe) => {
    const idStr = String(recipe.id);
    const wasSaved = savedIds.includes(idStr);

    if (wasSaved) {
      setSavedIds((prev) => prev.filter((item) => item !== idStr));
      setSavedRecipes((prev) => prev.filter((item) => String(item.id) !== idStr));
      await deleteSavedRecipe(idStr);
      showNotification(`"${recipe.title}" removed from saved.`);
    } else {
      setSavedIds((prev) => [...prev, idStr]);
      setSavedRecipes((prev) => [{ ...recipe, isSaved: true }, ...prev]);
      await toggleSavedRecipe(recipe);
      showNotification(`"${recipe.title}" saved to cookbook!`);
    }
  };

  // Create or Update Custom Recipe
  const handleSaveRecipe = async (recipeData) => {
    try {
      if (editingRecipe) {
        const res = await updateCustomRecipe(editingRecipe.id, recipeData);
        if (res.success && res.data?.recipe) {
          const updated = { ...editingRecipe, ...res.data.recipe, isUserCreated: true };
          setCustomRecipes((prev) =>
            prev.map((r) => (String(r.id) === String(editingRecipe.id) ? updated : r))
          );
          setSavedRecipes((prev) =>
            prev.map((r) => (String(r.id) === String(editingRecipe.id) ? updated : r))
          );
          if (selectedRecipe && String(selectedRecipe.id) === String(editingRecipe.id)) {
            setSelectedRecipe(updated);
          }
          showNotification(`"${updated.title}" updated successfully!`);
          setEditingRecipe(null);
          return true;
        }
      } else {
        const res = await createCustomRecipe(recipeData);
        if (res.success && res.data?.recipe) {
          const created = { ...res.data.recipe, isUserCreated: true, isSaved: true };
          setCustomRecipes((prev) => [created, ...prev]);
          setSavedRecipes((prev) => [created, ...prev]);
          setSavedIds((prev) => [String(created.id), ...prev]);
          showNotification(`"${created.title}" added to your cookbook!`);
          return true;
        }
      }
    } catch (err) {
      console.error("Save recipe error:", err);
      throw err;
    }
    return false;
  };

  // Delete Any Recipe (custom or saved)
  const handleDeleteRecipe = async (recipe, e) => {
    if (e) e.stopPropagation();
    const confirmed = window.confirm(
      `Are you sure you want to delete "${recipe.title}" from your cookbook?`
    );
    if (!confirmed) return;

    try {
      const id = String(recipe.id);
      if (recipe.isUserCreated) {
        await deleteCustomRecipe(id);
      }
      await deleteSavedRecipe(id);

      setCustomRecipes((prev) => prev.filter((r) => String(r.id) !== id));
      setSavedRecipes((prev) => prev.filter((r) => String(r.id) !== id));
      setSavedIds((prev) => prev.filter((i) => i !== id));

      if (selectedRecipe && String(selectedRecipe.id) === id) {
        setSelectedRecipe(null);
      }
      showNotification(`"${recipe.title}" deleted.`);
    } catch (err) {
      console.error("Delete recipe error:", err);
    }
  };

  return (
    <FeatureLayout
      title="My Recipes & Cookbook"
      subtitle="Your personal culinary cookbook. Keep and organize your favorite recipes, secret family dishes, and cooking notes."
      badgeText="Personal Cookbook"
      badgeColor="text-[#FF9F43] bg-[#FF9F43]/15"
    >
      {/* ── Action Notice Toast ── */}
      {actionNotice && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl bg-[#FF9828] text-white shadow-xl flex items-center gap-2 text-xs font-bold animate-bounce">
          <Sparkles className="w-4 h-4" />
          <span>{actionNotice}</span>
        </div>
      )}

      {/* ── Banner Header with Chef Graphic & Quick Add ── */}
      <div
        className={`relative rounded-3xl p-6 sm:p-8 mb-8 border overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 transition-all ${
          isDark
            ? "bg-gradient-to-r from-[#171412] to-[#201A16] border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.4)]"
            : "bg-gradient-to-r from-[#FFF8EE] to-[#FFF1DE] border-[#EFE6D9] shadow-sm"
        }`}
      >
        <div className="relative z-10 max-w-xl text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-[#FF9828]/15 text-[#FF9828] mb-3">
            <ChefHat className="w-3.5 h-3.5" />
            Your Personal Cookbook
          </div>
          <h2 className="text-xl sm:text-2xl font-black mb-2 tracking-tight">
            Manage & Cook Your Own Recipes
          </h2>
          <p className="text-xs sm:text-sm opacity-75 mb-5 leading-relaxed">
            Save your homemade dishes with step-by-step instructions, ingredients checklists,
            cooking timings, and custom food artwork.
          </p>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
            <button
              type="button"
              onClick={() => {
                setEditingRecipe(null);
                setIsAddModalOpen(true);
              }}
              className="px-5 py-2.5 rounded-2xl font-bold text-xs sm:text-sm flex items-center gap-2 bg-[#FF9828] hover:bg-[#ff8c12] text-white shadow-lg shadow-orange-500/25 transition-all cursor-pointer hover:scale-[1.02]"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              Add Custom Recipe
            </button>
            <div className="px-4 py-2.5 rounded-2xl font-semibold text-xs border bg-white/5 border-white/10 text-white/80">
              {allRecipes.length} {allRecipes.length === 1 ? "Recipe" : "Recipes"} Total
            </div>
          </div>
        </div>

        {/* Chef Mascot Artwork */}
        <div className="relative flex-shrink-0 w-36 h-36 sm:w-44 sm:h-44 flex items-center justify-center">
          <img
            src={isDark ? RECIPE_ARTWORKS.headerChefDark : RECIPE_ARTWORKS.headerChefLight}
            alt="Chef mascot"
            className="w-full h-full object-contain drop-shadow-xl"
          />
        </div>
      </div>

      {/* ── Search & Filter Controls ── */}
      {allRecipes.length > 0 && (
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 mb-8">
          {/* Search Bar */}
          <div
            className={`flex items-center gap-3 px-4 py-2.5 rounded-2xl w-full lg:w-96 border transition-colors ${
              isDark
                ? "bg-[#181C26]/90 border-white/10 text-white"
                : "bg-white border-slate-200 text-slate-800 shadow-sm"
            }`}
          >
            <Search className="w-4 h-4 opacity-50 flex-shrink-0" />
            <input
              type="text"
              placeholder="Search by ingredient, dish name, or tag..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent text-xs sm:text-sm outline-none"
            />
          </div>

          {/* Categories Pills */}
          {dynamicCategories.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-2 lg:pb-0 scrollbar-none">
              {dynamicCategories.map((cat) => {
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                      isActive
                        ? "bg-[#FF9828] text-white shadow-md shadow-orange-500/25"
                        : isDark
                        ? "bg-white/[0.08] hover:bg-white/[0.14] text-white/80"
                        : "bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 shadow-sm"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── Empty State: When User Has No Recipes ── */}
      {!isLoading && allRecipes.length === 0 ? (
        <div
          className={`rounded-3xl p-12 text-center border flex flex-col items-center justify-center my-6 ${
            isDark
              ? "bg-[#161A24]/90 border-white/10"
              : "bg-white border-slate-200 shadow-sm"
          }`}
        >
          <img
            src={RECIPE_ARTWORKS.emptyRecipes}
            alt="Empty recipes"
            className="w-44 h-44 object-contain mb-5 opacity-90 drop-shadow-md"
          />
          <h3 className="text-lg sm:text-xl font-bold mb-2">
            Your Recipe Book is Empty
          </h3>
          <p className="text-xs sm:text-sm opacity-65 max-w-md mb-6 leading-relaxed">
            You don't have any saved recipes yet. Add your favorite dishes, secret family recipes,
            or quick meals to start building your personal cookbook.
          </p>
          <button
            type="button"
            onClick={() => {
              setEditingRecipe(null);
              setIsAddModalOpen(true);
            }}
            className="px-6 py-3 rounded-2xl font-bold text-xs sm:text-sm flex items-center gap-2 bg-[#FF9828] hover:bg-[#ff8c12] text-white shadow-lg shadow-orange-500/25 transition-all cursor-pointer hover:scale-[1.02]"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            Create Your First Recipe
          </button>
        </div>
      ) : !isLoading && filteredRecipes.length === 0 ? (
        /* Empty Search / Filter State */
        <div
          className={`rounded-3xl p-10 text-center border flex flex-col items-center justify-center ${
            isDark
              ? "bg-[#161A24]/90 border-white/10"
              : "bg-white border-slate-200 shadow-sm"
          }`}
        >
          <Search className="w-10 h-10 opacity-40 mb-3 text-[#FF9828]" />
          <h3 className="text-base font-bold mb-1">No matching recipes found</h3>
          <p className="text-xs opacity-60 max-w-sm mb-4">
            Try searching for a different dish name or reset your category filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory("All");
              setSearchQuery("");
            }}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#FF9828]/20 text-[#FF9828] hover:bg-[#FF9828]/30 transition-colors cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        /* ── Recipe Cards Grid (Only User's Real Recipes) ── */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredRecipes.map((recipe) => {
            const isSaved = savedIds.includes(String(recipe.id));
            const imgSrc = getRecipeImage(recipe);

            return (
              <div
                key={recipe.id}
                className={`rounded-3xl p-5 border flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 ${
                  isDark
                    ? "bg-[#161A24]/90 border-white/10 shadow-[0_12px_35px_rgba(0,0,0,0.5)] hover:border-orange-500/30"
                    : "bg-white border-slate-200 shadow-md hover:shadow-xl hover:border-orange-300"
                }`}
              >
                <div>
                  {/* Image & Badges */}
                  <div
                    className="relative w-full h-44 rounded-2xl overflow-hidden mb-4 bg-orange-500/5 cursor-pointer group"
                    onClick={() => setSelectedRecipe(recipe)}
                  >
                    <img
                      src={imgSrc}
                      alt={recipe.title}
                      className="w-full h-full object-cover select-none group-hover:scale-105 transition-transform duration-300"
                    />

                    {/* Time Pill */}
                    <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[10px] font-semibold flex items-center gap-1 shadow">
                      <Clock className="w-3 h-3 text-[#FF9828]" />
                      <span>{recipe.time || `${recipe.cookTimeMinutes || 20} min`}</span>
                    </div>

                    {/* User-created badge */}
                    {recipe.isUserCreated && (
                      <div className="absolute top-3 left-3 px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center gap-1 shadow">
                        <ChefHat className="w-3 h-3" />
                        <span>My Recipe</span>
                      </div>
                    )}

                    {/* Heart Save Toggle Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleSave(recipe);
                      }}
                      className={`absolute top-3 right-3 p-2 rounded-full cursor-pointer transition-colors ${
                        isSaved
                          ? "bg-rose-500 text-white shadow-md shadow-rose-500/30"
                          : isDark
                          ? "bg-black/50 hover:bg-black/80 text-white/70 backdrop-blur-sm"
                          : "bg-white/80 hover:bg-white text-slate-600 shadow-sm backdrop-blur-sm"
                      }`}
                      title={isSaved ? "Saved" : "Save recipe"}
                    >
                      <Heart className={`w-4 h-4 ${isSaved ? "fill-white" : ""}`} />
                    </button>
                  </div>

                  {/* Recipe Meta */}
                  <div className="flex items-center justify-between text-xs mb-2 opacity-75">
                    <span className="font-bold text-[#FF9828] uppercase text-[10px] tracking-wider">
                      {recipe.category || "General"}
                    </span>
                    <span className="flex items-center gap-1">
                      <Flame className="w-3 h-3 text-rose-500" />
                      {recipe.calories ? `${recipe.calories} kcal` : "350 kcal"}
                    </span>
                  </div>

                  <h3
                    className="text-base font-bold mb-1 line-clamp-1 cursor-pointer hover:text-[#FF9828] transition-colors"
                    onClick={() => setSelectedRecipe(recipe)}
                  >
                    {recipe.title}
                  </h3>
                  <p className="text-xs opacity-70 mb-3 line-clamp-2">
                    {recipe.description || "Fresh and flavorful homemade recipe."}
                  </p>
                </div>

                {/* Footer Actions */}
                <div>
                  <div className="flex flex-wrap gap-1 mb-3.5">
                    {(recipe.tags || [recipe.category || "Homemade"]).slice(0, 3).map((t) => (
                      <span
                        key={t}
                        className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-orange-500/10 text-[#FF9828]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedRecipe(recipe)}
                      className="flex-1 py-2.5 rounded-xl font-semibold text-xs flex items-center justify-center gap-1.5 bg-[#FF9828] hover:bg-[#ff8c12] text-white shadow-md shadow-orange-500/20 transition-all cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      View Recipe
                    </button>

                    {/* Edit for custom recipes */}
                    {recipe.isUserCreated && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingRecipe(recipe);
                          setIsAddModalOpen(true);
                        }}
                        className={`p-2 rounded-xl transition-colors cursor-pointer border ${
                          isDark
                            ? "bg-white/5 border-white/10 hover:bg-white/10 text-white/80"
                            : "bg-slate-100 border-slate-200 hover:bg-slate-200 text-slate-700"
                        }`}
                        title="Edit Recipe"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {/* Delete for any recipe */}
                    <button
                      type="button"
                      onClick={(e) => handleDeleteRecipe(recipe, e)}
                      className={`p-2 rounded-xl transition-colors cursor-pointer border ${
                        isDark
                          ? "bg-rose-500/10 border-rose-500/20 hover:bg-rose-500/20 text-rose-400"
                          : "bg-rose-50 border-rose-200 hover:bg-rose-100 text-rose-600"
                      }`}
                      title="Delete Recipe"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Add / Edit Recipe Modal ── */}
      <AddRecipeModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingRecipe(null);
        }}
        onSave={handleSaveRecipe}
        initialRecipe={editingRecipe}
      />

      {/* ── Recipe Detail & Cooking Assistant Modal ── */}
      <RecipeDetailModal
        recipe={selectedRecipe}
        isOpen={!!selectedRecipe}
        onClose={() => setSelectedRecipe(null)}
        isSaved={selectedRecipe ? savedIds.includes(String(selectedRecipe.id)) : false}
        onToggleSave={handleToggleSave}
        onEdit={(recipe) => {
          setEditingRecipe(recipe);
          setIsAddModalOpen(true);
        }}
      />
    </FeatureLayout>
  );
}
