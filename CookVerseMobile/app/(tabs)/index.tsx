import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Keyboard,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Sparkles,
  ArrowRight,
  Flame,
  Clock,
  ChevronRight,
} from "lucide-react-native";
import { useRouter } from "expo-router";

import { AppHeader } from "../../components/AppHeader";
import { PrimaryButton } from "../../components/PrimaryButton";
import { LoadingIndicator } from "../../components/LoadingIndicator";

import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { recipeService } from "../../services/recipeService";
import { Recipe } from "../../types";
import { Layout } from "../../constants/Layout";

// Dashboard illustrations
const IMG_RECIPES = require("../../assets/dashboard/recipes.png");
const IMG_MEAL_PLANNER = require("../../assets/dashboard/meal_planner.png");
const IMG_SCANNER = require("../../assets/dashboard/ingredient_scanner.png");
const IMG_NUTRITION = require("../../assets/dashboard/nutrition_insights.png");
const IMG_SAVED = require("../../assets/dashboard/saved_recipes.png");
const IMG_SHOPPING = require("../../assets/dashboard/shopping_list.png");
const IMG_DIET = require("../../assets/dashboard/diet_planner.png");
const IMG_SETTINGS = require("../../assets/dashboard/profile_settings.png");
const IMG_ROBOT = require("../../assets/dashboard/chef_robot.png");

interface DashboardFeature {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  image: any;
  route: string;
}

