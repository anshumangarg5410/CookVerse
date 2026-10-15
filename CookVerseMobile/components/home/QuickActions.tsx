import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "../../context/ThemeContext";

const ACTIONS = [
  {
    id: "ai-recipes",
    label: "AI Recipes",
    image: require("../../assets/images/action-ai-recipes.png"),
    route: "/recipes",
  },
  {
    id: "meal-planner",
    label: "Meal Planner",
    image: require("../../assets/images/action-meal-planner.png"),
    route: "/meal-planner",
  },
  {
    id: "nutrition",
    label: "Nutrition",
    image: require("../../assets/images/action-nutrition.png"),
    route: "/nutrition",
  },
  {
    id: "shopping-list",
    label: "Shopping List",
    image: require("../../assets/images/action-shopping-list.png"),
    route: "/shopping-list",
  },
  {
    id: "scan-food",
    label: "Scan Food",
    image: require("../../assets/images/action-scan-food.png"),
    route: "/scanner",
  },
];

export const QuickActions: React.FC = () => {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {ACTIONS.map((action) => (
          <TouchableOpacity
            key={action.id}
            activeOpacity={0.8}
            onPress={() => router.push(action.route as any)}
            style={styles.actionItem}
          >
            {/* 3D Tile Container */}
            <View
              style={[
                styles.tileWrapper,
                {
                  backgroundColor: isDark ? "#211D19" : "#FFFFFF",
                  borderColor: isDark ? "#2D2823" : "#EFE6D9",
                },
              ]}
            >
              <Image
                source={action.image}
                style={styles.actionIcon}
                resizeMode="contain"
              />
            </View>

            {/* Label below */}
            <Text
              style={[styles.actionLabel, { color: colors.textPrimary }]}
              numberOfLines={1}
            >
              {action.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 10,
  },
  scrollContent: {
    paddingHorizontal: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  actionItem: {
    alignItems: "center",
    width: 60,
  },
  tileWrapper: {
    width: 58,
    height: 58,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    marginBottom: 6,
  },
  actionIcon: {
    width: 38,
    height: 38,
  },
  actionLabel: {
    fontSize: 10.5,
    fontWeight: "600",
    textAlign: "center",
  },
});

export default QuickActions;
