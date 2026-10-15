import React from "react";
import { View, Text, StyleSheet, Image } from "react-native";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";

const IMG_CHEF_LIGHT = require("../../assets/images/chef-hero-light.png");
const IMG_CHEF_DARK = require("../../assets/images/chef-hero-dark.png");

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
  const chefImage = isDark ? IMG_CHEF_DARK : IMG_CHEF_LIGHT;

  return (
    <View style={styles.container}>
      {/* Left greeting and message */}
      <View style={styles.textContainer}>
        <Text style={[styles.greetingLabel, { color: colors.textSecondary }]}>
          {getGreeting()}
        </Text>
        <Text style={[styles.userName, { color: colors.textPrimary }]}>
          {displayName} <Text style={styles.sunEmoji}>☀️</Text>
        </Text>
        <Text style={[styles.subMessage, { color: colors.textSecondary }]}>
          Let's cook something{"\n"}healthy, tasty and{"\n"}amazing today!
        </Text>
      </View>

      {/* Right Robot Chef 3D Mascot */}
      <View style={styles.imageContainer}>
        <Image
          source={chefImage}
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
    marginBottom: 6,
  },
  sunEmoji: {
    fontSize: 18,
  },
  subMessage: {
    fontSize: 12,
    lineHeight: 17,
    fontWeight: "500",
  },
  imageContainer: {
    width: 128,
    height: 128,
    alignItems: "center",
    justifyContent: "center",
  },
  chefIllustration: {
    width: "100%",
    height: "100%",
  },
});

export default HomeHero;
