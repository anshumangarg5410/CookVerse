import React, { useState, useEffect, useCallback } from "react";
import {
  StyleSheet,
  ScrollView,
  RefreshControl,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Leaf } from "lucide-react-native";

import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { recipeService } from "../../services/recipeService";
import { syncService } from "../../services/syncService";

import {
  HomeHeader,
  HomeHero,
  AIRecipeSearch,
  RecipeSection,
  MealPlannerBanner,
  CategorySection,
  FoodScannerBanner,
  CookingTipCard,
  ContinueCookingSection,
  HomeScanActionGrid,
  DailyCalorieSummaryCard,
} from "../../components/home";
import { HomeRecipeItem } from "../../components/home/RecipeCardItem";

// Verified initial recipe cards with crisp local bundled photography matching reference design
const IMG_PASTA = require("../../assets/images/recipes/recipe-pasta-card.png");
const IMG_PANEER = require("../../assets/images/recipes/recipe-paneer-card.png");
const IMG_QUINOA = require("../../assets/images/recipes/recipe-quinoa-card.png");
const IMG_AVOCADO = require("../../assets/images/recipes/recipe-avocado-card.png");
const IMG_CHOLE = require("../../assets/images/recipes/recipe-chole-card.png");
const IMG_PANCAKES = require("../../assets/images/recipes/recipe-pancakes-card.png");
const IMG_FLAME = require("../../assets/images/landing/badge-flame-3d.png");

const INITIAL_POPULAR_RECIPES: HomeRecipeItem[] = [
  {
    id: "pop-1",
    title: "Creamy Garlic Pasta",
    cookTime: "20 min",
    image: IMG_PASTA,
    badges: ["Quick", "Vegetarian", "Healthy"],
    isSaved: false,
  },
  {
    id: "pop-2",
    title: "Paneer Stir Fry",
    cookTime: "25 min",
    image: IMG_PANEER,
    badges: ["High Protein", "Indian", "Healthy"],
    isSaved: false,
  },
  {
    id: "pop-3",
    title: "Quinoa Salad",
    cookTime: "15 min",
    image: IMG_QUINOA,
    badges: ["Healthy", "Vegan"],
    isSaved: false,
  },
];

const INITIAL_HEALTHY_PICKS: HomeRecipeItem[] = [
  {
    id: "hp-1",
    title: "Mediterranean Salad",
    cookTime: "15 min",
    image: IMG_AVOCADO,
    badges: ["Healthy", "Vegetarian"],
    isSaved: false,
  },
  {
    id: "hp-2",
    title: "Dal Tadka",
    cookTime: "30 min",
    image: IMG_CHOLE,
    badges: ["Indian", "High Protein"],
    isSaved: false,
  },
  {
    id: "hp-3",
    title: "Banana Oat Pancakes",
    cookTime: "15 min",
    image: IMG_PANCAKES,
    badges: ["Breakfast", "Healthy"],
    isSaved: false,
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { isLoggedIn, currentUser } = useAuth();

  const [refreshing, setRefreshing] = useState(false);
  const [popularRecipes, setPopularRecipes] = useState<HomeRecipeItem[]>(INITIAL_POPULAR_RECIPES);
  const [healthyPicks, setHealthyPicks] = useState<HomeRecipeItem[]>(INITIAL_HEALTHY_PICKS);

  // Fetch live recipes from TheMealDB / backend catalog
  const fetchRecipesData = useCallback(async () => {
    try {
      const liveRecipes = await recipeService.getRecipes({ limit: 12 });
      if (liveRecipes && liveRecipes.length >= 3) {
        const normalized: HomeRecipeItem[] = liveRecipes.map((r) => ({
          id: String(r.id),
          title: r.title || r.name || "Delicious Dish",
          cookTime: r.time || (r.cookTimeMinutes ? `${r.cookTimeMinutes} min` : "20 min"),
          image: r.imageUrl || r.thumbnail || r.image || "",
          badges:
            r.tags && r.tags.length > 0
              ? r.tags.slice(0, 3)
              : r.category
              ? [r.category, "Healthy"]
              : ["Healthy"],
          isSaved: !!r.isSaved,
        }));

        setPopularRecipes(normalized.slice(0, 5));
        if (normalized.length > 5) {
          setHealthyPicks(normalized.slice(5, 11));
        }
      }
    } catch (err) {
      console.warn("Could not fetch live recipes from backend:", err);
    }
  }, []);

  // Sync user saved recipes on load
  const loadInitialData = useCallback(async () => {
    try {
      await fetchRecipesData();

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
  }, [isLoggedIn, fetchRecipesData]);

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
    router.navigate({
      pathname: "/(tabs)/recipes",
      params: { q: query, fromHome: "1" },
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
        {/* 1. TOP HEADER */}
        <HomeHeader
          onSearchPress={() =>
            router.navigate({
              pathname: "/(tabs)/recipes",
              params: { focusSearch: "1", fromHome: "1" },
            } as any)
          }
          onNotificationPress={() => router.push("/notifications")}
          onProfilePress={() => router.navigate("/(tabs)/profile" as any)}
        />

        {/* 2. PERSONALIZED HERO WITH CHEF ROBOT */}
        <HomeHero />

        {/* 2B. DAILY CALORIE COUNTER & FOOD TRACKING DASHBOARD */}
        <DailyCalorieSummaryCard />

        {/* 3. AI RECIPE SEARCH */}
        <AIRecipeSearch onSearchSubmit={handleSearchSubmit} />

        {/* 4. CONTINUE COOKING (Must appear immediately after AI search bar!) */}
        <ContinueCookingSection
          recipeTitle="Chicken Alfredo Pasta"
          stepCurrent={3}
          stepTotal={6}
          recipeId="1"
        />

        {/* 5. TIPS FROM COOKVERSE (Must appear directly after Continue Cooking!) */}
        <CookingTipCard />

        {/* 6. YOUR KITCHEN HUB (2x2 Illustrated Feature Grid) */}
        <HomeScanActionGrid />

        {/* 7. POPULAR RECIPES */}
        <RecipeSection
          title="Popular Recipes"
          icon={<Image source={IMG_FLAME} style={styles.flameIcon} resizeMode="contain" />}
          recipes={popularRecipes}
          seeAllRoute="/(tabs)/recipes"
          onFavoriteToggle={handleFavoriteToggle}
        />

        {/* 8. EXPLORE BY CATEGORY */}
        <CategorySection />

        {/* 9. PLAN YOUR MEALS BANNER */}
        <MealPlannerBanner />

        {/* 10. SCAN FOOD, KNOW BETTER BANNER */}
        <FoodScannerBanner />

        {/* 11. HEALTHY PICKS FOR YOU */}
        <RecipeSection
          title="Healthy Picks for You"
          icon={<Leaf size={17} color="#22C55E" strokeWidth={2.4} />}
          recipes={healthyPicks}
          seeAllRoute="/(tabs)/recipes"
          onFavoriteToggle={handleFavoriteToggle}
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
    paddingBottom: 115,
  },
  flameIcon: {
    width: 17,
    height: 17,
  },
});
