import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Clock, Heart, Flame, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "../../context/ThemeContext";
import { fetchSyncData, toggleSavedRecipe } from "../../services/syncService";
import RecipeDetailModal from "../recipes/RecipeDetailModal";

export default function RecentRecipes() {
  const { isDark } = useTheme();

  // Curated recent recipes matching the approved design reference
  const defaultRecipes = [
    {
      id: "rec-creamy-pasta",
      title: "Creamy Tomato Pasta",
      name: "Creamy Tomato Pasta",
      category: "Italian / Vegetarian",
      time: "30 min",
      cookTime: "30 min",
      readyInMinutes: 30,
      difficulty: "Easy",
      image: "/dashboard/recipe_pasta_clean.jpg",
      imageUrl: "/dashboard/recipe_pasta_clean.jpg",
      calories: 420,
      servings: 2,
      isSaved: false,
      ingredients: [
        { id: "1", name: "Rigatoni or Penne pasta", amount: "250g" },
        { id: "2", name: "Crushed Italian tomatoes", amount: "1 can (400g)" },
        { id: "3", name: "Heavy whipping cream", amount: "1/2 cup" },
        { id: "4", name: "Garlic cloves, minced", amount: "3 cloves" },
        { id: "5", name: "Fresh basil leaves", amount: "Handful" },
        { id: "6", name: "Grated Parmesan cheese", amount: "1/3 cup" },
        { id: "7", name: "Extra virgin olive oil", amount: "2 tbsp" },
      ],
      instructions: [
        "Bring a large pot of salted water to a boil and cook pasta until al dente.",
        "Heat olive oil in a wide skillet over medium heat. Sauté minced garlic for 1 minute until fragrant.",
        "Pour in crushed tomatoes, season with salt, pepper, and simmer for 10 minutes.",
        "Lower heat, stir in heavy cream and grated parmesan until a silky blush sauce forms.",
        "Toss drained pasta in the sauce, garnish with fresh basil, and serve hot.",
      ],
    },
    {
      id: "rec-paneer-butter",
      title: "Paneer Butter Masala",
      name: "Paneer Butter Masala",
      category: "North Indian / Curry",
      time: "45 min",
      cookTime: "45 min",
      readyInMinutes: 45,
      difficulty: "Medium",
      image: "/dashboard/recipe_paneer_clean.png",
      imageUrl: "/dashboard/recipe_paneer_clean.png",
      calories: 510,
      servings: 3,
      isSaved: true,
      ingredients: [
        { id: "1", name: "Fresh paneer, cubed", amount: "250g" },
        { id: "2", name: "Ripe tomatoes", amount: "4 large" },
        { id: "3", name: "Cashews, soaked", amount: "12-15" },
        { id: "4", name: "Butter & Ghee", amount: "3 tbsp" },
        { id: "5", name: "Ginger-garlic paste", amount: "1 tbsp" },
        { id: "6", name: "Garam masala & Kashmiri chili", amount: "1 tbsp each" },
        { id: "7", name: "Heavy cream & Kasuri methi", amount: "2 tbsp" },
      ],
      instructions: [
        "Blend tomatoes and soaked cashews into a smooth, silky puree.",
        "Melt butter in a pan, add whole spices and ginger-garlic paste until aromatic.",
        "Add the tomato-cashew puree and cook until butter begins separating from the masala.",
        "Stir in Kashmiri red chili, garam masala, salt, and half a cup of warm water.",
        "Gently slide in paneer cubes, simmer for 5 minutes, and finish with crushed kasuri methi and cream.",
      ],
    },
    {
      id: "rec-chickpea-salad",
      title: "Chickpea Salad Bowl",
      name: "Chickpea Salad Bowl",
      category: "Mediterranean / High Protein",
      time: "15 min",
      cookTime: "15 min",
      readyInMinutes: 15,
      difficulty: "Easy",
      image: "/dashboard/recipe_salad_clean.jpg",
      imageUrl: "/dashboard/recipe_salad_clean.jpg",
      calories: 340,
      servings: 1,
      isSaved: false,
      ingredients: [
        { id: "1", name: "Cooked chickpeas", amount: "1.5 cups" },
        { id: "2", name: "Crisp cucumber, diced", amount: "1 medium" },
        { id: "3", name: "Cherry tomatoes, halved", amount: "1 cup" },
        { id: "4", name: "Kalamata olives", amount: "1/4 cup" },
        { id: "5", name: "Crumbled feta cheese", amount: "50g" },
        { id: "6", name: "Lemon herb vinaigrette", amount: "3 tbsp" },
      ],
      instructions: [
        "Drain and rinse chickpeas thoroughly, then pat dry with paper towels.",
        "Combine chickpeas, diced cucumber, cherry tomatoes, and kalamata olives in a salad bowl.",
        "Whisk fresh lemon juice, olive oil, dried oregano, salt, and pepper in a small jar.",
        "Drizzle dressing over the salad and toss gently to coat.",
        "Top with crumbled feta cheese and fresh parsley before serving.",
      ],
    },
    {
      id: "rec-banana-pancakes",
      title: "Banana Oat Pancakes",
      name: "Banana Oat Pancakes",
      category: "Breakfast / Healthy",
      time: "20 min",
      cookTime: "20 min",
      readyInMinutes: 20,
      difficulty: "Easy",
      image: "/dashboard/recipe_pancakes_clean.png",
      imageUrl: "/dashboard/recipe_pancakes_clean.png",
      calories: 310,
      servings: 2,
      isSaved: false,
      ingredients: [
        { id: "1", name: "Rolled oats", amount: "1 cup" },
        { id: "2", name: "Ripe bananas", amount: "2 medium" },
        { id: "3", name: "Eggs", amount: "2 large" },
        { id: "4", name: "Ground cinnamon", amount: "1/2 tsp" },
        { id: "5", name: "Baking powder", amount: "1 tsp" },
        { id: "6", name: "Pure maple syrup", amount: "For serving" },
      ],
      instructions: [
        "Blend rolled oats, bananas, eggs, baking powder, and cinnamon until a thick batter forms.",
        "Heat a non-stick skillet over medium-low heat with a tiny dab of coconut oil or butter.",
        "Pour 1/4 cup batter per pancake onto the hot skillet.",
        "Cook for 2-3 minutes until small bubbles appear on surface, flip and cook 1-2 minutes until golden.",
        "Stack warm pancakes, top with sliced bananas and a drizzle of maple syrup.",
      ],
    },
  ];

  const [recipes, setRecipes] = useState(defaultRecipes);
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  // Sync real saved state from backend
  useEffect(() => {
    let isMounted = true;
    fetchSyncData()
      .then((res) => {
        if (isMounted && res.success && Array.isArray(res.data?.savedRecipes)) {
          const savedIds = new Set(res.data.savedRecipes.map((r) => String(r.id)));
          setRecipes((prev) =>
            prev.map((rec) => ({
              ...rec,
              isSaved: savedIds.has(String(rec.id)),
            }))
          );
        }
      })
      .catch((err) => {
        console.warn("Could not sync saved recipes state:", err);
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
        image: recipe.image,
        category: recipe.category,
        cookTime: recipe.time,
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
            Recently Generated Recipes
          </h3>
        </div>

        <Link
          to="/recipes"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF922E] hover:text-[#FFB347] transition-colors"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* ── 4 Recipe Cards Grid ── */}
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
