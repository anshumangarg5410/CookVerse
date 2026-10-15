import React from "react";
import { View, Text, StyleSheet, Switch } from "react-native";
import { useTheme } from "../../context/ThemeContext";

interface NotificationPreferenceRowProps {
  icon: React.ReactNode;
  label: string;
  value: boolean;
  onValueChange: (val: boolean) => void;
  showDivider?: boolean;
}

export const NotificationPreferenceRow: React.FC<NotificationPreferenceRowProps> = ({
  icon,
  label,
  value,
  onValueChange,
  showDivider = true,
}) => {
  const { colors, isDark } = useTheme();

  return (
    <View>
      <View style={styles.row}>
        {/* Left Icon and Label */}
        <View style={styles.left}>
          <View style={styles.iconContainer}>{icon}</View>
          <Text style={[styles.label, { color: colors.textPrimary }]}>
            {label}
          </Text>
        </View>

        {/* Right Toggle Switch */}
        <Switch
          value={value}
          onValueChange={onValueChange}
          trackColor={{
            false: isDark ? "#38312B" : "#E5DACD",
            true: colors.primary,
          }}
          thumbColor="#FFFFFF"
          ios_backgroundColor={isDark ? "#38312B" : "#E5DACD"}
        />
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
    paddingVertical: 10,
    paddingHorizontal: 16,
    minHeight: 48,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
    paddingRight: 10,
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
  divider: {
    height: 1,
    marginLeft: 48,
    marginRight: 16,
  },
});

export default NotificationPreferenceRow;
