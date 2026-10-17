import React from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from "react-native";
import { useTheme } from "../../context/ThemeContext";

interface DietPillsProps {
  selectedDiet: string;
  onSelectDiet: (diet: string) => void;
  profileDiet?: string | null;
}

const DIET_OPTIONS = [
  { id: "All", label: "All Diets", emoji: "✨" },
  { id: "Vegetarian", label: "Vegetarian", emoji: "🥗" },
  { id: "Vegan", label: "Vegan", emoji: "🌱" },
  { id: "Eggetarian", label: "Eggetarian", emoji: "🥚" },
  { id: "Non-Vegetarian", label: "Non-Veg", emoji: "🍖" },
];

export const DietPills: React.FC<DietPillsProps> = ({
  selectedDiet,
  onSelectDiet,
  profileDiet,
}) => {
  const { colors, isDark } = useTheme();

  const isProfileMatch = Boolean(
    profileDiet &&
      selectedDiet.toLowerCase() === profileDiet.toLowerCase() &&
      selectedDiet.toLowerCase() !== "all"
  );

  const isOverride = Boolean(
    profileDiet &&
      selectedDiet.toLowerCase() !== profileDiet.toLowerCase() &&
      selectedDiet.toLowerCase() !== "all"
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={[styles.headerLabel, { color: isDark ? "#A89B8F" : "#7A6E64" }]}>
          Dietary Filter
        </Text>
        {isProfileMatch ? (
          <View style={[styles.statusTag, { backgroundColor: isDark ? "#382819" : "#FFF4E8" }]}>
            <Text style={[styles.statusTagText, { color: colors.primary }]}>
              ✨ Saved In Profile
            </Text>
          </View>
        ) : isOverride ? (
          <View style={[styles.statusTag, { backgroundColor: isDark ? "#28231E" : "#F4EDE3" }]}>
            <Text style={[styles.statusTagText, { color: isDark ? "#D1C4B5" : "#6E6155" }]}>
              Temporary Session Override
            </Text>
          </View>
        ) : null}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {DIET_OPTIONS.map((item) => {
          const isSelected = selectedDiet.toLowerCase() === item.id.toLowerCase();
          const isUserDefault =
            profileDiet && profileDiet.toLowerCase() === item.id.toLowerCase();

          return (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.8}
              onPress={() => onSelectDiet(item.id)}
              style={[
                styles.pill,
                isSelected
                  ? [styles.pillActive, { backgroundColor: colors.primary }]
                  : [
                      styles.pillInactive,
                      {
                        backgroundColor: isDark ? "#1C1917" : "#FFFFFF",
                        borderColor: isUserDefault
                          ? colors.primary
                          : isDark
                          ? "#2C2621"
                          : "#EFE6D9",
                      },
                    ],
              ]}
            >
              <Text style={styles.emojiText}>{item.emoji}</Text>
              <Text
                style={[
                  styles.pillText,
                  isSelected
                    ? styles.pillTextActive
                    : { color: isDark ? "#C7B9AD" : "#6E6257" },
                ]}
              >
                {item.label}
              </Text>
              {isUserDefault && !isSelected ? (
                <View
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: 2.5,
                    backgroundColor: colors.primary,
                  }}
                />
              ) : null}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 10,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    marginBottom: 6,
  },
  headerLabel: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  statusTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  statusTagText: {
    fontSize: 10,
    fontWeight: "600",
  },
  scrollContent: {
    paddingHorizontal: 18,
    gap: 8,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6.5,
    borderRadius: 18,
    borderWidth: 1,
    gap: 5,
  },
  pillActive: {
    borderColor: "transparent",
    shadowColor: "#FF9828",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  pillInactive: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1,
  },
  emojiText: {
    fontSize: 12,
  },
  pillText: {
    fontSize: 11.5,
    fontWeight: "600",
  },
  pillTextActive: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
});

export default DietPills;
