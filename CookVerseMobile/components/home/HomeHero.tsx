import React from "react";
import { View, Text, StyleSheet, Image } from "react-native";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";

const IMG_CHEF_ROBOT = require("../../assets/images/landing/hero-chef-robot.png");
const IMG_BG_DARK = require("../../assets/images/bg_Dark.png");
const IMG_BG_LIGHT = require("../../assets/images/bg_Light.png");

export const HomeHero: React.FC = () => {
  const { colors, isDark } = useTheme();
  const { currentUser } = useAuth();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning,";
    if (hour < 17) return "Good Afternoon,";
    return "Good Evening,";
  };

  const displayName = currentUser?.name ? currentUser.name.split(" ")[0] : "Chef";

  return (
    <View style={styles.outerWrapper}>
      <View
        style={[
          styles.container,
          {
            backgroundColor: isDark ? "#161310" : "#FFFFFF",
            borderColor: isDark ? "rgba(255, 152, 40, 0.22)" : "#EFE9DF",
          },
        ]}
      >
        <Image
          source={isDark ? IMG_BG_DARK : IMG_BG_LIGHT}
          style={[styles.backgroundImage, { opacity: isDark ? 0.25 : 0.4 }]}
          resizeMode="cover"
        />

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
    </View>
  );
};

const styles = StyleSheet.create({
  outerWrapper: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 8,
  },
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 20,
    borderWidth: 1,
    overflow: "hidden",
    position: "relative",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  backgroundImage: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  textContainer: {
    flex: 1,
    paddingRight: 8,
    zIndex: 1,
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
    width: 120,
    height: 120,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  chefIllustration: {
    width: "100%",
    height: "100%",
  },
});

export default HomeHero;
