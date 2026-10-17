import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { ChevronRight } from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";

interface SettingsRowProps {
  icon: React.ReactNode;
  label: string;
  subtitle?: string;
  value?: string;
  badge?: {
    text: string;
    bg?: string;
    color?: string;
  };
  valueColor?: string;
  showChevron?: boolean;
  showDivider?: boolean;
  onPress?: () => void;
  rightElement?: React.ReactNode;
}

export const SettingsRow: React.FC<SettingsRowProps> = ({
  icon,
  label,
  subtitle,
  value,
  badge,
  valueColor,
  showChevron = true,
  showDivider = true,
  onPress,
  rightElement,
}) => {
  const { colors, isDark } = useTheme();

  return (
    <View>
      <TouchableOpacity
        activeOpacity={onPress ? 0.7 : 1}
        onPress={onPress}
        disabled={!onPress && !rightElement}
        style={styles.row}
      >
        {/* Left Icon and Label */}
        <View style={styles.left}>
          <View style={styles.iconContainer}>{icon}</View>
          <View style={styles.labelWrapper}>
            <Text style={[styles.label, { color: colors.textPrimary }]}>
              {label}
            </Text>
            {subtitle ? (
              <Text
                style={[
                  styles.subtitle,
                  { color: isDark ? "#A3978B" : "#8A7B6E" },
                ]}
              >
                {subtitle}
              </Text>
            ) : null}
          </View>
        </View>

        {/* Right Content */}
        {rightElement ? (
          rightElement
        ) : (
          <View style={styles.right}>
            {badge ? (
              <View
                style={[
                  styles.badgePill,
                  {
                    backgroundColor:
                      badge.bg || (isDark ? "rgba(34, 197, 94, 0.2)" : "#EAF7ED"),
                  },
                ]}
              >
                <Text
                  style={[
                    styles.badgeText,
                    {
                      color:
                        badge.color || (isDark ? "#4ADE80" : "#16A34A"),
                    },
                  ]}
                >
                  {badge.text}
                </Text>
              </View>
            ) : null}

            {value ? (
              <Text
                style={[
                  styles.value,
                  { color: valueColor || colors.textSecondary },
                ]}
                numberOfLines={1}
              >
                {value}
              </Text>
            ) : null}

            {showChevron ? (
              <ChevronRight
                size={14}
                color={isDark ? "#6E6359" : "#B3A79C"}
                strokeWidth={2.4}
              />
            ) : null}
          </View>
        )}
      </TouchableOpacity>

      {/* Subtle Row Divider */}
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
    paddingVertical: 13,
    paddingHorizontal: 16,
    minHeight: 48,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  iconContainer: {
    width: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  labelWrapper: {
    flex: 1,
  },
  label: {
    fontSize: 13.5,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 11,
    fontWeight: "500",
    marginTop: 2,
    letterSpacing: -0.1,
  },
  right: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  value: {
    fontSize: 12,
    fontWeight: "500",
  },
  badgePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: "700",
  },
  divider: {
    height: 1,
    marginLeft: 48,
    marginRight: 16,
  },
});

export default SettingsRow;
