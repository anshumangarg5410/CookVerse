import React, { useState } from "react";

export default function SavedRecipesTab({ onOpenCookingModal }) {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const recipes = [
    {
      id: 1,
      title: "Spinach & Nut Cream Pasta",
      category: "quick",
      kcal: 520,
      protein: 42,
      time: "20 MIN",
      tag: "HIGH PROTEIN",
      image: "https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_26723ba6ee_9d22f77bdbac2018.png",
      isFavorite: true,
    },
    {
      id: 2,
      title: "Butter Paneer Bowl",
      category: "protein",
      kcal: 420,
      protein: 28,
      time: "25 MIN",
      tag: "POPULAR",
      image: "https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_2b5ef0f956_ba2493578e60eea5.png",
      isFavorite: true,
    },
    {
      id: 3,
      title: "Pesto Gnocchi",
      category: "quick",
      kcal: 480,
      protein: 18,
      time: "15 MIN",
      tag: "VEGETARIAN",
      image: "https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_d633a49b9d_727dbba95d37080e.png",
      isFavorite: false,
    },
    {
      id: 4,
      title: "Thai Red Curry with Jasmine Rice",
      category: "keto",
      kcal: 580,
      protein: 24,
      time: "35 MIN",
      tag: "MEDIUM",
      image: "https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_afc6c6070e_3e5e4ae36dd7a4a3.png",
      isFavorite: true,
    },
    {
      id: 5,
      title: "Truffle Mushroom Risotto",
      category: "protein",
      kcal: 450,
      protein: 14,
      time: "45 MIN",
      tag: "GOURMET",
      image: "https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_bb4d4f6421_986aa6b5b5cae002.png",
      isFavorite: false,
    },
    {
      id: 6,
      title: "Citrus Quinoa Power Bowl",
      category: "quick",
      kcal: 310,
      protein: 22,
      time: "12 MIN",
      tag: "CLEAN EATS",
      image: "https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_764661d9c6_a6c9793887aaa98c.png",
      isFavorite: true,
    },
  ];

  const filtered = recipes.filter((r) => {
    const matchesSearch = r.title.toLowerCase().includes(search.toLowerCase());
    if (filter === "favorites") return matchesSearch && r.isFavorite;
    if (filter === "quick") return matchesSearch && r.category === "quick";
    if (filter === "protein") return matchesSearch && r.category === "protein";
    return matchesSearch;
  });

  return (
    <div className="p-6 md:p-12 space-y-8 max-w-[1600px] mx-auto animate-fadeIn">
      {/* Tab Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="hud-text text-accent mb-2 font-black flex items-center space-x-2">
            <i className="fa-solid fa-hat-chef text-xs"></i>
            <span>MY CULINARY COLLECTION</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-black font-unbounded text-white tracking-tight">
            Saved Recipes & Favorites
          </h2>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap gap-2 bg-white/5 p-1.5 rounded-2xl border border-white/10">
          {[
            { id: "all", label: "All Recipes" },
            { id: "favorites", label: "★ Favorites" },
            { id: "quick", label: "⚡ Under 20 Min" },
            { id: "protein", label: "💪 High Protein" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                filter === tab.id
                  ? "bg-accent text-white shadow-md"
                  : "text-white/60 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Search Bar & Stats */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/5 border border-white/10 p-4 rounded-2xl">
        <div className="flex items-center space-x-3 w-full sm:w-80">
          <i className="fa-solid fa-magnifying-glass text-white/40"></i>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter saved recipes..."
            className="bg-transparent border-none outline-none text-xs md:text-sm text-white w-full hud-text"
          />
        </div>
        <div className="hud-text text-[10px] text-white/40 font-bold">
          TOTAL SAVED: <span className="text-accent">{filtered.length} DISHES</span>
        </div>
      </div>

      {/* Recipes Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {filtered.map((recipe) => (
          <div
            key={recipe.id}
            className="glass-morphism rounded-[2.5rem] p-6 border border-white/10 card-hover-lift flex flex-col justify-between group"
          >
            <div>
              <div className="h-52 rounded-[2rem] overflow-hidden mb-5 relative">
                <img
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  src={recipe.image}
                  alt={recipe.title}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal to-transparent opacity-60"></div>
                <div className="absolute top-4 left-4 bg-accent/90 text-white hud-text text-[8px] font-black px-3 py-1 rounded-full shadow-md">
                  {recipe.tag}
                </div>
                <button className="absolute top-4 right-4 w-9 h-9 rounded-full bg-charcoal/60 backdrop-blur flex items-center justify-center text-accent hover:scale-110 transition-transform">
                  <i className={`fa-${recipe.isFavorite ? "solid text-red-500" : "regular text-white/60"} fa-heart`}></i>
                </button>
              </div>

              <h3 className="text-xl font-black font-unbounded text-white mb-3 group-hover:text-accent transition-colors">
                {recipe.title}
              </h3>

              <div className="flex items-center justify-between text-[9px] hud-text text-white/50 font-bold mb-6">
                <span className="flex items-center gap-1">
                  <i className="fa-solid fa-clock text-accent"></i> {recipe.time}
                </span>
                <span className="flex items-center gap-1">
                  <i className="fa-solid fa-fire text-coral"></i> {recipe.kcal} KCAL
                </span>
                <span className="flex items-center gap-1">
                  <i className="fa-solid fa-bolt text-fresh"></i> {recipe.protein}G PROTEIN
                </span>
              </div>
            </div>

            <button
              onClick={onOpenCookingModal}
              className="w-full bg-white/10 hover:bg-accent text-white py-3.5 rounded-2xl hud-text font-black text-xs transition-all flex items-center justify-center space-x-2 border border-white/10 cursor-pointer"
            >
              <span>Cook This Dish</span>
              <i className="fa-solid fa-fire-burner"></i>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
