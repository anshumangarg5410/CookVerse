import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { ChevronRight } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useTheme } from "../../context/ThemeContext";
import { RecipeCardItem, HomeRecipeItem } from "./RecipeCardItem";

interface RecipeSectionProps {
  title: string;
  recipes: HomeRecipeItem[];
  icon?: React.ReactNode;
  seeAllRoute?: string;
  onFavoriteToggle?: (recipeId: string, isSaved: boolean) => void;
}

export const RecipeSection: React.FC<RecipeSectionProps> = ({
  title,
  recipes,
  icon,
  seeAllRoute = "/recipes",
  onFavoriteToggle,
}) => {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  return (
    <View style={styles.container}>
      {/* Section Header */}
      <View style={styles.headerRow}>
        <View style={styles.titleWithIcon}>
          {icon && <View style={styles.iconContainer}>{icon}</View>}
          <Text
            style={[
              styles.title,
              { color: isDark ? "#FFF4E6" : colors.textPrimary },
            ]}
          >
            {title}
          </Text>
        </View>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => router.push(seeAllRoute as any)}
          style={styles.seeAllButton}
        >
          <Text style={[styles.seeAllText, { color: colors.primary }]}>
            See All
          </Text>
          <ChevronRight size={13} color={colors.primary} strokeWidth={2.5} />
        </TouchableOpacity>
      </View>

      {/* Horizontal Recipe List */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {recipes.map((item) => (
          <RecipeCardItem
            key={item.id}
            recipe={item}
            onFavoriteToggle={(saved) => onFavoriteToggle?.(item.id, saved)}
          />
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  titleWithIcon: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  iconContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  seeAllButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingVertical: 4,
  },
  seeAllText: {
    fontSize: 12,
    fontWeight: "700",
  },
  scrollContent: {
    paddingHorizontal: 16,
    flexDirection: "row",
  },
});

export default RecipeSection;
