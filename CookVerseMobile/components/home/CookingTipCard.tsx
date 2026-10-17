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

const IMG_SKILLET = require("../../assets/images/landing/tips-skillet-dish.png");

const TIPS = [
  "Let seared meats rest for 3 minutes to lock in natural juices. ✨",
  "A pinch of fresh herbs can turn any simple dish into something special! 🌿",
  "Toast your spices in warm olive oil or butter to unlock intense aromas! 🥘",
  "Add fresh acid like lemon juice at the end of cooking to brighten flavors. 🍋",
];

export const CookingTipCard: React.FC = () => {
  const { colors, isDark } = useTheme();
  const [activeTipIndex, setActiveTipIndex] = useState(0);

  const handleNextTip = () => {
    setActiveTipIndex((prev) => (prev + 1) % TIPS.length);
  };

  return (
    <View style={styles.container}>
      {/* Section Header with Lightbulb Badge */}
      <View style={styles.headerRow}>
        <View style={styles.titleWithBadge}>
          <View style={[styles.headerIconBadge, { backgroundColor: isDark ? "rgba(255, 152, 38, 0.15)" : "#FFE8D2" }]}>
            <Lightbulb size={15} color="#FF9826" strokeWidth={2.4} />
          </View>
          <Text style={[styles.title, { color: isDark ? "#FFF4E6" : colors.textPrimary }]}>
            Tips from CookVerse
          </Text>
        </View>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleNextTip}
          style={styles.seeAllButton}
        >
          <Text style={[styles.seeAllText, { color: isDark ? "#E08324" : colors.primary }]}>
            See All
          </Text>
          <ChevronRight size={13} color={isDark ? "#E08324" : colors.primary} strokeWidth={2.5} />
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
            borderColor: isDark ? "#332C25" : "#F3E7D5",
          },
        ]}
      >
        {/* Left Lightbulb Circle Badge */}
        <View style={[styles.bulbBadge, { backgroundColor: isDark ? "rgba(255, 152, 38, 0.16)" : "#FEE6CD" }]}>
          <Lightbulb size={20} color="#FF9826" strokeWidth={2.4} />
        </View>

        {/* Center: Tip Text + Dots */}
        <View style={styles.textAndDotsWrap}>
          <Text style={[styles.tipText, { color: isDark ? "#EFE7DD" : colors.textPrimary }]}>
            {TIPS[activeTipIndex]}
          </Text>

          {/* Pagination Dots inside card */}
          <View style={styles.dotsRow}>
            {TIPS.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  {
                    backgroundColor:
                      i === activeTipIndex
                        ? "#FF9826"
                        : isDark
                        ? "#3E352B"
                        : "#E2D7C8",
                    width: i === activeTipIndex ? 12 : 5,
                  },
                ]}
              />
            ))}
          </View>
        </View>

        {/* Right Plated Skillet Illustration from mobilelandingpageap */}
        <View style={styles.dishWrapper}>
          <Image
            source={IMG_SKILLET}
            style={styles.skilletImage}
            resizeMode="contain"
          />
        </View>
      </TouchableOpacity>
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
  titleWithBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  headerIconBadge: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 15.5,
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
    paddingHorizontal: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  bulbBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  textAndDotsWrap: {
    flex: 1,
    justifyContent: "center",
    paddingRight: 6,
  },
  tipText: {
    fontSize: 11.5,
    fontWeight: "600",
    lineHeight: 16,
    marginBottom: 6,
  },
  dishWrapper: {
    width: 65,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  skilletImage: {
    width: "100%",
    height: "100%",
  },
  dotsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  dot: {
    height: 5,
    borderRadius: 2.5,
  },
});

export default CookingTipCard;
