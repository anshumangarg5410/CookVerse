import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppHeader } from "../../components/AppHeader";
import { SearchInput } from "../../components/SearchInput";
import { RecipeCard } from "../../components/RecipeCard";
import { EmptyState } from "../../components/EmptyState";
import { LoadingIndicator } from "../../components/LoadingIndicator";

import { useTheme } from "../../context/ThemeContext";
import { recipeService } from "../../services/recipeService";
import { CATEGORIES } from "../../data/mockData";
import { Recipe } from "../../types";
import { Layout } from "../../constants/Layout";

export default function RecipesScreen() {
  const { colors } = useTheme();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchFilteredRecipes();
  }, [searchQuery, selectedCategory]);

  const fetchFilteredRecipes = async () => {
    setIsLoading(true);
    try {
      const results = await recipeService.searchRecipes(searchQuery, selectedCategory);
      setRecipes(results);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All");
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={["top"]}>
      <AppHeader title="Recipes" subtitle="Explore chef-crafted AI recipes" />

      {/* ── Search & Filter Controls ── */}
      <View style={[styles.searchSection, { backgroundColor: colors.background }]}>
        <SearchInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search by title, ingredient, cuisine..."
        />

        {/* Categories Chip Scroller */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScroll}
        >
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                activeOpacity={0.7}
                onPress={() => setSelectedCategory(cat)}
                style={[
                  styles.categoryChip,
                  {
                    backgroundColor: isSelected ? colors.primary : colors.card,
                    borderColor: isSelected ? colors.primary : colors.cardBorder,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.categoryText,
                    {
                      color: isSelected ? colors.textInverse : colors.textSecondary,
                      fontWeight: isSelected ? "700" : "600",
                    },
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* ── Recipe Catalog List ── */}
      {isLoading ? (
        <LoadingIndicator message="Finding matching recipes..." style={styles.loader} />
      ) : recipes.length === 0 ? (
        <View style={styles.emptyContainer}>
          <EmptyState
            title="No Recipes Found"
            description="Try searching with different ingredients, keywords, or reset category filters."
            actionText="Reset Filters"
            onActionPress={handleClearFilters}
          />
        </View>
      ) : (
        <FlatList
          data={recipes}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <RecipeCard recipe={item} />}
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
  searchSection: {
    paddingHorizontal: Layout.spacing.base,
    paddingTop: Layout.spacing.base,
    paddingBottom: Layout.spacing.sm,
  },
  categoryScroll: {
    paddingVertical: Layout.spacing.md,
    gap: Layout.spacing.sm,
  },
  categoryChip: {
    paddingHorizontal: Layout.spacing.base,
    paddingVertical: Layout.spacing.sm,
    borderRadius: Layout.radius.full,
    borderWidth: 1,
  },
  categoryText: {
    fontSize: 12,
  },
  listContent: {
    paddingHorizontal: Layout.spacing.base,
    paddingBottom: Layout.spacing.xxl,
  },
  loader: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    paddingHorizontal: Layout.spacing.base,
    justifyContent: "center",
  },
});
