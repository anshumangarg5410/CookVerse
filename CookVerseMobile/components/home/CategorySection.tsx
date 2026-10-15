import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from "react-native";
import { ChevronRight, Utensils } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useTheme } from "../../context/ThemeContext";

const CATEGORIES = [
  {
    id: "breakfast",
    name: "Breakfast",
    image: require("../../assets/images/cat-breakfast.png"),
  },
  {
    id: "lunch",
    name: "Lunch",
    image: require("../../assets/images/cat-lunch.png"),
  },
  {
    id: "dinner",
    name: "Dinner",
    image: require("../../assets/images/cat-dinner.png"),
  },
  {
    id: "snacks",
    name: "Snacks",
    image: require("../../assets/images/cat-snacks.png"),
  },
];

export const CategorySection: React.FC = () => {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  const handleCategoryPress = (categoryName: string) => {
    router.push({
      pathname: "/recipes",
      params: { category: categoryName },
    } as any);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>
          Explore by Category
        </Text>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => router.push("/recipes")}
          style={styles.seeAllButton}
        >
          <Text style={[styles.seeAllText, { color: colors.primary }]}>
            See All
          </Text>
          <ChevronRight size={13} color={colors.primary} strokeWidth={2.5} />
        </TouchableOpacity>
      </View>

      {/* 4 Category Cards in a single row */}
      <View style={styles.gridRow}>
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            activeOpacity={0.82}
            onPress={() => handleCategoryPress(cat.name)}
            style={[
              styles.categoryCard,
              {
                backgroundColor: isDark ? "#211D19" : "#FFFFFF",
                borderColor: isDark ? "#2E2822" : "#EFE6D9",
              },
            ]}
          >
            {/* Food Thumbnail */}
            <View style={styles.imageContainer}>
              <Image
                source={cat.image}
                style={styles.categoryImage}
                resizeMode="cover"
              />
            </View>

            {/* Label Row */}
            <View style={styles.labelRow}>
              <Utensils size={9} color={colors.primary} />
              <Text
                style={[styles.categoryName, { color: colors.textPrimary }]}
                numberOfLines={1}
              >
                {cat.name}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
    paddingHorizontal: 16,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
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
  gridRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  categoryCard: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    padding: 6,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  imageContainer: {
    width: "100%",
    aspectRatio: 1.1,
    borderRadius: 10,
    overflow: "hidden",
    marginBottom: 6,
  },
  categoryImage: {
    width: "100%",
    height: "100%",
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  categoryName: {
    fontSize: 10.5,
    fontWeight: "700",
  },
});

export default CategorySection;
