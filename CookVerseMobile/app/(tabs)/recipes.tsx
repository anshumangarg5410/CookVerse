import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
} from "react-native";
import { Sparkles } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { Recipe } from "../../types";
import { syncService } from "../../services/syncService";
import { recipeService, RecipeCategoryItem } from "../../services/recipeService";

import { RecipesHeader } from "../../components/recipes/RecipesHeader";
import { RecipesTabSwitch, RecipeTab } from "../../components/recipes/RecipesTabSwitch";
import { RecipesSearchAndAdd } from "../../components/recipes/RecipesSearchAndAdd";
import { CategoryPills } from "../../components/recipes/CategoryPills";
import { CuisinePills } from "../../components/recipes/CuisinePills";
import { FeaturedRecipeCard } from "../../components/recipes/FeaturedRecipeCard";
import { RecipeCard } from "../../components/recipes/RecipeCard";
import { RecipeSkeletonGrid } from "../../components/recipes/RecipeCardSkeleton";
import { EmptyRecipesState } from "../../components/recipes/EmptyRecipesState";
import { AddRecipeModal } from "../../components/recipes/AddRecipeModal";
import { DietPills } from "../../components/recipes/DietPills";

export default function RecipesScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ q?: string; focusSearch?: string; fromHome?: string }>();
  const { colors, isDark } = useTheme();
  const { isLoggedIn, currentUser } = useAuth();

  // Active Tab: "explore" (Recipe Discovery) or "saved" (CookVerse Saved Collection)
  const [activeTab, setActiveTab] = useState<RecipeTab>("explore");

  // Saved Recipes State
  const [savedRecipes, setSavedRecipes] = useState<Recipe[]>([]);

  // User Profile Default Dietary Preference & Discovery Override State
  const userProfileDiet =
    currentUser?.preferences?.dietaryPreference ||
    currentUser?.dietaryPreferences?.[0] ||
    null;
  const [selectedDiet, setSelectedDiet] = useState<string>(userProfileDiet || "All");

  // Synchronize default filter when user profile loads or preferences update
  useEffect(() => {
    if (userProfileDiet) {
      setSelectedDiet(userProfileDiet);
    } else {
      setSelectedDiet("All");
    }
  }, [userProfileDiet]);

  // Explore / Discovery State
  const [exploreRecipes, setExploreRecipes] = useState<Recipe[]>([]);
  const [categories, setCategories] = useState<RecipeCategoryItem[]>([]);
  const [cuisines, setCuisines] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedCuisine, setSelectedCuisine] = useState<string>("All");
  const [featuredRecipe, setFeaturedRecipe] = useState<Recipe | null>(null);

  // Search & Loading States
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [isLoadingExplore, setIsLoadingExplore] = useState(true);
  const [isLoadingSaved, setIsLoadingSaved] = useState(true);
  const [isLoadingFeatured, setIsLoadingFeatured] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Request counter ref to prevent race conditions from rapid typing or filter clicks
  const currentRequestIdRef = useRef(0);

  // Modal State for custom recipes
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);

  // Debounce search query input (300ms)
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(searchQuery.trim());
    }, 300);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  // Handle incoming search query or focusSearch parameter from home header
  useEffect(() => {
    if (params.q) {
      setSearchQuery(params.q);
      setActiveTab("explore");
    } else if (params.focusSearch === "1") {
      setActiveTab("explore");
    }
  }, [params.q, params.focusSearch]);

  // Initial Data Fetch
  useEffect(() => {
    loadSavedRecipes();
    loadCategoriesAndCuisines();
    loadFeaturedRecipe();
  }, [isLoggedIn]);

  // Fetch explore recipes whenever category, cuisine, diet, or debounced search query changes
  useEffect(() => {
    if (activeTab === "explore") {
      loadExploreRecipes();
    }
  }, [selectedCategory, selectedCuisine, selectedDiet, debouncedQuery, activeTab]);

  // 1. Load User Saved Recipes from MongoDB Backend
  const loadSavedRecipes = async () => {
    try {
      setErrorMessage(null);
      const res = await syncService.fetchSyncData();

      if (res.success && res.data) {
        const backendSaved = res.data.savedRecipes || [];
        const backendCustom = res.data.customRecipes || [];

        recipeService.setCustomRecipes(backendCustom);

        if (backendSaved.length > 0) {
          const mapped = backendSaved.map((saved: any) => ({ ...saved, isSaved: true }));
          setSavedRecipes(mapped);
        } else {
          setSavedRecipes([]);
        }
      } else {
        setSavedRecipes([]);
      }
    } catch {
      setErrorMessage("Could not refresh from cloud. Showing offline recipes.");
    } finally {
      setIsLoadingSaved(false);
    }
  };

  // 2. Load Categories & Cuisines from Backend
  const loadCategoriesAndCuisines = async () => {
    try {
      const [cats, cuis] = await Promise.all([
        recipeService.getCategories(),
        recipeService.getCuisines(),
      ]);
      setCategories(cats);
      setCuisines(cuis);
    } catch (err) {
      console.warn("Failed to load categories/cuisines:", err);
    }
  };

  // 3. Load Featured / Random Recipe from Backend TheMealDB service
  const loadFeaturedRecipe = async () => {
    try {
      setIsLoadingFeatured(true);
      const random = await recipeService.getRandomRecipe();
      if (random) {
        setFeaturedRecipe(random);
      }
    } catch (err) {
      console.warn("Failed to load featured recipe:", err);
    } finally {
      setIsLoadingFeatured(false);
    }
  };

  // Clear search and reset filter pills (restoring saved dietary profile)
  const handleResetFilters = () => {
    setSearchQuery("");
    setDebouncedQuery("");
    setSelectedCategory("All");
    setSelectedCuisine("All");
    setSelectedDiet(userProfileDiet || "All");
    setHasError(false);
    setErrorMessage(null);
  };

  // 4. Load Explore Recipes based on filters & search
  const loadExploreRecipes = async () => {
    const requestId = ++currentRequestIdRef.current;
    setIsLoadingExplore(true);
    setHasError(false);
    setErrorMessage(null);

    try {
      let results: Recipe[] = [];

      if (debouncedQuery) {
        results = await recipeService.searchRecipes(
          debouncedQuery,
          selectedCategory !== "All" ? selectedCategory : undefined,
          selectedCuisine !== "All" ? selectedCuisine : undefined,
          selectedDiet !== "All" ? selectedDiet : undefined
        );
      } else {
        results = await recipeService.getRecipes({
          category: selectedCategory !== "All" ? selectedCategory : undefined,
          cuisine: selectedCuisine !== "All" ? selectedCuisine : undefined,
          diet: selectedDiet !== "All" ? selectedDiet : undefined,
          limit: 24,
        });
      }

      if (requestId === currentRequestIdRef.current) {
        setExploreRecipes(results);
        setIsLoadingExplore(false);
      }
    } catch (err: any) {
      if (requestId === currentRequestIdRef.current) {
        setHasError(true);
        setErrorMessage("We couldn't load recipes right now. Please check your connection and try again.");
        setIsLoadingExplore(false);
      }
    }
  };

  // Pull-to-refresh handler
  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      if (activeTab === "explore") {
        await Promise.all([
          loadCategoriesAndCuisines(),
          loadFeaturedRecipe(),
          loadExploreRecipes(),
          loadSavedRecipes(),
        ]);
      } else {
        await loadSavedRecipes();
      }
    } finally {
      setIsRefreshing(false);
    }
  }, [activeTab, selectedCategory, selectedCuisine, debouncedQuery]);

  // Helper: check if a recipe is saved
  const isRecipeSaved = (recipeId: string | number) => {
    const idStr = String(recipeId);
    return savedRecipes.some(
      (r) =>
        String(r.id) === idStr ||
        (r.mealId && String(r.mealId) === idStr) ||
        idStr === `mealdb_${r.id}` ||
        `mealdb_${idStr}` === String(r.id)
    );
  };

  // Toggle Save/Unsave (heart button) on either tab
  const handleToggleSave = async (recipe: Recipe) => {
    const recipeIdStr = String(recipe.id);
    const currentlySaved = isRecipeSaved(recipeIdStr);

    if (currentlySaved) {
      // Unsave: remove from local saved list
      setSavedRecipes((prev) =>
        prev.filter((r) => {
          const rId = String(r.id);
          return (
            rId !== recipeIdStr &&
            rId !== `mealdb_${recipeIdStr}` &&
            `mealdb_${rId}` !== recipeIdStr
          );
        })
      );

      // Update explore list UI state
      setExploreRecipes((prev) =>
        prev.map((r) =>
          String(r.id) === recipeIdStr ? { ...r, isSaved: false } : r
        )
      );

      // Update featured recipe if matching
      if (featuredRecipe && String(featuredRecipe.id) === recipeIdStr) {
        setFeaturedRecipe({ ...featuredRecipe, isSaved: false });
      }

      try {
        await syncService.deleteSavedRecipe(recipeIdStr);
      } catch {}
    } else {
      // Save: add to local saved list
      const updated = { ...recipe, isSaved: true };
      setSavedRecipes((prev) => [updated, ...prev]);

      // Update explore list UI state
      setExploreRecipes((prev) =>
        prev.map((r) =>
          String(r.id) === recipeIdStr ? { ...r, isSaved: true } : r
        )
      );

      // Update featured recipe if matching
      if (featuredRecipe && String(featuredRecipe.id) === recipeIdStr) {
        setFeaturedRecipe({ ...featuredRecipe, isSaved: true });
      }

      try {
        await syncService.toggleSavedRecipe(updated);
      } catch {}
    }
  };

  // Open Recipe Details
  const handleRecipePress = (recipe: Recipe) => {
    if (recipe.isUserCreated) {
      recipeService.addCustomRecipe(recipe);
    }
    router.push({
      pathname: "/recipe/[id]",
      params: { id: recipe.id },
    } as any);
  };

  // Add / Save Recipe Submit Handler (for custom recipes)
  const handleSaveRecipe = async (recipeData: Partial<Recipe>): Promise<boolean> => {
    try {
      if (editingRecipe) {
        const res = await syncService.updateCustomRecipe(editingRecipe.id, recipeData);
        if (res.success && res.data?.recipe) {
          const updated = { ...editingRecipe, ...res.data.recipe };
          recipeService.addCustomRecipe(updated);
          setSavedRecipes((prev) =>
            prev.map((r) => (String(r.id) === String(editingRecipe.id) ? updated : r))
          );
        } else {
          const updated = { ...editingRecipe, ...recipeData } as Recipe;
          recipeService.addCustomRecipe(updated);
          setSavedRecipes((prev) =>
            prev.map((r) => (String(r.id) === String(editingRecipe.id) ? updated : r))
          );
        }
      } else {
        const res = await syncService.createCustomRecipe(recipeData);
        if (res.success && res.data?.recipe) {
          const created = { ...res.data.recipe, localAsset: recipeData.localAsset };
          recipeService.addCustomRecipe(created);
          setSavedRecipes((prev) => [created, ...prev]);
        } else {
          const created: Recipe = {
            id: `custom_${Date.now()}`,
            title: recipeData.title || "My Recipe",
            description: recipeData.description || "",
            imageUrl: recipeData.imageUrl || "",
            localAsset: recipeData.localAsset,
            cookTimeMinutes: recipeData.cookTimeMinutes || 20,
            prepTimeMinutes: recipeData.prepTimeMinutes || 10,
            time: recipeData.time || "20 min",
            calories: 350,
            servings: recipeData.servings || 2,
            difficulty: "Easy",
            category: recipeData.category || "Quick",
            tags: recipeData.tags || ["Homemade"],
            ingredients: (recipeData.ingredients as any) || [],
            instructions: (recipeData.instructions as any) || [],
            isUserCreated: true,
            isSaved: true,
          };
          recipeService.addCustomRecipe(created);
          setSavedRecipes((prev) => [created, ...prev]);
        }
      }
      return true;
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to save recipe");
      return false;
    }
  };

  // Edit custom recipe
  const handleEditRecipe = (recipe: Recipe) => {
    setEditingRecipe(recipe);
    setIsModalVisible(true);
  };

  // Delete custom recipe with confirmation
  const handleDeleteRecipe = (recipe: Recipe) => {
    Alert.alert(
      "Delete Recipe",
      `Are you sure you want to permanently delete "${recipe.title}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            const recipeIdStr = String(recipe.id);
            setSavedRecipes((prev) => prev.filter((r) => String(r.id) !== recipeIdStr));
            try {
              await syncService.deleteCustomRecipe(recipeIdStr);
            } catch {}
          },
        },
      ]
    );
  };

  // Open add modal
  const handleOpenAddModal = () => {
    setEditingRecipe(null);
    setIsModalVisible(true);
  };

  // Filtered saved recipes for "saved" tab
  const filteredSavedRecipes = savedRecipes.filter((r) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    const titleMatch = r.title.toLowerCase().includes(q);
    const catMatch = r.category && r.category.toLowerCase().includes(q);
    const tagMatch = r.tags && r.tags.some((t) => t.toLowerCase().includes(q));
    const ingMatch =
      r.ingredients &&
      r.ingredients.some((i: any) =>
        typeof i === "string" ? i.toLowerCase().includes(q) : i.name?.toLowerCase().includes(q)
      );
    return titleMatch || catMatch || tagMatch || ingMatch;
  });

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      >
        {/* ── 1. Page Header ── */}
        <RecipesHeader
          title="Recipes & Discovery"
          subtitle={
            activeTab === "explore"
              ? "Discover flavorful recipes curated for you ✨"
              : "Your personal cookbook, saved across web & mobile ❤️"
          }
          showBackButton={params.fromHome === "1"}
          onBackPress={() => {
            if (router.canGoBack()) {
              router.back();
            } else {
              router.navigate("/(tabs)");
            }
          }}
        />

        {/* ── 2. Segmented Tab Switch: Explore vs Saved ── */}
        <RecipesTabSwitch
          activeTab={activeTab}
          onTabChange={(tab) => {
            setActiveTab(tab);
            setSearchQuery("");
            setDebouncedQuery("");
            setHasError(false);
            if (tab === "saved") {
              loadSavedRecipes();
            }
          }}
          savedCount={isLoadingSaved ? undefined : savedRecipes.length}
        />

        {/* ── 3. Search Bar ── */}
        <RecipesSearchAndAdd
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          isSearching={false}
          autoFocus={params.focusSearch === "1"}
          placeholder={
            activeTab === "explore"
              ? "Search recipes (e.g. Pasta, Curry)..."
              : "Search your saved recipes..."
          }
          showAddButton={activeTab === "saved"}
          onAddPress={handleOpenAddModal}
        />

        {/* ── 3b. AI Recipe Generator Entry Point ── */}
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={() => router.push("/(tabs)/create" as any)}
          style={[
            styles.aiBanner,
            {
              backgroundColor: isDark ? "#241C14" : "#FFF7ED",
              borderColor: isDark ? "rgba(255, 146, 46, 0.35)" : "#FED7AA",
            },
          ]}
        >
          <View style={[styles.aiBannerIcon, { backgroundColor: `${colors.primary}25` }]}>
            <Sparkles size={18} color={colors.primary} strokeWidth={2.4} />
          </View>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <Text style={[styles.aiBannerTitle, { color: isDark ? "#FFF4E6" : "#2D2119" }]}>
                Generate with AI
              </Text>
              <View style={[styles.aiPill, { backgroundColor: colors.primary }]}>
                <Text style={styles.aiPillText}>Gemini</Text>
              </View>
            </View>
            <Text style={[styles.aiBannerSubtitle, { color: isDark ? "#A3978C" : "#7A6E64" }]}>
              Craft custom recipes from your available ingredients
            </Text>
          </View>
          <View style={[styles.aiBannerBtn, { backgroundColor: colors.primary }]}>
            <Text style={styles.aiBannerBtnText}>Open</Text>
          </View>
        </TouchableOpacity>

        {/* ══════════════════════════════════════════════════════════════
            TAB 1: EXPLORE RECIPES (Recipe Discovery)
           ══════════════════════════════════════════════════════════════ */}
        {activeTab === "explore" && (
          <>
            {/* Surprise / Featured Hero Card (when not searching) */}
            {!searchQuery.trim() && (
              <FeaturedRecipeCard
                recipe={featuredRecipe}
                onPress={handleRecipePress}
                onSurprisePress={loadFeaturedRecipe}
                onToggleSave={handleToggleSave}
                isSaved={featuredRecipe ? isRecipeSaved(featuredRecipe.id) : false}
                isLoading={isLoadingFeatured}
              />
            )}

            {/* Dietary Preference Filter Pills (Respects profile, supports session override) */}
            <DietPills
              selectedDiet={selectedDiet}
              onSelectDiet={setSelectedDiet}
              profileDiet={userProfileDiet}
            />

            {/* Category Filter Pills */}
            <CategoryPills
              categories={categories}
              selectedCategory={selectedCategory}
              onSelectCategory={(cat) => {
                setSelectedCategory(cat);
              }}
            />

            {/* Regional Cuisine Filter Pills */}
            <CuisinePills
              cuisines={cuisines}
              selectedCuisine={selectedCuisine}
              onSelectCuisine={(cui) => {
                setSelectedCuisine(cui);
              }}
            />

            {/* Section Header with live count badge */}
            <View style={styles.sectionHeaderRow}>
              <View>
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                  {searchQuery.trim()
                    ? `Results for "${searchQuery.trim()}"`
                    : selectedDiet !== "All"
                    ? `${selectedDiet} Recipes`
                    : selectedCategory !== "All"
                    ? `${selectedCategory} Recipes`
                    : selectedCuisine !== "All"
                    ? `${selectedCuisine} Cuisines`
                    : "Discover Recipes"}
                </Text>
                {(selectedCategory !== "All" || selectedCuisine !== "All" || (selectedDiet !== "All" && selectedDiet !== userProfileDiet)) && (
                  <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
                    Filtered by {[selectedDiet !== "All" ? selectedDiet : null, selectedCategory !== "All" ? selectedCategory : null, selectedCuisine !== "All" ? selectedCuisine : null].filter(Boolean).join(" • ")}
                  </Text>
                )}
              </View>

              {!isLoadingExplore && !hasError && exploreRecipes.length > 0 && (
                <View
                  style={[
                    styles.countBadge,
                    {
                      backgroundColor: isDark ? "#28231E" : "#FFF0E2",
                      borderColor: isDark ? "#38312A" : "#F8DEC6",
                    },
                  ]}
                >
                  <Text style={[styles.countBadgeText, { color: isDark ? "#E6914C" : "#D4620A" }]}>
                    {exploreRecipes.length} recipes
                  </Text>
                </View>
              )}
            </View>

            {/* Recipe Grid / Skeletons / Error / Empty States */}
            {isLoadingExplore ? (
              <RecipeSkeletonGrid count={4} />
            ) : hasError ? (
              <EmptyRecipesState
                mode="error"
                title="We couldn't load recipes right now."
                description="Please check your connection and try again."
                onResetSearch={loadExploreRecipes}
              />
            ) : exploreRecipes.length === 0 ? (
              <EmptyRecipesState
                mode="explore"
                isFiltering={
                  !!searchQuery.trim() ||
                  selectedCategory !== "All" ||
                  selectedCuisine !== "All" ||
                  (userProfileDiet ? selectedDiet !== userProfileDiet : selectedDiet !== "All")
                }
                title="No recipes found"
                description="Try a different recipe name or change your filters."
                onResetSearch={handleResetFilters}
              />
            ) : (
              <View style={styles.gridContainer}>
                {/* Left Column */}
                <View style={styles.column}>
                  {exploreRecipes
                    .filter((_, idx) => idx % 2 === 0)
                    .map((recipe, idx) => (
                      <RecipeCard
                        key={`${recipe.id}-col0-${idx}`}
                        recipe={recipe}
                        isSaved={isRecipeSaved(recipe.id)}
                        onPress={handleRecipePress}
                        onToggleSave={handleToggleSave}
                      />
                    ))}
                </View>

                {/* Right Column */}
                <View style={styles.column}>
                  {exploreRecipes
                    .filter((_, idx) => idx % 2 === 1)
                    .map((recipe, idx) => (
                      <RecipeCard
                        key={`${recipe.id}-col1-${idx}`}
                        recipe={recipe}
                        isSaved={isRecipeSaved(recipe.id)}
                        onPress={handleRecipePress}
                        onToggleSave={handleToggleSave}
                      />
                    ))}
                </View>
              </View>
            )}
          </>
        )}

        {/* ══════════════════════════════════════════════════════════════
            TAB 2: SAVED RECIPES (Personal Cookbook & Sync)
           ══════════════════════════════════════════════════════════════ */}
        {activeTab === "saved" && (
          <>
            <View style={styles.sectionHeaderRow}>
              <View>
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                  Your Saved Recipes
                </Text>
                <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
                  Synchronized with CookVerse Web
                </Text>
              </View>

              {!isLoadingSaved && (
                <View
                  style={[
                    styles.countBadge,
                    {
                      backgroundColor: isDark ? "#28231E" : "#FFF0E2",
                      borderColor: isDark ? "#38312A" : "#F8DEC6",
                    },
                  ]}
                >
                  <Text style={[styles.countBadgeText, { color: isDark ? "#E6914C" : "#D4620A" }]}>
                    {savedRecipes.length} saved
                  </Text>
                </View>
              )}
            </View>

            {isLoadingSaved ? (
              <RecipeSkeletonGrid count={4} />
            ) : savedRecipes.length === 0 ? (
              <EmptyRecipesState
                mode="saved"
                onAddFirstRecipe={handleOpenAddModal}
                onExplorePress={() => setActiveTab("explore")}
              />
            ) : filteredSavedRecipes.length === 0 ? (
              <EmptyRecipesState
                mode="saved"
                isFiltering={true}
                title="No recipes found"
                description="Try a different recipe name or change your search."
                onResetSearch={() => setSearchQuery("")}
              />
            ) : (
              <View style={styles.gridContainer}>
                {/* Left Column */}
                <View style={styles.column}>
                  {filteredSavedRecipes
                    .filter((_, idx) => idx % 2 === 0)
                    .map((recipe, idx) => (
                      <RecipeCard
                        key={`${recipe.id}-saved-col0-${idx}`}
                        recipe={recipe}
                        isSaved={true}
                        onPress={handleRecipePress}
                        onToggleSave={handleToggleSave}
                        onEdit={recipe.isUserCreated ? handleEditRecipe : undefined}
                        onDelete={recipe.isUserCreated ? handleDeleteRecipe : undefined}
                      />
                    ))}
                </View>

                {/* Right Column */}
                <View style={styles.column}>
                  {filteredSavedRecipes
                    .filter((_, idx) => idx % 2 === 1)
                    .map((recipe, idx) => (
                      <RecipeCard
                        key={`${recipe.id}-saved-col1-${idx}`}
                        recipe={recipe}
                        isSaved={true}
                        onPress={handleRecipePress}
                        onToggleSave={handleToggleSave}
                        onEdit={recipe.isUserCreated ? handleEditRecipe : undefined}
                        onDelete={recipe.isUserCreated ? handleDeleteRecipe : undefined}
                      />
                    ))}
                </View>
              </View>
            )}
          </>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* ── Add / Edit Recipe Modal ── */}
      <AddRecipeModal
        visible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
        onSave={handleSaveRecipe}
        initialRecipe={editingRecipe}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  errorBanner: {
    marginHorizontal: 18,
    marginBottom: 12,
    padding: 10,
    borderRadius: 12,
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.2)",
  },
  errorBannerText: {
    fontSize: 12,
    color: "#EF4444",
    textAlign: "center",
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    marginTop: 6,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  sectionSubtitle: {
    fontSize: 12,
    marginTop: 2,
    fontWeight: "500",
  },
  countBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3.5,
    borderRadius: 12,
    borderWidth: 1,
  },
  countBadgeText: {
    fontSize: 11.5,
    fontWeight: "700",
  },
  loaderWrap: {
    paddingVertical: 60,
    alignItems: "center",
    justifyContent: "center",
  },
  loaderText: {
    fontSize: 13,
    marginTop: 12,
    fontWeight: "500",
  },
  gridContainer: {
    flexDirection: "row",
    paddingHorizontal: 14,
    gap: 12,
  },
  column: {
    flex: 1,
  },
  aiBanner: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 18,
    marginBottom: 14,
    padding: 12,
    borderRadius: 18,
    borderWidth: 1,
    gap: 10,
    shadowColor: "#FF7A00",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 2,
  },
  aiBannerIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  aiBannerTitle: {
    fontSize: 14,
    fontWeight: "800",
  },
  aiPill: {
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 8,
  },
  aiPillText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  aiBannerSubtitle: {
    fontSize: 11,
    marginTop: 1,
    fontWeight: "500",
  },
  aiBannerBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  aiBannerBtnText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
});
