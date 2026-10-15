import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { Recipe } from "../../types";
import { MOCK_RECIPES } from "../../data/mockData";
import { syncService } from "../../services/syncService";
import { recipeService } from "../../services/recipeService";

import { RecipesHeader } from "../../components/recipes/RecipesHeader";
import { RecipesSearchAndAdd } from "../../components/recipes/RecipesSearchAndAdd";
import { RecipeCard } from "../../components/recipes/RecipeCard";
import { EmptyRecipesState } from "../../components/recipes/EmptyRecipesState";
import { AddRecipeModal } from "../../components/recipes/AddRecipeModal";

export default function RecipesScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { isLoggedIn } = useAuth();

  const [savedRecipes, setSavedRecipes] = useState<Recipe[]>(
    MOCK_RECIPES.filter((r) => r.isSaved)
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Modal State
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);

  // Load recipes on mount
  useEffect(() => {
    loadRecipes();
  }, [isLoggedIn]);

  const loadRecipes = async () => {
    try {
      setErrorMessage(null);
      const res = await syncService.fetchSyncData();

      if (res.success && res.data) {
        const backendSaved = res.data.savedRecipes || [];
        const backendCustom = res.data.customRecipes || [];

        // Cache custom recipes into recipeService so [id].tsx can load them
        recipeService.setCustomRecipes(backendCustom);

        if (backendSaved.length > 0) {
          // Merge backend saved items with mock recipe assets if matching
          const enriched = backendSaved.map((saved: any) => {
            const match = MOCK_RECIPES.find((r) => String(r.id) === String(saved.id));
            if (match) {
              return { ...match, ...saved, isSaved: true };
            }
            return { ...saved, isSaved: true };
          });
          setSavedRecipes(enriched);
        } else {
          // If backend returned empty array explicitly, show empty
          setSavedRecipes([]);
        }
      } else {
        // Fallback to initial mock recipes if offline/guest
        setSavedRecipes(MOCK_RECIPES.filter((r) => r.isSaved));
      }
    } catch (err: any) {
      // Keep existing collection and set non-blocking error notice
      setErrorMessage("Could not refresh from cloud. Showing offline recipes.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleRefresh = useCallback(() => {
    setIsRefreshing(true);
    loadRecipes();
  }, []);

  // Filtered recipes for display
  const filteredRecipes = savedRecipes.filter((r) => {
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

  // Toggle Save/Unsave (heart button)
  const handleToggleSave = async (recipe: Recipe) => {
    const recipeIdStr = String(recipe.id);
    const isCurrentlySaved = savedRecipes.some((r) => String(r.id) === recipeIdStr);

    if (isCurrentlySaved) {
      // Remove from saved recipes collection
      setSavedRecipes((prev) => prev.filter((r) => String(r.id) !== recipeIdStr));
      try {
        await syncService.deleteSavedRecipe(recipeIdStr);
      } catch {}
    } else {
      // Re-save
      const updated = { ...recipe, isSaved: true };
      setSavedRecipes((prev) => [updated, ...prev]);
      try {
        await syncService.toggleSavedRecipe(updated);
      } catch {}
    }
  };

  // Open Recipe Details
  const handleRecipePress = (recipe: Recipe) => {
    // If it's a custom recipe, ensure it's registered in recipeService
    if (recipe.isUserCreated) {
      recipeService.addCustomRecipe(recipe);
    }
    router.push({
      pathname: "/recipe/[id]",
      params: { id: recipe.id },
    } as any);
  };

  // Add / Save Recipe Submit Handler
  const handleSaveRecipe = async (recipeData: Partial<Recipe>): Promise<boolean> => {
    try {
      if (editingRecipe) {
        // Update existing custom recipe
        const res = await syncService.updateCustomRecipe(editingRecipe.id, recipeData);
        if (res.success && res.data?.recipe) {
          const updated = { ...editingRecipe, ...res.data.recipe };
          recipeService.addCustomRecipe(updated);
          setSavedRecipes((prev) =>
            prev.map((r) => (String(r.id) === String(editingRecipe.id) ? updated : r))
          );
        } else {
          // Local fallback
          const updated = { ...editingRecipe, ...recipeData } as Recipe;
          recipeService.addCustomRecipe(updated);
          setSavedRecipes((prev) =>
            prev.map((r) => (String(r.id) === String(editingRecipe.id) ? updated : r))
          );
        }
      } else {
        // Create new recipe
        const res = await syncService.createCustomRecipe(recipeData);
        if (res.success && res.data?.recipe) {
          const created = { ...res.data.recipe, localAsset: recipeData.localAsset };
          recipeService.addCustomRecipe(created);
          setSavedRecipes((prev) => [created, ...prev]);
        } else {
          // Local fallback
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

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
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
          title="Recipes"
          subtitle={"Your saved recipes,\nall in one place. ❤️"}
        />

        {/* ── 2. Search & Add Recipe Bar ── */}
        <RecipesSearchAndAdd
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onAddPress={handleOpenAddModal}
        />

        {/* ── Offline / Error Notice if any ── */}
        {errorMessage && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{errorMessage}</Text>
          </View>
        )}

        {/* ── 3. Section Title with Count Badge ── */}
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Your Saved Recipes
          </Text>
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
              {savedRecipes.length} recipes
            </Text>
          </View>
        </View>

        {/* ── 4. Recipe Grid / Empty / Loading ── */}
        {isLoading ? (
          <View style={styles.loaderWrap}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.loaderText, { color: isDark ? "#A3978C" : "#7A6E64" }]}>
              Loading your recipe collection...
            </Text>
          </View>
        ) : savedRecipes.length === 0 ? (
          /* Empty Saved Recipes State */
          <EmptyRecipesState onAddFirstRecipe={handleOpenAddModal} />
        ) : filteredRecipes.length === 0 ? (
          /* Search filtering yielded 0 */
          <EmptyRecipesState
            onAddFirstRecipe={handleOpenAddModal}
            isFiltering={true}
            onResetSearch={() => setSearchQuery("")}
          />
        ) : (
          /* 2-Column Recipe Grid */
          <View style={styles.gridContainer}>
            {/* Left Column */}
            <View style={styles.column}>
              {filteredRecipes
                .filter((_, idx) => idx % 2 === 0)
                .map((recipe) => (
                  <RecipeCard
                    key={recipe.id}
                    recipe={recipe}
                    isSaved={true}
                    onPress={handleRecipePress}
                    onToggleSave={handleToggleSave}
                    onEdit={handleEditRecipe}
                    onDelete={handleDeleteRecipe}
                  />
                ))}
            </View>

            {/* Right Column */}
            <View style={styles.column}>
              {filteredRecipes
                .filter((_, idx) => idx % 2 === 1)
                .map((recipe) => (
                  <RecipeCard
                    key={recipe.id}
                    recipe={recipe}
                    isSaved={true}
                    onPress={handleRecipePress}
                    onToggleSave={handleToggleSave}
                    onEdit={handleEditRecipe}
                    onDelete={handleDeleteRecipe}
                  />
                ))}
            </View>
          </View>
        )}

        <View style={{ height: 32 }} />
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
    paddingBottom: 20,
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
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.3,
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
});
