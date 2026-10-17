import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Clock, Heart, Flame, ArrowRight, ChefHat, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "../../context/ThemeContext";
import { fetchSyncData, toggleSavedRecipe } from "../../services/syncService";
import RecipeDetailModal from "../recipes/RecipeDetailModal";

export default function RecentRecipes() {
  const { isDark } = useTheme();
  const [recipes, setRecipes] = useState([]);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [loading, setLoading] = useState(true);

  // Sync real user recipes from backend
  useEffect(() => {
    let isMounted = true;
    fetchSyncData()
      .then((res) => {
        if (isMounted && res?.success && res.data) {
          const custom = Array.isArray(res.data.customRecipes) ? res.data.customRecipes : [];
          const saved = Array.isArray(res.data.savedRecipes) ? res.data.savedRecipes : [];
          const savedIds = new Set(saved.map((r) => String(r.id)));

          const combined = [
            ...custom.map((c) => ({
              ...c,
              image: c.imageUrl || c.image || "/dashboard/recipe_pasta_clean.jpg",
              time: c.time || (c.cookTimeMinutes ? `${c.cookTimeMinutes} min` : "20 min"),
              difficulty: c.difficulty || "Easy",
              isSaved: savedIds.has(String(c.id)),
            })),
            ...saved
              .filter((s) => !custom.some((c) => String(c.id) === String(s.id)))
              .map((s) => ({
                ...s,
                image: s.imageUrl || s.image || "/dashboard/recipe_pasta_clean.jpg",
                time: s.time || (s.cookTimeMinutes ? `${s.cookTimeMinutes} min` : "20 min"),
                difficulty: s.difficulty || "Easy",
                isSaved: true,
              })),
          ].slice(0, 4);

          setRecipes(combined);
        }
      })
      .catch((err) => {
        console.warn("Could not sync user recipes for dashboard:", err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleToggleFavorite = async (e, recipe) => {
    e.stopPropagation();
    const newSavedStatus = !recipe.isSaved;

    // Optimistic UI update
    setRecipes((prev) =>
      prev.map((r) => (r.id === recipe.id ? { ...r, isSaved: newSavedStatus } : r))
    );

    if (newSavedStatus) {
      toast.success(`"${recipe.title}" added to favorites!`);
    } else {
      toast.info(`"${recipe.title}" removed from favorites.`);
    }

    try {
      await toggleSavedRecipe({
        id: recipe.id,
        title: recipe.title,
        image: recipe.image || recipe.imageUrl,
        category: recipe.category,
        cookTime: recipe.time || recipe.cookTime,
        instructions: recipe.instructions,
        ingredients: recipe.ingredients,
      });
    } catch (err) {
      console.warn("Favorite toggle failed:", err);
      toast.error("Failed to update favorite status.");
    }
  };

  return (
    <section aria-labelledby="recent-recipes-heading" className="w-full">
      {/* ── Header Row ── */}
      <div className="flex items-center justify-between mb-3.5">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-[#FF922E]/15 text-[#FF922E]">
            <Flame className="w-4 h-4" />
          </div>
          <h3
            id="recent-recipes-heading"
            className={`text-base sm:text-lg font-bold leading-tight ${
              isDark ? "text-[#FFF8EF]" : "text-stone-900"
            }`}
          >
            My Recent Recipes
          </h3>
        </div>

        <Link
          to="/my-recipes"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF922E] hover:text-[#FFB347] transition-colors"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* ── Content Grid or Empty State ── */}
      {!loading && recipes.length === 0 ? (
        <div
          className={`rounded-2xl p-6 sm:p-8 border text-center flex flex-col items-center justify-center transition-colors ${
            isDark ? "bg-[#1C1611]/60 border-white/10" : "bg-white border-[#EAE2D5] shadow-2xs"
          }`}
        >
          <div className="w-12 h-12 rounded-2xl bg-[#FF922E]/15 text-[#FF922E] flex items-center justify-center mb-3">
            <ChefHat className="w-6 h-6" />
          </div>
          <h4 className={`text-base font-bold mb-1 ${isDark ? "text-white" : "text-stone-900"}`}>
            You haven't added any recipes yet
          </h4>
          <p className={`text-xs max-w-sm mb-4 leading-relaxed ${isDark ? "text-stone-400" : "text-stone-500"}`}>
            Create your own delicious dish in your cookbook or explore thousands of recipes.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/my-recipes"
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#FF7A00] to-[#FF922E] shadow-sm hover:shadow transition-all inline-flex items-center gap-1.5"
            >
              <ChefHat className="w-3.5 h-3.5" />
              <span>Add Your First Recipe</span>
            </Link>
            <Link
              to="/recipes"
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all inline-flex items-center gap-1.5 ${
                isDark
                  ? "border-white/10 text-stone-300 hover:text-white"
                  : "border-stone-200 text-stone-700 hover:text-stone-900"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-[#FF922E]" />
              <span>Explore Recipes</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 sm:gap-4">
          {recipes.map((recipe) => (
            <div
              key={recipe.id}
              onClick={() => setSelectedRecipe(recipe)}
              className={`group rounded-2xl p-2.5 sm:p-3 border transition-all duration-300 cursor-pointer select-none flex flex-col justify-between hover:-translate-y-1 ${
                isDark
                  ? "bg-[#1C1611]/90 border-white/10 hover:border-white/20 shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
                  : "bg-white border-[#EAE2D5] hover:border-stone-300 shadow-[0_6px_20px_rgba(50,30,10,0.06)]"
              }`}
            >
              {/* Image Thumbnail Container */}
              <div className="relative w-full h-32 sm:h-36 rounded-xl overflow-hidden bg-stone-900/60 mb-2.5">
                <img
                  src={recipe.image}
                  alt={recipe.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src = "/dashboard/recipe_pasta_clean.jpg";
                  }}
                />

                {/* Heart Favorite Button */}
                <button
                  type="button"
                  onClick={(e) => handleToggleFavorite(e, recipe)}
                  aria-label={recipe.isSaved ? "Remove from saved recipes" : "Save recipe"}
                  className={`absolute top-2 right-2 p-1.5 rounded-full backdrop-blur-md transition-all duration-200 cursor-pointer ${
                    recipe.isSaved
                      ? "bg-[#FF5A52] text-white shadow-[0_0_12px_rgba(255,90,82,0.6)]"
                      : "bg-black/50 text-white/80 hover:text-white hover:bg-black/70"
                  }`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${recipe.isSaved ? "fill-current" : ""}`}
                  />
                </button>
              </div>

              {/* Title & Metadata */}
              <div className="flex-1 flex flex-col justify-between">
                <h4
                  className={`text-[14px] sm:text-[14.5px] font-bold tracking-tight leading-snug line-clamp-1 mb-2 group-hover:text-[#FF922E] transition-colors ${
                    isDark ? "text-[#FFF8EF]" : "text-stone-900"
                  }`}
                >
                  {recipe.title}
                </h4>

                {/* Time & Difficulty Badges */}
                <div
                  className={`flex items-center justify-between text-xs ${
                    isDark ? "text-stone-400" : "text-stone-600"
                  }`}
                >
                  <div className="flex items-center gap-1 text-[11px] sm:text-xs">
                    <Clock className="w-3.5 h-3.5 text-[#FF922E]" />
                    <span>{recipe.time}</span>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase ${
                      recipe.difficulty === "Easy"
                        ? "bg-[#32D583]/15 text-[#32D583] border border-[#32D583]/30"
                        : "bg-[#FFB347]/15 text-[#FFB347] border border-[#FFB347]/30"
                    }`}
                  >
                    {recipe.difficulty}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Recipe Detail Modal ── */}
      {selectedRecipe && (
        <RecipeDetailModal
          recipe={selectedRecipe}
          isOpen={!!selectedRecipe}
          onClose={() => setSelectedRecipe(null)}
          isSaved={selectedRecipe.isSaved}
          onToggleSave={() =>
            handleToggleFavorite({ stopPropagation: () => {} }, selectedRecipe)
          }
        />
      )}
    </section>
  );
}
