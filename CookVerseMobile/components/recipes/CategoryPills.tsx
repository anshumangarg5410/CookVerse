import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { useTheme } from "../../context/ThemeContext";

interface CategoryPillsProps {
  categories: { id: string; name: string }[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

const CATEGORY_EMOJIS: Record<string, string> = {
  All: "✨",
  Vegetarian: "🥗",
  Vegan: "🌱",
  Pasta: "🍝",
  Seafood: "🦐",
  Chicken: "🍗",
  Beef: "🥩",
  Lamb: "🍖",
  Pork: "🥓",
  Breakfast: "🍳",
  Dessert: "🍰",
  Side: "🥔",
  Starter: "🥟",
  Miscellaneous: "🍽️",
};

export const CategoryPills: React.FC<CategoryPillsProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
}) => {
  const { colors, isDark } = useTheme();

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {categories.map((cat, idx) => {
          const isSelected =
            selectedCategory.toLowerCase() === cat.name.toLowerCase();
          const emoji = CATEGORY_EMOJIS[cat.name] || "🍲";

          return (
            <TouchableOpacity
              key={`${cat.id || cat.name}-${idx}`}
              activeOpacity={0.8}
              onPress={() => onSelectCategory(cat.name)}
              style={[
                styles.pill,
                isSelected
                  ? [styles.pillActive, { backgroundColor: colors.primary }]
                  : [
                      styles.pillInactive,
                      {
                        backgroundColor: isDark ? "#1C1917" : "#FFFFFF",
                        borderColor: isDark ? "#2C2621" : "#EFE6D9",
                      },
                    ],
              ]}
            >
              <Text style={styles.emojiText}>{emoji}</Text>
              <Text
                style={[
                  styles.pillText,
                  isSelected
                    ? styles.pillTextActive
                    : { color: isDark ? "#C7B9AD" : "#6E6257" },
                ]}
              >
                {cat.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  scrollContent: {
    paddingHorizontal: 18,
    gap: 8,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 13,
    paddingVertical: 7.5,
    borderRadius: 20,
    borderWidth: 1,
    gap: 5,
  },
  pillActive: {
    borderColor: "transparent",
    shadowColor: "#FF9828",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  pillInactive: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1,
  },
  emojiText: {
    fontSize: 13,
  },
  pillText: {
    fontSize: 12,
    fontWeight: "600",
  },
  pillTextActive: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
});
