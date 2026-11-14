import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Heart,
  Clock,
  Flame,
  ArrowRight,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { discoverPersonalizedRecipes } from "../../services/mealDbService";
import { toggleSavedRecipe } from "../../services/syncService";
import { useAuth } from "../../context/AuthContext";
import { useAuthModal } from "../../context/AuthModalContext";
import { useTheme } from "../../context/ThemeContext";
import RecipeDetailModal from "../recipes/RecipeDetailModal";

const FILTER_CHIPS = [
  "All",
  "Vegetarian",
  "Quick & Easy",
  "High Protein",
  "Indian",
  "Italian",
  "Healthy",
  "Desserts",
];

export default function PopularRecipesSection() {
  const { isDark } = useTheme();
  const { isAuthenticated } = useAuth();
  const { openLogin } = useAuthModal();

  const [activeFilter, setActiveFilter] = useState("All");
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [savedRecipeIds, setSavedRecipeIds] = useState(new Set());
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Load recipes based on filter
  const fetchRecipesForFilter = async (filter) => {
    setLoading(true);
    setError(null);

    const options = { limit: 6 };
    if (filter === "Vegetarian") options.dietType = "Vegetarian";
    else if (filter === "Indian") options.cuisine = "Indian";
    else if (filter === "Italian") options.cuisine = "Italian";
    else if (filter === "Desserts") options.mealType = "Dessert";
    else if (filter === "Quick & Easy") options.cookingTime = "quick";

    try {
      const fetched = await discoverPersonalizedRecipes([], options);
      if (Array.isArray(fetched) && fetched.length > 0) {
        setRecipes(fetched.slice(0, 6));
      } else {
        setRecipes([]);
      }
    } catch (err) {
      setError("Unable to load recipes at this moment. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecipesForFilter(activeFilter);
  }, [activeFilter]);

  // Handle Save / Favorite
  const handleToggleSave = async (e, recipe) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.info("Please sign in to save recipes to your collection.");
      openLogin();
      return;
    }

    const id = recipe.id || recipe._id;
    const isCurrentlySaved = savedRecipeIds.has(id);

    // Optimistic toggle
    setSavedRecipeIds((prev) => {
      const next = new Set(prev);
      if (isCurrentlySaved) next.delete(id);
      else next.add(id);
      return next;
    });

    try {
      await toggleSavedRecipe(recipe);
      toast.success(isCurrentlySaved ? "Recipe removed from favorites" : "Recipe saved to your favorites!");
    } catch (err) {
      // Revert on failure
      setSavedRecipeIds((prev) => {
        const next = new Set(prev);
        if (isCurrentlySaved) next.add(id);
        else next.delete(id);
        return next;
      });
      toast.error("Could not update saved recipe");
    }
  };

  const handleCardClick = (recipe) => {
    setSelectedRecipe(recipe);
    setIsModalOpen(true);
  };

  return (
    <section
      id="recipes"
      className={`scroll-mt-24 sm:scroll-mt-28 relative w-full py-20 sm:py-24 px-4 sm:px-6 lg:px-12 select-none transition-colors duration-500 ${
        isDark ? "bg-[#10141C]" : "bg-[#F7F3EB]"
      }`}
    >
      {/* Background Glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className={`absolute top-[20%] right-[10%] w-[500px] h-[500px] rounded-full blur-[150px] transition-colors duration-500 ${
            isDark ? "bg-[#FF8A24]/10" : "bg-[#FF8A24]/8"
          }`}
        />
        <div
          className={`absolute bottom-[10%] left-[5%] w-[450px] h-[450px] rounded-full blur-[130px] transition-colors duration-500 ${
            isDark ? "bg-[#FFAD45]/8" : "bg-[#FFAD45]/6"
          }`}
        />
      </div>

      <div className="relative z-10 max-w-[1380px] mx-auto">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-14">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF8A24]/10 border border-[#FF8A24]/30 mb-3">
              <Sparkles className="w-3.5 h-3.5 text-[#FF8A24]" />
              <span className="text-[10px] sm:text-[11px] font-mono font-bold tracking-[0.2em] uppercase text-[#FFAD45]">
                EXPLORE & GET INSPIRED
              </span>
            </div>

            <h2
              className={`text-3xl sm:text-4xl lg:text-5xl font-black font-heading tracking-tight transition-colors duration-500 ${
                isDark ? "text-[#F8F7F4]" : "text-stone-900"
              }`}
            >
              Popular <span className="text-[#FF8A24]">Recipes</span>
            </h2>

            <p
              className={`text-sm sm:text-base mt-2 max-w-xl transition-colors duration-500 ${
                isDark ? "text-[#A7A9B1]" : "text-stone-600"
              }`}
            >
              Discover a world of flavors with recipes for every taste and occasion.
            </p>
          </div>

          <Link
            to="/recipes"
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all duration-300 w-fit group border shadow-sm ${
              isDark
                ? "bg-[#151A23] border-white/[0.12] text-[#F8F7F4] hover:border-[#FF8A24] hover:text-[#FF8A24]"
                : "bg-white border-stone-200 text-stone-800 hover:border-[#FF8A24] hover:text-[#FF8A24]"
            }`}
          >
            <span>View All Recipes</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Filter Chips Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 sm:mb-10 scrollbar-none">
          {FILTER_CHIPS.map((chip) => {
            const isActive = activeFilter === chip;
            return (
              <button
                key={chip}
                type="button"
                onClick={() => setActiveFilter(chip)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-all duration-200 cursor-pointer ${
                  isActive
                    ? "bg-[#FF8A24] text-black font-bold shadow-md shadow-[#FF8A24]/30 scale-105"
                    : isDark
                      ? "bg-[#151A23] text-[#A7A9B1] border border-white/[0.08] hover:bg-[#1C222E] hover:text-white"
                      : "bg-white text-stone-600 border border-stone-200 hover:bg-stone-50 hover:text-stone-900 shadow-sm"
                }`}
              >
                {chip}
              </button>
            );
          })}
        </div>

        {/* Content State: Loading, Error, Empty, or Recipes Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className={`rounded-3xl p-4 flex flex-col gap-4 animate-pulse border ${
                  isDark ? "bg-[#151A23] border-white/[0.08]" : "bg-white border-stone-200"
                }`}
              >
                <div className={`w-full h-48 rounded-2xl ${isDark ? "bg-[#0B0F17]" : "bg-stone-100"}`} />
                <div className={`h-5 rounded-md w-3/4 ${isDark ? "bg-white/10" : "bg-stone-200"}`} />
                <div className="flex justify-between items-center pt-2">
                  <div className={`h-4 rounded w-1/4 ${isDark ? "bg-white/10" : "bg-stone-200"}`} />
                  <div className={`h-4 rounded w-1/4 ${isDark ? "bg-white/10" : "bg-stone-200"}`} />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div
            className={`flex flex-col items-center justify-center p-12 rounded-3xl border text-center max-w-md mx-auto ${
              isDark ? "bg-[#151A23] border-white/[0.08]" : "bg-white border-stone-200"
            }`}
          >
            <AlertCircle className="w-10 h-10 text-[#FF8A24] mb-3" />
            <p className={`text-sm mb-4 ${isDark ? "text-[#A7A9B1]" : "text-stone-600"}`}>{error}</p>
            <button
              type="button"
              onClick={() => fetchRecipesForFilter(activeFilter)}
              className="flex items-center gap-2 px-5 py-2 rounded-full bg-[#FF8A24] text-black font-bold text-xs uppercase tracking-wider"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        ) : recipes.length === 0 ? (
          <div className={`text-center py-16 ${isDark ? "text-[#A7A9B1]" : "text-stone-500"}`}>
            <p className="text-base font-semibold">No recipes found for "{activeFilter}".</p>
            <p className="text-xs mt-1">Try selecting another filter chip above.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {recipes.map((recipe, idx) => {
              const id = recipe.id || recipe._id;
              const isSaved = savedRecipeIds.has(id);
              const isVeg = recipe.dietary?.isVegetarian || recipe.isVegetarian || recipe.category === "Vegetarian";

              return (
                <motion.div
                  key={id || idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: idx * 0.08 }}
                  whileHover={{ y: -6 }}
                  onClick={() => handleCardClick(recipe)}
                  className={`rounded-3xl border overflow-hidden flex flex-col justify-between transition-all duration-300 group cursor-pointer ${
                    isDark
                      ? "bg-[#151A23] border-white/[0.08] hover:border-[#FF8A24]/40 hover:shadow-[0_20px_40px_rgba(255,138,36,0.12)]"
                      : "bg-white border-stone-200 hover:border-[#FF8A24]/50 hover:shadow-[0_20px_40px_rgba(40,30,20,0.08)] shadow-sm"
                  }`}
                >
                  {/* Card Image Banner */}
                  <div className={`relative w-full h-52 overflow-hidden ${isDark ? "bg-[#0B0F17]" : "bg-stone-100"}`}>
                    <img
                      src={recipe.image || recipe.thumbnail}
                      alt={recipe.title || recipe.name}
                      className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                      loading="lazy"
                    />

                    {/* Gradient Overlay */}
                    <div
                      className={`absolute inset-0 bg-gradient-to-t ${
                        isDark ? "from-[#151A23] via-transparent to-black/30" : "from-black/60 via-transparent to-black/20"
                      } pointer-events-none`}
                    />

                    {/* Dietary Label */}
                    <div className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[11px] font-semibold text-white">
                      {isVeg ? "🥬 Vegetarian" : "🍗 Non-Veg"}
                    </div>

                    {/* Save / Favorite Action Button */}
                    <button
                      type="button"
                      aria-label="Save Recipe"
                      onClick={(e) => handleToggleSave(e, recipe)}
                      className={`absolute top-3.5 right-3.5 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md border transition-all duration-300 ${
                        isSaved
                          ? "bg-[#FF8A24] text-black border-[#FF8A24] scale-110 shadow-[0_0_15px_rgba(255,138,36,0.6)]"
                          : "bg-black/50 text-white border-white/15 hover:bg-black/80 hover:text-[#FF8A24]"
                      }`}
                    >
                      <Heart
                        className={`w-4 h-4 ${isSaved ? "fill-current" : ""}`}
                      />
                    </button>
                  </div>

                  {/* Card Content Details */}
                  <div className="p-5 sm:p-6 flex flex-col justify-between flex-1">
                    <div>
                      <h3
                        className={`text-base sm:text-lg font-bold font-heading group-hover:text-[#FF8A24] transition-colors line-clamp-1 mb-2 ${
                          isDark ? "text-[#F8F7F4]" : "text-stone-900"
                        }`}
                      >
                        {recipe.title || recipe.name}
                      </h3>
                      <p
                        className={`text-xs line-clamp-2 leading-relaxed mb-4 ${
                          isDark ? "text-[#A7A9B1]" : "text-stone-600"
                        }`}
                      >
                        {recipe.description || `Delicious ${recipe.cuisine || "culinary"} recipe with authentic spices and fresh ingredients.`}
                      </p>
                    </div>

                    {/* Meta stats bar */}
                    <div
                      className={`flex items-center justify-between text-[11px] pt-3 border-t ${
                        isDark ? "text-[#A7A9B1] border-white/[0.06]" : "text-stone-500 border-stone-100"
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#FF8A24]" />
                        <span>{recipe.prepTime || recipe.cookTime || "25 min"}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Flame className="w-3.5 h-3.5 text-[#FFAD45]" />
                        <span>{recipe.difficulty || "Easy"}</span>
                      </div>
                      <span className="font-semibold text-[#FF8A24] group-hover:underline">
                        View Recipe →
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

      </div>

      {/* Recipe Detail Modal Integration */}
      <RecipeDetailModal
        recipe={selectedRecipe}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        isSaved={selectedRecipe ? savedRecipeIds.has(selectedRecipe.id || selectedRecipe._id) : false}
        onToggleSave={(recipe) => handleToggleSave({ stopPropagation: () => {} }, recipe)}
      />
    </section>
  );
}
