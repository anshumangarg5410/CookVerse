import React from "react";
import { View, Text, StyleSheet, ActivityIndicator, ViewStyle } from "react-native";
import { ChefHat, Sparkles } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { Layout } from "../constants/Layout";

interface LoadingIndicatorProps {
  message?: string;
  style?: ViewStyle;
}

export const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({
  message = "Chef AI is cooking...",
  style,
}) => {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, style]}>
      <View
        style={[
          styles.badgeWrapper,
          {
            backgroundColor: colors.badgeBg,
            borderColor: colors.cardBorderActive,
          },
        ]}
      >
        <ChefHat size={28} color={colors.primary} />
      </View>
      <ActivityIndicator size="small" color={colors.primary} style={styles.spinner} />
      <View style={styles.messageRow}>
        <Text style={[styles.message, { color: colors.textSecondary }]}>{message}</Text>
        <Sparkles size={12} color={colors.primary} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: Layout.spacing.xl,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeWrapper: {
    width: 60,
    height: 60,
    borderRadius: Layout.radius.full,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Layout.spacing.md,
  },
  spinner: {
    marginBottom: Layout.spacing.sm,
  },
  messageRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  message: {
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
  },
});

export default LoadingIndicator;
