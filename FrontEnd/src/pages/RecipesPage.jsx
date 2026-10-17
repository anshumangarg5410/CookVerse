import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useLocation } from "react-router-dom";
import {
  Sparkles,
  Clock,
  Heart,
  Search,
  Plus,
  RefreshCw,
  ChefHat,
  Globe,
  Leaf,
  Drumstick,
  Sun,
  Moon,
  Cake,
  Utensils,
  BookOpen,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Compass,
  AlertCircle,
  Soup,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Skeleton from "react-loading-skeleton";
import { toast } from "sonner";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import FeatureLayout from "../components/layout/FeatureLayout";
import RecipeDetailModal from "../components/recipes/RecipeDetailModal";
import AddRecipeModal from "../components/recipes/AddRecipeModal";
import {
  fetchSyncData,
  toggleSavedRecipe,
  getCustomRecipes,
  createCustomRecipe,
  updateCustomRecipe,
  deleteCustomRecipe,
  deleteSavedRecipe,
} from "../services/syncService";
import {
  discoverPersonalizedRecipes,
  searchMealDb,
  getSurpriseRecipe,
} from "../services/mealDbService";
import { getRecipeImage } from "../components/recipes/recipeAssets";
import RecipeFilterBar from "../components/recipes/RecipeFilterBar";

// Clipart Assets from recipiesCPpack.png
const CLIPART = {
  chefPotHeart: "/clipart/chef_pot_heart.png",
  woodenSignMood: "/clipart/wooden_sign_mood.png",
  recipeNotebook: "/clipart/recipe_notebook_polaroid.png",
  chefGlobeExplore: "/clipart/chef_globe_explore.png",
  culinaryGlobe: "/clipart/culinary_globe.png",
  chefReadingBook: "/clipart/chef_reading_book.png",
};

export default function RecipesPage() {
  const { isDark } = useTheme();
  const { user } = useAuth();

  // User's active dietary restrictions & onboarding preferences
  const userDietaryPreferences = useMemo(() => {
    if (user?.preferences?.dietaryPreference) {
      return [user.preferences.dietaryPreference];
    }
    if (Array.isArray(user?.dietaryPreferences) && user.dietaryPreferences.length > 0) {
      return user.dietaryPreferences;
    }
    return [];
  }, [user]);

  const userExclusions = useMemo(() => {
    return [
      ...(user?.preferences?.dietaryExclusions || []),
      ...(user?.preferences?.allergies || []),
    ];
  }, [user]);

  const userFavoriteCuisines = useMemo(() => {
    return user?.preferences?.favoriteCuisines || [];
  }, [user]);

  // ── Personal Cookbook State ──
  const [savedRecipes, setSavedRecipes] = useState([]);
  const [savedIds, setSavedIds] = useState([]);
  const [customRecipes, setCustomRecipes] = useState([]);
  const [isCookbookLoading, setIsCookbookLoading] = useState(true);

  // ── Explore TheMealDB State & User Registered Preferences ──
  const [exploreRecipes, setExploreRecipes] = useState([]);
  const [isExploreLoading, setIsExploreLoading] = useState(true);
  const [exploreError, setExploreError] = useState(null);

  // Compute profile default filters from user's registered onboarding preferences in MongoDB
  const profileDefaults = useMemo(() => {
    let dietType = "All";
    const userDiet = user?.preferences?.dietaryPreference || user?.dietaryPreferences?.[0];
    if (userDiet) {
      const lower = userDiet.toLowerCase();
      if (lower.includes("vegan")) dietType = "Vegan";
      else if (lower.includes("vegetarian")) dietType = "Vegetarian";
      else if (lower.includes("non-veg") || lower.includes("meat")) dietType = "Non-Vegetarian";
    }

    let cuisine = "All";
    if (user?.preferences?.favoriteCuisines?.length > 0) {
      const fav = user.preferences.favoriteCuisines[0];
      const supported = [
        "Indian", "Italian", "Mexican", "American", "Chinese", "Japanese", "Mediterranean", "Thai", "French"
      ];
      const match = supported.find((c) => c.toLowerCase() === fav.toLowerCase());
      if (match) cuisine = match;
    }

    let cookingTime = "All";
    if (user?.preferences?.preferredCookingTime) {
      const t = user.preferences.preferredCookingTime.toLowerCase();
      if (t.includes("< 30") || t.includes("under 30") || t.includes("quick")) {
        cookingTime = "quick";
      } else if (t.includes("30-60")) {
        cookingTime = "medium";
      }
    }

    return {
      dietType,
      cuisine,
      mealType: "All",
      cookingTime,
    };
  }, [user]);

  // Collapsible multi-option filter state initialized by default to registration preferences
  const [filters, setFilters] = useState(() => profileDefaults);
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState(() => {
    try {
      const p = new URLSearchParams(window.location.search);
      return p.get("q") || p.get("search") || "";
    } catch {
      return "";
    }
  });
  const [isSearching, setIsSearching] = useState(false);
  const [isSurpriseLoading, setIsSurpriseLoading] = useState(false);

  // Sync query params if user navigates with search or filter
  useEffect(() => {
    try {
      const p = new URLSearchParams(location.search);
      const q = p.get("q") || p.get("search");
      if (q && q !== searchQuery) {
        setSearchQuery(q);
      }
      const filter = p.get("filter");
      if (filter === "vegetarian") {
        setFilters((prev) => ({ ...prev, dietType: "Vegetarian" }));
      } else if (filter === "quick" || filter === "30min") {
        setFilters((prev) => ({ ...prev, cookingTime: "Under 30 mins" }));
      } else if (filter === "protein") {
        setFilters((prev) => ({ ...prev, dietType: "High-Protein" }));
      }
    } catch (err) {
      console.warn("Could not parse query params:", err);
    }
  }, [location.search]);

  // Sync profile defaults when user logs in or user profile data becomes available
  useEffect(() => {
    setFilters((prev) => {
      // If user hasn't explicitly customized filters yet, adopt registered profile defaults
      if (prev.dietType === "All" && prev.cuisine === "All" && prev.cookingTime === "All") {
        return {
          ...prev,
          dietType: profileDefaults.dietType,
          cuisine: profileDefaults.cuisine,
          cookingTime: profileDefaults.cookingTime,
        };
      }
      return prev;
    });
  }, [profileDefaults]);

  // ── Modals & Notifications ──
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState(null);
  const [actionNotice, setActionNotice] = useState(null);

  // Carousel scroll ref for Explore section
  const carouselRef = useRef(null);

  // Show a toast notice
  const showNotification = (msg, type = "success") => {
    setActionNotice(msg);
    if (type === "info") {
      toast.info(msg);
    } else if (type === "error") {
      toast.error(msg);
    } else {
      toast.success(msg);
    }
    setTimeout(() => setActionNotice(null), 3500);
  };

  // ── 1. Load User's Personal Cookbook Data ──
  const loadUserData = useCallback(async () => {
    try {
      setIsCookbookLoading(true);
      const syncRes = await fetchSyncData();
      if (syncRes.success && syncRes.data) {
        const backendSaved = syncRes.data.savedRecipes || [];
        const backendCustom = syncRes.data.customRecipes || [];
        setSavedRecipes(backendSaved);
        setSavedIds(backendSaved.map((r) => String(r.id)));
        setCustomRecipes(backendCustom);
      }

      const customRes = await getCustomRecipes();
      if (customRes.success && customRes.data?.customRecipes) {
        setCustomRecipes(customRes.data.customRecipes);
      }
    } catch (err) {
      console.warn("Failed to load user cookbook:", err);
    } finally {
      setIsCookbookLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUserData();
  }, [loadUserData]);

  // Combined personal cookbook list (deduplicated)
  const personalCookbook = useMemo(() => {
    const map = new Map();
    savedRecipes.forEach((r) => {
      map.set(String(r.id), { ...r, isSaved: true });
    });
    customRecipes.forEach((r) => {
      const id = String(r.id);
      const existing = map.get(id) || {};
      map.set(id, {
        ...existing,
        ...r,
        isUserCreated: true,
        isSaved: true,
      });
    });
    return Array.from(map.values());
  }, [savedRecipes, customRecipes]);

  // ── 2. Load TheMealDB Explore Recipes ──
  const loadExploreRecipes = useCallback(
    async (currentFilters = filters, query = searchQuery) => {
      try {
        setIsExploreLoading(true);
        setExploreError(null);

        if (query && query.trim()) {
          const results = await searchMealDb(query.trim(), userDietaryPreferences, userExclusions);
          setExploreRecipes(results);
        } else {
          const results = await discoverPersonalizedRecipes(userDietaryPreferences, {
            limit: 12,
            dietType: currentFilters.dietType,
            cuisine: currentFilters.cuisine,
            mealType: currentFilters.mealType,
            cookingTime: currentFilters.cookingTime,
            forceRefresh: true,
            exclusions: userExclusions,
            favoriteCuisines: userFavoriteCuisines,
          });
          setExploreRecipes(results);
        }
      } catch (err) {
        console.error("Explore recipes error:", err);
        setExploreError("Could not connect to recipe discovery. Please try again.");
      } finally {
        setIsExploreLoading(false);
        setIsSearching(false);
      }
    },
    [userDietaryPreferences, userExclusions, userFavoriteCuisines, filters, searchQuery]
  );

  // Initial load of Explore recipes with default profile preferences
  useEffect(() => {
    loadExploreRecipes(filters, "");
  }, [filters, userDietaryPreferences, userExclusions, userFavoriteCuisines]);

  // Search debounce
  useEffect(() => {
    if (!searchQuery.trim()) {
      if (isSearching) {
        loadExploreRecipes(filters, "");
      }
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(() => {
      loadExploreRecipes(filters, searchQuery);
    }, 450);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Handle collapsible filter change
  const handleFilterChange = (newValues) => {
    setFilters((prev) => {
      const updated = { ...prev, ...newValues };
      setSearchQuery("");
      loadExploreRecipes(updated, "");
      return updated;
    });
  };

  // Reset filters to user registration preferences
  const handleResetToProfile = () => {
    setFilters(profileDefaults);
    setSearchQuery("");
    loadExploreRecipes(profileDefaults, "");
    showNotification("Reset to your registration profile preferences!");
  };

  // Clear all filters to explore everything
  const handleClearAll = () => {
    const cleared = { dietType: "All", cuisine: "All", mealType: "All", cookingTime: "All" };
    setFilters(cleared);
    setSearchQuery("");
    loadExploreRecipes(cleared, "");
    showNotification("All filters cleared. Showing all recipes.");
  };

  // ── 3. Toggle Save (Heart) for any recipe (Custom or External) ──
  const handleToggleSave = async (recipe) => {
    const idStr = String(recipe.id);
    const wasSaved = savedIds.includes(idStr);

    if (wasSaved) {
      setSavedIds((prev) => prev.filter((id) => id !== idStr));
      setSavedRecipes((prev) => prev.filter((r) => String(r.id) !== idStr));
      await deleteSavedRecipe(idStr);
      showNotification(`"${recipe.title}" removed from favorites.`);
    } else {
      setSavedIds((prev) => [...prev, idStr]);
      const recipeToSave = { ...recipe, isSaved: true };
      setSavedRecipes((prev) => [recipeToSave, ...prev]);
      await toggleSavedRecipe(recipeToSave);
      showNotification(`"${recipe.title}" saved to your cookbook!`);
    }
  };

  // ── 4. Create or Update Custom Recipe ──
  const handleSaveCustomRecipe = async (recipeData) => {
    try {
      if (editingRecipe) {
        const res = await updateCustomRecipe(editingRecipe.id, recipeData);
        if (res.success && res.data?.recipe) {
          const updated = { ...editingRecipe, ...res.data.recipe, isUserCreated: true };
          setCustomRecipes((prev) =>
            prev.map((r) => (String(r.id) === String(editingRecipe.id) ? updated : r))
          );
          setSavedRecipes((prev) =>
            prev.map((r) => (String(r.id) === String(editingRecipe.id) ? updated : r))
          );
          if (selectedRecipe && String(selectedRecipe.id) === String(editingRecipe.id)) {
            setSelectedRecipe(updated);
          }
          showNotification(`"${updated.title}" updated successfully!`);
          setEditingRecipe(null);
          return true;
        }
      } else {
        const res = await createCustomRecipe(recipeData);
        if (res.success && res.data?.recipe) {
          const created = { ...res.data.recipe, isUserCreated: true, isSaved: true };
          setCustomRecipes((prev) => [created, ...prev]);
          setSavedRecipes((prev) => [created, ...prev]);
          setSavedIds((prev) => [String(created.id), ...prev]);
          showNotification(`"${created.title}" added to your cookbook!`);
          return true;
        }
      }
    } catch (err) {
      console.error("Save custom recipe error:", err);
      throw err;
    }
    return false;
  };

  // ── 5. Delete Recipe ──
  const handleDeleteRecipe = async (recipe, e) => {
    if (e) e.stopPropagation();
    const confirmed = window.confirm(
      `Remove "${recipe.title}" from your personal cookbook?`
    );
    if (!confirmed) return;

    try {
      const id = String(recipe.id);
      if (recipe.isUserCreated) {
        await deleteCustomRecipe(id);
      }
      await deleteSavedRecipe(id);

      setCustomRecipes((prev) => prev.filter((r) => String(r.id) !== id));
      setSavedRecipes((prev) => prev.filter((r) => String(r.id) !== id));
      setSavedIds((prev) => prev.filter((i) => i !== id));

      if (selectedRecipe && String(selectedRecipe.id) === id) {
        setSelectedRecipe(null);
      }
      showNotification(`"${recipe.title}" removed.`);
    } catch (err) {
      console.error("Delete recipe error:", err);
    }
  };

  // ── 6. "Surprise Me" Action ──
  const handleSurpriseMe = async () => {
    try {
      setIsSurpriseLoading(true);
      const surprise = await getSurpriseRecipe(userDietaryPreferences);
      if (surprise) {
        setSelectedRecipe(surprise);
        showNotification(`🎉 Discovered: "${surprise.title}"!`);
      } else {
        showNotification("Could not find a surprise recipe right now. Try again!");
      }
    } catch (err) {
      console.error("Surprise me error:", err);
    } finally {
      setIsSurpriseLoading(false);
    }
  };

  // ── 7. Scroll Carousel Controls ──
  const scrollCarousel = (direction) => {
    if (carouselRef.current) {
      const offset = direction === "left" ? -340 : 340;
      carouselRef.current.scrollBy({ left: offset, behavior: "smooth" });
    }
  };

  return (
    <FeatureLayout
      badgeText="Culinary Discovery Engine"
      badgeColor="text-[#FF9F43] bg-[#FF9F43]/15"
    >
      {/* ── Floating Toast Action Notice ── */}
      <AnimatePresence>
        {actionNotice && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl bg-[#FF9828] text-white shadow-2xl flex items-center gap-2.5 text-xs font-bold border border-white/20"
          >
            <Sparkles className="w-4 h-4 fill-white" />
            <span>{actionNotice}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-10">
        {/* ════════════════════════════════════════════════════════════════
            1. PAGE HEADER WITH CHEF MASCOT & MOOD SIGN
        ════════════════════════════════════════════════════════════════ */}
        <div className="relative flex flex-col md:flex-row items-center justify-between gap-6 pb-2">
          <div className="max-w-xl text-center md:text-left">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight mb-3">
              My Recipes & <span className="text-[#FF9828]">Cookbook</span>
            </h1>
            <p className="text-sm sm:text-base opacity-75 leading-relaxed">
              Your personal culinary cookbook. Keep and organize your favorite recipes,
              secret family dishes, and cooking notes.
            </p>
          </div>

          {/* Decorative Clipart Section: Chef Robot + Steaming Pot + Sign */}
          <div className="relative flex items-center gap-3 flex-shrink-0 select-none">
            {/* Wooden Mood Sign */}
            <motion.div
              initial={{ rotate: -4, opacity: 0 }}
              animate={{ rotate: -2, opacity: 1 }}
              transition={{ duration: 0.6 }}
              className="hidden lg:block w-28 sm:w-32 drop-shadow-xl hover:rotate-0 transition-transform duration-300"
            >
              <img
                src={CLIPART.woodenSignMood}
                alt="Good Food Brings Good Mood!"
                className="w-full h-auto object-contain"
              />
            </motion.div>

            {/* Steaming Pot Chef Mascot */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="relative w-44 sm:w-56 drop-shadow-2xl"
            >
              <img
                src={CLIPART.chefPotHeart}
                alt="CookVerse Chef Robot Cooking"
                className="w-full h-auto object-contain"
              />
            </motion.div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════════
            2. PERSONAL COOKBOOK SECTION
        ════════════════════════════════════════════════════════════════ */}
        <section aria-labelledby="personal-cookbook-heading">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* ── Left / Center Card: Manage & Cook Your Own Recipes ── */}
            <div
              className={`lg:col-span-7 rounded-3xl p-6 sm:p-8 border relative overflow-hidden flex flex-col justify-between transition-all duration-300 shadow-xl ${
                isDark
                  ? "bg-gradient-to-br from-[#181411] to-[#221B15] border-white/10"
                  : "bg-gradient-to-br from-[#FFF9F2] to-[#FFF1DE] border-[#EFE6D9]"
              }`}
            >
              <div className="relative z-10 max-w-md">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#FF9828]/15 text-[#FF9828] mb-3">
                  <ChefHat className="w-3.5 h-3.5" />
                  Your Personal Cookbook
                </div>

                <h2
                  id="personal-cookbook-heading"
                  className="text-xl sm:text-2xl font-black mb-2 tracking-tight"
                >
                  Manage & Cook Your Own Recipes
                </h2>

                <p className="text-xs sm:text-sm opacity-75 mb-6 leading-relaxed">
                  Save your homemade dishes with step-by-step instructions, ingredients
                  checklists, cooking timings, and custom food artwork.
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingRecipe(null);
                      setIsAddModalOpen(true);
                    }}
                    className="px-5 py-2.5 rounded-2xl font-bold text-xs sm:text-sm flex items-center gap-2 bg-[#FF9828] hover:bg-[#ff8c12] text-white shadow-lg shadow-orange-500/25 transition-all cursor-pointer hover:scale-[1.02]"
                  >
                    <Plus className="w-4 h-4 stroke-[2.5]" />
                    Add Custom Recipe
                  </button>

                  <div
                    className={`px-4 py-2.5 rounded-2xl font-semibold text-xs border ${
                      isDark
                        ? "bg-white/5 border-white/10 text-white/90"
                        : "bg-white border-slate-200 text-slate-800 shadow-sm"
                    }`}
                  >
                    My Recipes ({personalCookbook.length})
                  </div>
                </div>
              </div>

              {/* Recipe Notebook Clipart Graphic on Right */}
              <div className="hidden sm:block absolute right-2 bottom-2 w-44 sm:w-56 pointer-events-none select-none drop-shadow-2xl opacity-95">
                <img
                  src={CLIPART.recipeNotebook}
                  alt="My Recipes Notebook"
                  className="w-full h-auto object-contain"
                />
              </div>
            </div>

            {/* ── Right Card: Empty State OR User Recipes Carousel ── */}
            <div
              className={`lg:col-span-5 rounded-3xl p-6 sm:p-8 border flex flex-col justify-center items-center text-center transition-all duration-300 shadow-xl ${
                isDark
                  ? "bg-[#161A24]/90 border-white/10"
                  : "bg-white border-slate-200"
              }`}
            >
              {isCookbookLoading ? (
                /* Loading Skeleton State */
                <div className="w-full space-y-3 p-4">
                  <Skeleton height={22} width="55%" className="mx-auto mb-2" />
                  <Skeleton height={72} borderRadius={16} count={2} className="mb-2" />
                </div>
              ) : personalCookbook.length === 0 ? (
                /* Empty Cookbook State */
                <div className="flex flex-col items-center max-w-sm">
                  <div className="w-12 h-12 rounded-2xl bg-orange-500/10 text-[#FF9828] flex items-center justify-center mb-3">
                    <BookOpen className="w-6 h-6 stroke-[2]" />
                  </div>
                  <h3 className="text-lg font-bold mb-1">Your Recipe Book is Empty</h3>
                  <p className="text-xs opacity-65 mb-5 leading-relaxed">
                    Start adding your favorite dishes, family recipes, or new creations.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingRecipe(null);
                      setIsAddModalOpen(true);
                    }}
                    className="px-5 py-2.5 rounded-2xl font-bold text-xs flex items-center gap-2 bg-[#FF9828] hover:bg-[#ff8c12] text-white shadow-md shadow-orange-500/20 transition-all cursor-pointer hover:scale-[1.02]"
                  >
                    <Plus className="w-4 h-4" />
                    Create Your First Recipe
                  </button>
                </div>
              ) : (
                /* Populated Cookbook Overview */
                <div className="w-full text-left flex flex-col justify-between h-full">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-[#FF9828]" />
                      <h3 className="text-sm font-bold">Saved & Custom Dishes</h3>
                    </div>
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-orange-500/10 text-[#FF9828]">
                      {personalCookbook.length} {personalCookbook.length === 1 ? "dish" : "dishes"}
                    </span>
                  </div>

                  {/* List of latest personal dishes */}
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1 scrollbar-thin">
                    {personalCookbook.slice(0, 4).map((recipe) => (
                      <div
                        key={recipe.id}
                        onClick={() => setSelectedRecipe(recipe)}
                        className={`p-2.5 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                          isDark
                            ? "bg-white/[0.03] border-white/10 hover:bg-white/[0.08]"
                            : "bg-slate-50 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={getRecipeImage(recipe)}
                            alt={recipe.title}
                            className="w-10 h-10 rounded-xl object-cover flex-shrink-0"
                          />
                          <div className="min-w-0">
                            <h4 className="text-xs font-bold truncate">
                              {recipe.title}
                            </h4>
                            <span className="text-[10px] opacity-60">
                              {recipe.category || "General"} • {recipe.time || "20 mins"}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 flex-shrink-0">
                          {recipe.isUserCreated && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingRecipe(recipe);
                                setIsAddModalOpen(true);
                              }}
                              className="p-1.5 rounded-lg hover:bg-white/10 text-white/70"
                              title="Edit Recipe"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={(e) => handleDeleteRecipe(recipe, e)}
                            className="p-1.5 rounded-lg hover:bg-rose-500/20 text-rose-400"
                            title="Remove Recipe"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <p className="text-[11px] opacity-50 mt-3 text-center">
                    Click any recipe to inspect full cooking directions & ingredients.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════════════
            3. NEW SECTION: EXPLORE NEW RECIPES (THEMEALDB API)
        ════════════════════════════════════════════════════════════════ */}
        <section
          aria-labelledby="explore-recipes-heading"
          className={`rounded-3xl p-6 sm:p-8 lg:p-10 border transition-all duration-300 shadow-2xl relative overflow-hidden ${
            isDark
              ? "bg-[#11141C]/95 border-white/10"
              : "bg-[#FFFDFC] border-[#EFE6D9]"
          }`}
        >
          {/* ── Exploration Themed Banner Header ── */}
          <div className="relative flex flex-col lg:flex-row items-center justify-between gap-6 pb-6 border-b border-white/10 mb-8">
            {/* Title & Subtitle */}
            <div className="max-w-md text-center lg:text-left">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#FF9828]/15 text-[#FF9828] mb-3">
                <Soup className="w-3.5 h-3.5" />
                Powered by TheMealDB
              </div>
              <h2
                id="explore-recipes-heading"
                className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight"
              >
                Explore <span className="text-[#FF9828]">New Recipes</span>
              </h2>
              <p className="text-xs sm:text-sm opacity-75 mt-2 leading-relaxed">
                Discover delicious recipes from around the world, personalized to your
                taste and dietary preferences.
              </p>
            </div>

            {/* Middle: Chef Robot Peeking Over Globe Clipart with Script */}
            <div className="flex items-center gap-4 select-none">
              <motion.div
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="w-32 sm:w-40 drop-shadow-2xl"
              >
                <img
                  src={CLIPART.chefGlobeExplore}
                  alt="Chef robot exploring the globe"
                  className="w-full h-auto object-contain"
                />
              </motion.div>

              <div className="hidden sm:block text-left italic font-serif text-[#FF9828] text-sm lg:text-base leading-tight select-none">
                <p>Explore</p>
                <p>Cook</p>
                <p>Enjoy</p>
                <p>Repeat! ♡</p>
              </div>
            </div>

            {/* Right: Curated Parchment Feature Card */}
            <div
              className={`p-4 sm:p-5 rounded-2xl border text-xs space-y-2.5 max-w-xs ${
                isDark
                  ? "bg-[#181D2A] border-white/10 text-white/90"
                  : "bg-amber-50/70 border-amber-200 text-slate-800"
              }`}
            >
              <div className="flex items-center gap-2">
                <Globe className="w-3.5 h-3.5 text-[#FF9828]" />
                <span className="font-semibold">Global Cuisines</span>
              </div>
              <div className="flex items-center gap-2">
                <Leaf className="w-3.5 h-3.5 text-emerald-400" />
                <span className="font-semibold">Personalized to Your Diet</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                <span className="font-semibold">Curated & Verified</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-semibold">Fresh Inspiration Everyday</span>
              </div>
            </div>
          </div>

          {/* ── Search Bar & Filter Chips ── */}
          <div className="space-y-4 mb-8">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              {/* Search input */}
              <div
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl w-full sm:w-96 border transition-colors ${
                  isDark
                    ? "bg-[#181D2A] border-white/10 text-white focus-within:border-[#FF9828]"
                    : "bg-white border-slate-200 text-slate-800 focus-within:border-[#FF9828] shadow-sm"
                }`}
              >
                <Search className="w-4 h-4 opacity-50 flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Search for pasta, chicken, biryani..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent text-xs sm:text-sm outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="text-xs opacity-50 hover:opacity-100"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Action buttons on right: Surprise Me & Carousel Arrows */}
              <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={handleSurpriseMe}
                  disabled={isSurpriseLoading}
                  className="px-4 py-2.5 rounded-2xl font-bold text-xs flex items-center gap-2 bg-gradient-to-r from-[#FF9828] to-[#FF7A00] hover:brightness-110 text-white shadow-md shadow-orange-500/20 transition-all cursor-pointer hover:scale-[1.02] disabled:opacity-50"
                  title="Discover a guaranteed dietary-friendly recipe"
                >
                  <Sparkles className="w-4 h-4" />
                  {isSurpriseLoading ? "Discovering..." : "Surprise Me"}
                </button>

                <div className="hidden sm:flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => scrollCarousel("left")}
                    className={`p-2.5 rounded-2xl border transition-colors cursor-pointer ${
                      isDark
                        ? "bg-white/5 border-white/10 hover:bg-white/10 text-white"
                        : "bg-white border-slate-200 hover:bg-slate-100 text-slate-700 shadow-sm"
                    }`}
                    title="Previous Recipes"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollCarousel("right")}
                    className={`p-2.5 rounded-2xl border transition-colors cursor-pointer ${
                      isDark
                        ? "bg-white/5 border-white/10 hover:bg-white/10 text-white"
                        : "bg-white border-slate-200 hover:bg-slate-100 text-slate-700 shadow-sm"
                    }`}
                    title="Next Recipes"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Collapsible Multi-Option Recipe Filter Bar */}
            <RecipeFilterBar
              filters={filters}
              onChange={handleFilterChange}
              onResetToProfile={handleResetToProfile}
              onClearAll={handleClearAll}
              profileDefaults={profileDefaults}
              isDark={isDark}
              userExclusions={userExclusions}
            />
          </div>

          {/* ── Recipe Cards Grid / Carousel ── */}
          {isExploreLoading ? (
            /* Loading Skeletons with React Loading Skeleton */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className={`rounded-3xl p-5 border ${
                    isDark
                      ? "bg-[#181D2A]/80 border-white/10"
                      : "bg-white border-slate-200"
                  }`}
                >
                  <Skeleton height={176} borderRadius={16} className="mb-4" />
                  <Skeleton height={20} width="80%" className="mb-2" />
                  <Skeleton height={14} width="50%" className="mb-4" />
                  <Skeleton height={38} borderRadius={12} width="100%" />
                </div>
              ))}
            </div>
          ) : exploreError ? (
            /* Error State with Retry Button */
            <div
              className={`rounded-3xl p-10 text-center border flex flex-col items-center justify-center ${
                isDark
                  ? "bg-[#181D2A] border-white/10 text-white"
                  : "bg-white border-slate-200 text-slate-800"
              }`}
            >
              <AlertCircle className="w-10 h-10 text-rose-500 mb-3" />
              <h3 className="text-base font-bold mb-1">Recipe Discovery Notice</h3>
              <p className="text-xs opacity-65 max-w-sm mb-4">{exploreError}</p>
              <button
                type="button"
                onClick={() => loadExploreRecipes(activeFilter, searchQuery)}
                className="px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 bg-[#FF9828] text-white shadow-md shadow-orange-500/20 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry
              </button>
            </div>
          ) : exploreRecipes.length === 0 ? (
            /* Empty Search / Filter Results State */
            <div
              className={`rounded-3xl p-10 text-center border flex flex-col items-center justify-center ${
                isDark
                  ? "bg-[#181D2A] border-white/10 text-white"
                  : "bg-white border-slate-200 text-slate-800"
              }`}
            >
              <div className="w-24 h-24 mb-3 drop-shadow">
                <img
                  src={CLIPART.culinaryGlobe}
                  alt="Culinary globe"
                  className="w-full h-full object-contain opacity-80"
                />
              </div>
              <h3 className="text-base sm:text-lg font-bold mb-1">
                No matching recipes found
              </h3>
              <p className="text-xs opacity-65 max-w-md mb-4 leading-relaxed">
                We couldn't find any dishes matching "{searchQuery}"
                {userDietaryPreferences.length > 0 ? (
                  <>
                    {" "}that pass your verified{" "}
                    <span className="text-emerald-400 font-semibold">
                      {userDietaryPreferences.join(", ")}
                    </span>{" "}
                    dietary rules.
                  </>
                ) : (
                  "."
                )}{" "}
                Try a different keyword or explore another cuisine.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setActiveFilter("All");
                  loadExploreRecipes("All", "");
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-[#FF9828] text-white shadow-md shadow-orange-500/20 cursor-pointer"
              >
                Reset Search Filters
              </button>
            </div>
          ) : (
            /* Populated Cards Grid / Carousel */
            <div
              ref={carouselRef}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 overflow-x-auto pb-2 scrollbar-none"
            >
              {exploreRecipes.map((recipe) => {
                const isSaved = savedIds.includes(String(recipe.id));
                return (
                  <motion.div
                    key={recipe.id}
                    layout
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className={`rounded-3xl p-5 border flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 ${
                      isDark
                        ? "bg-[#181D2A] border-white/10 shadow-[0_12px_35px_rgba(0,0,0,0.5)] hover:border-orange-500/30"
                        : "bg-white border-slate-200 shadow-md hover:shadow-xl hover:border-orange-300"
                    }`}
                  >
                    <div>
                      {/* Dish Photo from TheMealDB */}
                      <div
                        className="relative w-full h-44 rounded-2xl overflow-hidden mb-4 bg-orange-500/5 cursor-pointer group"
                        onClick={() => setSelectedRecipe(recipe)}
                      >
                        <img
                          src={recipe.imageUrl}
                          alt={recipe.title}
                          loading="lazy"
                          className="w-full h-full object-cover select-none group-hover:scale-105 transition-transform duration-300"
                        />

                        {/* Estimated Time Pill */}
                        <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[10px] font-semibold flex items-center gap-1 shadow">
                          <Clock className="w-3 h-3 text-[#FF9828]" />
                          <span>{recipe.time || "20 mins"}</span>
                        </div>

                        {/* Favorite Heart Toggle Button */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleSave(recipe);
                          }}
                          className={`absolute top-3 right-3 p-2 rounded-full cursor-pointer transition-colors shadow-md ${
                            isSaved
                              ? "bg-rose-500 text-white"
                              : isDark
                              ? "bg-black/50 hover:bg-black/80 text-white/70 backdrop-blur-sm"
                              : "bg-white/80 hover:bg-white text-slate-600 backdrop-blur-sm"
                          }`}
                          title={isSaved ? "Saved in cookbook" : "Save to favorites"}
                        >
                          <Heart className={`w-4 h-4 ${isSaved ? "fill-white" : ""}`} />
                        </button>
                      </div>

                      {/* Recipe Title & Category */}
                      <h3
                        className="text-base font-bold mb-1.5 line-clamp-1 cursor-pointer hover:text-[#FF9828] transition-colors"
                        onClick={() => setSelectedRecipe(recipe)}
                      >
                        {recipe.title}
                      </h3>

                      <p className="text-xs opacity-70 mb-3 line-clamp-2">
                        {recipe.cuisine} {recipe.category.toLowerCase()} dish with authentic
                        spices and fresh ingredients.
                      </p>
                    </div>

                    {/* Meta Tags & Action Button */}
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5 mb-3.5">
                        {/* Verified Dietary Label */}
                        {recipe.dietaryLabel && (
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-md border flex items-center gap-1 ${
                              recipe.dietaryLabel === "Vegan" ||
                              recipe.dietaryLabel === "Vegetarian"
                                ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                                : "bg-amber-500/15 text-amber-400 border-amber-500/30"
                            }`}
                          >
                            ✓ {recipe.dietaryLabel}
                          </span>
                        )}

                        {/* Cuisine / Area Tag */}
                        {recipe.cuisine && (
                          <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-white/5 border border-white/10 opacity-80">
                            {recipe.cuisine}
                          </span>
                        )}

                        {/* Category Tag */}
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-orange-500/10 text-[#FF9828]">
                          {recipe.category}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedRecipe(recipe)}
                        className={`w-full py-2.5 rounded-xl font-semibold text-xs flex items-center justify-between px-3 border transition-all cursor-pointer ${
                          isDark
                            ? "bg-white/5 hover:bg-white/10 border-white/10 text-white"
                            : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800"
                        }`}
                      >
                        <span className="flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5 text-[#FF9828]" />
                          View Recipe
                        </span>
                        <span className="text-xs text-[#FF9828] font-bold">→</span>
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* ── Add / Edit Recipe Modal ── */}
      <AddRecipeModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingRecipe(null);
        }}
        onSave={handleSaveCustomRecipe}
        initialRecipe={editingRecipe}
      />

      {/* ── Recipe Detail Modal ── */}
      <RecipeDetailModal
        recipe={selectedRecipe}
        isOpen={!!selectedRecipe}
        onClose={() => setSelectedRecipe(null)}
        isSaved={selectedRecipe ? savedIds.includes(String(selectedRecipe.id)) : false}
        onToggleSave={handleToggleSave}
        onEdit={(recipe) => {
          setEditingRecipe(recipe);
          setIsAddModalOpen(true);
        }}
      />
    </FeatureLayout>
  );
}
