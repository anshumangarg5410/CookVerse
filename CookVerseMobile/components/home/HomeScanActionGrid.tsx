import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { ArrowRight, ChevronRight, Heart } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useTheme } from "../../context/ThemeContext";

const IMG_SCAN = require("../../assets/images/landing/hub-scan-product.png");
const IMG_FIND = require("../../assets/images/landing/hub-find-recipes.png");
const IMG_PLAN = require("../../assets/images/landing/hub-meal-plan.png");
const IMG_FAVS = require("../../assets/images/landing/hub-favorites.png");

export const HomeScanActionGrid: React.FC = () => {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  return (
    <View style={styles.container}>
      {/* Section Header: Your Kitchen Hub + See All */}
      <View style={styles.headerRow}>
        <Text style={[styles.sectionTitle, { color: isDark ? "#FFF4E6" : colors.textPrimary }]}>
          Your Kitchen Hub
        </Text>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => router.push("/recipes")}
          style={styles.seeAllButton}
        >
          <Text style={[styles.seeAllText, { color: isDark ? "#E08324" : colors.primary }]}>
            See All
          </Text>
          <ChevronRight size={13} color={isDark ? "#E08324" : colors.primary} strokeWidth={2.5} />
        </TouchableOpacity>
      </View>

      {/* 2x2 Grid of Illustrated Feature Cards */}
      <View style={styles.gridContainer}>
        {/* ROW 1: Scan Product & Find Recipes */}
        <View style={styles.gridRow}>
          {/* CARD 1: SCAN PRODUCT */}
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={() => router.push("/scanner")}
            style={[
              styles.card,
              {
                backgroundColor: isDark ? "#20140D" : "#FFF5EB",
                borderColor: isDark ? "#3A2213" : "#FBD8BA",
              },
            ]}
          >
            {/* Top Illustration Container */}
            <View style={styles.cardImageContainer}>
              <Image
                source={IMG_SCAN}
                style={styles.featureImage}
                resizeMode="contain"
              />
            </View>

            {/* Bottom Content & Action Arrow */}
            <View style={styles.cardBottomRow}>
              <View style={styles.cardTextContent}>
                <Text style={[styles.cardTitle, { color: isDark ? "#FFF4E6" : "#2A180E" }]}>
                  Scan Product
                </Text>
                <Text style={[styles.cardSubtitle, { color: isDark ? "#BCAFA4" : "#7A6556" }]}>
                  Check ingredients & get nutrition info
                </Text>
              </View>

              <View style={[styles.actionCircle, { backgroundColor: "#FF9826" }]}>
                <ArrowRight size={13} color="#FFFFFF" strokeWidth={2.6} />
              </View>
            </View>
          </TouchableOpacity>

          {/* CARD 2: FIND RECIPES */}
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={() => router.push("/recipes")}
            style={[
              styles.card,
              {
                backgroundColor: isDark ? "#0D2217" : "#EAF7EE",
                borderColor: isDark ? "#1A412C" : "#C4ECCF",
              },
            ]}
          >
            {/* Top Illustration Container */}
            <View style={styles.cardImageContainer}>
              <Image
                source={IMG_FIND}
                style={styles.featureImage}
                resizeMode="contain"
              />
            </View>

            {/* Bottom Content & Action Arrow */}
            <View style={styles.cardBottomRow}>
              <View style={styles.cardTextContent}>
                <Text style={[styles.cardTitle, { color: isDark ? "#FFF4E6" : "#0D2C1B" }]}>
                  Find Recipes
                </Text>
                <Text style={[styles.cardSubtitle, { color: isDark ? "#A5B8AC" : "#4A7258" }]}>
                  Discover meals you'll love
                </Text>
              </View>

              <View style={[styles.actionCircle, { backgroundColor: "#1E9B55" }]}>
                <ArrowRight size={13} color="#FFFFFF" strokeWidth={2.6} />
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* ROW 2: Meal Plan & Favorites */}
        <View style={styles.gridRow}>
          {/* CARD 3: MEAL PLAN */}
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={() => router.push("/meal-planner")}
            style={[
              styles.card,
              {
                backgroundColor: isDark ? "#281119" : "#FFF0F4",
                borderColor: isDark ? "#441B29" : "#FCD0DB",
              },
            ]}
          >
            {/* Top Illustration Container */}
            <View style={styles.cardImageContainer}>
              <Image
                source={IMG_PLAN}
                style={styles.featureImage}
                resizeMode="contain"
              />
            </View>

            {/* Bottom Content & Action Arrow */}
            <View style={styles.cardBottomRow}>
              <View style={styles.cardTextContent}>
                <Text style={[styles.cardTitle, { color: isDark ? "#FFF4E6" : "#38101C" }]}>
                  Meal Plan
                </Text>
                <Text style={[styles.cardSubtitle, { color: isDark ? "#B8A2AA" : "#805462" }]}>
                  Plan your week for a healthier you
                </Text>
              </View>

              <View style={[styles.actionCircle, { backgroundColor: "#E11D48" }]}>
                <ArrowRight size={13} color="#FFFFFF" strokeWidth={2.6} />
              </View>
            </View>
          </TouchableOpacity>

          {/* CARD 4: FAVORITES */}
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={() => router.push("/saved-recipes")}
            style={[
              styles.card,
              {
                backgroundColor: isDark ? "#221611" : "#FFF6EE",
                borderColor: isDark ? "#3A241A" : "#FCD9BE",
              },
            ]}
          >
            {/* Top Illustration Container */}
            <View style={styles.cardImageContainer}>
              <Image
                source={IMG_FAVS}
                style={styles.featureImage}
                resizeMode="contain"
              />
            </View>

            {/* Bottom Content & Action Arrow */}
            <View style={styles.cardBottomRow}>
              <View style={styles.cardTextContent}>
                <View style={styles.titleWithHeart}>
                  <Heart size={14} color="#EF4444" fill="#EF4444" />
                  <Text style={[styles.cardTitle, { color: isDark ? "#FFF4E6" : "#2E1A11" }]}>
                    Favorites
                  </Text>
                </View>
                <Text style={[styles.cardSubtitle, { color: isDark ? "#B5A59B" : "#785E4E" }]}>
                  Your saved recipes in one place
                </Text>
              </View>

              <View style={[styles.actionCircle, { backgroundColor: "#FF9826" }]}>
                <ArrowRight size={13} color="#FFFFFF" strokeWidth={2.6} />
              </View>
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    marginVertical: 10,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16.5,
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
  gridContainer: {
    gap: 12,
  },
  gridRow: {
    flexDirection: "row",
    gap: 12,
  },
  card: {
    flex: 1,
    borderRadius: 20,
    borderWidth: 1,
    padding: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 2,
    justifyContent: "space-between",
    minHeight: 154,
  },
  cardImageContainer: {
    width: "100%",
    height: 78,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  featureImage: {
    width: "100%",
    height: "100%",
  },
  cardBottomRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 6,
  },
  cardTextContent: {
    flex: 1,
  },
  titleWithHeart: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 2,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: -0.2,
    marginBottom: 2,
  },
  cardSubtitle: {
    fontSize: 10,
    lineHeight: 13.5,
    fontWeight: "500",
  },
  actionCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
});

export default HomeScanActionGrid;
