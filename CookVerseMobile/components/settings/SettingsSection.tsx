import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useTheme } from "../../context/ThemeContext";

interface SettingsSectionProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}

export const SettingsSection: React.FC<SettingsSectionProps> = ({
  title,
  subtitle,
  icon,
  children,
}) => {
  const { colors, isDark } = useTheme();

  return (
    <View style={styles.container}>
      {/* Section Title Header */}
      <View style={styles.titleRow}>
        {icon ? <View style={styles.iconWrapper}>{icon}</View> : null}
        <View style={styles.titleTextContainer}>
          <Text
            style={[
              styles.sectionTitle,
              { color: isDark ? "#FFF4E6" : colors.textPrimary },
            ]}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              style={[
                styles.sectionSubtitle,
                { color: isDark ? "#A3978B" : "#8A7B6E" },
              ]}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>

      {/* Card Container */}
      <View
        style={[
          styles.card,
          {
            backgroundColor: isDark ? "#211D19" : "#FFFFFF",
            borderColor: isDark ? "#2D2822" : "#EFE6D9",
          },
        ]}
      >
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 8,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginBottom: 8,
    paddingLeft: 2,
  },
  iconWrapper: {
    marginTop: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  titleTextContainer: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 14.5,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  sectionSubtitle: {
    fontSize: 11,
    fontWeight: "500",
    marginTop: 1,
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
});

export default SettingsSection;
