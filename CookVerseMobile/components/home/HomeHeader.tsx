import React, { useState, useEffect, useRef } from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import { ChefHat, Search, Bell } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { getUserAvatarSource } from "../../utils/avatar";
import { notificationService } from "../../services/notificationService";

interface HomeHeaderProps {
  onSearchPress?: () => void;
  onNotificationPress?: () => void;
  onProfilePress?: () => void;
}

export const HomeHeader: React.FC<HomeHeaderProps> = ({
  onSearchPress,
  onNotificationPress,
  onProfilePress,
}) => {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { currentUser } = useAuth();
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const isNavigatingRef = useRef(false);

  // Subscribe to unread notification count
  useEffect(() => {
    let isMounted = true;
    notificationService.getUnreadCount(currentUser).then((count) => {
      if (isMounted) setUnreadCount(count);
    });

    const unsubscribe = notificationService.subscribe((count) => {
      if (isMounted) setUnreadCount(count);
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [currentUser]);

  const handleProfilePress = () => {
    if (isNavigatingRef.current) return;
    isNavigatingRef.current = true;
    setTimeout(() => {
      isNavigatingRef.current = false;
    }, 400);

    if (onProfilePress) {
      onProfilePress();
      return;
    }
    router.push("/settings");
  };

  const handleSearchPress = () => {
    if (isNavigatingRef.current) return;
    isNavigatingRef.current = true;
    setTimeout(() => {
      isNavigatingRef.current = false;
    }, 400);

    if (onSearchPress) {
      onSearchPress();
      return;
    }
    router.navigate({
      pathname: "/(tabs)/recipes",
      params: { focusSearch: "1", fromHome: "1" },
    } as any);
  };

  const handleNotificationPress = () => {
    if (isNavigatingRef.current) return;
    isNavigatingRef.current = true;
    setTimeout(() => {
      isNavigatingRef.current = false;
    }, 400);

    if (onNotificationPress) {
      onNotificationPress();
      return;
    }
    router.push("/notifications");
  };

  const avatarSource = getUserAvatarSource(currentUser?.avatarUrl, isDark);

  return (
    <View style={[styles.header, { backgroundColor: colors.background }]}>
      {/* Brand Logo & Name */}
      <View style={styles.brandRow}>
        <View style={[styles.logoIconWrapper, { backgroundColor: colors.primary }]}>
          <ChefHat size={18} color="#FFFFFF" strokeWidth={2.4} />
        </View>
        <Text style={[styles.brandTitle, { color: colors.textPrimary }]}>
          Cook<Text style={{ color: colors.primary }}>Verse</Text>
        </Text>
      </View>

      {/* Right Actions: Search, Notification, Profile Avatar */}
      <View style={styles.actionsRow}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleSearchPress}
          style={styles.iconButton}
          accessibilityLabel="Search recipes"
          accessibilityRole="button"
          accessibilityHint="Search recipes and discover new dishes"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Search size={21} color={colors.textPrimary} strokeWidth={2} />
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleNotificationPress}
          style={styles.iconButton}
          accessibilityLabel="Notifications"
          accessibilityRole="button"
          accessibilityHint="View meal reminders and updates"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Bell size={21} color={colors.textPrimary} strokeWidth={2} />
          {unreadCount > 0 && (
            <View style={[styles.notificationDot, { backgroundColor: colors.primary }]} />
          )}
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleProfilePress}
          style={[styles.avatarWrapper, { borderColor: colors.primary }]}
          accessibilityLabel="User profile"
          accessibilityRole="button"
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        >
          <Image source={avatarSource} style={styles.avatarImage} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  logoIconWrapper: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#FF7A00",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  brandTitle: {
    fontSize: 21,
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  notificationDot: {
    position: "absolute",
    top: 6,
    right: 7,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
  },
  avatarWrapper: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.5,
    overflow: "hidden",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
});

export default HomeHeader;
