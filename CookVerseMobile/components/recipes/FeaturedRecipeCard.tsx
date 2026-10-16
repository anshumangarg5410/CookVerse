import React from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { Sparkles, Dices, Clock, Heart, ArrowRight } from "lucide-react-native";
import { Recipe } from "../../types";
import { useTheme } from "../../context/ThemeContext";

interface FeaturedRecipeCardProps {
  recipe: Recipe | null;
  isLoading?: boolean;
  onPress: (recipe: Recipe) => void;
  onSurprisePress: () => void;
  onToggleSave: (recipe: Recipe) => void;
  isSaved?: boolean;
}

export const FeaturedRecipeCard: React.FC<FeaturedRecipeCardProps> = ({
  recipe,
  isLoading = false,
  onPress,
  onSurprisePress,
  onToggleSave,
  isSaved = false,
}) => {
  const { colors, isDark } = useTheme();

  if (isLoading && !recipe) {
    return (
      <View
        style={[
          styles.container,
          styles.loadingContainer,
          {
            backgroundColor: isDark ? "#1C1917" : "#FFFFFF",
            borderColor: isDark ? "#28231E" : "#EFE6D9",
          },
        ]}
      >
        <ActivityIndicator size="small" color={colors.primary} />
        <Text style={[styles.loadingText, { color: isDark ? "#A3978C" : "#7A6E64" }]}>
          Finding culinary inspiration...
        </Text>
      </View>
    );
  }

  if (!recipe) return null;

  const imageUri = recipe.imageUrl || recipe.thumbnail || recipe.image;

  return (
    <TouchableOpacity
      activeOpacity={0.92}
      onPress={() => onPress(recipe)}
      style={[
        styles.container,
        {
          backgroundColor: isDark ? "#1C1917" : "#FFFFFF",
          borderColor: isDark ? "#2C2621" : "#EFE6D9",
        },
      ]}
    >
      {/* ── Top Image & Overlay ── */}
      <View style={styles.imageWrap}>
        <Image
          source={
            imageUri && imageUri.startsWith("http")
              ? { uri: imageUri }
              : require("../../assets/images/recipes/dish-paneer.png")
          }
          style={styles.image}
          resizeMode="cover"
        />

        {/* Top Tag: Chef's Pick */}
        <View style={styles.badgeRow}>
          <View style={styles.badge}>
            <Sparkles size={11} color="#FF9828" />
            <Text style={styles.badgeText}>Chef's Daily Pick</Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={(e) => {
              e.stopPropagation();
              onToggleSave(recipe);
            }}
            style={styles.heartBtn}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          >
            <Heart
              size={14}
              color="#EF4444"
              fill={isSaved ? "#EF4444" : "transparent"}
              strokeWidth={2.4}
            />
          </TouchableOpacity>
        </View>

        {/* Floating Surprise Me Button */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={(e) => {
            e.stopPropagation();
            onSurprisePress();
          }}
          disabled={isLoading}
          style={[styles.surpriseBtn, { backgroundColor: colors.primary }]}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <Dices size={13} color="#FFFFFF" />
              <Text style={styles.surpriseBtnText}>Surprise Me</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* ── Card Content ── */}
      <View style={styles.content}>
        <View style={styles.metaRow}>
          <Text style={[styles.categoryArea, { color: colors.primary }]}>
            {recipe.cuisine || recipe.area || "Global"} • {recipe.category || "Specialty"}
          </Text>
          <View style={styles.timeWrap}>
            <Clock size={11.5} color={isDark ? "#A3978C" : "#7A6E64"} />
            <Text style={[styles.timeText, { color: isDark ? "#A3978C" : "#7A6E64" }]}>
              {recipe.time || `${recipe.cookTimeMinutes || 25} min`}
            </Text>
          </View>
        </View>

        <Text
          style={[styles.title, { color: colors.textPrimary }]}
          numberOfLines={1}
        >
          {recipe.title}
        </Text>

        <Text
          style={[styles.description, { color: isDark ? "#A3978C" : "#7A6E64" }]}
          numberOfLines={2}
        >
          {recipe.description}
        </Text>

        <View style={styles.footerRow}>
          {recipe.dietaryLabel && (
            <View
              style={[
                styles.dietaryPill,
                {
                  backgroundColor:
                    recipe.dietaryLabel === "Vegan" || recipe.dietaryLabel === "Vegetarian"
                      ? isDark
                        ? "#122818"
                        : "#EAF7ED"
                      : isDark
                      ? "#291814"
                      : "#FDEEEC",
                },
              ]}
            >
              <Text
                style={[
                  styles.dietaryText,
                  {
                    color:
                      recipe.dietaryLabel === "Vegan" || recipe.dietaryLabel === "Vegetarian"
                        ? "#16A34A"
                        : "#DC2626",
                  },
                ]}
              >
                {recipe.dietaryLabel}
              </Text>
            </View>
          )}

          <View style={styles.viewRecipeLink}>
            <Text style={[styles.viewRecipeText, { color: colors.primary }]}>
              View Recipe
            </Text>
            <ArrowRight size={13} color={colors.primary} />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 18,
    borderRadius: 20,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 5,
    elevation: 3,
  },
  loadingContainer: {
    padding: 30,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  loadingText: {
    fontSize: 12,
    fontWeight: "500",
  },
  imageWrap: {
    height: 140,
    width: "100%",
    position: "relative",
    backgroundColor: "#F3ECE1",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  badgeRow: {
    position: "absolute",
    top: 10,
    left: 10,
    right: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(16, 14, 12, 0.82)",
    paddingHorizontal: 9,
    paddingVertical: 4.5,
    borderRadius: 14,
    gap: 4.5,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
  heartBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 2,
  },
  surpriseBtn: {
    position: "absolute",
    bottom: 10,
    right: 10,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 3,
  },
  surpriseBtnText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
  content: {
    padding: 14,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  categoryArea: {
    fontSize: 11.5,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  timeWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  timeText: {
    fontSize: 11,
    fontWeight: "600",
  },
  title: {
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  description: {
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 10,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: "rgba(150, 150, 150, 0.1)",
  },
  dietaryPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  dietaryText: {
    fontSize: 10.5,
    fontWeight: "700",
  },
  viewRecipeLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginLeft: "auto",
  },
  viewRecipeText: {
    fontSize: 12,
    fontWeight: "700",
  },
});
