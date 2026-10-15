import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Heart,
  Clock,
  Flame,
  ArrowLeft,
  BookmarkCheck,
  ChevronRight,
} from "lucide-react-native";
import { useRouter } from "expo-router";

import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { Layout } from "../constants/Layout";
import { MOCK_RECIPES } from "../data/mockData";
import { Recipe } from "../types";
import { syncService } from "../services/syncService";

export default function SavedRecipesScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { isLoggedIn, openLogin } = useAuth();

  // Initially populated with saved mock recipes
  const [savedRecipes, setSavedRecipes] = useState<Recipe[]>(
    MOCK_RECIPES.filter((r) => r.isSaved)
  );

  React.useEffect(() => {
    let isMounted = true;
    syncService.fetchSyncData().then((res) => {
      if (isMounted && res.success && res.data?.savedRecipes && res.data.savedRecipes.length > 0) {
        const enriched = res.data.savedRecipes.map((saved: any) => {
          const match = MOCK_RECIPES.find((r) => String(r.id) === String(saved.id));
          return match ? { ...match, ...saved } : saved;
        });
        setSavedRecipes(enriched);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const removeSavedRecipe = (id: string) => {
    const idStr = String(id);
    setSavedRecipes((prev) => prev.filter((r) => String(r.id) !== idStr));
    syncService.deleteSavedRecipe(idStr);
  };

  const renderRecipeItem = ({ item }: { item: Recipe }) => (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={() =>
        router.push({
          pathname: "/recipe/[id]",
          params: { id: item.id },
        } as any)
      }
      style={[
        styles.recipeCard,
        {
          backgroundColor: colors.card,
          borderColor: colors.cardBorder,
        },
      ]}
    >
      <View style={styles.imageContainer}>
        <Image source={{ uri: item.imageUrl }} style={styles.recipeImage} />
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => removeSavedRecipe(item.id)}
          style={[
            styles.heartButton,
            { backgroundColor: isDark ? "rgba(16, 14, 12, 0.85)" : "rgba(255, 252, 246, 0.9)" },
          ]}
        >
          <Heart size={18} color="#EF4444" fill="#EF4444" />
        </TouchableOpacity>
        <View
          style={[
            styles.categoryBadge,
            { backgroundColor: isDark ? "rgba(16, 14, 12, 0.85)" : "rgba(255, 252, 246, 0.9)" },
          ]}
        >
          <Text style={[styles.categoryText, { color: colors.primary }]}>{item.category}</Text>
        </View>
      </View>

      <View style={styles.cardContent}>
        <Text style={[styles.recipeTitle, { color: colors.textPrimary }]} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={[styles.recipeDesc, { color: colors.textSecondary }]} numberOfLines={2}>
          {item.description}
        </Text>

        <View style={styles.metaRow}>
          <View style={styles.metaBadge}>
            <Clock size={13} color={colors.primary} />
            <Text style={[styles.metaText, { color: colors.textSecondary }]}>
              {item.cookTimeMinutes} mins
            </Text>
          </View>
          <View style={styles.metaBadge}>
            <Flame size={13} color="#EF4444" />
            <Text style={[styles.metaText, { color: colors.textSecondary }]}>
              {item.calories} kcal
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.cookButton, { backgroundColor: colors.primary }]}
            onPress={() =>
              router.push({
                pathname: "/recipe/[id]",
                params: { id: item.id },
              } as any)
            }
          >
            <Text style={[styles.cookButtonText, { color: colors.textInverse }]}>Cook Now</Text>
            <ChevronRight size={12} color={colors.textInverse} />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={["top"]}>
      {/* ── Top Bar ── */}
      <View style={[styles.topBar, { borderBottomColor: colors.cardBorder }]}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => router.back()}
          style={[styles.backButton, { backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}
        >
          <ArrowLeft size={18} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={[styles.pageTitle, { color: colors.textPrimary }]}>Saved Recipes</Text>
          <Text style={[styles.pageSubtitle, { color: colors.textSecondary }]}>
            {savedRecipes.length} favorites bookmarked
          </Text>
        </View>
        <View style={[styles.pillBadge, { backgroundColor: colors.badgeBg }]}>
          <BookmarkCheck size={16} color={colors.primary} />
        </View>
      </View>

      {/* ── Main Content / List ── */}
      {savedRecipes.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={[styles.emptyIconCircle, { backgroundColor: colors.badgeBg }]}>
            <Heart size={36} color={colors.primary} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No saved recipes yet</Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            Tap the heart icon on any recipe from the Discover catalog to curate your personal cookbook.
          </Text>
          <TouchableOpacity
            style={[styles.exploreButton, { backgroundColor: colors.primary }]}
            onPress={() => router.push("/recipes")}
          >
            <Text style={[styles.exploreButtonText, { color: colors.textInverse }]}>Browse Recipes</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={savedRecipes}
          keyExtractor={(item) => item.id}
          renderItem={renderRecipeItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Layout.spacing.base,
    paddingVertical: Layout.spacing.md,
    borderBottomWidth: 1,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: Layout.radius.full,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitleWrap: {
    alignItems: "center",
  },
  pageTitle: {
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  pageSubtitle: {
    fontSize: 11,
    fontWeight: "500",
    marginTop: 1,
  },
  pillBadge: {
    width: 38,
    height: 38,
    borderRadius: Layout.radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  listContent: {
    padding: Layout.spacing.base,
    paddingBottom: Layout.spacing.xxl,
  },
  recipeCard: {
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: Layout.spacing.base,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 2,
  },
  imageContainer: {
    width: "100%",
    height: 160,
    position: "relative",
  },
  recipeImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  heartButton: {
    position: "absolute",
    top: Layout.spacing.sm,
    right: Layout.spacing.sm,
    width: 34,
    height: 34,
    borderRadius: Layout.radius.full,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
  },
  categoryBadge: {
    position: "absolute",
    top: Layout.spacing.sm,
    left: Layout.spacing.sm,
    paddingHorizontal: Layout.spacing.sm,
    paddingVertical: 3,
    borderRadius: Layout.radius.full,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
  },
  categoryText: {
    fontSize: 10,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  cardContent: {
    padding: Layout.spacing.base,
  },
  recipeTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 4,
  },
  recipeDesc: {
    fontSize: 12,
    lineHeight: 17,
    marginBottom: Layout.spacing.md,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  metaBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    fontWeight: "600",
  },
  cookButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: Layout.spacing.md,
    paddingVertical: 6,
    borderRadius: Layout.radius.md,
  },
  cookButtonText: {
    fontSize: 12,
    fontWeight: "700",
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Layout.spacing.xl,
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: Layout.radius.full,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Layout.spacing.base,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: Layout.spacing.xs,
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 18,
    marginBottom: Layout.spacing.lg,
  },
  exploreButton: {
    paddingHorizontal: Layout.spacing.xl,
    paddingVertical: Layout.spacing.md,
    borderRadius: Layout.radius.lg,
  },
  exploreButtonText: {
    fontSize: 14,
    fontWeight: "700",
  },
});
