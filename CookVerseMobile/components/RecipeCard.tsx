import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ViewStyle,
} from "react-native";
import { Clock, Flame, Heart } from "lucide-react-native";
import { useRouter } from "expo-router";
import { Recipe } from "../types";
import { useTheme } from "../context/ThemeContext";
import { Layout } from "../constants/Layout";
import { syncService } from "../services/syncService";

interface RecipeCardProps {
  recipe: Recipe;
  style?: ViewStyle;
  variant?: "standard" | "compact" | "horizontal";
  onFavoriteToggle?: (isSaved: boolean) => void;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({
  recipe,
  style,
  variant = "standard",
  onFavoriteToggle,
}) => {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [isSaved, setIsSaved] = useState<boolean>(!!recipe.isSaved);

  const handleFavorite = (e: any) => {
    e?.stopPropagation?.();
    const updated = !isSaved;
    setIsSaved(updated);
    syncService.toggleSavedRecipe(recipe);
    if (onFavoriteToggle) {
      onFavoriteToggle(updated);
    }
  };

  const handlePress = () => {
    router.push({
      pathname: "/recipe/[id]",
      params: { id: recipe.id },
    } as any);
  };

  const isHorizontal = variant === "horizontal";

  if (isHorizontal) {
    return (
      <TouchableOpacity
        activeOpacity={0.88}
        onPress={handlePress}
        style={[
          styles.cardHorizontal,
          {
            backgroundColor: colors.card,
            borderColor: colors.cardBorder,
          },
          style,
        ]}
      >
        <Image source={{ uri: recipe.imageUrl }} style={styles.imageHorizontal} />
        <View style={styles.contentHorizontal}>
          <View style={styles.badgeRow}>
            <View style={[styles.tagBadge, { backgroundColor: colors.badgeBg }]}>
              <Text style={[styles.tagText, { color: colors.primary }]}>{recipe.category}</Text>
            </View>
            <TouchableOpacity onPress={handleFavorite} style={styles.favButtonSmall}>
              <Heart
                size={16}
                color={isSaved ? colors.accentRed : colors.textMuted}
                fill={isSaved ? colors.accentRed : "transparent"}
              />
            </TouchableOpacity>
          </View>

          <Text style={[styles.titleHorizontal, { color: colors.textPrimary }]} numberOfLines={1}>
            {recipe.title}
          </Text>

          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Clock size={12} color={colors.primary} />
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>{recipe.cookTimeMinutes} min</Text>
            </View>
            <View style={[styles.metaDivider, { backgroundColor: colors.cardBorder }]} />
            <View style={styles.metaItem}>
              <Flame size={12} color={colors.secondary} />
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>{recipe.calories} kcal</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={handlePress}
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.cardBorder,
        },
        style,
      ]}
    >
      <View style={[styles.imageWrapper, { backgroundColor: colors.cardElevated }]}>
        <Image source={{ uri: recipe.imageUrl }} style={styles.image} />
        
        {/* Category Pill Tag */}
        <View style={[styles.categoryPill, { backgroundColor: isDark ? "rgba(16, 14, 12, 0.85)" : "rgba(255, 252, 246, 0.9)" }]}>
          <Text style={[styles.categoryText, { color: colors.primary }]}>{recipe.category}</Text>
        </View>

        {/* Floating Favorite Button */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleFavorite}
          style={[styles.favoriteButton, { backgroundColor: isDark ? "rgba(16, 14, 12, 0.85)" : "rgba(255, 252, 246, 0.9)" }]}
        >
          <Heart
            size={18}
            color={isSaved ? colors.accentRed : colors.textPrimary}
            fill={isSaved ? colors.accentRed : "transparent"}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.body}>
        <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={2}>
          {recipe.title}
        </Text>

        <Text style={[styles.description, { color: colors.textSecondary }]} numberOfLines={2}>
          {recipe.description}
        </Text>

        <View style={styles.footerRow}>
          <View style={styles.metaItem}>
            <Clock size={14} color={colors.primary} />
            <Text style={[styles.metaText, { color: colors.textSecondary }]}>{recipe.cookTimeMinutes} mins</Text>
          </View>

          <View style={styles.metaItem}>
            <Flame size={14} color={colors.secondary} />
            <Text style={[styles.metaText, { color: colors.textSecondary }]}>{recipe.calories} kcal</Text>
          </View>

          <View style={[styles.difficultyBadge, { backgroundColor: colors.badgeBg }]}>
            <Text style={[styles.difficultyText, { color: colors.primary }]}>{recipe.difficulty}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: Layout.spacing.base,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 3,
  },
  imageWrapper: {
    width: "100%",
    height: 180,
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  categoryPill: {
    position: "absolute",
    top: Layout.spacing.md,
    left: Layout.spacing.md,
    paddingHorizontal: Layout.spacing.sm,
    paddingVertical: 4,
    borderRadius: Layout.radius.full,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
  },
  categoryText: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  favoriteButton: {
    position: "absolute",
    top: Layout.spacing.md,
    right: Layout.spacing.md,
    width: 36,
    height: 36,
    borderRadius: Layout.radius.full,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    padding: Layout.spacing.base,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 6,
    lineHeight: 22,
  },
  description: {
    fontSize: 12,
    lineHeight: 18,
    marginBottom: Layout.spacing.md,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    fontWeight: "600",
  },
  difficultyBadge: {
    paddingHorizontal: Layout.spacing.sm,
    paddingVertical: 3,
    borderRadius: Layout.radius.sm,
  },
  difficultyText: {
    fontSize: 10,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  cardHorizontal: {
    flexDirection: "row",
    borderRadius: Layout.radius.lg,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: Layout.spacing.md,
    height: 96,
  },
  imageHorizontal: {
    width: 96,
    height: "100%",
    resizeMode: "cover",
  },
  contentHorizontal: {
    flex: 1,
    padding: Layout.spacing.sm,
    justifyContent: "space-between",
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  tagBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Layout.radius.xs,
  },
  tagText: {
    fontSize: 9,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  favButtonSmall: {
    padding: 2,
  },
  titleHorizontal: {
    fontSize: 13,
    fontWeight: "700",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Layout.spacing.sm,
  },
  metaDivider: {
    width: 1,
    height: 10,
  },
});

export default RecipeCard;
