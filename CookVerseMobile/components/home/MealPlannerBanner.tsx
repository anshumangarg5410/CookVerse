import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { ArrowRight } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useTheme } from "../../context/ThemeContext";

const IMG_PLANNER = require("../../assets/images/meal-planner.png");

export const MealPlannerBanner: React.FC = () => {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  return (
    <View style={styles.container}>
      <TouchableOpacity
        activeOpacity={0.88}
        onPress={() => router.push("/meal-planner")}
        style={[
          styles.bannerCard,
          {
            backgroundColor: isDark ? "#211D19" : "#FFF7EB",
            borderColor: isDark ? "#2D2822" : "#F3E7D5",
          },
        ]}
      >
        {/* Left Text Content */}
        <View style={styles.leftContent}>
          <Text style={[styles.heading, { color: colors.textPrimary }]}>
            Plan Your Meals{"\n"}for a{" "}
            <Text style={{ color: colors.primary }}>Healthier You</Text>
          </Text>

          <Text style={[styles.subText, { color: colors.textSecondary }]}>
            Create personalized meal plans{"\n"}based on your goals and preferences.
          </Text>
        </View>

        {/* Right Illustration & Action Button */}
        <View style={styles.rightContent}>
          <Image
            source={IMG_PLANNER}
            style={styles.bannerImage}
            resizeMode="contain"
          />

          <View style={[styles.arrowButton, { backgroundColor: colors.primary }]}>
            <ArrowRight size={16} color="#FFFFFF" strokeWidth={2.4} />
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    marginVertical: 10,
  },
  bannerCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 20,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
    position: "relative",
    overflow: "hidden",
  },
  leftContent: {
    flex: 1,
    paddingRight: 8,
  },
  heading: {
    fontSize: 15,
    fontWeight: "800",
    lineHeight: 20,
    marginBottom: 5,
    letterSpacing: -0.3,
  },
  subText: {
    fontSize: 11,
    lineHeight: 15,
    fontWeight: "500",
  },
  rightContent: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  bannerImage: {
    width: 95,
    height: 75,
  },
  arrowButton: {
    position: "absolute",
    right: -4,
    top: 22,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#FF7A00",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
});

export default MealPlannerBanner;
