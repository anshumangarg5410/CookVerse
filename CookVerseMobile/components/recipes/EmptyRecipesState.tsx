import React from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import { Plus, RotateCcw, Compass } from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";

interface EmptyRecipesStateProps {
  onAddFirstRecipe?: () => void;
  isFiltering?: boolean;
  onResetSearch?: () => void;
  onExplorePress?: () => void;
  title?: string;
  description?: string;
  mode?: "explore" | "saved" | "error";
}

export const EmptyRecipesState: React.FC<EmptyRecipesStateProps> = ({
  onAddFirstRecipe,
  isFiltering = false,
  onResetSearch,
  onExplorePress,
  title,
  description,
  mode = "saved",
}) => {
  const { colors, isDark } = useTheme();

  // 1. Error State
  if (mode === "error") {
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
          {title || "We couldn't load recipes right now."}
        </Text>
        <Text style={[styles.subtext, { color: isDark ? "#A3978C" : "#7A6E64" }]}>
          {description || "Please check your connection and try again."}
        </Text>
        {onResetSearch && (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={onResetSearch}
            style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
          >
            <RotateCcw size={15} color="#FFFFFF" strokeWidth={2.4} />
            <Text style={styles.primaryBtnText}>Retry</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  // 2. Filter / Search Empty State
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
          {title || "No recipes found"}
        </Text>
        <Text style={[styles.subtext, { color: isDark ? "#A3978C" : "#7A6E64" }]}>
          {description ||
            "Try a different recipe name or change your filters."}
        </Text>
        {onResetSearch && (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={onResetSearch}
            style={[styles.resetBtn, { borderColor: colors.primary }]}
          >
            <RotateCcw size={14} color={colors.primary} />
            <Text style={[styles.resetBtnText, { color: colors.primary }]}>
              Clear Filters
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  // 3. Explore Mode General Empty State
  if (mode === "explore") {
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
          {title || "No recipes found"}
        </Text>
        <Text style={[styles.subtext, { color: isDark ? "#A3978C" : "#7A6E64" }]}>
          {description || "Try a different recipe name or change your filters."}
        </Text>
        {onResetSearch && (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={onResetSearch}
            style={[styles.resetBtn, { borderColor: colors.primary }]}
          >
            <RotateCcw size={14} color={colors.primary} />
            <Text style={[styles.resetBtnText, { color: colors.primary }]}>
              Clear Filters
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  // 4. Saved Recipes Empty State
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
        Save recipes you love while exploring or add your own custom culinary creations.
      </Text>
      <View style={styles.btnRow}>
        {onExplorePress && (
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={onExplorePress}
            style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
          >
            <Compass size={16} color="#FFFFFF" strokeWidth={2.4} />
            <Text style={styles.primaryBtnText}>Explore Recipes</Text>
          </TouchableOpacity>
        )}
        {onAddFirstRecipe && (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={onAddFirstRecipe}
            style={[
              styles.secondaryBtn,
              {
                borderColor: colors.primary,
                backgroundColor: isDark ? "rgba(255, 152, 40, 0.1)" : "#FFF2E2",
              },
            ]}
          >
            <Plus size={15} color={colors.primary} strokeWidth={2.4} />
            <Text style={[styles.secondaryBtnText, { color: colors.primary }]}>
              + Add Custom
            </Text>
          </TouchableOpacity>
        )}
      </View>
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
    shadowRadius: 5,
    elevation: 2,
  },
  clipartImage: {
    width: 130,
    height: 130,
    marginBottom: 16,
  },
  heading: {
    fontSize: 17,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 8,
    letterSpacing: -0.3,
  },
  subtext: {
    fontSize: 12.5,
    lineHeight: 18,
    textAlign: "center",
    marginBottom: 18,
    maxWidth: 280,
  },
  btnRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
    justifyContent: "center",
  },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 6,
    shadowColor: "#FF9828",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  primaryBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  secondaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 9.5,
    borderRadius: 20,
    borderWidth: 1,
    gap: 5,
  },
  secondaryBtnText: {
    fontSize: 12.5,
    fontWeight: "700",
  },
  resetBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
  },
  resetBtnText: {
    fontSize: 12.5,
    fontWeight: "700",
  },
});
