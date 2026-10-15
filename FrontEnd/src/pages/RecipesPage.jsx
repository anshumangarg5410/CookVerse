import React, { useState } from "react";
import {
  Sparkles,
  Clock,
  Flame,
  Users,
  Search,
  Filter,
  Heart,
  ChefHat,
  ArrowRight,
  BookOpen,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import FeatureLayout from "../components/layout/FeatureLayout";

export default function RecipesPage() {
  const { isDark } = useTheme();
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [savedIds, setSavedIds] = useState([1, 3]);

  const categories = ["All", "Italian", "Healthy", "Asian", "Quick & Easy", "Vegetarian"];

  const recipes = [
    {
      id: 1,
      title: "Creamy Tomato & Basil Penne",
      category: "Italian",
      time: "25 mins",
      calories: "480 kcal",
      servings: "2 people",
      difficulty: "Easy",
      image: "/dashboard/recipes.png",
      tags: ["High Protein", "Vegetarian"],
      description: "Rich sun-ripened tomatoes, fresh torn basil, garlic and al dente penne in a silky sauce.",
    },
    {
      id: 2,
      title: "Mediterranean Grilled Salmon Bowl",
      category: "Healthy",
      time: "30 mins",
      calories: "520 kcal",
      servings: "2 people",
      difficulty: "Medium",
      image: "/dashboard/nutrition_insights.png",
      tags: ["Omega-3", "Keto Friendly"],
      description: "Crispy skin salmon with quinoa, avocado slices, cherry tomatoes and lemon herb dressing.",
    },
    {
      id: 3,
      title: "Vibrant Quinoa Harvest Bowl",
      category: "Vegetarian",
      time: "20 mins",
      calories: "410 kcal",
      servings: "1 person",
      difficulty: "Easy",
      image: "/dashboard/diet_planner.png",
      tags: ["Plant Based", "Gluten Free"],
      description: "Fluffy tri-color quinoa, chickpeas, roasted sweet potato, kale and creamy tahini dressing.",
    },
    {
      id: 4,
      title: "Artisan Wood-Fired Pasta Bake",
      category: "Italian",
      time: "40 mins",
      calories: "620 kcal",
      servings: "4 people",
      difficulty: "Medium",
      image: "/dashboard/saved_recipes.png",
      tags: ["Family Meal", "Comfort Food"],
      description: "Layered rigatoni, roasted garlic marinara, melted buffalo mozzarella and Italian herbs.",
    },
  ];

  const filteredRecipes = recipes.filter((r) => {
    const matchesCat = activeCategory === "All" || r.category === activeCategory;
    const matchesSearch =
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const toggleSave = (id) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <FeatureLayout
      title="Discover & Create Recipes"
      subtitle="AI-powered culinary inspiration tailored to your taste, dietary preferences, and kitchen ingredients."
      badgeText="AI Recipe Engine"
      badgeColor="text-[#FF9F43] bg-[#FF9F43]/15"
    >
      {/* ── Search & Filter Controls ── */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
        {/* Search Bar */}
        <div
          className={`flex items-center gap-3 px-4 py-2.5 rounded-2xl w-full sm:w-96 border transition-colors ${
            isDark
              ? "bg-[#181C26]/90 border-white/10 text-white"
              : "bg-white border-slate-200 text-slate-800 shadow-sm"
          }`}
        >
          <Search className="w-4 h-4 opacity-50" />
          <input
            type="text"
            placeholder="Search by ingredient, cuisine, or dish..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>

        {/* Categories Pills */}
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                activeCategory === cat
                  ? "bg-[#FF9F43] text-white shadow-md shadow-orange-500/25"
                  : isDark
                  ? "bg-white/[0.08] hover:bg-white/[0.14] text-white/80"
                  : "bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 shadow-sm"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* ── Recipe Cards Grid ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredRecipes.map((recipe) => {
          const isSaved = savedIds.includes(recipe.id);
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
                {/* Image & Heart Save Button */}
                <div className="relative w-full h-44 rounded-2xl overflow-hidden mb-4 bg-orange-500/5 flex items-center justify-center p-3">
                  <img
                    src={recipe.image}
                    alt={recipe.title}
                    className="max-h-full max-w-full object-contain filter drop-shadow select-none hover:scale-105 transition-transform"
                  />
                  <button
                    type="button"
                    onClick={() => toggleSave(recipe.id)}
                    className={`absolute top-3 right-3 p-2 rounded-full cursor-pointer transition-colors ${
                      isSaved
                        ? "bg-rose-500 text-white shadow-md shadow-rose-500/30"
                        : isDark
                        ? "bg-black/50 hover:bg-black/80 text-white/70"
                        : "bg-white/80 hover:bg-white text-slate-600 shadow-sm"
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isSaved ? "fill-white" : ""}`} />
                  </button>
                </div>

                {/* Recipe Meta */}
                <div className="flex items-center gap-3 text-xs mb-2 opacity-75">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#FF9F43]" />
                    {recipe.time}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-rose-500" />
                    {recipe.calories}
                  </span>
                </div>

                <h3 className="text-base font-bold mb-1 line-clamp-1">{recipe.title}</h3>
                <p className="text-xs opacity-70 mb-3 line-clamp-2">{recipe.description}</p>
              </div>

              {/* Tags & Action Button */}
              <div>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {recipe.tags.map((t) => (
                    <span
                      key={t}
                      className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-orange-500/10 text-[#FF9F43]"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  className="w-full py-2.5 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 bg-[#FF9F43] hover:bg-[#ff922b] text-white shadow-md shadow-orange-500/20 transition-all cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  View Full Recipe
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </FeatureLayout>
  );
}
