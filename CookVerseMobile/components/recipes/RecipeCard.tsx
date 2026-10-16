import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
} from "react-native";
import { Heart, Clock, Sparkles, MoreHorizontal } from "lucide-react-native";
import { Recipe } from "../../types";
import { useTheme } from "../../context/ThemeContext";

interface RecipeCardProps {
  recipe: Recipe;
  isSaved?: boolean;
  onPress: (recipe: Recipe) => void;
  onToggleSave: (recipe: Recipe) => void;
  onEdit?: (recipe: Recipe) => void;
  onDelete?: (recipe: Recipe) => void;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({
  recipe,
  isSaved = true,
  onPress,
  onToggleSave,
  onEdit,
  onDelete,
}) => {
  const { colors, isDark } = useTheme();
  const [imageError, setImageError] = React.useState(false);

  // Helper for tag color schemes matching mockup
  const getTagStyle = (tag: string) => {
    const t = tag.toLowerCase();
    if (t.includes("quick") || t.includes("breakfast") || t.includes("dessert")) {
      return {
        bg: isDark ? "#2B1B10" : "#FFF2E8",
        text: isDark ? "#FF9D54" : "#D95E00",
      };
    }
    if (t.includes("veg") || t.includes("healthy") || t.includes("fiber") || t.includes("salad")) {
      return {
        bg: isDark ? "#122818" : "#EAF7ED",
        text: isDark ? "#4ADE80" : "#16A34A",
      };
    }
    if (t.includes("protein") || t.includes("keto") || t.includes("seafood") || t.includes("fish")) {
      return {
        bg: isDark ? "#132338" : "#EBF4FE",
        text: isDark ? "#60A5FA" : "#2563EB",
      };
    }
    // Indian, Italian, Mexican, etc.
    return {
      bg: isDark ? "#2B220C" : "#FFF7E0",
      text: isDark ? "#FBBF24" : "#B45309",
    };
  };

  // Image source resolution with TheMealDB thumbnail support
  const getImageSource = () => {
    if (recipe.localAsset) {
      return recipe.localAsset;
    }
    const uri = recipe.imageUrl || recipe.thumbnail || recipe.image;
    if (uri && uri.startsWith("http")) {
      return { uri };
    }
    return require("../../assets/images/recipes/dish-pasta.png");
  };

  // Derive relevant verified tags
  const displayTags: string[] = [];
  if (recipe.dietaryLabel && recipe.dietaryLabel !== "Non-Vegetarian") {
    displayTags.push(recipe.dietaryLabel);
  }
  if (recipe.cuisine || recipe.area) {
    displayTags.push((recipe.cuisine || recipe.area)!);
  }
  if (recipe.category && displayTags.length < 2 && !displayTags.includes(recipe.category)) {
    displayTags.push(recipe.category);
  }
  if (displayTags.length === 0) {
    if (recipe.tags && recipe.tags.length > 0) {
      displayTags.push(...recipe.tags.slice(0, 2));
    } else {
      displayTags.push(recipe.category || "Classic");
    }
  }

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={() => onPress(recipe)}
      style={[
        styles.card,
        {
          backgroundColor: isDark ? "#1C1917" : "#FFFFFF",
          borderColor: isDark ? "#28231E" : "#EFE6D9",
        },
      ]}
    >
      {/* ── Top Dish Image Section ── */}
      <View style={styles.imageWrap}>
        <Image
          source={imageError ? require("../../assets/images/recipes/dish-pasta.png") : getImageSource()}
          onError={() => setImageError(true)}
          style={styles.image}
          resizeMode="cover"
        />

        {/* Floating Heart Save Toggle Button */}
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
            size={13}
            color="#EF4444"
            fill={isSaved ? "#EF4444" : "transparent"}
            strokeWidth={2.4}
          />
        </TouchableOpacity>

        {/* Floating Preparation Time Pill */}
        <View style={styles.timePill}>
          <Clock size={10} color="#D97706" strokeWidth={2.2} />
          <Text style={styles.timeText}>
            {recipe.time || `${recipe.cookTimeMinutes || 20} min`}
          </Text>
        </View>

        {/* User Created Badge (if applicable) */}
        {recipe.isUserCreated && (
          <View style={styles.userBadge}>
            <Text style={styles.userBadgeText}>My Recipe</Text>
          </View>
        )}
      </View>

      {/* ── Card Body ── */}
      <View style={styles.body}>
        {/* Title & Sparkle Row */}
        <View style={styles.titleRow}>
          <Text
            style={[styles.title, { color: colors.textPrimary }]}
            numberOfLines={1}
          >
            {recipe.title}
          </Text>
          {recipe.isUserCreated && (onEdit || onDelete) ? (
            <TouchableOpacity
              onPress={(e) => {
                e.stopPropagation();
                if (onEdit) onEdit(recipe);
              }}
              style={styles.moreBtn}
            >
              <MoreHorizontal size={14} color={isDark ? "#A3978C" : "#7A6E64"} />
            </TouchableOpacity>
          ) : (
            <Sparkles size={11.5} color={isDark ? "#6E6257" : "#B5A799"} />
          )}
        </View>

        {/* Tags Row */}
        <View style={styles.tagsRow}>
          {displayTags.map((tag, idx) => {
            const tagStyle = getTagStyle(tag);
            return (
              <View
                key={`${tag}-${idx}`}
                style={[styles.tagPill, { backgroundColor: tagStyle.bg }]}
              >
                <Text style={[styles.tagText, { color: tagStyle.text }]}>
                  {tag}
                </Text>
              </View>
            );
          })}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    marginBottom: 12,
  },
  imageWrap: {
    height: 98,
    width: "100%",
    position: "relative",
    backgroundColor: "#F3ECE1",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  heartBtn: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 25,
    height: 25,
    borderRadius: 12.5,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2.5,
    elevation: 3,
  },
  timePill: {
    position: "absolute",
    bottom: 6,
    left: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 3.5,
    backgroundColor: "rgba(255, 255, 255, 0.94)",
    paddingHorizontal: 6.5,
    paddingVertical: 2.5,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 2,
    elevation: 2,
  },
  timeText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#2C2219",
  },
  userBadge: {
    position: "absolute",
    top: 6,
    left: 6,
    backgroundColor: "#FF7A00",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  userBadgeText: {
    fontSize: 9,
    fontWeight: "800",
    color: "#FFFFFF",
    textTransform: "uppercase",
  },
  body: {
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
    gap: 4,
  },
  title: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: -0.2,
    flex: 1,
  },
  moreBtn: {
    padding: 2,
  },
  tagsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    flexWrap: "nowrap",
    overflow: "hidden",
  },
  tagPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  tagText: {
    fontSize: 9.5,
    fontWeight: "700",
  },
});
