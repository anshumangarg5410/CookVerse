import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { Globe } from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";

interface CuisinePillsProps {
  cuisines: string[];
  selectedCuisine: string;
  onSelectCuisine: (cuisine: string) => void;
}

const CUISINE_FLAGS: Record<string, string> = {
  All: "🌐",
  American: "🇺🇸",
  British: "🇬🇧",
  Canadian: "🇨🇦",
  Chinese: "🇨🇳",
  Croatian: "🇭🇷",
  Dutch: "🇳🇱",
  Egyptian: "🇪🇬",
  Filipino: "🇵🇭",
  French: "🇫🇷",
  Greek: "🇬🇷",
  Indian: "🇮🇳",
  Irish: "🇮🇪",
  Italian: "🇮🇹",
  Jamaican: "🇯🇲",
  Japanese: "🇯🇵",
  Kenyan: "🇰🇪",
  Malaysian: "🇲🇾",
  Mexican: "🇲🇽",
  Moroccan: "🇲🇦",
  Polish: "🇵🇱",
  Portuguese: "🇵🇹",
  Russian: "🇷🇺",
  Spanish: "🇪🇸",
  Thai: "🇹🇭",
  Tunisian: "🇹🇳",
  Turkish: "🇹🇷",
  Ukrainian: "🇺🇦",
  Vietnamese: "🇻🇳",
};

export const CuisinePills: React.FC<CuisinePillsProps> = ({
  cuisines,
  selectedCuisine,
  onSelectCuisine,
}) => {
  const { colors, isDark } = useTheme();

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.titleWithIcon}>
          <Globe size={13} color={colors.primary} />
          <Text style={[styles.heading, { color: isDark ? "#A3978C" : "#7A6E64" }]}>
            Cuisines & Regions
          </Text>
        </View>
        {selectedCuisine !== "All" && (
          <TouchableOpacity
            onPress={() => onSelectCuisine("All")}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          >
            <Text style={[styles.clearText, { color: colors.primary }]}>
              Clear
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {cuisines.map((cuisine, idx) => {
          const isSelected =
            selectedCuisine.toLowerCase() === cuisine.toLowerCase();
          const flag = CUISINE_FLAGS[cuisine] || "🍽️";

          return (
            <TouchableOpacity
              key={`${cuisine}-${idx}`}
              activeOpacity={0.8}
              onPress={() => onSelectCuisine(isSelected && cuisine !== "All" ? "All" : cuisine)}
              style={[
                styles.pill,
                isSelected
                  ? [
                      styles.pillActive,
                      {
                        backgroundColor: isDark ? "#2A1E14" : "#FFF0E0",
                        borderColor: colors.primary,
                      },
                    ]
                  : [
                      styles.pillInactive,
                      {
                        backgroundColor: isDark ? "#171412" : "#F8F3EA",
                        borderColor: isDark ? "#28231E" : "#EBE3D5",
                      },
                    ],
              ]}
            >
              <Text style={styles.flagText}>{flag}</Text>
              <Text
                style={[
                  styles.pillText,
                  isSelected
                    ? [styles.pillTextActive, { color: colors.primary }]
                    : { color: isDark ? "#A3978C" : "#7A6E64" },
                ]}
              >
                {cuisine}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    marginBottom: 8,
  },
  titleWithIcon: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  heading: {
    fontSize: 11.5,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  clearText: {
    fontSize: 11.5,
    fontWeight: "700",
  },
  scrollContent: {
    paddingHorizontal: 18,
    gap: 7,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 11,
    paddingVertical: 5.5,
    borderRadius: 16,
    borderWidth: 1,
    gap: 4.5,
  },
  pillActive: {
    shadowColor: "#FF9828",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 2,
  },
  pillInactive: {},
  flagText: {
    fontSize: 12,
  },
  pillText: {
    fontSize: 11.5,
    fontWeight: "600",
  },
  pillTextActive: {
    fontWeight: "700",
  },
});
