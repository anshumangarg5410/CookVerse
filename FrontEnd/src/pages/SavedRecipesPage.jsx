import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Heart, Sparkles, BookOpen, Clock, Utensils, Search } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Skeleton from "react-loading-skeleton";
import { toast } from "sonner";

import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import DashboardLayout from "../components/dashboard/DashboardLayout";
import SavedRecipesQuickActions from "../components/saved-recipes/SavedRecipesQuickActions";
import SavedRecipesFilterTabs from "../components/saved-recipes/SavedRecipesFilterTabs";
import SavedRecipeCard from "../components/saved-recipes/SavedRecipeCard";
import RecipeDetailModal from "../components/recipes/RecipeDetailModal";
import AddRecipeModal from "../components/recipes/AddRecipeModal";
import {
  fetchSyncData,
  deleteSavedRecipe,
  updateCustomRecipe,
  deleteCustomRecipe,
  addShoppingItem,
} from "../services/syncService";

export default function SavedRecipesPage() {
  const { isDark } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const userKey = user?.id || user?.email || "anonymous";

  // ── States ──
  const [savedItems, setSavedItems] = useState([]);
  const [activeTab, setActiveTab] = useState("all"); // 'all' | 'quick' | 'protein' | 'veg' | 'creations'
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDietary, setSelectedDietary] = useState([]);
  const [sortBy, setSortBy] = useState("newest");
  const [viewMode, setViewMode] = useState("grid");

  // Modals state
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [editingRecipe, setEditingRecipe] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // ── 1. Load Sync Data using TanStack Query ──
  const { data: syncData, isLoading } = useQuery({
    queryKey: ["savedRecipes", userKey],
    queryFn: async () => {
      const res = await fetchSyncData();
      return res?.success && res.data ? res.data : { savedRecipes: [] };
    },
    staleTime: 1000 * 60 * 5,
  });

  useEffect(() => {
    if (syncData?.savedRecipes) {
      setSavedItems(syncData.savedRecipes.map((r) => ({ ...r, isSaved: true })));
    }
  }, [syncData]);

  // Handle Search Query from URL if provided (?q=...)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get("q");
    if (q) setSearchQuery(q);
  }, [location.search]);

  // ── 2. Live Tab Counts ──
  const counts = useMemo(() => {
    let all = savedItems.length;
    let quick = 0;
    let protein = 0;
    let veg = 0;
    let creations = 0;

    savedItems.forEach((r) => {
      const timeNum =
        r.cookTimeMinutes ||
        (typeof r.cookTime === "number" ? r.cookTime : parseInt(r.cookTime) || 25);
      if (timeNum <= 25) quick++;

      const protNum = r.protein || 0;
      const isHighProtTag = (r.dietaryTags || []).some((t) =>
        t.toLowerCase().includes("protein")
      );
      if (protNum >= 15 || isHighProtTag) protein++;

      const isVegTag =
        (r.category || "").toLowerCase().includes("veg") ||
        (r.dietaryTags || []).some(
          (t) => t.toLowerCase().includes("veg") && !t.toLowerCase().includes("non")
        );
      if (isVegTag) veg++;

      if (r.isUserCreated) creations++;
    });

    return { all, quick, protein, veg, creations };
  }, [savedItems]);

  // ── 3. Filter and Sort Logic ──
  const filteredRecipes = useMemo(() => {
    return savedItems.filter((recipe) => {
      // A. Tab Filter
      if (activeTab === "quick") {
        const timeNum =
          recipe.cookTimeMinutes ||
          (typeof recipe.cookTime === "number" ? recipe.cookTime : parseInt(recipe.cookTime) || 25);
        if (timeNum > 25) return false;
      }
      if (activeTab === "protein") {
        const protNum = recipe.protein || 0;
        const isHighProtTag = (recipe.dietaryTags || []).some((t) =>
          t.toLowerCase().includes("protein")
        );
        if (protNum < 15 && !isHighProtTag) return false;
      }
      if (activeTab === "veg") {
        const isVegTag =
          (recipe.category || "").toLowerCase().includes("veg") ||
          (recipe.dietaryTags || []).some(
            (t) => t.toLowerCase().includes("veg") && !t.toLowerCase().includes("non")
          );
        if (!isVegTag) return false;
      }
      if (activeTab === "creations") {
        if (!recipe.isUserCreated) return false;
      }

      // B. Search Query Filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const titleMatch = (recipe.title || recipe.name || "").toLowerCase().includes(q);
        const descMatch = (recipe.description || "").toLowerCase().includes(q);
        const categoryMatch = (recipe.category || "").toLowerCase().includes(q);
        const ingMatch = Array.isArray(recipe.ingredients)
          ? recipe.ingredients.some((i) =>
              (typeof i === "string" ? i : i.name || "").toLowerCase().includes(q)
            )
          : false;

        if (!titleMatch && !descMatch && !categoryMatch && !ingMatch) return false;
      }

      // C. Dietary Tags Filter
      if (selectedDietary.length > 0) {
        const allTags = [
          ...(recipe.dietaryTags || []),
          ...(recipe.tags || []),
          recipe.category || "",
        ].map((t) => t.toLowerCase());

        const hasAll = selectedDietary.every((d) =>
          allTags.some((t) => t.includes(d.toLowerCase()))
        );
        if (!hasAll) return false;
      }

      return true;
    });
  }, [savedItems, activeTab, searchQuery, selectedDietary]);

  const sortedRecipes = useMemo(() => {
    const list = [...filteredRecipes];
    if (sortBy === "newest") {
      return list.sort(
        (a, b) => new Date(b.createdAt || b.savedAt || 0) - new Date(a.createdAt || a.savedAt || 0)
      );
    }
    if (sortBy === "oldest") {
      return list.sort(
        (a, b) => new Date(a.createdAt || a.savedAt || 0) - new Date(b.createdAt || b.savedAt || 0)
      );
    }
    if (sortBy === "az") {
      return list.sort((a, b) => (a.title || a.name || "").localeCompare(b.title || b.name || ""));
    }
    if (sortBy === "za") {
      return list.sort((a, b) => (b.title || b.name || "").localeCompare(a.title || a.name || ""));
    }
    if (sortBy === "time") {
      return list.sort(
        (a, b) =>
          (a.cookTimeMinutes || parseInt(a.cookTime) || 20) -
          (b.cookTimeMinutes || parseInt(b.cookTime) || 20)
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

  // ── 4. Action Handlers ──
  const handleRemove = async (recipe) => {
    const idStr = String(recipe.id);
    const itemTitle = recipe.title || recipe.name || "Recipe";

    // Optimistic UI update
    setSavedItems((prev) => prev.filter((r) => String(r.id) !== idStr));
    toast.info(`"${itemTitle}" removed from saved favorites.`);

    try {
      await deleteSavedRecipe(idStr);
      if (recipe.isUserCreated) {
        try {
          await deleteCustomRecipe(idStr);
        } catch (_err) {
          // Handled silently
        }
      }
      queryClient.invalidateQueries({ queryKey: ["savedRecipes", userKey] });
      queryClient.invalidateQueries({ queryKey: ["dashboardSync", userKey] });
    } catch (err) {
      console.error("Failed to remove saved recipe:", err);
      toast.error("Failed to sync removal with server.");
    }
  };

  const handleAddToShoppingList = async (recipe) => {
    const ingredients = recipe.ingredients || [];
    if (ingredients.length === 0) {
      toast.info("No ingredients specified in this recipe.");
      return;
    }

    let addedCount = 0;
    try {
      for (const ing of ingredients.slice(0, 8)) {
        const name = typeof ing === "string" ? ing : ing.name;
        if (name) {
          await addShoppingItem({ name, category: "Groceries" });
          addedCount++;
        }
      }
      queryClient.invalidateQueries({ queryKey: ["shoppingList", userKey] });
      toast.success(`Added ${addedCount} ingredients to your shopping list!`);
    } catch (err) {
      console.error("Failed adding to shopping list:", err);
      toast.error("Could not add items to shopping list.");
    }
  };

  const handleAddToMealPlan = (recipe) => {
    toast.success(`Opening meal planner with "${recipe.title || recipe.name}"...`);
    navigate("/meal-planner");
  };

  const handleSaveEditedRecipe = async (recipeData) => {
    if (!editingRecipe) return false;
    try {
      const res = await updateCustomRecipe(editingRecipe.id, recipeData);
      if (res.success && res.data?.recipe) {
        const updated = { ...editingRecipe, ...res.data.recipe, isSaved: true };
        setSavedItems((prev) =>
          prev.map((r) => (String(r.id) === String(editingRecipe.id) ? updated : r))
        );
        if (selectedRecipe && String(selectedRecipe.id) === String(editingRecipe.id)) {
          setSelectedRecipe(updated);
        }
        toast.success(`"${updated.title}" updated successfully!`);
        setEditingRecipe(null);
        setIsAddModalOpen(false);
        queryClient.invalidateQueries({ queryKey: ["savedRecipes", userKey] });
        return true;
      }
    } catch (err) {
      console.error("Failed to update recipe:", err);
      toast.error("Failed to update recipe.");
    }
    return false;
  };

  const clearAllFilters = () => {
    setSearchQuery("");
    setSelectedDietary([]);
    setActiveTab("all");
    setSortBy("newest");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 sm:space-y-7 pb-12">
        {/* ── 1. Compact Header (Replaces oversized hero banner) ── */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-black/[0.06] dark:border-white/[0.08]"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500 shrink-0 shadow-2xs">
              <Heart className="w-5 h-5 fill-rose-500 text-rose-500" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black font-serif tracking-tight text-stone-900 dark:text-white leading-tight">
                Saved Recipes
              </h1>
              <p className="text-xs sm:text-[13px] text-stone-600 dark:text-stone-400 mt-0.5">
                Your curated personal library of saved dishes, AI favorites, and bookmarked recipes ready to cook anytime.
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-500/10 border border-rose-500/25 text-rose-500 text-xs font-semibold self-start sm:self-auto shadow-2xs">
            <span>Favorite Dishes</span>
            <span>❤️</span>
          </div>
        </motion.div>

        {/* ── 2. Quick Action Cards ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.08 }}
        >
          <SavedRecipesQuickActions />
        </motion.div>

        {/* ── 3. Filter Tabs Bar with Live Database Counts & Search ── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.12 }}
        >
          <SavedRecipesFilterTabs
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            counts={counts}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            sortBy={sortBy}
            onSortChange={setSortBy}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            selectedDietary={selectedDietary}
            onToggleDietary={(tag) => {
              setSelectedDietary((prev) =>
                prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
              );
            }}
            onClearFilters={clearAllFilters}
          />
        </motion.div>

        {/* ── 4. Recipe Cards Responsive Grid / List ── */}
        {isLoading ? (
          /* Loading Skeletons */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((idx) => (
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
                <SavedRecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  onView={(r) => setSelectedRecipe(r)}
                  onRemove={handleRemove}
                  onEdit={(r) => {
                    setEditingRecipe(r);
                    setIsAddModalOpen(true);
                  }}
                  onAddToShoppingList={handleAddToShoppingList}
                  onAddToMealPlan={handleAddToMealPlan}
                  viewMode="grid"
                />
              ))}
            </div>
          ) : (
            /* List View */
            <div className="flex flex-col gap-4">
              {sortedRecipes.map((recipe) => (
                <SavedRecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  onView={(r) => setSelectedRecipe(r)}
                  onRemove={handleRemove}
                  onEdit={(r) => {
                    setEditingRecipe(r);
                    setIsAddModalOpen(true);
                  }}
                  onAddToShoppingList={handleAddToShoppingList}
                  onAddToMealPlan={handleAddToMealPlan}
                  viewMode="list"
                />
              ))}
            </div>
          )
        ) : savedItems.length > 0 ? (
          /* Filter Empty State (no recipes match current query / tab) */
          <div
            className={`w-full rounded-3xl p-8 sm:p-12 text-center border flex flex-col items-center justify-center transition-all ${
              isDark
                ? "bg-[#18130E] border-white/10"
                : "bg-white border-stone-200/90 shadow-2xs"
            }`}
          >
            <div className="w-16 h-16 rounded-full bg-[#FF922E]/15 text-[#FF922E] flex items-center justify-center mb-4">
              <Search className="w-8 h-8" />
            </div>

            <h3
              className={`text-xl sm:text-2xl font-bold tracking-tight ${
                isDark ? "text-[#FFF8EF]" : "text-stone-900"
              }`}
            >
              No matching favorites found
            </h3>

            <p
              className={`text-xs sm:text-sm max-w-md mt-2 mb-6 ${
                isDark ? "text-stone-400" : "text-stone-500"
              }`}
            >
              We couldn't find any saved recipes matching your active filters or search terms. Try clearing your filters to see all your bookmarked recipes.
            </p>

            <button
              type="button"
              onClick={clearAllFilters}
              className="px-6 py-3 rounded-2xl bg-[#FF922E] hover:bg-[#E67E22] text-white font-bold text-xs sm:text-sm cursor-pointer shadow-sm transition-all"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          /* Global Empty State (0 saved recipes bookmarked yet) */
          <div
            className={`w-full rounded-3xl p-8 sm:p-12 text-center border flex flex-col items-center justify-center transition-all ${
              isDark
                ? "bg-[#18130E] border-white/10"
                : "bg-white border-stone-200/90 shadow-2xs"
            }`}
          >
            <div className="relative mb-5">
              <img
                src="/assets/my-recipes/saved_recipes_hero_chef.png"
                alt="CookVerse Robot Chef with Heart"
                className="w-32 sm:w-40 h-auto object-contain mx-auto drop-shadow-md"
              />
            </div>

            <h3
              className={`text-xl sm:text-2xl font-bold tracking-tight ${
                isDark ? "text-[#FFF8EF]" : "text-stone-900"
              }`}
            >
              Your recipe vault is waiting!
            </h3>

            <p
              className={`text-xs sm:text-sm max-w-md mt-2 mb-6 ${
                isDark ? "text-stone-400" : "text-stone-500"
              }`}
            >
              You haven't bookmarked any recipes yet. Browse recipes created by AI or from your cookbook, and click the heart icon on any recipe to save it here for quick access.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => navigate("/recipes")}
                className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-[#FF922E] hover:bg-[#E67E22] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shadow-sm transition-all"
              >
                <Sparkles className="w-4 h-4" />
                <span>Explore AI Recipes</span>
              </button>

              <button
                type="button"
                onClick={() => navigate("/cookbook")}
                className={`w-full sm:w-auto px-6 py-3 rounded-2xl border font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition-all ${
                  isDark
                    ? "bg-white/5 border-white/10 text-stone-200 hover:bg-white/10"
                    : "bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100"
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span>Browse My Cookbook</span>
              </button>
            </div>
          </div>
        )}

        {/* ── 5. Interactive Modals ── */}
        {selectedRecipe && (
          <RecipeDetailModal
            recipe={selectedRecipe}
            isOpen={Boolean(selectedRecipe)}
            onClose={() => setSelectedRecipe(null)}
            isSaved={true}
            onToggleSave={() => handleRemove(selectedRecipe)}
            onEdit={
              selectedRecipe.isUserCreated
                ? () => {
                    setEditingRecipe(selectedRecipe);
                    setIsAddModalOpen(true);
                  }
                : undefined
            }
          />
        )}

        {isAddModalOpen && (
          <AddRecipeModal
            isOpen={isAddModalOpen}
            onClose={() => {
              setIsAddModalOpen(false);
              setEditingRecipe(null);
            }}
            onSave={handleSaveEditedRecipe}
            initialData={editingRecipe}
          />
        )}
      </div>
    </DashboardLayout>
  );
}
