import React from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import { Plus } from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";

interface EmptyRecipesStateProps {
  onAddFirstRecipe: () => void;
  isFiltering?: boolean;
  onResetSearch?: () => void;
}

export const EmptyRecipesState: React.FC<EmptyRecipesStateProps> = ({
  onAddFirstRecipe,
  isFiltering = false,
  onResetSearch,
}) => {
  const { colors, isDark } = useTheme();

  if (isFiltering) {
    return (
      <View
        style={[
          styles.container,
          {
            backgroundColor: isDark ? "#1C1917" : "#FFFFFF",
            borderColor: isDark ? "#28231E" : "#EFE6D9",
          },
        ]}
      >
        <Image
          source={require("../../assets/images/recipes/recipe-notebook.png")}
          style={styles.clipartImage}
          resizeMode="contain"
        />
        <Text style={[styles.heading, { color: colors.textPrimary }]}>
          No Matching Recipes
        </Text>
        <Text style={[styles.subtext, { color: isDark ? "#A3978C" : "#7A6E64" }]}>
          We couldn't find any saved recipes matching your search keyword.
        </Text>
        {onResetSearch && (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={onResetSearch}
            style={[styles.resetBtn, { borderColor: colors.primary }]}
          >
            <Text style={[styles.resetBtnText, { color: colors.primary }]}>
              Clear Search
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isDark ? "#1C1917" : "#FFFFFF",
          borderColor: isDark ? "#28231E" : "#EFE6D9",
        },
      ]}
    >
      <Image
        source={require("../../assets/images/recipes/saved-recipes-chef.png")}
        style={styles.clipartImage}
        resizeMode="contain"
      />
      <Text style={[styles.heading, { color: colors.textPrimary }]}>
        Your Recipe Collection Starts Here!
      </Text>
      <Text style={[styles.subtext, { color: isDark ? "#A3978C" : "#7A6E64" }]}>
        Add your favourite recipes and keep all your cooking ideas in one place.
      </Text>
      <TouchableOpacity
        activeOpacity={0.88}
        onPress={onAddFirstRecipe}
        style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
      >
        <Plus size={18} color="#FFFFFF" strokeWidth={2.6} />
        <Text style={styles.primaryBtnText}>+ Add Your First Recipe</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 18,
    marginTop: 20,
    marginBottom: 40,
    padding: 26,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  clipartImage: {
    width: 140,
    height: 140,
    marginBottom: 16,
  },
  heading: {
    fontSize: 18,
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: -0.3,
    marginBottom: 8,
  },
  subtext: {
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
    marginBottom: 20,
    paddingHorizontal: 8,
  },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: 25,
    shadowColor: "#FF7A00",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.28,
    shadowRadius: 6,
    elevation: 4,
  },
  primaryBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  resetBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  resetBtnText: {
    fontSize: 13,
    fontWeight: "700",
  },
});
