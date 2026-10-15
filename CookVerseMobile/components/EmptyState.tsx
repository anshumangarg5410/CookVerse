import React from "react";
import { View, Text, StyleSheet, ViewStyle } from "react-native";
import { UtensilsCrossed } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { Layout } from "../constants/Layout";
import { PrimaryButton } from "./PrimaryButton";

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  actionText?: string;
  onActionPress?: () => void;
  style?: ViewStyle;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon,
  actionText,
  onActionPress,
  style,
}) => {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          borderColor: colors.cardBorder,
        },
        style,
      ]}
    >
      <View
        style={[
          styles.iconCircle,
          {
            backgroundColor: colors.badgeBg,
            borderColor: colors.cardBorderActive,
          },
        ]}
      >
        {icon ? icon : <UtensilsCrossed size={32} color={colors.primary} />}
      </View>
      <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
      <Text style={[styles.description, { color: colors.textSecondary }]}>{description}</Text>

      {actionText && onActionPress ? (
        <PrimaryButton
          title={actionText}
          onPress={onActionPress}
          style={styles.button}
        />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: Layout.spacing.xl,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
    marginVertical: Layout.spacing.base,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: Layout.radius.full,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Layout.spacing.md,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: Layout.spacing.xs,
    textAlign: "center",
  },
  description: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 18,
    maxWidth: 260,
  },
  button: {
    marginTop: Layout.spacing.base,
  },
});

export default EmptyState;
