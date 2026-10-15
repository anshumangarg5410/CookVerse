import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from "react-native";
import { ChevronRight, Lightbulb } from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";

const IMG_LEAVES = require("../../assets/images/tip-leaves.png");

const TIPS = [
  "A pinch of herbs can turn any simple dish into something special! 🌿",
  "Always let seared meats and paneer rest for 3 minutes to lock in natural juices. ✨",
  "Toast your spices in warm olive oil or butter to unlock intense aromas! 🥘",
  "Add fresh acid like lemon juice at the end of cooking to brighten flavors. 🍋",
];

export const CookingTipCard: React.FC = () => {
  const { colors, isDark } = useTheme();
  const [activeTipIndex, setActiveTipIndex] = useState(1);

  const handleNextTip = () => {
    setActiveTipIndex((prev) => (prev + 1) % TIPS.length);
  };

  return (
    <View style={styles.container}>
      {/* Section Header */}
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>
          Tips from CookVerse
        </Text>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleNextTip}
          style={styles.seeAllButton}
        >
          <Text style={[styles.seeAllText, { color: colors.primary }]}>
            Next Tip
          </Text>
          <ChevronRight size={13} color={colors.primary} strokeWidth={2.5} />
        </TouchableOpacity>
      </View>

      {/* Tip Card */}
      <TouchableOpacity
        activeOpacity={0.88}
        onPress={handleNextTip}
        style={[
          styles.tipCard,
          {
            backgroundColor: isDark ? "#211D19" : "#FFF7EB",
            borderColor: isDark ? "#2D2822" : "#F3E7D5",
          },
        ]}
      >
        {/* Left Lightbulb Circle Badge */}
        <View style={styles.bulbBadge}>
          <Lightbulb size={20} color="#FF9828" strokeWidth={2.4} />
        </View>

        {/* Tip Text */}
        <Text style={[styles.tipText, { color: colors.textPrimary }]}>
          {TIPS[activeTipIndex]}
        </Text>

        {/* Right Floating Basil Leaves */}
        <Image
          source={IMG_LEAVES}
          style={styles.leavesImage}
          resizeMode="contain"
        />
      </TouchableOpacity>

      {/* Pagination Dots */}
      <View style={styles.dotsRow}>
        {TIPS.map((_, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => setActiveTipIndex(i)}
            style={[
              styles.dot,
              {
                backgroundColor:
                  i === activeTipIndex
                    ? colors.primary
                    : isDark
                    ? "#3A332C"
                    : "#E2D7C8",
                width: i === activeTipIndex ? 14 : 6,
              },
            ]}
          />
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
  tipCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 18,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    position: "relative",
  },
  bulbBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255, 152, 40, 0.18)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  tipText: {
    flex: 1,
    fontSize: 11.5,
    fontWeight: "600",
    lineHeight: 16,
    paddingRight: 6,
  },
  leavesImage: {
    width: 32,
    height: 38,
  },
  dotsRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
    marginTop: 10,
  },
  dot: {
    height: 5,
    borderRadius: 2.5,
  },
});

export default CookingTipCard;
