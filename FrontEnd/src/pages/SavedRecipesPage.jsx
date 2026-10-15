import React, { useState } from "react";
import { Heart, Clock, Flame, Bookmark, Trash2, ArrowRight } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import FeatureLayout from "../components/layout/FeatureLayout";

export default function SavedRecipesPage() {
  const { isDark } = useTheme();

  const [savedItems, setSavedItems] = useState([
    {
      id: 1,
      title: "Creamy Tomato & Basil Penne",
      time: "25 mins",
      calories: "480 kcal",
      category: "Italian",
      image: "/dashboard/recipes.png",
      savedDate: "Saved 2 days ago",
    },
    {
      id: 2,
      title: "Vibrant Quinoa Harvest Bowl",
      time: "20 mins",
      calories: "410 kcal",
      category: "Bowls",
      image: "/dashboard/diet_planner.png",
      savedDate: "Saved last week",
    },
    {
      id: 3,
      title: "Mediterranean Grilled Salmon Bowl",
      time: "30 mins",
      calories: "520 kcal",
      category: "Healthy Dinner",
      image: "/dashboard/nutrition_insights.png",
      savedDate: "Saved 3 weeks ago",
    },
  ]);

  const removeItem = (id) => {
    setSavedItems((prev) => prev.filter((item) => item.id !== id));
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
                <div className="relative w-full h-44 rounded-2xl overflow-hidden mb-4 bg-rose-500/5 flex items-center justify-center p-3">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="max-h-full max-w-full object-contain filter drop-shadow select-none hover:scale-105 transition-transform"
                  />
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="absolute top-3 right-3 p-2 rounded-full bg-rose-500 text-white shadow-md shadow-rose-500/30 hover:bg-rose-600 transition-colors cursor-pointer"
                    title="Remove from Saved"
                  >
                    <Heart className="w-4 h-4 fill-white" />
                  </button>
                </div>

                <span className="text-[11px] font-bold text-rose-500 uppercase tracking-wider">
                  {item.category}
                </span>
                <h3 className="text-base font-bold mt-1 mb-2 line-clamp-1">{item.title}</h3>

                <div className="flex items-center gap-3 text-xs opacity-75 mb-4">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#FF9F43]" />
                    {item.time}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-rose-500" />
                    {item.calories}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-black/5 dark:border-white/5">
                <span className="text-[11px] opacity-60">{item.savedDate}</span>
                <button
                  type="button"
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-rose-500 text-white hover:bg-rose-600 transition-colors cursor-pointer"
                >
                  Cook Now
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </FeatureLayout>
  );
}
