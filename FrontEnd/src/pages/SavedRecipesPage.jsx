import React, { useState, useEffect } from "react";
import { Heart, Clock, Flame, BookOpen, ChefHat, Pencil, Sparkles } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import FeatureLayout from "../components/layout/FeatureLayout";
import RecipeDetailModal from "../components/recipes/RecipeDetailModal";
import AddRecipeModal from "../components/recipes/AddRecipeModal";
import { RECIPES } from "../data/recipes";
import {
  fetchSyncData,
  deleteSavedRecipe,
  updateCustomRecipe,
} from "../services/syncService";
import {
  getRecipeImage,
  RECIPE_ARTWORKS,
} from "../components/recipes/recipeAssets";

export default function SavedRecipesPage() {
  const { isDark } = useTheme();
  const [savedItems, setSavedItems] = useState([
    RECIPES[0],
    RECIPES[1],
  ]);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [editingRecipe, setEditingRecipe] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;
    fetchSyncData().then((res) => {
      if (isMounted && res.success && res.data?.savedRecipes && res.data.savedRecipes.length > 0) {
        // Map saved recipes against full recipe data if available
        const enriched = res.data.savedRecipes.map((saved) => {
          const match = RECIPES.find((r) => String(r.id) === String(saved.id));
          return match ? { ...match, ...saved, isSaved: true } : { ...saved, isSaved: true };
        });
        setSavedItems(enriched);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const handleRemove = async (id) => {
    const idStr = String(id);
    setSavedItems((prev) => prev.filter((item) => String(item.id) !== idStr));
    await deleteSavedRecipe(idStr);
  };

  const handleToggleSave = async (recipe) => {
    await handleRemove(recipe.id);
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
        setEditingRecipe(null);
        return true;
      }
    } catch (err) {
      console.error("Failed to update custom recipe:", err);
      throw err;
    }
    return false;
  };

  return (
    <FeatureLayout
      title="Saved Recipes & Favorites"
      subtitle="Your curated library of bookmark recipes, custom tweaks, and favorite chef creations ready to cook anytime."
      badgeText="Personal Cookbook"
      badgeColor="text-[#F43F5E] bg-[#F43F5E]/15"
    >
      {savedItems.length === 0 ? (
        <div
          className={`rounded-3xl p-12 text-center border flex flex-col items-center justify-center ${
            isDark
              ? "bg-[#161A24]/90 border-white/10"
              : "bg-white border-slate-200 shadow-sm"
          }`}
        >
          <img
            src={RECIPE_ARTWORKS.savedRecipesChef}
            alt="Saved recipes mascot"
            className="w-40 h-40 object-contain mb-4 opacity-85"
          />
          <h3 className="text-lg font-bold mb-1">No saved recipes yet</h3>
          <p className="text-xs opacity-60 max-w-sm mb-4">
            Tap the heart icon on any recipe from the Discover page to save it to your personal cookbook.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedItems.map((item) => {
            const imgSrc = getRecipeImage(item);

            return (
              <div
                key={item.id}
                className={`rounded-3xl p-5 border flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 ${
                  isDark
                    ? "bg-[#161A24]/90 border-white/10 shadow-[0_12px_35px_rgba(0,0,0,0.5)] hover:border-rose-500/30"
                    : "bg-white border-slate-200 shadow-md hover:shadow-xl"
                }`}
              >
                <div>
                  <div
                    className="relative w-full h-44 rounded-2xl overflow-hidden mb-4 bg-rose-500/5 cursor-pointer group"
                    onClick={() => setSelectedRecipe(item)}
                  >
                    <img
                      src={imgSrc}
                      alt={item.title}
                      className="w-full h-full object-cover select-none group-hover:scale-105 transition-transform duration-300"
                    />

                    {/* My Recipe badge */}
                    {item.isUserCreated && (
                      <div className="absolute top-3 left-3 px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center gap-1 shadow">
                        <ChefHat className="w-3 h-3" />
                        <span>My Recipe</span>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemove(item.id);
                      }}
                      className="absolute top-3 right-3 p-2 rounded-full bg-rose-500 text-white shadow-md shadow-rose-500/30 hover:bg-rose-600 transition-colors cursor-pointer"
                      title="Remove from Saved"
                    >
                      <Heart className="w-4 h-4 fill-white" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold text-rose-500 uppercase tracking-wider">
                      {item.category || "General"}
                    </span>
                    {item.isUserCreated && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingRecipe(item);
                          setIsAddModalOpen(true);
                        }}
                        className="text-xs text-[#FF9828] hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                        Edit
                      </button>
                    )}
                  </div>

                  <h3
                    className="text-base font-bold mt-1 mb-2 line-clamp-1 cursor-pointer hover:text-rose-500 transition-colors"
                    onClick={() => setSelectedRecipe(item)}
                  >
                    {item.title}
                  </h3>

                  <div className="flex items-center gap-3 text-xs opacity-75 mb-4">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#FF9F43]" />
                      {item.time || (item.cookTimeMinutes ? `${item.cookTimeMinutes} mins` : "20 mins")}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5 text-rose-500" />
                      {item.calories ? `${item.calories} kcal` : "350 kcal"}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedRecipe(item)}
                  className="w-full py-2.5 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 bg-[#FF9828] hover:bg-[#ff8c12] text-white shadow-md shadow-orange-500/20 transition-all cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Open Recipe & Cooking Steps
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Add / Edit Modal for Saved Custom Recipes ── */}
      <AddRecipeModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingRecipe(null);
        }}
        onSave={handleSaveEditedRecipe}
        initialRecipe={editingRecipe}
      />

      {/* ── Recipe Detail & Cooking Assistant Modal ── */}
      <RecipeDetailModal
        recipe={selectedRecipe}
        isOpen={!!selectedRecipe}
        onClose={() => setSelectedRecipe(null)}
        isSaved={true}
        onToggleSave={handleToggleSave}
        onEdit={(recipe) => {
          setEditingRecipe(recipe);
          setIsAddModalOpen(true);
        }}
      />
    </FeatureLayout>
  );
}
