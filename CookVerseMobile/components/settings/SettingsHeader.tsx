import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { ChevronLeft } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useTheme } from "../../context/ThemeContext";

interface SettingsHeaderProps {
  showBackButton?: boolean;
  onBackPress?: () => void;
}

export const SettingsHeader: React.FC<SettingsHeaderProps> = ({
  showBackButton = true,
  onBackPress,
}) => {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  const handleBack = () => {
    if (onBackPress) {
      onBackPress();
      return;
    }
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(tabs)");
    }
  };

  return (
    <View style={styles.header}>
      {showBackButton && (
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleBack}
          style={styles.backButton}
          accessibilityLabel="Go back"
        >
          <ChevronLeft size={24} color={isDark ? "#FFF4E6" : colors.textPrimary} strokeWidth={2.4} />
        </TouchableOpacity>
      )}

      <View style={styles.titleContainer}>
        <Text
          style={[
            styles.title,
            { color: isDark ? "#FFF4E6" : colors.textPrimary },
          ]}
        >
          Settings
        </Text>
        <Text
          style={[
            styles.subtitle,
            { color: isDark ? "#B5AAA0" : "#7D7063" },
          ]}
        >
          Manage your account, preferences and app experience.
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 8,
  },
  backButton: {
    width: 36,
    height: 36,
    alignItems: "flex-start",
    justifyContent: "center",
    marginBottom: 6,
  },
  titleContainer: {
    gap: 3,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: "500",
    letterSpacing: -0.1,
  },
});

export default SettingsHeader;
