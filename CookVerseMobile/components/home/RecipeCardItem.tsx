import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ImageSourcePropType,
} from "react-native";
import { Clock, Heart } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useTheme } from "../../context/ThemeContext";
import { syncService } from "../../services/syncService";

export interface HomeRecipeItem {
  id: string;
  title: string;
  cookTime: string;
  image: ImageSourcePropType | { uri: string };
  badges: string[];
  isSaved?: boolean;
}

interface RecipeCardItemProps {
  recipe: HomeRecipeItem;
  onFavoriteToggle?: (isSaved: boolean) => void;
}

export const RecipeCardItem: React.FC<RecipeCardItemProps> = ({
  recipe,
  onFavoriteToggle,
}) => {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [isSaved, setIsSaved] = useState(!!recipe.isSaved);

  const handleFavorite = (e: any) => {
    e?.stopPropagation?.();
    const nextSaved = !isSaved;
    setIsSaved(nextSaved);
    syncService.toggleSavedRecipe({
      id: recipe.id,
      title: recipe.title,
      isSaved: nextSaved,
    });
    if (onFavoriteToggle) {
      onFavoriteToggle(nextSaved);
    }
  };

  const handlePress = () => {
    router.push({
      pathname: "/recipe/[id]",
      params: { id: recipe.id },
    } as any);
  };

  const getBadgeStyle = (badge: string) => {
    const b = badge.toLowerCase();
    if (b.includes("protein")) {
      return {
        bg: isDark ? "rgba(59, 130, 246, 0.18)" : "#EAF2FD",
        text: isDark ? "#60A5FA" : "#2563EB",
      };
    }
    if (b.includes("veg") || b.includes("healthy") || b.includes("green")) {
      return {
        bg: isDark ? "rgba(34, 197, 94, 0.18)" : "#E9F6EC",
        text: isDark ? "#4ADE80" : "#16A34A",
      };
    }
    // Quick, Indian, Breakfast, etc.
    return {
      bg: isDark ? "rgba(255, 152, 40, 0.18)" : "#FDF2E7",
      text: isDark ? "#FFB060" : "#D97706",
    };
  };

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={handlePress}
      style={[
        styles.card,
        {
          backgroundColor: isDark ? "#211D19" : "#FFFFFF",
          borderColor: isDark ? "#2E2923" : "#EFE6D9",
        },
      ]}
    >
      {/* Top Food Image Container */}
      <View style={styles.imageContainer}>
        <Image
          source={recipe.image}
          style={styles.foodImage}
          resizeMode="cover"
        />

        {/* Cook Time Badge */}
        <View
          style={[
            styles.timeBadge,
            {
              backgroundColor: isDark
                ? "rgba(20, 18, 16, 0.85)"
                : "rgba(255, 255, 255, 0.92)",
            },
          ]}
        >
          <Clock size={11} color={colors.primary} strokeWidth={2.4} />
          <Text style={[styles.timeText, { color: colors.textPrimary }]}>
            {recipe.cookTime}
          </Text>
        </View>

        {/* Top Right Heart Favorite Button */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleFavorite}
          style={[
            styles.favoriteButton,
            {
              backgroundColor: isDark
                ? "rgba(30, 26, 22, 0.85)"
                : "rgba(255, 255, 255, 0.92)",
            },
          ]}
          accessibilityLabel="Favorite recipe"
        >
          <Heart
            size={14}
            color={isSaved ? "#EF4444" : isDark ? "#E2D9CF" : "#5C4F44"}
            fill={isSaved ? "#EF4444" : "transparent"}
            strokeWidth={2.2}
          />
        </TouchableOpacity>
      </View>

      {/* Title */}
      <Text
        style={[styles.title, { color: colors.textPrimary }]}
        numberOfLines={2}
      >
        {recipe.title}
      </Text>

      {/* Badges */}
      <View style={styles.badgesRow}>
        {recipe.badges.slice(0, 2).map((badge) => {
          const bs = getBadgeStyle(badge);
          return (
            <View
              key={badge}
              style={[styles.badgePill, { backgroundColor: bs.bg }]}
            >
              <Text style={[styles.badgeText, { color: bs.text }]}>
                {badge}
              </Text>
            </View>
          );
        })}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    width: 146,
    borderRadius: 18,
    borderWidth: 1,
    padding: 8,
    marginRight: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 5,
    elevation: 2,
  },
  imageContainer: {
    width: "100%",
    height: 106,
    borderRadius: 14,
    overflow: "hidden",
    position: "relative",
    marginBottom: 8,
  },
  foodImage: {
    width: "100%",
    height: "100%",
  },
  timeBadge: {
    position: "absolute",
    bottom: 6,
    left: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 10,
  },
  timeText: {
    fontSize: 9.5,
    fontWeight: "700",
  },
  favoriteButton: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  title: {
    fontSize: 13,
    fontWeight: "700",
    lineHeight: 17,
    minHeight: 34,
    marginBottom: 6,
  },
  badgesRow: {
    flexDirection: "row",
    gap: 4,
  },
  badgePill: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: "700",
  },
});

export default RecipeCardItem;
