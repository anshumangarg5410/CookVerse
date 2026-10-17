import React from "react";
import { View, Text, StyleSheet, Image } from "react-native";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";

const IMG_CHEF_ROBOT = require("../../assets/images/landing/hero-chef-robot.png");

export const HomeHero: React.FC = () => {
  const { colors, isDark } = useTheme();
  const { currentUser } = useAuth();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning,";
    if (hour < 17) return "Good Afternoon,";
    return "Good Evening,";
  };

  const displayName = currentUser?.name ? currentUser.name.split(" ")[0] : "Anshuman";

  return (
    <View style={styles.container}>
      {/* Left greeting and message */}
      <View style={styles.textContainer}>
        <Text style={[styles.greetingLabel, { color: isDark ? "#A89E94" : colors.textSecondary }]}>
          {getGreeting()}
        </Text>
        <Text style={[styles.userName, { color: isDark ? "#FFF4E6" : colors.textPrimary }]}>
          {displayName} <Text style={styles.sunEmoji}>☀️</Text>
        </Text>
        <Text style={[styles.questionText, { color: isDark ? "#E8DED1" : colors.textPrimary }]}>
          What are we cooking today?
        </Text>
        <Text style={[styles.subMessage, { color: isDark ? "#8E8277" : colors.textSecondary }]}>
          Let's make something healthy, tasty and amazing!
        </Text>
      </View>

      {/* Right Robot Chef 3D Mascot from mobilelandingpageap */}
      <View style={styles.imageContainer}>
        <Image
          source={IMG_CHEF_ROBOT}
          style={styles.chefIllustration}
          resizeMode="contain"
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 6,
  },
  textContainer: {
    flex: 1,
    paddingRight: 8,
  },
  greetingLabel: {
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 0.2,
    marginBottom: 2,
  },
  userName: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  sunEmoji: {
    fontSize: 18,
  },
  questionText: {
    fontSize: 14.5,
    fontWeight: "700",
    lineHeight: 19,
    marginBottom: 3,
  },
  subMessage: {
    fontSize: 11.5,
    lineHeight: 16,
    fontWeight: "500",
  },
  imageContainer: {
    width: 135,
    height: 135,
    alignItems: "center",
    justifyContent: "center",
  },
  chefIllustration: {
    width: "100%",
    height: "100%",
  },
});

export default HomeHero;
