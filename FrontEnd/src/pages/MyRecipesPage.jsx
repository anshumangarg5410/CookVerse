import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Sparkles,
  Plus,
  BookOpen,
  ArrowRight,
  Folder,
  RefreshCw,
  Search,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Skeleton from "react-loading-skeleton";
import { toast } from "sonner";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import DashboardLayout from "../components/dashboard/DashboardLayout";
import MyRecipesHero from "../components/cookbook/MyRecipesHero";
import MyRecipesQuickActions from "../components/cookbook/MyRecipesQuickActions";
import MyRecipesFilterTabs from "../components/cookbook/MyRecipesFilterTabs";
import MyRecipeCard from "../components/cookbook/MyRecipeCard";
import AddRecipeModal from "../components/recipes/AddRecipeModal";
import ImportRecipeModal from "../components/cookbook/ImportRecipeModal";
import OrganizeCollectionsModal from "../components/cookbook/OrganizeCollectionsModal";
import RecipeDetailModal from "../components/recipes/RecipeDetailModal";
import {
  fetchSyncData,
  createCustomRecipe,
  updateCustomRecipe,
  deleteCustomRecipe,
  toggleSavedRecipe,
  fetchCollections,
} from "../services/syncService";

// Showcase starter dishes from reference design
const STARTER_RECIPES = [
  {
    title: "Creamy Tomato Pasta",
    name: "Creamy Tomato Pasta",
    description: "A creamy and delicious pasta made with fresh tomatoes and herbs.",
    category: "Vegetarian",
    time: "25 mins",
    cookTime: "25 mins",
    prepTime: "10 mins",
    cookTimeMinutes: 25,
    prepTimeMinutes: 10,
    servings: 2,
    difficulty: "Easy",
    calories: 420,
    protein: 18,
    dietaryTags: ["Vegetarian", "High Protein"],
    collection: "Dinner",
    imageUrl: "/assets/my-recipes/dish_creamy_pasta.png",
    image: "/assets/my-recipes/dish_creamy_pasta.png",
    ingredients: [
      { name: "Rigatoni or Penne Pasta", amount: "200g" },
      { name: "Crushed San Marzano Tomatoes", amount: "1.5 cups" },
      { name: "Heavy Cream or Greek Yogurt", amount: "3 tbsp" },
      { name: "Fresh Basil & Minced Garlic", amount: "1 tbsp" },
      { name: "Grated Parmesan & Black Pepper", amount: "To taste" },
    ],
    instructions: [
      { stepNumber: 1, instruction: "Cook pasta in a pot of heavily salted boiling water until al dente." },
      { stepNumber: 2, instruction: "Simmer crushed tomatoes with garlic and olive oil in a wide pan for 8 minutes." },
      { stepNumber: 3, instruction: "Stir in cream and torn fresh basil leaves until smooth and velvety." },
      { stepNumber: 4, instruction: "Toss warm pasta with sauce, top with fresh parmesan, and serve immediately." },
    ],
    isUserCreated: true,
    isFavorite: true,
  },
  {
    title: "Oats Vegetable Pancakes",
    name: "Oats Vegetable Pancakes",
    description: "Healthy and tasty pancakes made with oats and fresh vegetables.",
    category: "Vegetarian",
    time: "15 mins",
    cookTime: "15 mins",
    prepTime: "10 mins",
    cookTimeMinutes: 15,
    prepTimeMinutes: 10,
    servings: 2,
    difficulty: "Easy",
    calories: 280,
    protein: 12,
    dietaryTags: ["Vegetarian", "High Fiber"],
    collection: "Breakfast",
    imageUrl: "/assets/my-recipes/dish_vegetable_pancakes.png",
    image: "/assets/my-recipes/dish_vegetable_pancakes.png",
    ingredients: [
      { name: "Rolled Oats Flour", amount: "1 cup" },
      { name: "Finely Diced Bell Peppers & Carrots", amount: "1/2 cup" },
      { name: "Yogurt or Buttermilk", amount: "1/4 cup" },
      { name: "Cumin, Salt, & Green Chilies", amount: "1 tsp" },
    ],
    instructions: [
      { stepNumber: 1, instruction: "Whisk oats flour, yogurt, and warm water into a smooth, thick batter." },
      { stepNumber: 2, instruction: "Fold in diced vegetables and season with cumin and sea salt." },
      { stepNumber: 3, instruction: "Ladle batter onto a greased hot griddle and cook for 3 minutes per side until golden." },
      { stepNumber: 4, instruction: "Serve warm with mint yogurt chutney or avocado slices." },
    ],
    isUserCreated: true,
    isFavorite: false,
  },
  {
    title: "Paneer Capsicum Stir Fry",
    name: "Paneer Capsicum Stir Fry",
    description: "A quick and flavourful stir fry with paneer, capsicum and aromatic spices.",
    category: "Vegetarian",
    time: "20 mins",
    cookTime: "20 mins",
    prepTime: "8 mins",
    cookTimeMinutes: 20,
    prepTimeMinutes: 8,
    servings: 2,
    difficulty: "Easy",
    calories: 350,
    protein: 20,
    dietaryTags: ["Vegetarian", "Gluten Free"],
    collection: "Lunch",
    imageUrl: "/assets/my-recipes/dish_paneer_stirfry.png",
    image: "/assets/my-recipes/dish_paneer_stirfry.png",
    ingredients: [
      { name: "Fresh Paneer Cubes", amount: "200g" },
      { name: "Green & Yellow Bell Peppers", amount: "2 sliced" },
      { name: "Sliced Red Onion & Ginger", amount: "1 large" },
      { name: "Tamari Soy Sauce & Toasted Sesame", amount: "1 tbsp" },
    ],
    instructions: [
      { stepNumber: 1, instruction: "Sear paneer cubes in sesame oil on high heat for 3 minutes until lightly blistered." },
      { stepNumber: 2, instruction: "Add sliced bell peppers, onions, and ginger; toss vigorously to maintain crispness." },
      { stepNumber: 3, instruction: "Splash with tamari and freshly ground black pepper." },
      { stepNumber: 4, instruction: "Garnish with toasted sesame seeds and scallions." },
    ],
    isUserCreated: true,
    isFavorite: true,
  },
  {
    title: "Quinoa Salad",
    name: "Quinoa Salad",
    description: "A refreshing and nutritious salad with quinoa and fresh vegetables.",
    category: "Vegan",
    time: "10 mins",
    cookTime: "10 mins",
    prepTime: "10 mins",
    cookTimeMinutes: 10,
    prepTimeMinutes: 10,
    servings: 2,
    difficulty: "Easy",
    calories: 260,
    protein: 8,
    dietaryTags: ["Vegan", "High Fiber"],
    collection: "Lunch",
    imageUrl: "/assets/my-recipes/dish_quinoa_salad.png",
    image: "/assets/my-recipes/dish_quinoa_salad.png",
    ingredients: [
      { name: "Cooked Fluffy Quinoa", amount: "1.5 cups" },
      { name: "Diced Cucumber, Tomato & Chickpeas", amount: "1 cup" },
      { name: "Avocado & Fresh Parsley", amount: "1 ripe avocado" },
      { name: "Extra Virgin Olive Oil & Lemon Juice", amount: "2 tbsp" },
    ],
    instructions: [
      { stepNumber: 1, instruction: "Combine cooked quinoa with cucumber, chickpeas, and cherry tomatoes in a large bowl." },
      { stepNumber: 2, instruction: "Drizzle with extra virgin olive oil, fresh lemon juice, and sea salt." },
      { stepNumber: 3, instruction: "Gently fold in creamy avocado cubes and chopped parsley." },
      { stepNumber: 4, instruction: "Chill for 5 minutes and serve fresh." },
    ],
    isUserCreated: true,
    isFavorite: false,
  },
];

