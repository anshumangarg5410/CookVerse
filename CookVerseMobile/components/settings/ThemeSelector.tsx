import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Palette } from "lucide-react-native";
import { useTheme, ThemeMode } from "../../context/ThemeContext";

interface ThemeSelectorProps {
  showDivider?: boolean;
}

const THEME_OPTIONS: { mode: ThemeMode; label: string }[] = [
  { mode: "light", label: "Light" },
  { mode: "dark", label: "Dark" },
  { mode: "system", label: "System" },
];

export const ThemeSelector: React.FC<ThemeSelectorProps> = ({ showDivider = true }) => {
  const { colors, isDark, theme, setTheme } = useTheme();

  return (
    <View>
      <View style={styles.row}>
        {/* Left Icon and Label */}
        <View style={styles.left}>
          <View style={styles.iconContainer}>
            <Palette size={18} color={isDark ? "#D7CDC1" : "#54463B"} strokeWidth={2.2} />
          </View>
          <Text style={[styles.label, { color: colors.textPrimary }]}>Theme</Text>
        </View>

        {/* Right 3-Pill Segmented Selector */}
        <View
          style={[
            styles.segmentContainer,
            {
              backgroundColor: isDark ? "#29241F" : "#F4ECE2",
            },
          ]}
        >
          {THEME_OPTIONS.map((opt) => {
            const isActive = theme === opt.mode;
            return (
              <TouchableOpacity
                key={opt.mode}
                activeOpacity={0.8}
                onPress={() => setTheme(opt.mode)}
                style={[
                  styles.segmentButton,
                  isActive
                    ? [styles.activeButton, { backgroundColor: colors.primary }]
                    : null,
                ]}
                accessibilityRole="button"
                accessibilityState={{ selected: isActive }}
              >
                <Text
                  style={[
                    styles.segmentText,
                    {
                      color: isActive
                        ? "#FFFFFF"
                        : isDark
                        ? "#A89D91"
                        : "#75685D",
                      fontWeight: isActive ? "800" : "600",
                    },
                  ]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Row Divider */}
      {showDivider ? (
        <View
          style={[
            styles.divider,
            { backgroundColor: isDark ? "#28231E" : "#F4ECE2" },
          ]}
        />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 11,
    paddingHorizontal: 16,
    minHeight: 48,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconContainer: {
    width: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: 13.5,
    fontWeight: "600",
  },
  segmentContainer: {
    flexDirection: "row",
    borderRadius: 16,
    padding: 3,
    gap: 2,
  },
  segmentButton: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 13,
  },
  activeButton: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 2,
  },
  segmentText: {
    fontSize: 11,
  },
  divider: {
    height: 1,
    marginLeft: 48,
    marginRight: 16,
  },
});

export default ThemeSelector;
