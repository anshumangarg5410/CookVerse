import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
} from "react-native";
import { ChevronRight, Utensils } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useTheme } from "../../context/ThemeContext";

const CATEGORIES = [
  {
    id: "breakfast",
    name: "Breakfast",
    image: require("../../assets/images/landing/cat-breakfast.png"),
  },
  {
    id: "lunch",
    name: "Lunch",
    image: require("../../assets/images/landing/cat-lunch.png"),
  },
  {
    id: "dinner",
    name: "Dinner",
    image: require("../../assets/images/landing/cat-dinner.png"),
  },
  {
    id: "snacks",
    name: "Snacks",
    image: require("../../assets/images/landing/cat-snacks.png"),
  },
  {
    id: "desserts",
    name: "Desserts",
    image: require("../../assets/images/landing/cat-desserts.png"),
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
        <View style={styles.titleWithIcon}>
          <View style={styles.iconContainer}>
            <Utensils size={16} color="#22C55E" strokeWidth={2.4} />
          </View>
          <Text
            style={[
              styles.title,
              { color: isDark ? "#FFF4E6" : colors.textPrimary },
            ]}
          >
            Explore by Category
          </Text>
        </View>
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

      {/* 5 Horizontal Category Cards */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            activeOpacity={0.82}
            onPress={() => handleCategoryPress(cat.name)}
            style={[
              styles.categoryCard,
              {
                backgroundColor: isDark ? "#211D19" : "#FFFFFF",
                borderColor: isDark ? "#2F2720" : "#EFE6D9",
              },
            ]}
          >
            {/* Food Thumbnail */}
            <View
              style={[
                styles.imageContainer,
                { backgroundColor: isDark ? "#171411" : "#F7F0E6" },
              ]}
            >
              <Image
                source={cat.image}
                style={styles.categoryImage}
                resizeMode="contain"
              />
            </View>

            {/* Label */}
            <Text
              style={[
                styles.categoryName,
                { color: isDark ? "#FFF4E6" : colors.textPrimary },
              ]}
              numberOfLines={1}
            >
              {cat.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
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
    gap: 7,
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
    gap: 10,
  },
  categoryCard: {
    width: 86,
    borderRadius: 16,
    borderWidth: 1,
    padding: 7,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  imageContainer: {
    width: 70,
    height: 70,
    borderRadius: 12,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
    padding: 6,
  },
  categoryImage: {
    width: "100%",
    height: "100%",
  },
  categoryName: {
    fontSize: 11,
    fontWeight: "700",
    textAlign: "center",
    letterSpacing: -0.2,
  },
});

export default CategorySection;
