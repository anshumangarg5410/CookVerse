import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Compass, BookMarked } from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";

export type RecipeTab = "explore" | "saved";

interface RecipesTabSwitchProps {
  activeTab: RecipeTab;
  onTabChange: (tab: RecipeTab) => void;
  savedCount?: number;
}

export const RecipesTabSwitch: React.FC<RecipesTabSwitchProps> = ({
  activeTab,
  onTabChange,
  savedCount,
}) => {
  const { colors, isDark } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isDark ? "#1C1917" : "#F4ECE1",
          borderColor: isDark ? "#2C2621" : "#EBE1D3",
        },
      ]}
    >
      {/* ── Explore Tab ── */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => onTabChange("explore")}
        style={[
          styles.tab,
          activeTab === "explore" && [
            styles.tabActive,
            { backgroundColor: isDark ? "#2A241F" : "#FFFFFF" },
          ],
        ]}
      >
        <Compass
          size={15}
          color={activeTab === "explore" ? colors.primary : isDark ? "#8E8277" : "#8A7E73"}
          strokeWidth={2.4}
        />
        <Text
          style={[
            styles.tabText,
            activeTab === "explore"
              ? [styles.tabTextActive, { color: colors.textPrimary }]
              : { color: isDark ? "#8E8277" : "#8A7E73" },
          ]}
        >
          Explore Recipes
        </Text>
      </TouchableOpacity>

      {/* ── Saved Recipes Tab ── */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => onTabChange("saved")}
        style={[
          styles.tab,
          activeTab === "saved" && [
            styles.tabActive,
            { backgroundColor: isDark ? "#2A241F" : "#FFFFFF" },
          ],
        ]}
      >
        <BookMarked
          size={15}
          color={activeTab === "saved" ? colors.primary : isDark ? "#8E8277" : "#8A7E73"}
          strokeWidth={2.4}
        />
        <Text
          style={[
            styles.tabText,
            activeTab === "saved"
              ? [styles.tabTextActive, { color: colors.textPrimary }]
              : { color: isDark ? "#8E8277" : "#8A7E73" },
          ]}
        >
          My Saved
        </Text>
        {typeof savedCount === "number" && (
          <View
            style={[
              styles.badge,
              {
                backgroundColor:
                  activeTab === "saved"
                    ? isDark
                      ? "#3D2411"
                      : "#FFF0E0"
                    : isDark
                    ? "#24201C"
                    : "#E8DFD3",
              },
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                { color: activeTab === "saved" ? colors.primary : isDark ? "#A3978C" : "#7A6E64" },
              ]}
            >
              {savedCount}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    marginHorizontal: 18,
    padding: 3.5,
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: 14,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8.5,
    borderRadius: 20,
    gap: 6,
  },
  tabActive: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  tabText: {
    fontSize: 12.5,
    fontWeight: "600",
  },
  tabTextActive: {
    fontWeight: "700",
  },
  badge: {
    paddingHorizontal: 6.5,
    paddingVertical: 1.5,
    borderRadius: 10,
    minWidth: 18,
    alignItems: "center",
  },
  badgeText: {
    fontSize: 10.5,
    fontWeight: "700",
  },
});
