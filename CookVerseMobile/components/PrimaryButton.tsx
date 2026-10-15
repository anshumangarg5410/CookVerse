import React from "react";
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  View,
} from "react-native";
import { useTheme } from "../context/ThemeContext";
import { Layout } from "../constants/Layout";

interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  icon?: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  variant?: "primary" | "secondary" | "outline";
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  title,
  onPress,
  icon,
  loading = false,
  disabled = false,
  variant = "primary",
  style,
  textStyle,
}) => {
  const { colors } = useTheme();

  const isOutline = variant === "outline";
  const isSecondary = variant === "secondary";

  const dynamicButtonStyle: ViewStyle = isOutline
    ? {
        backgroundColor: "transparent",
        borderWidth: 1.5,
        borderColor: colors.primary,
      }
    : isSecondary
    ? {
        backgroundColor: colors.cardElevated,
        borderWidth: 1,
        borderColor: colors.cardBorder,
      }
    : {
        backgroundColor: colors.primary,
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.35,
        shadowRadius: 10,
        elevation: 4,
      };

  const dynamicTextStyle: TextStyle = isOutline
    ? { color: colors.primary }
    : isSecondary
    ? { color: colors.textPrimary }
    : { color: colors.textInverse };

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      style={[
        styles.buttonBase,
        dynamicButtonStyle,
        disabled && styles.buttonDisabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={isOutline ? colors.primary : colors.textInverse}
        />
      ) : (
        <View style={styles.contentRow}>
          {icon ? <View style={styles.iconWrapper}>{icon}</View> : null}
          <Text style={[styles.textBase, dynamicTextStyle, disabled && { color: colors.textMuted }, textStyle]}>
            {title}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  buttonBase: {
    paddingVertical: Layout.spacing.md,
    paddingHorizontal: Layout.spacing.xl,
    borderRadius: Layout.radius.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonDisabled: {
    opacity: 0.5,
    shadowOpacity: 0,
    elevation: 0,
  },
  contentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  iconWrapper: {
    marginRight: Layout.spacing.sm,
  },
  textBase: {
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
});

export default PrimaryButton;
