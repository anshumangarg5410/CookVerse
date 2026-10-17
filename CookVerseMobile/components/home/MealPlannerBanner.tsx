import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { ArrowRight, Calendar } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useTheme } from "../../context/ThemeContext";

const IMG_PLANNER = require("../../assets/images/landing/hub-meal-plan.png");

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
            backgroundColor: isDark ? "#FFF4E6" : "#FFF4E6",
            borderColor: isDark ? "#FFE0B8" : "#FFE0B8",
          },
        ]}
      >
        {/* Left Content */}
        <View style={styles.leftContent}>
          <View style={styles.badgeRow}>
            <View style={styles.calendarBadge}>
              <Calendar size={18} color="#FF9826" strokeWidth={2.4} />
            </View>
            <Text style={styles.heading}>
              Plan Your Meals{"\n"}for a Healthier You
            </Text>
          </View>

          <Text style={styles.subText}>
            Create personalized meal plans based on your goals and preferences.
          </Text>
        </View>

        {/* Right Illustration & Action Button */}
        <View style={styles.rightContent}>
          <Image
            source={IMG_PLANNER}
            style={styles.bannerImage}
            resizeMode="contain"
          />

          <View style={styles.arrowButton}>
            <ArrowRight size={18} color="#FFFFFF" strokeWidth={2.5} />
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
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
    position: "relative",
    overflow: "hidden",
  },
  leftContent: {
    flex: 1,
    paddingRight: 6,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginBottom: 6,
  },
  calendarBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "rgba(255, 152, 38, 0.15)",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  heading: {
    fontSize: 15.5,
    fontWeight: "800",
    lineHeight: 20,
    letterSpacing: -0.3,
    color: "#1F1A15",
    flex: 1,
  },
  subText: {
    fontSize: 11,
    lineHeight: 15,
    fontWeight: "500",
    color: "#6B5C4D",
    marginTop: 2,
  },
  rightContent: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    width: 100,
    height: 80,
  },
  bannerImage: {
    width: 96,
    height: 80,
  },
  arrowButton: {
    position: "absolute",
    right: -2,
    bottom: 4,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#FF9826",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#FF9826",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 4,
    elevation: 4,
  },
});

export default MealPlannerBanner;
