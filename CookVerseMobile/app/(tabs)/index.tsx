import React, { useState, useEffect, useCallback } from "react";
import {
  StyleSheet,
  ScrollView,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { recipeService } from "../../services/recipeService";
import { syncService } from "../../services/syncService";

import {
  HomeHeader,
  HomeHero,
  AIRecipeSearch,
  QuickActions,
  RecipeSection,
  MealPlannerBanner,
  CategorySection,
  FoodScannerBanner,
  CookingTipCard,
  ContinueCookingSection,
  HomeScanActionGrid,
} from "../../components/home";
import { HomeRecipeItem } from "../../components/home/RecipeCardItem";

// Static illustration imports for crisp high-performance local bundling
const IMG_PASTA = require("../../assets/images/recipe-pasta.png");
const IMG_BOWL = require("../../assets/images/recipe-bowl.png");
const IMG_PANCAKES = require("../../assets/images/recipe-pancakes.png");
const IMG_QUINOA = require("../../assets/images/recipe-quinoa.png");
const IMG_PANEER = require("../../assets/images/recipe-paneer.png");
const IMG_LENTIL = require("../../assets/images/recipe-lentil.png");

const INITIAL_POPULAR_RECIPES: HomeRecipeItem[] = [
  {
    id: "pop-1",
    title: "Creamy Garlic Pasta",
    cookTime: "20 min",
    image: IMG_PASTA,
    badges: ["Quick", "Vegetarian"],
    isSaved: false,
  },
  {
    id: "pop-2",
    title: "Grilled Chicken Bowl",
    cookTime: "30 min",
    image: IMG_BOWL,
    badges: ["High Protein", "Healthy"],
    isSaved: true,
  },
  {
    id: "pop-3",
    title: "Banana Oat Pancakes",
    cookTime: "15 min",
    image: IMG_PANCAKES,
    badges: ["Breakfast", "Healthy"],
    isSaved: false,
  },
];

const INITIAL_HEALTHY_PICKS: HomeRecipeItem[] = [
  {
    id: "hp-1",
    title: "Quinoa Salad",
    cookTime: "15 min",
    image: IMG_QUINOA,
    badges: ["Healthy", "Vegan"],
    isSaved: false,
  },
  {
    id: "hp-2",
    title: "Paneer Stir Fry",
    cookTime: "25 min",
    image: IMG_PANEER,
    badges: ["High Protein", "Indian"],
    isSaved: true,
  },
  {
    id: "hp-3",
    title: "Lentil Soup",
    cookTime: "30 min",
    image: IMG_LENTIL,
    badges: ["Healthy", "Vegan"],
    isSaved: false,
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { isLoggedIn } = useAuth();

  const [refreshing, setRefreshing] = useState(false);
  const [popularRecipes, setPopularRecipes] = useState<HomeRecipeItem[]>(INITIAL_POPULAR_RECIPES);
  const [healthyPicks, setHealthyPicks] = useState<HomeRecipeItem[]>(INITIAL_HEALTHY_PICKS);

  // Sync user saved recipes on load
  const loadInitialData = useCallback(async () => {
    try {
      if (isLoggedIn) {
        const syncRes = await syncService.fetchSyncData();
        if (syncRes.success && syncRes.data?.savedRecipes) {
          const savedIds = new Set(
            syncRes.data.savedRecipes.map((r: any) => String(r.id || r._id))
          );
          setPopularRecipes((prev) =>
            prev.map((item) => ({
              ...item,
              isSaved: savedIds.has(item.id) || item.isSaved,
            }))
          );
          setHealthyPicks((prev) =>
            prev.map((item) => ({
              ...item,
              isSaved: savedIds.has(item.id) || item.isSaved,
            }))
          );
        }
      }
    } catch (err) {
      console.warn("Failed to sync initial home data:", err);
    }
  }, [isLoggedIn]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadInitialData();
    setRefreshing(false);
  };

  const handleFavoriteToggle = (recipeId: string, isSaved: boolean) => {
    setPopularRecipes((prev) =>
      prev.map((r) => (r.id === recipeId ? { ...r, isSaved } : r))
    );
    setHealthyPicks((prev) =>
      prev.map((r) => (r.id === recipeId ? { ...r, isSaved } : r))
    );
  };

  const handleSearchSubmit = (query: string) => {
    router.push({
      pathname: "/recipes",
      params: { q: query },
    } as any);
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        {/* SECTION A: TOP HEADER */}
        <HomeHeader
          onSearchPress={() => router.push("/recipes")}
          onNotificationPress={() => router.push("/settings")}
          onProfilePress={() => router.push("/profile")}
        />

        {/* SECTION B: PERSONALIZED GREETING AND HERO */}
        <HomeHero />

        {/* SECTION C: AI RECIPE SEARCH */}
        <AIRecipeSearch onSearchSubmit={handleSearchSubmit} />

        {/* SECTION D: SCAN PRODUCT & QUICK TILES (Screen 1 Design) */}
        <HomeScanActionGrid />

        {/* SECTION E: POPULAR RECIPES */}
        <RecipeSection
          title="Popular Recipes"
          recipes={popularRecipes}
          seeAllRoute="/recipes"
          onFavoriteToggle={handleFavoriteToggle}
        />

        {/* SECTION F: MEAL-PLANNING BANNER */}
        <MealPlannerBanner />

        {/* SECTION G: HEALTHY PICKS FOR YOU */}
        <RecipeSection
          title="Healthy Picks for You"
          recipes={healthyPicks}
          seeAllRoute="/recipes"
          onFavoriteToggle={handleFavoriteToggle}
        />

        {/* SECTION H: EXPLORE BY CATEGORY */}
        <CategorySection />

        {/* SECTION I: FOOD SCANNER BANNER */}
        <FoodScannerBanner />

        {/* SECTION J: TIPS FROM COOKVERSE */}
        <CookingTipCard />

        {/* SECTION K: CONTINUE COOKING */}
        <ContinueCookingSection
          recipeTitle="Chicken Alfredo Pasta"
          stepCurrent={3}
          stepTotal={6}
          recipeId="1"
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 24,
  },
});