const DASHBOARD_FEATURES: DashboardFeature[] = [
  {
    id: "recipes",
    title: "Discover Recipes",
    subtitle: "Explore 1,200+ chef creations",
    badge: "Catalog",
    image: IMG_RECIPES,
    route: "/recipes",
  },
  {
    id: "meal-planner",
    title: "Meal Planner",
    subtitle: "7-day customized schedule",
    badge: "Schedule",
    image: IMG_MEAL_PLANNER,
    route: "/meal-planner",
  },
  {
    id: "scanner",
    title: "Ingredient Scanner",
    subtitle: "Camera lookup & nutrients",
    badge: "AI Vision",
    image: IMG_SCANNER,
    route: "/scanner",
  },
  {
    id: "nutrition",
    title: "Nutrition Insights",
    subtitle: "Macros & caloric balance",
    badge: "Analytics",
    image: IMG_NUTRITION,
    route: "/nutrition",
  },
  {
    id: "saved-recipes",
    title: "Saved Recipes",
    subtitle: "Your personal cookbook",
    badge: "Favorites",
    image: IMG_SAVED,
    route: "/saved-recipes",
  },
  {
    id: "shopping-list",
    title: "Shopping List",
    subtitle: "Organized by supermarket aisle",
    badge: "Smart Groceries",
    image: IMG_SHOPPING,
    route: "/shopping-list",
  },
  {
    id: "diet-planner",
    title: "AI Diet Planner",
    subtitle: "Tailored metabolic protocols",
    badge: "AI Diet",
    image: IMG_DIET,
    route: "/diet-planner",
  },
  {
    id: "settings",
    title: "Profile & Settings",
    subtitle: "Themes, dietary preferences",
    badge: "Account",
    image: IMG_SETTINGS,
    route: "/settings",
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { currentUser, isLoggedIn } = useAuth();

  // AI Recipe generator state
  const [ingredientsInput, setIngredientsInput] = useState("");
  const [inputError, setInputError] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedRecipe, setGeneratedRecipe] = useState<Recipe | null>(null);
  const [featuredRecipes, setFeaturedRecipes] = useState<Recipe[]>([]);

  useEffect(() => {
    (async () => {
      const recipes = await recipeService.getRecipes();
      setFeaturedRecipes(recipes);
    })();
  }, []);

  const handleGenerate = async () => {
    if (!ingredientsInput.trim()) {
      setInputError("Please enter at least one ingredient to generate a recipe.");
      return;
    }

    setInputError("");
    Keyboard.dismiss();
    setIsGenerating(true);
    setGeneratedRecipe(null);

    try {
      const result = await recipeService.generateRecipeFromIngredients(ingredientsInput);
      setGeneratedRecipe(result);
    } catch {
      setInputError("Something went wrong while generating. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={["top"]}>
      <AppHeader />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* ── 1. GREETING & HERO BANNER ── */}
        <View style={styles.heroSection}>
          <View style={styles.greetingRow}>
            <View>
              <Text style={[styles.greetingSubtitle, { color: colors.textSecondary }]}>
                {isLoggedIn ? `Chef ${currentUser?.name || ""}` : "Cook Smarter • Eat Healthier"}
              </Text>
              <Text style={[styles.greetingTitle, { color: colors.textPrimary }]}>
                Culinary Command Center
              </Text>
            </View>
            <Image source={IMG_ROBOT} style={styles.robotIllustration} />
          </View>
        </View>

        {/* ── 2. FEATURE SELECTION DASHBOARD GRID ── */}
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Explore CookVerse Features
          </Text>
          <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
            8 AI-powered modules
          </Text>
        </View>

        <View style={styles.featureGrid}>
          {DASHBOARD_FEATURES.map((feature) => (
            <TouchableOpacity
              key={feature.id}
              activeOpacity={0.82}
              onPress={() => router.push(feature.route as any)}
              style={[
                styles.featureCard,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.cardBorder,
                },
              ]}
            >
              {/* Image Container */}
              <View
                style={[
                  styles.featureImageContainer,
                  { backgroundColor: isDark ? "rgba(255, 255, 255, 0.03)" : "rgba(255, 152, 40, 0.05)" },
                ]}
              >
                <Image source={feature.image} style={styles.featureImage} />
                <View style={[styles.featureBadge, { backgroundColor: colors.badgeBg }]}>
                  <Text style={[styles.featureBadgeText, { color: colors.primary }]}>
                    {feature.badge}
                  </Text>
                </View>
              </View>

              {/* Title & Subtitle */}
              <View style={styles.featureInfo}>
                <Text style={[styles.featureTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                  {feature.title}
                </Text>
                <Text style={[styles.featureSubtitle, { color: colors.textSecondary }]} numberOfLines={2}>
                  {feature.subtitle}
                </Text>
              </View>

              <View style={styles.cardFooter}>
                <Text style={[styles.launchText, { color: colors.primary }]}>Open</Text>
                <ChevronRight size={13} color={colors.primary} />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── 3. AI RECIPE GENERATOR INTERACTIVE SECTION ── */}
        <View
          style={[
            styles.generatorCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.cardBorder,
            },
          ]}
        >
          <View style={styles.badgeRow}>
            <View style={[styles.aiBadge, { backgroundColor: colors.badgeBg }]}>
              <Sparkles size={13} color={colors.primary} />
              <Text style={[styles.aiBadgeText, { color: colors.primary }]}>AI RECIPE GENERATOR</Text>
            </View>
          </View>

          <Text style={[styles.heroHeading, { color: colors.textPrimary }]}>
            What's in your <Text style={{ color: colors.primary }}>kitchen today?</Text>
          </Text>

          <Text style={[styles.heroSubheading, { color: colors.textSecondary }]}>
            Enter available ingredients and Chef AI will create a delicious, personalized meal in seconds.
          </Text>

          {/* Ingredient Input Box */}
          <View
            style={[
              styles.inputBox,
              {
                backgroundColor: colors.cardElevated,
                borderColor: inputError ? "#EF4444" : colors.cardBorder,
              },
            ]}
          >
            <TextInput
              style={[styles.textInput, { color: colors.textPrimary }]}
              value={ingredientsInput}
              onChangeText={(text) => {
                setIngredientsInput(text);
                if (inputError) setInputError("");
              }}
              placeholder="e.g. Paneer, tomatoes, onions, spinach..."
              placeholderTextColor={colors.textMuted}
              returnKeyType="done"
              onSubmitEditing={handleGenerate}
            />
          </View>

          {inputError ? <Text style={styles.errorText}>{inputError}</Text> : null}

          {/* Preset quick chips */}
          <View style={styles.presetsRow}>
            <TouchableOpacity
              onPress={() => setIngredientsInput("Paneer, tomatoes, onions")}
              style={[styles.presetChip, { backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}
            >
              <Text style={[styles.presetText, { color: colors.textSecondary }]}>+ Paneer & Tomato</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setIngredientsInput("Salmon, lemon, spinach")}
              style={[styles.presetChip, { backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}
            >
              <Text style={[styles.presetText, { color: colors.textSecondary }]}>+ Salmon & Herb</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setIngredientsInput("Avocado, eggs, sourdough")}
              style={[styles.presetChip, { backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}
            >
              <Text style={[styles.presetText, { color: colors.textSecondary }]}>+ Avocado Toast</Text>
            </TouchableOpacity>
          </View>

          {/* Generate Button */}
          <PrimaryButton
            title="Generate AI Recipe"
            icon={<Sparkles size={16} color={colors.textInverse} />}
            onPress={handleGenerate}
            loading={isGenerating}
            style={styles.generateButton}
          />

          {/* Loading Indicator */}
          {isGenerating ? (
            <LoadingIndicator
              message="Chef AI is analyzing ingredients and crafting your meal..."
              style={styles.loadingWrapper}
            />
          ) : null}

          {/* Result Preview */}
          {generatedRecipe && !isGenerating ? (
            <View
              style={[
                styles.resultContainer,
                {
                  backgroundColor: colors.cardElevated,
                  borderColor: colors.cardBorderActive,
                },
              ]}
            >
              <View style={styles.resultHeader}>
                <View style={[styles.successDot, { backgroundColor: "#10B981" }]} />
                <Text style={[styles.resultHeaderText, { color: "#10B981" }]}>Fresh Recipe Created!</Text>
              </View>

              <Text style={[styles.resultTitle, { color: colors.textPrimary }]}>{generatedRecipe.title}</Text>
              <Text style={[styles.resultDesc, { color: colors.textSecondary }]}>{generatedRecipe.description}</Text>

              <View style={styles.resultMetaRow}>
                <View style={styles.resultMetaItem}>
                  <Clock size={12} color={colors.primary} />
                  <Text style={[styles.resultMetaText, { color: colors.textSecondary }]}>
                    {generatedRecipe.cookTimeMinutes} min
                  </Text>
                </View>
                <View style={styles.resultMetaItem}>
                  <Flame size={12} color="#EF4444" />
                  <Text style={[styles.resultMetaText, { color: colors.textSecondary }]}>
                    {generatedRecipe.calories} kcal
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={[styles.viewRecipeButton, { borderColor: colors.primary }]}
                activeOpacity={0.8}
                onPress={() =>
                  router.push({
                    pathname: "/recipe/[id]",
                    params: { id: generatedRecipe.id },
                  } as any)
                }
              >
                <Text style={[styles.viewRecipeButtonText, { color: colors.primary }]}>
                  View Full Recipe & Instructions
                </Text>
                <ArrowRight size={14} color={colors.primary} />
              </TouchableOpacity>
            </View>
          ) : null}
        </View>

        {/* ── 4. FEATURED COMMUNITY CREATIONS ── */}
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Featured Recipes</Text>
          <TouchableOpacity onPress={() => router.push("/recipes")}>
            <Text style={[styles.seeAllText, { color: colors.primary }]}>See all</Text>
          </TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.featuredScroll}>
          {featuredRecipes.map((recipe) => (
            <TouchableOpacity
              key={recipe.id}
              activeOpacity={0.85}
              onPress={() =>
                router.push({
                  pathname: "/recipe/[id]",
                  params: { id: recipe.id },
                } as any)
              }
              style={[styles.miniRecipeCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}
            >
              <Image source={{ uri: recipe.imageUrl }} style={styles.miniRecipeImg} />
              <View style={styles.miniRecipeContent}>
                <Text style={[styles.miniRecipeTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                  {recipe.title}
                </Text>
                <View style={styles.miniMetaRow}>
                  <Clock size={11} color={colors.primary} />
                  <Text style={[styles.miniMetaText, { color: colors.textSecondary }]}>
                    {recipe.cookTimeMinutes}m
                  </Text>
                  <Text style={[styles.miniMetaText, { color: colors.textSecondary }]}>•</Text>
                  <Flame size={11} color="#EF4444" />
                  <Text style={[styles.miniMetaText, { color: colors.textSecondary }]}>
                    {recipe.calories} kcal
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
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
    paddingBottom: Layout.spacing.xxl,
  },
  heroSection: {
    paddingHorizontal: Layout.spacing.base,
    paddingTop: Layout.spacing.base,
    paddingBottom: Layout.spacing.xs,
  },
  greetingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  greetingSubtitle: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  greetingTitle: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginTop: 2,
  },
  robotIllustration: {
    width: 62,
    height: 62,
    resizeMode: "contain",
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Layout.spacing.base,
    marginTop: Layout.spacing.base,
    marginBottom: Layout.spacing.sm,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  sectionSubtitle: {
    fontSize: 11,
    fontWeight: "500",
  },
  seeAllText: {
    fontSize: 12,
    fontWeight: "700",
  },
  featureGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: Layout.spacing.base,
    gap: Layout.spacing.sm,
    justifyContent: "space-between",
  },
  featureCard: {
    width: "48%",
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
    padding: Layout.spacing.sm,
    marginBottom: Layout.spacing.xs,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  featureImageContainer: {
    width: "100%",
    height: 100,
    borderRadius: Layout.radius.lg,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    padding: Layout.spacing.xs,
  },
  featureImage: {
    width: "80%",
    height: "80%",
    resizeMode: "contain",
  },
  featureBadge: {
    position: "absolute",
    top: 6,
    left: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Layout.radius.xs,
  },
  featureBadgeText: {
    fontSize: 9,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  featureInfo: {
    marginTop: 8,
    marginBottom: 6,
  },
  featureTitle: {
    fontSize: 13,
    fontWeight: "700",
  },
  featureSubtitle: {
    fontSize: 11,
    lineHeight: 14,
    marginTop: 2,
  },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 2,
  },
  launchText: {
    fontSize: 11,
    fontWeight: "700",
  },
  generatorCard: {
    marginHorizontal: Layout.spacing.base,
    marginTop: Layout.spacing.base,
    borderRadius: Layout.radius.xl,
    padding: Layout.spacing.base,
    borderWidth: 1,
  },
  badgeRow: {
    flexDirection: "row",
    marginBottom: Layout.spacing.xs,
  },
  aiBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: Layout.spacing.sm,
    paddingVertical: 3,
    borderRadius: Layout.radius.sm,
  },
  aiBadgeText: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  heroHeading: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.3,
    marginTop: 2,
  },
  heroSubheading: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 4,
    marginBottom: Layout.spacing.md,
  },
  inputBox: {
    borderRadius: Layout.radius.lg,
    borderWidth: 1,
    paddingHorizontal: Layout.spacing.md,
    height: 48,
    justifyContent: "center",
    marginBottom: Layout.spacing.sm,
  },
  textInput: {
    fontSize: 13,
    fontWeight: "500",
  },
  errorText: {
    color: "#EF4444",
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 6,
  },
  presetsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: Layout.spacing.md,
  },
  presetChip: {
    paddingHorizontal: Layout.spacing.sm,
    paddingVertical: 5,
    borderRadius: Layout.radius.md,
    borderWidth: 1,
  },
  presetText: {
    fontSize: 11,
    fontWeight: "600",
  },
  generateButton: {
    width: "100%",
  },
  loadingWrapper: {
    marginTop: Layout.spacing.md,
  },
  resultContainer: {
    marginTop: Layout.spacing.base,
    borderRadius: Layout.radius.lg,
    borderWidth: 1,
    padding: Layout.spacing.md,
  },
  resultHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  successDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  resultHeaderText: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  resultTitle: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 2,
  },
  resultDesc: {
    fontSize: 11,
    lineHeight: 16,
    marginBottom: Layout.spacing.sm,
  },
  resultMetaRow: {
    flexDirection: "row",
    gap: Layout.spacing.md,
    marginBottom: Layout.spacing.sm,
  },
  resultMetaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  resultMetaText: {
    fontSize: 11,
    fontWeight: "600",
  },
  viewRecipeButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    borderWidth: 1,
    borderRadius: Layout.radius.md,
    gap: 6,
  },
  viewRecipeButtonText: {
    fontSize: 12,
    fontWeight: "700",
  },
  featuredScroll: {
    paddingHorizontal: Layout.spacing.base,
    gap: Layout.spacing.sm,
    paddingTop: 4,
  },
  miniRecipeCard: {
    width: 160,
    borderRadius: Layout.radius.lg,
    borderWidth: 1,
    overflow: "hidden",
  },
  miniRecipeImg: {
    width: "100%",
    height: 90,
    resizeMode: "cover",
  },
  miniRecipeContent: {
    padding: Layout.spacing.sm,
  },
  miniRecipeTitle: {
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 4,
  },
  miniMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  miniMetaText: {
    fontSize: 10,
    fontWeight: "600",
  },
});
