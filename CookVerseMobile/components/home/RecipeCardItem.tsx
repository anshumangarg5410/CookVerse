import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ImageSourcePropType,
  ActivityIndicator,
} from "react-native";
import { Clock, Heart } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useTheme } from "../../context/ThemeContext";
import { syncService } from "../../services/syncService";

// Fallback high-res dish photography
const FALLBACK_PASTA = require("../../assets/images/recipes/recipe-pasta-card.png");
const FALLBACK_PANEER = require("../../assets/images/recipes/recipe-paneer-card.png");
const FALLBACK_QUINOA = require("../../assets/images/recipes/recipe-quinoa-card.png");
const FALLBACK_PANCAKES = require("../../assets/images/recipes/recipe-pancakes-card.png");
const FALLBACK_CHOLE = require("../../assets/images/recipes/recipe-chole-card.png");
const FALLBACK_AVOCADO = require("../../assets/images/recipes/recipe-avocado-card.png");

export interface HomeRecipeItem {
  id: string;
  title: string;
  cookTime: string;
  image: any;
  badges: string[];
  isSaved?: boolean;
}

interface RecipeCardItemProps {
  recipe: HomeRecipeItem;
  onFavoriteToggle?: (isSaved: boolean) => void;
}

function getFallbackForRecipe(title: string): ImageSourcePropType {
  const t = title.toLowerCase();
  if (t.includes("pasta") || t.includes("spaghetti") || t.includes("alfredo") || t.includes("noodle")) {
    return FALLBACK_PASTA;
  }
  if (t.includes("paneer") || t.includes("stir fry") || t.includes("tofu")) {
    return FALLBACK_PANEER;
  }
  if (t.includes("quinoa") || t.includes("salad") || t.includes("bowl")) {
    return FALLBACK_QUINOA;
  }
  if (t.includes("pancake") || t.includes("waffle") || t.includes("breakfast") || t.includes("oat")) {
    return FALLBACK_PANCAKES;
  }
  if (t.includes("dal") || t.includes("tadka") || t.includes("curry") || t.includes("chole") || t.includes("lentil") || t.includes("soup")) {
    return FALLBACK_CHOLE;
  }
  return FALLBACK_AVOCADO;
}

export const RecipeCardItem: React.FC<RecipeCardItemProps> = ({
  recipe,
  onFavoriteToggle,
}) => {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [isSaved, setIsSaved] = useState(!!recipe.isSaved);
  const [hasImageError, setHasImageError] = useState(false);
  const [isLoadingImage, setIsLoadingImage] = useState(false);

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
        bg: isDark ? "rgba(37, 99, 235, 0.22)" : "#EBF2FE",
        text: isDark ? "#60A5FA" : "#2563EB",
      };
    }
    if (b.includes("veg") || b.includes("healthy") || b.includes("green")) {
      return {
        bg: isDark ? "#102C20" : "#E9F6EC",
        text: isDark ? "#22C55E" : "#16A34A",
      };
    }
    // Quick, Indian, Breakfast, etc.
    return {
      bg: isDark ? "#2A1D13" : "#FDF2E7",
      text: isDark ? "#FF9826" : "#D97706",
    };
  };

  // Resolve image source safely
  const resolveImageSource = (): ImageSourcePropType => {
    if (hasImageError || !recipe.image) {
      return getFallbackForRecipe(recipe.title);
    }

    if (typeof recipe.image === "string") {
      const trimmed = recipe.image.trim();
      if (
        trimmed.startsWith("http://") ||
        trimmed.startsWith("https://") ||
        trimmed.startsWith("data:") ||
        trimmed.startsWith("file://")
      ) {
        return { uri: trimmed };
      }
      return getFallbackForRecipe(recipe.title);
    }

    if (typeof recipe.image === "object" && recipe.image?.uri) {
      return recipe.image;
    }

    return recipe.image;
  };

  const imageSource = resolveImageSource();

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={handlePress}
      style={[
        styles.card,
        {
          backgroundColor: isDark ? "#211D19" : "#FFFFFF",
          borderColor: isDark ? "#2F2720" : "#EFE6D9",
        },
      ]}
    >
      {/* Top Food Image Container */}
      <View
        style={[
          styles.imageContainer,
          { backgroundColor: isDark ? "#181411" : "#F3EADF" },
        ]}
      >
        <Image
          source={imageSource}
          style={styles.foodImage}
          resizeMode="cover"
          onLoadStart={() => setIsLoadingImage(true)}
          onLoadEnd={() => setIsLoadingImage(false)}
          onError={() => {
            setHasImageError(true);
            setIsLoadingImage(false);
          }}
        />

        {isLoadingImage && (
          <View style={styles.imageLoadingOverlay}>
            <ActivityIndicator size="small" color="#FF9826" />
          </View>
        )}

        {/* Cook Time Badge */}
        <View
          style={[
            styles.timeBadge,
            {
              backgroundColor: isDark
                ? "rgba(18, 15, 13, 0.88)"
                : "rgba(255, 255, 255, 0.92)",
            },
          ]}
        >
          <Clock size={11} color="#FF9826" strokeWidth={2.4} />
          <Text
            style={[
              styles.timeText,
              { color: isDark ? "#FFF4E6" : "#1F1A15" },
            ]}
          >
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
                ? "rgba(24, 20, 17, 0.85)"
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
        style={[
          styles.title,
          { color: isDark ? "#FFF4E6" : colors.textPrimary },
        ]}
        numberOfLines={2}
      >
        {recipe.title}
      </Text>

      {/* Badges */}
      <View style={styles.badgesRow}>
        {recipe.badges.slice(0, 3).map((badge) => {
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
    width: 154,
    borderRadius: 18,
    borderWidth: 1,
    padding: 8,
    marginRight: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  imageContainer: {
    width: "100%",
    height: 112,
    borderRadius: 14,
    overflow: "hidden",
    position: "relative",
    marginBottom: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  foodImage: {
    width: "100%",
    height: "100%",
  },
  imageLoadingOverlay: {
    ...StyleSheet.absoluteFill as any,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(20, 16, 13, 0.35)",
  },
  timeBadge: {
    position: "absolute",
    bottom: 6,
    left: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 0.5,
    borderColor: "rgba(255, 152, 38, 0.25)",
  },
  timeText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  favoriteButton: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 2,
  },
  title: {
    fontSize: 13.5,
    fontWeight: "800",
    lineHeight: 18,
    minHeight: 36,
    marginBottom: 6,
    letterSpacing: -0.3,
  },
  badgesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
  },
  badgePill: {
    paddingHorizontal: 6,
    paddingVertical: 2.5,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: "700",
  },
});

export default RecipeCardItem;
