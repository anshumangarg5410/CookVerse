import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  Heart,
  Clock,
  Flame,
  Users,
  ChefHat,
  Sparkles,
  CheckCircle2,
  Circle,
} from "lucide-react-native";

import { LoadingIndicator } from "../../components/LoadingIndicator";
import { PrimaryButton } from "../../components/PrimaryButton";
import { useTheme } from "../../context/ThemeContext";
import { recipeService } from "../../services/recipeService";
import { syncService } from "../../services/syncService";
import { Recipe } from "../../types";
import { Layout } from "../../constants/Layout";

export default function RecipeDetailsScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [checkedIngredients, setCheckedIngredients] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (id) {
      loadRecipe(id);
    }
  }, [id]);

  const loadRecipe = async (recipeId: string) => {
    setIsLoading(true);
    try {
      const data = await recipeService.getRecipeById(recipeId);
      if (data) {
        setRecipe(data);
        setIsSaved(!!data.isSaved);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const toggleIngredient = (ingId: string) => {
    setCheckedIngredients((prev) => ({
      ...prev,
      [ingId]: !prev[ingId],
    }));
  };

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={[styles.iconCircle, { backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}
          >
            <ArrowLeft size={18} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>
        <LoadingIndicator message="Loading recipe details..." style={{ flex: 1 }} />
      </SafeAreaView>
    );
  }

  if (!recipe) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={[styles.iconCircle, { backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}
          >
            <ArrowLeft size={18} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>
        <View style={styles.notFoundWrap}>
          <Text style={[styles.notFoundTitle, { color: colors.textPrimary }]}>Recipe Not Found</Text>
          <Text style={[styles.notFoundDesc, { color: colors.textSecondary }]}>
            This recipe may have been removed or is no longer available.
          </Text>
          <PrimaryButton
            title="Back to Recipes"
            onPress={() => router.back()}
            style={{ marginTop: Layout.spacing.base }}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Top Hero Image & Floating Controls ── */}
        <View style={styles.heroWrapper}>
          <Image
            source={
              recipe.localAsset
                ? recipe.localAsset
                : recipe.imageUrl && recipe.imageUrl.startsWith("http")
                ? { uri: recipe.imageUrl }
                : require("../../assets/images/recipes/recipe-pasta-card.png")
            }
            style={styles.heroImage}
            resizeMode="cover"
          />

          {/* Floating Back & Favorite buttons */}
          <SafeAreaView style={styles.floatingHeader} edges={["top"]}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.back()}
              style={[
                styles.floatingButton,
                { backgroundColor: isDark ? "rgba(16, 14, 12, 0.75)" : "rgba(255, 252, 246, 0.85)" },
              ]}
            >
              <ArrowLeft size={20} color={colors.textPrimary} />
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                const next = !isSaved;
                setIsSaved(next);
                if (recipe) {
                  syncService.toggleSavedRecipe(recipe);
                }
              }}
              style={[
                styles.floatingButton,
                { backgroundColor: isDark ? "rgba(16, 14, 12, 0.75)" : "rgba(255, 252, 246, 0.85)" },
              ]}
            >
              <Heart
                size={20}
                color={isSaved ? "#EF4444" : colors.textPrimary}
                fill={isSaved ? "#EF4444" : "transparent"}
              />
            </TouchableOpacity>
          </SafeAreaView>

          {/* Category Tag on Image */}
          <View
            style={[
              styles.heroCategoryPill,
              { backgroundColor: isDark ? "rgba(16, 14, 12, 0.85)" : "rgba(255, 252, 246, 0.9)" },
            ]}
          >
            <Text style={[styles.heroCategoryText, { color: colors.primary }]}>
              {recipe.isUserCreated ? "My Recipe • " : ""}
              {recipe.category || "Homemade"}
            </Text>
          </View>
        </View>

        {/* ── Main Details Body ── */}
        <View style={styles.bodyContainer}>
          <Text style={[styles.recipeTitle, { color: colors.textPrimary }]}>{recipe.title}</Text>
          <Text style={[styles.recipeDescription, { color: colors.textSecondary }]}>
            {recipe.description}
          </Text>

          {/* Metadata Badges Strip */}
          <View style={[styles.metaStrip, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <View style={styles.metaBox}>
              <Clock size={16} color={colors.primary} />
              <Text style={[styles.metaValue, { color: colors.textPrimary }]}>{recipe.cookTimeMinutes}m</Text>
              <Text style={[styles.metaLabel, { color: colors.textSecondary }]}>Cook Time</Text>
            </View>

            <View style={[styles.metaDivider, { backgroundColor: colors.cardBorder }]} />

            <View style={styles.metaBox}>
              <Flame size={16} color="#EF4444" />
              <Text style={[styles.metaValue, { color: colors.textPrimary }]}>{recipe.calories}</Text>
              <Text style={[styles.metaLabel, { color: colors.textSecondary }]}>Calories</Text>
            </View>

            <View style={[styles.metaDivider, { backgroundColor: colors.cardBorder }]} />

            <View style={styles.metaBox}>
              <Users size={16} color="#3B82F6" />
              <Text style={[styles.metaValue, { color: colors.textPrimary }]}>{recipe.servings}</Text>
              <Text style={[styles.metaLabel, { color: colors.textSecondary }]}>Servings</Text>
            </View>

            <View style={[styles.metaDivider, { backgroundColor: colors.cardBorder }]} />

            <View style={styles.metaBox}>
              <ChefHat size={16} color="#10B981" />
              <Text style={[styles.metaValue, { color: colors.textPrimary }]}>{recipe.difficulty}</Text>
              <Text style={[styles.metaLabel, { color: colors.textSecondary }]}>Level</Text>
            </View>
          </View>

          {/* AI Chef Tip Card */}
          {recipe.aiChefTip ? (
            <View
              style={[
                styles.aiTipCard,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.cardBorderActive,
                },
              ]}
            >
              <View style={styles.aiTipHeader}>
                <Sparkles size={14} color={colors.primary} />
                <Text style={[styles.aiTipTitle, { color: colors.primary }]}>Chef AI Pro Tip</Text>
              </View>
              <Text style={[styles.aiTipText, { color: colors.textSecondary }]}>{recipe.aiChefTip}</Text>
            </View>
          ) : null}

          {/* ── Ingredients Checklist ── */}
          <View style={styles.sectionWrap}>
            <View style={styles.sectionTitleRow}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Ingredients</Text>
              <Text style={[styles.sectionCount, { color: colors.textSecondary }]}>
                {recipe.ingredients.length} items
              </Text>
            </View>

            <View
              style={[
                styles.ingredientsBox,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.cardBorder,
                },
              ]}
            >
              {recipe.ingredients.map((ing: any, idx: number) => {
                const ingId = ing.id || `ing_${idx}`;
                const isChecked = !!checkedIngredients[ingId];
                const name = typeof ing === "string" ? ing : ing.name;
                const amount = typeof ing === "string" ? "" : ing.amount;
                return (
                  <TouchableOpacity
                    key={ingId}
                    activeOpacity={0.7}
                    onPress={() => toggleIngredient(ingId)}
                    style={[styles.ingredientRow, { borderBottomColor: colors.cardBorder }]}
                  >
                    {isChecked ? (
                      <CheckCircle2 size={18} color="#10B981" />
                    ) : (
                      <Circle size={18} color={colors.textMuted} />
                    )}
                    <Text
                      style={[
                        styles.ingredientName,
                        { color: colors.textPrimary },
                        isChecked && { textDecorationLine: "line-through", color: colors.textMuted },
                      ]}
                    >
                      {name}
                    </Text>
                    {amount ? (
                      <Text style={[styles.ingredientAmount, { color: colors.textSecondary }]}>
                        {amount}
                      </Text>
                    ) : null}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* ── Step-by-Step Instructions ── */}
          <View style={styles.sectionWrap}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Instructions</Text>

            <View
              style={[
                styles.instructionsBox,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.cardBorder,
                },
              ]}
            >
              {recipe.instructions.map((step: any, idx: number) => {
                const stepNumber = step.stepNumber || idx + 1;
                const instructionText = typeof step === "string" ? step : step.instruction;
                return (
                  <View key={`step_${stepNumber}_${idx}`} style={styles.stepItem}>
                    <View style={[styles.stepNumberBadge, { backgroundColor: colors.badgeBg }]}>
                      <Text style={[styles.stepNumberText, { color: colors.primary }]}>
                        {stepNumber}
                      </Text>
                    </View>
                    <Text style={[styles.stepInstructionText, { color: colors.textPrimary }]}>
                      {instructionText}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Layout.spacing.base,
    paddingVertical: Layout.spacing.sm,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: Layout.radius.full,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  notFoundWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Layout.spacing.xl,
  },
  notFoundTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: Layout.spacing.xs,
  },
  notFoundDesc: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 18,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: Layout.spacing.xxl,
  },
  heroWrapper: {
    width: "100%",
    height: 300,
    position: "relative",
  },
  heroImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  floatingHeader: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Layout.spacing.base,
  },
  floatingButton: {
    width: 40,
    height: 40,
    borderRadius: Layout.radius.full,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  heroCategoryPill: {
    position: "absolute",
    bottom: Layout.spacing.base,
    left: Layout.spacing.base,
    paddingHorizontal: Layout.spacing.md,
    paddingVertical: 5,
    borderRadius: Layout.radius.full,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  heroCategoryText: {
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  bodyContainer: {
    padding: Layout.spacing.base,
    marginTop: -Layout.spacing.md,
    borderTopLeftRadius: Layout.radius.xxl,
    borderTopRightRadius: Layout.radius.xxl,
  },
  recipeTitle: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.4,
    marginBottom: Layout.spacing.xs,
    lineHeight: 28,
  },
  recipeDescription: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: Layout.spacing.base,
  },
  metaStrip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
    paddingVertical: Layout.spacing.md,
    marginBottom: Layout.spacing.base,
  },
  metaBox: {
    alignItems: "center",
    gap: 2,
  },
  metaValue: {
    fontSize: 14,
    fontWeight: "800",
    marginTop: 2,
  },
  metaLabel: {
    fontSize: 10,
    fontWeight: "600",
    textTransform: "uppercase",
  },
  metaDivider: {
    width: 1,
    height: 28,
  },
  aiTipCard: {
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
    padding: Layout.spacing.base,
    marginBottom: Layout.spacing.base,
  },
  aiTipHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  aiTipTitle: {
    fontSize: 13,
    fontWeight: "700",
  },
  aiTipText: {
    fontSize: 12,
    lineHeight: 17,
  },
  sectionWrap: {
    marginBottom: Layout.spacing.base,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Layout.spacing.sm,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: -0.2,
    marginBottom: Layout.spacing.xs,
  },
  sectionCount: {
    fontSize: 12,
    fontWeight: "500",
  },
  ingredientsBox: {
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
    overflow: "hidden",
  },
  ingredientRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Layout.spacing.base,
    paddingVertical: Layout.spacing.md,
    borderBottomWidth: 1,
    gap: Layout.spacing.md,
  },
  ingredientName: {
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
  },
  ingredientAmount: {
    fontSize: 12,
    fontWeight: "500",
  },
  instructionsBox: {
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
    padding: Layout.spacing.base,
    gap: Layout.spacing.md,
  },
  stepItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Layout.spacing.md,
  },
  stepNumberBadge: {
    width: 26,
    height: 26,
    borderRadius: Layout.radius.full,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  stepNumberText: {
    fontSize: 12,
    fontWeight: "800",
  },
  stepInstructionText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: "500",
  },
});
