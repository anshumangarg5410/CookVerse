import React, { useEffect, useRef } from "react";
import { View, StyleSheet, Animated } from "react-native";
import { useTheme } from "../../context/ThemeContext";

/**
 * Single Recipe Card Skeleton Placeholder
 * Matches exact dimensions and layout of RecipeCard
 */
export const RecipeCardSkeleton: React.FC = () => {
  const { isDark } = useTheme();
  const pulseAnim = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.82,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.4,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [pulseAnim]);

  const placeholderBg = isDark ? "#2A2521" : "#E8DFD5";
  const cardBg = isDark ? "#1C1917" : "#FFFFFF";
  const borderColor = isDark ? "#28231E" : "#EFE6D9";

  return (
    <View style={[styles.card, { backgroundColor: cardBg, borderColor }]}>
      {/* Top Image Placeholder */}
      <View style={[styles.imageWrap, { backgroundColor: isDark ? "#241F1B" : "#F4ECE2" }]}>
        <Animated.View
          style={[
            styles.shimmerFill,
            { backgroundColor: placeholderBg, opacity: pulseAnim },
          ]}
        />
        {/* Floating Time Pill Placeholder */}
        <Animated.View
          style={[
            styles.timePillPlaceholder,
            {
              backgroundColor: isDark ? "rgba(255, 152, 40, 0.18)" : "#FFF0E0",
              opacity: pulseAnim,
            },
          ]}
        />
      </View>

      {/* Body Placeholder */}
      <View style={styles.body}>
        {/* Title Line 1 */}
        <Animated.View
          style={[
            styles.titleLine,
            { backgroundColor: placeholderBg, opacity: pulseAnim },
          ]}
        />
        {/* Title Line 2 (shorter) */}
        <Animated.View
          style={[
            styles.titleLineShort,
            { backgroundColor: placeholderBg, opacity: pulseAnim },
          ]}
        />

        {/* Tags Row */}
        <View style={styles.tagsRow}>
          <Animated.View
            style={[
              styles.tagPill,
              {
                backgroundColor: isDark ? "rgba(255, 152, 40, 0.12)" : "#FFF2E2",
                opacity: pulseAnim,
              },
            ]}
          />
          <Animated.View
            style={[
              styles.tagPillSmall,
              { backgroundColor: placeholderBg, opacity: pulseAnim },
            ]}
          />
        </View>
      </View>
    </View>
  );
};

/**
 * 2-Column Grid of Recipe Skeletons matching the results layout
 */
export const RecipeSkeletonGrid: React.FC<{ count?: number }> = () => {
  return (
    <View style={styles.gridContainer}>
      <View style={styles.column}>
        <RecipeCardSkeleton />
        <RecipeCardSkeleton />
      </View>
      <View style={styles.column}>
        <RecipeCardSkeleton />
        <RecipeCardSkeleton />
      </View>
    </View>
  );
};

/**
 * Featured Hero Card Skeleton Placeholder
 * Matches exact dimensions of FeaturedRecipeCard
 */
export const FeaturedRecipeSkeleton: React.FC = () => {
  const { isDark } = useTheme();
  const pulseAnim = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.82,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.4,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [pulseAnim]);

  const placeholderBg = isDark ? "#2A2521" : "#E8DFD5";
  const cardBg = isDark ? "#1C1917" : "#FFFFFF";
  const borderColor = isDark ? "#28231E" : "#EFE6D9";

  return (
    <View style={[styles.featuredContainer, { backgroundColor: cardBg, borderColor }]}>
      {/* Hero Image */}
      <View style={[styles.featuredImageWrap, { backgroundColor: isDark ? "#241F1B" : "#F4ECE2" }]}>
        <Animated.View
          style={[
            styles.shimmerFill,
            { backgroundColor: placeholderBg, opacity: pulseAnim },
          ]}
        />
        <Animated.View
          style={[
            styles.featuredBadge,
            {
              backgroundColor: isDark ? "rgba(255, 152, 40, 0.22)" : "#FFE8D0",
              opacity: pulseAnim,
            },
          ]}
        />
      </View>

      {/* Hero Body */}
      <View style={styles.featuredBody}>
        <Animated.View
          style={[
            styles.featuredTitleLine,
            { backgroundColor: placeholderBg, opacity: pulseAnim },
          ]}
        />
        <Animated.View
          style={[
            styles.featuredSubLine,
            { backgroundColor: placeholderBg, opacity: pulseAnim },
          ]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  gridContainer: {
    flexDirection: "row",
    paddingHorizontal: 14,
    gap: 12,
  },
  column: {
    flex: 1,
  },
  card: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 12,
  },
  imageWrap: {
    height: 98,
    width: "100%",
    position: "relative",
    overflow: "hidden",
  },
  shimmerFill: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  timePillPlaceholder: {
    position: "absolute",
    bottom: 6,
    left: 6,
    width: 48,
    height: 16,
    borderRadius: 8,
  },
  body: {
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  titleLine: {
    height: 12,
    borderRadius: 6,
    width: "88%",
    marginBottom: 6,
  },
  titleLineShort: {
    height: 10,
    borderRadius: 5,
    width: "55%",
    marginBottom: 10,
  },
  tagsRow: {
    flexDirection: "row",
    gap: 6,
  },
  tagPill: {
    width: 52,
    height: 18,
    borderRadius: 9,
  },
  tagPillSmall: {
    width: 38,
    height: 18,
    borderRadius: 9,
  },
  featuredContainer: {
    marginHorizontal: 18,
    marginBottom: 16,
    borderRadius: 20,
    borderWidth: 1,
    overflow: "hidden",
  },
  featuredImageWrap: {
    height: 140,
    width: "100%",
    position: "relative",
    overflow: "hidden",
  },
  featuredBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    width: 110,
    height: 22,
    borderRadius: 11,
  },
  featuredBody: {
    padding: 14,
  },
  featuredTitleLine: {
    height: 16,
    borderRadius: 8,
    width: "75%",
    marginBottom: 8,
  },
  featuredSubLine: {
    height: 12,
    borderRadius: 6,
    width: "50%",
  },
});
