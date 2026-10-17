import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { ChevronRight, Play, ChefHat } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useTheme } from "../../context/ThemeContext";

const IMG_THUMB = require("../../assets/images/landing/continue-cooking-pasta.png");

interface ContinueCookingSectionProps {
  recipeTitle?: string;
  stepCurrent?: number;
  stepTotal?: number;
  recipeId?: string;
}

export const ContinueCookingSection: React.FC<ContinueCookingSectionProps> = ({
  recipeTitle = "Chicken Alfredo Pasta",
  stepCurrent = 3,
  stepTotal = 6,
  recipeId = "1",
}) => {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  const progressPercent = Math.min(
    100,
    Math.round((stepCurrent / stepTotal) * 100)
  );

  const handleContinue = () => {
    router.push({
      pathname: "/recipe/[id]",
      params: { id: recipeId },
    } as any);
  };

  return (
    <View style={styles.container}>
      {/* Section Header with Chef Hat Icon Badge */}
      <View style={styles.headerRow}>
        <View style={styles.titleWithBadge}>
          <View style={[styles.headerIconBadge, { backgroundColor: isDark ? "rgba(255, 152, 38, 0.15)" : "#FFE8D2" }]}>
            <ChefHat size={15} color="#FF9826" strokeWidth={2.4} />
          </View>
          <Text style={[styles.title, { color: isDark ? "#FFF4E6" : colors.textPrimary }]}>
            Continue Cooking
          </Text>
        </View>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleContinue}
          style={styles.seeAllButton}
        >
          <Text style={[styles.seeAllText, { color: isDark ? "#E08324" : colors.primary }]}>
            See All
          </Text>
          <ChevronRight size={13} color={isDark ? "#E08324" : colors.primary} strokeWidth={2.5} />
        </TouchableOpacity>
      </View>

      {/* Continue Card */}
      <TouchableOpacity
        activeOpacity={0.88}
        onPress={handleContinue}
        style={[
          styles.card,
          {
            backgroundColor: isDark ? "#211D19" : "#FFFFFF",
            borderColor: isDark ? "#332C25" : "#EFE6D9",
          },
        ]}
      >
        {/* Thumbnail on left */}
        <View style={styles.thumbnailWrapper}>
          <Image
            source={IMG_THUMB}
            style={styles.thumbnail}
            resizeMode="cover"
          />
        </View>

        {/* Center Title, Step, and Progress */}
        <View style={styles.centerContent}>
          <Text
            style={[styles.recipeTitle, { color: colors.textPrimary }]}
            numberOfLines={1}
          >
            {recipeTitle}
          </Text>

          <Text style={[styles.stepText, { color: colors.textSecondary }]}>
            <Text style={{ color: colors.primary }}>•</Text> Step {stepCurrent} of {stepTotal}
          </Text>

          {/* Progress Bar */}
          <View
            style={[
              styles.progressBarTrack,
              { backgroundColor: isDark ? "#352F28" : "#EFE6DA" },
            ]}
          >
            <View
              style={[
                styles.progressBarFill,
                {
                  width: `${progressPercent}%`,
                  backgroundColor: colors.primary,
                },
              ]}
            />
          </View>
        </View>

        {/* Play Button on right */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleContinue}
          style={[styles.playButton, { backgroundColor: colors.primary }]}
          accessibilityLabel="Continue cooking recipe"
        >
          <Play size={15} color="#FFFFFF" fill="#FFFFFF" style={{ marginLeft: 2 }} />
        </TouchableOpacity>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
    paddingHorizontal: 16,
    paddingBottom: 20,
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
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 18,
    borderWidth: 1,
    padding: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 5,
    elevation: 2,
  },
  thumbnailWrapper: {
    width: 60,
    height: 60,
    borderRadius: 12,
    overflow: "hidden",
    marginRight: 12,
  },
  thumbnail: {
    width: "100%",
    height: "100%",
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    paddingRight: 10,
  },
  recipeTitle: {
    fontSize: 13.5,
    fontWeight: "700",
    marginBottom: 3,
  },
  stepText: {
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 6,
  },
  progressBarTrack: {
    width: "100%",
    height: 5,
    borderRadius: 2.5,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 2.5,
  },
  playButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#FF7A00",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
});

export default ContinueCookingSection;
