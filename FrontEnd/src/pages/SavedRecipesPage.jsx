import React, { useState, useEffect } from "react";
import { Heart, Clock, Flame, Bookmark, Trash2, ArrowRight, BookOpen } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import FeatureLayout from "../components/layout/FeatureLayout";
import RecipeDetailModal from "../components/recipes/RecipeDetailModal";
import { RECIPES } from "../data/recipes";
import { fetchSyncData, deleteSavedRecipe, toggleSavedRecipe } from "../services/syncService";

export default function SavedRecipesPage() {
  const { isDark } = useTheme();
  const [savedItems, setSavedItems] = useState([
    RECIPES[0],
    RECIPES[1],
  ]);
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  useEffect(() => {
    let isMounted = true;
    fetchSyncData().then((res) => {
      if (isMounted && res.success && res.data?.savedRecipes && res.data.savedRecipes.length > 0) {
        // Map saved recipes against full recipe data if available
        const enriched = res.data.savedRecipes.map((saved) => {
          const match = RECIPES.find((r) => String(r.id) === String(saved.id));
          return match ? { ...match, ...saved } : saved;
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

  return (
    <FeatureLayout
      title="Saved Recipes & Favorites"
      subtitle="Your curated library of bookmark recipes, custom tweaks, and favorite chef creations ready to cook anytime."
      badgeText="Personal Cookbook"
      badgeColor="text-[#F43F5E] bg-[#F43F5E]/15"
    >
      {savedItems.length === 0 ? (
        <div
          className={`rounded-3xl p-12 text-center border ${
            isDark
              ? "bg-[#161A24]/90 border-white/10"
              : "bg-white border-slate-200 shadow-sm"
          }`}
        >
          <Heart className="w-12 h-12 text-rose-500/40 mx-auto mb-3" />
          <h3 className="text-lg font-bold mb-1">No saved recipes yet</h3>
          <p className="text-xs opacity-60">
            Tap the heart icon on any recipe from the Discover page to save it to your cookbook.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedItems.map((item) => (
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
                  className="relative w-full h-44 rounded-2xl overflow-hidden mb-4 bg-rose-500/5 cursor-pointer"
                  onClick={() => setSelectedRecipe(item)}
                >
                  <img
                    src={item.imageUrl || item.image}
                    alt={item.title}
                    className="w-full h-full object-cover select-none hover:scale-105 transition-transform"
                  />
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

                <span className="text-[11px] font-bold text-rose-500 uppercase tracking-wider">
                  {item.category}
                </span>
                <h3
                  className="text-base font-bold mt-1 mb-2 line-clamp-1 cursor-pointer hover:text-rose-500 transition-colors"
                  onClick={() => setSelectedRecipe(item)}
                >
                  {item.title}
                </h3>

                <div className="flex items-center gap-3 text-xs opacity-75 mb-4">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#FF9F43]" />
                    {item.time || `${item.cookTimeMinutes} mins`}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-rose-500" />
                    {item.calories} kcal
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
          ))}
        </div>
      )}

      {/* ── Recipe Detail & Cooking Assistant Modal ── */}
      <RecipeDetailModal
        recipe={selectedRecipe}
        isOpen={!!selectedRecipe}
        onClose={() => setSelectedRecipe(null)}
        isSaved={true}
        onToggleSave={handleToggleSave}
      />
    </FeatureLayout>
  );
}