export default function MyRecipesPage() {
  const { isDark } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // ── State ──
  const [recipes, setRecipes] = useState([]);
  const [collections, setCollections] = useState([
    "Breakfast",
    "Lunch",
    "Dinner",
    "Snacks",
    "High Protein",
    "Family Favorites",
  ]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters & Controls
  const [activeTab, setActiveTab] = useState("all"); // 'all' | 'creations' | 'imported' | 'favorites' | 'recent'
  const [selectedCollection, setSelectedCollection] = useState("all");
  const [selectedDietary, setSelectedDietary] = useState([]);
  const [sortBy, setSortBy] = useState("newest");
  const [viewMode, setViewMode] = useState("grid");
  const [searchQuery, setSearchQuery] = useState("");

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isOrganizeModalOpen, setIsOrganizeModalOpen] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [editingRecipe, setEditingRecipe] = useState(null);

  // ── 1. Fetch user cookbook recipes & collections ──
  useEffect(() => {
    let isMounted = true;

    async function loadCookbook() {
      setIsLoading(true);
      try {
        const syncRes = await fetchSyncData();
        if (isMounted && syncRes.success && syncRes.data) {
          const list = syncRes.data.customRecipes || [];
          setRecipes(list);

          if (Array.isArray(syncRes.data.recipeCollections) && syncRes.data.recipeCollections.length > 0) {
            setCollections(syncRes.data.recipeCollections);
          }
        }
      } catch (err) {
        console.error("Failed to load cookbook:", err);
        toast.error("Could not sync with cookbook storage.");
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadCookbook();
    return () => {
      isMounted = false;
    };
  }, []);

  // ── 2. Handle Search Query from URL ──
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get("q");
    if (q) setSearchQuery(q);
  }, [location.search]);

  // ── 3. Add or Update Recipe ──
  const handleSaveRecipe = async (payload) => {
    try {
      if (editingRecipe) {
        // Update existing recipe
        const res = await updateCustomRecipe(editingRecipe.id, payload);
        if (res.success && res.recipe) {
          setRecipes((prev) =>
            prev.map((r) => (String(r.id) === String(editingRecipe.id) ? res.recipe : r))
          );
          toast.success(`"${payload.title}" updated successfully!`);
          setIsAddModalOpen(false);
          setEditingRecipe(null);
          return true;
        }
      } else {
        // Create new recipe
        const res = await createCustomRecipe(payload);
        if (res.success && res.recipe) {
          setRecipes((prev) => [res.recipe, ...prev]);
          toast.success(`"${payload.title}" saved to your cookbook!`);
          setIsAddModalOpen(false);
          return true;
        }
      }
    } catch {
      toast.error("Failed to save recipe. Please try again.");
    }
    return false;
  };

  // ── 4. Delete Recipe ──
  const handleDeleteRecipe = async (recipe) => {
    if (!window.confirm(`Are you sure you want to delete "${recipe.title}"?`)) return;

    try {
      setRecipes((prev) => prev.filter((r) => String(r.id) !== String(recipe.id)));
      toast.info(`"${recipe.title}" removed from your cookbook.`);
      await deleteCustomRecipe(recipe.id);
    } catch {
      toast.error("Failed to delete recipe on server.");
    }
  };

  // ── 5. Toggle Favorite ──
  const handleToggleFavorite = async (recipe) => {
    const newStatus = !recipe.isFavorite;
    const idStr = String(recipe.id);

    // Optimistic UI update
    setRecipes((prev) =>
      prev.map((r) =>
        String(r.id) === idStr ? { ...r, isFavorite: newStatus, isSaved: newStatus } : r
      )
    );

    if (newStatus) {
      toast.success(`Added "${recipe.title}" to favorites!`);
    } else {
      toast.info(`Removed "${recipe.title}" from favorites.`);
    }

    try {
      await updateCustomRecipe(recipe.id, { isFavorite: newStatus, isSaved: newStatus });
    } catch {
      // Revert on failure
      setRecipes((prev) =>
        prev.map((r) =>
          String(r.id) === idStr ? { ...r, isFavorite: !newStatus } : r
        )
      );
    }
  };

  // ── 6. Assign Collection ──
  const handleAssignCollection = async (recipe, collectionName) => {
    try {
      setRecipes((prev) =>
        prev.map((r) =>
          String(r.id) === String(recipe.id) ? { ...r, collection: collectionName } : r
        )
      );
      toast.success(`Moved "${recipe.title}" into ${collectionName}`);
      await updateCustomRecipe(recipe.id, { collection: collectionName });
    } catch {
      toast.error("Failed to assign collection");
    }
  };

  // ── 7. Starter Recipe Seeder (One-Click) ──
  const handleLoadStarters = async () => {
    toast.loading("Adding starter dishes to your cookbook...", { id: "starter-toast" });
    try {
      const added = [];
      for (const item of STARTER_RECIPES) {
        const res = await createCustomRecipe(item);
        if (res.success && res.recipe) {
          added.push(res.recipe);
        }
      }
      setRecipes((prev) => [...added, ...prev]);
      toast.success("Loaded 4 starter recipes into your cookbook!", { id: "starter-toast" });
    } catch {
      toast.error("Could not add starter dishes", { id: "starter-toast" });
    }
  };

  // ── 8. Tab Counts (Live database metrics) ──
  const counts = useMemo(() => {
    return {
      all: recipes.length,
      creations: recipes.filter((r) => !r.isImported).length,
      imported: recipes.filter((r) => r.isImported).length,
      favorites: recipes.filter((r) => r.isFavorite).length,
    };
  }, [recipes]);

  // ── 9. Filter & Sort Logic ──
  const filteredRecipes = useMemo(() => {
    return recipes.filter((recipe) => {
      // Search Query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = (recipe.title || recipe.name || "")
          .toLowerCase()
          .includes(q);
        const matchesDesc = (recipe.description || "").toLowerCase().includes(q);
        const matchesIng = (recipe.ingredients || []).some((i) =>
          (typeof i === "string" ? i : i.name || "").toLowerCase().includes(q)
        );
        if (!matchesTitle && !matchesDesc && !matchesIng) return false;
      }

      // Tab filter
      if (activeTab === "creations" && recipe.isImported) return false;
      if (activeTab === "imported" && !recipe.isImported) return false;
      if (activeTab === "favorites" && !recipe.isFavorite) return false;

      // Collection folder filter
      if (
        selectedCollection !== "all" &&
        (recipe.collection || "").toLowerCase() !== selectedCollection.toLowerCase()
      ) {
        return false;
      }

      // Dietary filter modal
      if (selectedDietary.length > 0) {
        const allTags = [
          recipe.category,
          ...(recipe.dietaryTags || []),
          ...(recipe.tags || []),
        ]
          .filter(Boolean)
          .map((t) => t.toLowerCase());

        const hasAll = selectedDietary.every((d) =>
          allTags.some((t) => t.includes(d.toLowerCase()))
        );
        if (!hasAll) return false;
      }

      return true;
    });
  }, [recipes, searchQuery, activeTab, selectedCollection, selectedDietary]);

  const sortedRecipes = useMemo(() => {
    const list = [...filteredRecipes];
    if (sortBy === "newest" || activeTab === "recent") {
      return list.sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );
    }
    if (sortBy === "oldest") {
      return list.sort(
        (a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0)
      );
    }
    if (sortBy === "az") {
      return list.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
    }
    if (sortBy === "za") {
      return list.sort((a, b) => (b.title || "").localeCompare(a.title || ""));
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
    return list;
  }, [filteredRecipes, sortBy, activeTab]);

  return (
    <DashboardLayout>
      <div className="space-y-6 sm:space-y-7 pb-12">
        {/* ── 1. Hero Banner: My Recipes ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <MyRecipesHero />
        </motion.div>

        {/* ── 2. Quick Action Cards (3 Cards) ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.08 }}
        >
          <MyRecipesQuickActions
            onAddNew={() => {
              setEditingRecipe(null);
              setIsAddModalOpen(true);
            }}
            onImport={() => setIsImportModalOpen(true)}
            onOrganize={() => setIsOrganizeModalOpen(true)}
          />
        </motion.div>

        {/* ── 3. Filter Tabs Bar with Live Database Counts ── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.12 }}
        >
          <MyRecipesFilterTabs
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            counts={counts}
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
          />
        </motion.div>

        {/* Active collection badge indicator if filtered by collection */}
        {selectedCollection !== "all" && (
          <div className="flex items-center gap-2 text-xs">
            <span className="text-stone-400">Viewing Folder:</span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF922E]/15 text-[#FF922E] font-bold">
              <Folder className="w-3.5 h-3.5" />
              <span>{selectedCollection}</span>
              <button
                type="button"
                onClick={() => setSelectedCollection("all")}
                className="hover:text-stone-200 ml-1"
              >
                ✕
              </button>
            </span>
          </div>
        )}

        {/* ── 4. Recipe Cards Responsive Grid / List ── */}
        {isLoading ? (
          /* Loading Skeletons */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {[1, 2, 3, 4].map((idx) => (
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
                <MyRecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  onView={(r) => setSelectedRecipe(r)}
                  onEdit={(r) => {
                    setEditingRecipe(r);
                    setIsAddModalOpen(true);
                  }}
                  onDelete={handleDeleteRecipe}
                  onToggleFavorite={handleToggleFavorite}
                  onAssignCollection={handleAssignCollection}
                  isFavorite={Boolean(recipe.isFavorite)}
                  collections={collections}
                  viewMode="grid"
                />
              ))}
            </div>
          ) : (
            /* List View */
            <div className="space-y-4">
              {sortedRecipes.map((recipe) => (
                <MyRecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  onView={(r) => setSelectedRecipe(r)}
                  onEdit={(r) => {
                    setEditingRecipe(r);
                    setIsAddModalOpen(true);
                  }}
                  onDelete={handleDeleteRecipe}
                  onToggleFavorite={handleToggleFavorite}
                  onAssignCollection={handleAssignCollection}
                  isFavorite={Boolean(recipe.isFavorite)}
                  collections={collections}
                  viewMode="list"
                />
              ))}
            </div>
          )
        ) : (
          /* Empty Cookbook State (per Section 15 specifications) */
          <div
            className={`w-full rounded-3xl p-8 sm:p-12 text-center border flex flex-col items-center justify-center transition-all ${
              isDark
                ? "bg-[#18130E] border-white/10"
                : "bg-white border-stone-200/90 shadow-2xs"
            }`}
          >
            <div className="relative mb-5">
              <img
                src="/assets/my-recipes/chef_orange_cookbook.png"
                alt="CookVerse Robot Chef with Cookbook"
                className="w-32 sm:w-40 h-auto object-contain mx-auto drop-shadow-md"
              />
            </div>

            <h3
              className={`text-xl sm:text-2xl font-bold tracking-tight ${
                isDark ? "text-[#FFF8EF]" : "text-stone-900"
              }`}
            >
              Your cookbook is waiting!
            </h3>

            <p
              className={`text-xs sm:text-sm max-w-md mt-2 mb-6 ${
                isDark ? "text-stone-400" : "text-stone-500"
              }`}
            >
              Add your own recipes and build a collection of dishes you'll love to
              cook again.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              {/* Primary Action: Add Your First Recipe */}
              <button
                type="button"
                onClick={() => {
                  setEditingRecipe(null);
                  setIsAddModalOpen(true);
                }}
                className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#FF922E] hover:bg-[#E67E22] text-white font-bold text-xs sm:text-sm transition-all duration-200 cursor-pointer shadow-sm hover:shadow-[0_4px_14px_rgba(255,146,46,0.35)]"
              >
                <Plus className="w-4 h-4" />
                <span>Add Your First Recipe</span>
              </button>

              {/* Secondary Action: Explore AI Recipes */}
              <button
                type="button"
                onClick={() => navigate("/recipes")}
                className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-xs sm:text-sm transition-all duration-200 border cursor-pointer ${
                  isDark
                    ? "bg-white/5 hover:bg-white/10 text-stone-200 border-white/10"
                    : "bg-stone-50 hover:bg-stone-100 text-stone-700 border-stone-200"
                }`}
              >
                <Sparkles className="w-4 h-4 text-[#FF922E]" />
                <span>Explore AI Recipes</span>
              </button>

              {/* Instant Starter Dishes Shortcut */}
              <button
                type="button"
                onClick={handleLoadStarters}
                className={`flex items-center gap-1.5 px-4 py-3 rounded-2xl font-semibold text-xs transition-all border cursor-pointer ${
                  isDark
                    ? "border-orange-500/30 text-[#FF922E] hover:bg-[#FF922E]/10"
                    : "border-orange-200 text-[#FF922E] hover:bg-orange-50"
                }`}
                title="Quickly populate with showcase dishes"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Load Starter Dishes</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Modals ── */}
      {/* 1. Add / Edit Recipe Modal */}
      <AddRecipeModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingRecipe(null);
        }}
        onSave={handleSaveRecipe}
        initialRecipe={editingRecipe}
      />

      {/* 2. Import Recipe Modal */}
      <ImportRecipeModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onRecipeImported={async (parsedRecipe) => {
          await handleSaveRecipe(parsedRecipe);
        }}
      />

      {/* 3. Organize Collections Modal */}
      <OrganizeCollectionsModal
        isOpen={isOrganizeModalOpen}
        onClose={() => setIsOrganizeModalOpen(false)}
        collections={collections}
        recipes={recipes}
        onCollectionsUpdated={(cols) => setCollections(cols)}
        onSelectCollectionFilter={(col) => setSelectedCollection(col)}
      />

      {/* 4. Recipe Details Full Screen Modal */}
      {selectedRecipe && (
        <RecipeDetailModal
          recipe={selectedRecipe}
          isOpen={Boolean(selectedRecipe)}
          onClose={() => setSelectedRecipe(null)}
          isSaved={Boolean(selectedRecipe.isFavorite || selectedRecipe.isSaved)}
          onToggleSave={() => handleToggleFavorite(selectedRecipe)}
          onEdit={() => {
            setEditingRecipe(selectedRecipe);
            setSelectedRecipe(null);
            setIsAddModalOpen(true);
          }}
        />
      )}
    </DashboardLayout>
  );
}
