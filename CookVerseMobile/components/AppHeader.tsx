import React from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import { ChefHat, Sparkles } from "lucide-react-native";
import { useRouter } from "expo-router";
import { Layout } from "../constants/Layout";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";

const DEMO_AVATAR_DARK = require("../assets/demoProfielPicDark.png");
const DEMO_AVATAR_LIGHT = require("../assets/demoProfielPicLight.png");

interface AppHeaderProps {
  title?: string;
  subtitle?: string;
  showAvatar?: boolean;
  avatarUrl?: string;
  rightAction?: React.ReactNode;
  onAvatarPress?: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  title = "CookVerse",
  subtitle = "Cook Smarter • Eat Better",
  showAvatar = true,
  avatarUrl,
  rightAction,
  onAvatarPress,
}) => {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { isLoggedIn, currentUser, openLogin } = useAuth();

  const handleAvatarPress = () => {
    if (onAvatarPress) {
      onAvatarPress();
      return;
    }
    if (isLoggedIn) {
      router.push("/settings");
    } else {
      openLogin();
    }
  };

  const currentAvatarSource = avatarUrl
    ? { uri: avatarUrl }
    : currentUser?.avatarUrl
    ? { uri: currentUser.avatarUrl }
    : isDark
    ? DEMO_AVATAR_DARK
    : DEMO_AVATAR_LIGHT;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
          borderBottomColor: colors.cardBorder,
        },
      ]}
    >
      <View style={styles.leftContainer}>
        <View
          style={[
            styles.logoBadge,
            {
              backgroundColor: colors.badgeBg,
              borderColor: colors.cardBorderActive,
            },
          ]}
        >
          <ChefHat size={18} color={colors.primary} strokeWidth={2.5} />
        </View>
        <View>
          <View style={styles.titleRow}>
            <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
            <Sparkles size={12} color={colors.primary} style={styles.sparkleIcon} />
          </View>
          {subtitle ? (
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>

      {rightAction ? (
        rightAction
      ) : showAvatar ? (
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleAvatarPress}
          style={[styles.avatarBorder, { borderColor: colors.primary }]}
        >
          <Image source={currentAvatarSource} style={styles.avatarImage} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Layout.spacing.base,
    paddingVertical: Layout.spacing.md,
    borderBottomWidth: 1,
  },
  leftContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Layout.spacing.sm,
  },
  logoBadge: {
    width: 38,
    height: 38,
    borderRadius: Layout.radius.md,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  sparkleIcon: {
    marginLeft: 4,
  },
  subtitle: {
    fontSize: 11,
    fontWeight: "500",
  },
  avatarBorder: {
    width: 38,
    height: 38,
    borderRadius: Layout.radius.full,
    borderWidth: 1.5,
    overflow: "hidden",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
});

export default AppHeader;
