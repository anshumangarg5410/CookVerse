import React, { useState, useEffect } from "react";
import { Heart, Clock, Flame, BookOpen, ChefHat, Pencil, Plus, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Skeleton from "react-loading-skeleton";
import { toast } from "sonner";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import FeatureLayout from "../components/layout/FeatureLayout";
import RecipeDetailModal from "../components/recipes/RecipeDetailModal";
import AddRecipeModal from "../components/recipes/AddRecipeModal";
import {
  fetchSyncData,
  deleteSavedRecipe,
  updateCustomRecipe,
  deleteCustomRecipe,
} from "../services/syncService";
import {
  getRecipeImage,
  RECIPE_ARTWORKS,
} from "../components/recipes/recipeAssets";

export default function SavedRecipesPage() {
  const { isDark } = useTheme();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const userKey = user?.id || user?.email || "anonymous";

  const [savedItems, setSavedItems] = useState([]);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [editingRecipe, setEditingRecipe] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // TanStack Query for saved recipes (cached with 5min staleTime)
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

  const handleRemove = async (id) => {
    const idStr = String(id);
    const item = savedItems.find((r) => String(r.id) === idStr);
    setSavedItems((prev) => prev.filter((item) => String(item.id) !== idStr));
    toast.info(`"${item?.title || "Recipe"}" removed from favorites.`);
    await deleteSavedRecipe(idStr);
    if (item?.isUserCreated) {
      try {
        await deleteCustomRecipe(idStr);
      } catch (_err) {
        // Silently handled if recipe was already deleted
      }
    }
    queryClient.invalidateQueries({ queryKey: ["savedRecipes", userKey] });
    queryClient.invalidateQueries({ queryKey: ["dashboardSync", userKey] });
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
        toast.success(`"${updated.title}" updated successfully!`);
        setEditingRecipe(null);
        queryClient.invalidateQueries({ queryKey: ["savedRecipes", userKey] });
        return true;
      }
    } catch (err) {
      console.error("Failed to update custom recipe:", err);
      toast.error("Failed to update recipe.");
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
      {isLoading ? (
        /* Loading Skeletons for Saved Recipes */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className={`rounded-3xl p-5 border ${
                isDark ? "bg-[#161A24]/90 border-white/10" : "bg-white border-slate-200"
              }`}
            >
              <Skeleton height={176} borderRadius={16} className="mb-4" />
              <Skeleton height={14} width="35%" className="mb-2" />
              <Skeleton height={20} width="70%" className="mb-3" />
              <Skeleton height={36} borderRadius={12} width="100%" />
            </div>
          ))}
        </div>
      ) : savedItems.length === 0 ? (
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
          <p className="text-xs opacity-60 max-w-sm mb-5">
            Add your own dishes or save recipes from your cookbook to see them here.
          </p>
          <Link
            to="/recipes"
            className="px-5 py-2.5 rounded-2xl font-bold text-xs flex items-center gap-2 bg-[#FF9828] hover:bg-[#ff8c12] text-white shadow-md shadow-orange-500/25 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Go to Recipes
          </Link>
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

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedRecipe(item)}
                    className="flex-1 py-2.5 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 bg-[#FF9828] hover:bg-[#ff8c12] text-white shadow-md shadow-orange-500/20 transition-all cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Open Recipe
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(item.id)}
                    className={`p-2.5 rounded-xl transition-colors cursor-pointer border ${
                      isDark
                        ? "bg-rose-500/10 border-rose-500/20 hover:bg-rose-500/20 text-rose-400"
                        : "bg-rose-50 border-rose-200 hover:bg-rose-100 text-rose-600"
                    }`}
                    title="Remove Recipe"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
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
