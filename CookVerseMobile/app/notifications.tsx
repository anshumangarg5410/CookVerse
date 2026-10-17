import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  ChevronLeft,
  CalendarDays,
  Sparkles,
  Flame,
  Bell,
  BellOff,
  CheckCheck,
  Settings,
  ChevronRight,
} from "lucide-react-native";

import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import {
  notificationService,
  AppNotification,
} from "../services/notificationService";

type FilterTab = "all" | "reminders" | "recommendations" | "tips";

export default function NotificationsScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { currentUser } = useAuth();

  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [filter, setFilter] = useState<FilterTab>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadNotifications = useCallback(async () => {
    try {
      const items = await notificationService.getNotifications(currentUser);
      setNotifications(items);
    } catch (err) {
      console.warn("Error loading notifications:", err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [currentUser]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadNotifications();
  };

  const handleMarkAllRead = async () => {
    await notificationService.markAllAsRead(currentUser);
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const handleNotificationPress = async (item: AppNotification) => {
    if (!item.isRead) {
      await notificationService.markAsRead(item.id, currentUser);
      setNotifications((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n))
      );
    }

    if (item.actionRoute) {
      router.push(item.actionRoute as any);
    }
  };

  const filteredItems = notifications.filter((item) => {
    if (filter === "all") return true;
    if (filter === "reminders") return item.type === "meal_reminder";
    if (filter === "recommendations")
      return item.type === "recipe_recommendation";
    if (filter === "tips")
      return item.type === "cooking_tip" || item.type === "app_update";
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const renderIcon = (type: AppNotification["type"]) => {
    switch (type) {
      case "meal_reminder":
        return <CalendarDays size={18} color="#FF9826" strokeWidth={2.4} />;
      case "recipe_recommendation":
        return <Sparkles size={18} color="#20A45A" strokeWidth={2.4} />;
      case "cooking_tip":
        return <Flame size={18} color="#F59E0B" strokeWidth={2.4} />;
      case "app_update":
      default:
        return <Bell size={18} color="#3B82F6" strokeWidth={2.4} />;
    }
  };

  const getIconBackground = (type: AppNotification["type"]) => {
    switch (type) {
      case "meal_reminder":
        return "rgba(255, 152, 38, 0.15)";
      case "recipe_recommendation":
        return "rgba(32, 164, 90, 0.15)";
      case "cooking_tip":
        return "rgba(245, 158, 11, 0.15)";
      case "app_update":
      default:
        return "rgba(59, 130, 246, 0.15)";
    }
  };

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        { backgroundColor: isDark ? "#0D0C0A" : colors.background },
      ]}
      edges={["top"]}
    >
      <View style={styles.mainContainer}>
        {/* ── 1. HEADER ── */}
        <View style={styles.header}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => router.back()}
            style={styles.backButton}
            accessibilityLabel="Go back"
          >
            <ChevronLeft
              size={24}
              color={isDark ? "#FFF4E6" : colors.textPrimary}
              strokeWidth={2.4}
            />
          </TouchableOpacity>

          <View style={styles.titleWrapper}>
            <Text
              style={[
                styles.title,
                { color: isDark ? "#FFF4E6" : colors.textPrimary },
              ]}
            >
              Notifications
            </Text>
            <Text
              style={[
                styles.subtitle,
                { color: isDark ? "#B5AAA0" : "#7D7063" },
              ]}
            >
              Meal reminders, recipe picks & cooking tips
            </Text>
          </View>

          {unreadCount > 0 ? (
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={handleMarkAllRead}
              style={styles.markReadBtn}
              accessibilityLabel="Mark all as read"
            >
              <CheckCheck size={16} color="#FF9826" strokeWidth={2.4} />
              <Text style={styles.markReadText}>Read All</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() => router.push("/settings")}
              style={styles.settingsIconBtn}
              accessibilityLabel="Notification settings"
            >
              <Settings
                size={18}
                color={isDark ? "#B5AAA0" : "#7D7063"}
                strokeWidth={2}
              />
            </TouchableOpacity>
          )}
        </View>

        {/* ── 2. FILTER PILLS ── */}
        <View style={styles.filtersRow}>
          {[
            { id: "all", label: "All" },
            { id: "reminders", label: "Reminders" },
            { id: "recommendations", label: "Picks" },
            { id: "tips", label: "Tips & Updates" },
          ].map((tab) => {
            const isSelected = filter === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                activeOpacity={0.8}
                onPress={() => setFilter(tab.id as FilterTab)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: isSelected
                      ? isDark
                        ? "rgba(255, 152, 38, 0.18)"
                        : "#FFF2E2"
                      : isDark
                      ? "#1A1714"
                      : "#F4ECE2",
                    borderColor: isSelected
                      ? "#FF9826"
                      : isDark
                      ? "#2D2620"
                      : "#E6DBD0",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    {
                      color: isSelected
                        ? "#FF9826"
                        : isDark
                        ? "#DCD0C3"
                        : colors.textPrimary,
                      fontWeight: isSelected ? "700" : "500",
                    },
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ── 3. NOTIFICATIONS LIST ── */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
        >
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator color={colors.primary} size="small" />
              <Text
                style={[
                  styles.loadingText,
                  { color: isDark ? "#A3978B" : "#8A7B6E" },
                ]}
              >
                Loading notifications...
              </Text>
            </View>
          ) : filteredItems.length === 0 ? (
            /* ── POLISHED EMPTY STATE ── */
            <View style={styles.emptyContainer}>
              <View
                style={[
                  styles.emptyIconCircle,
                  {
                    backgroundColor: isDark
                      ? "rgba(255, 152, 38, 0.12)"
                      : "#FFF4E6",
                    borderColor: isDark
                      ? "rgba(255, 152, 38, 0.25)"
                      : "#FBDCB5",
                  },
                ]}
              >
                <BellOff size={32} color="#FF9826" strokeWidth={2} />
              </View>

              <Text
                style={[
                  styles.emptyTitle,
                  { color: isDark ? "#FFF4E6" : colors.textPrimary },
                ]}
              >
                You're all caught up! 🌿
              </Text>
              <Text
                style={[
                  styles.emptySubtitle,
                  { color: isDark ? "#A3978B" : "#8A7B6E" },
                ]}
              >
                New cooking tips, meal reminders, and personalized recipes will
                appear here.
              </Text>

              <TouchableOpacity
                activeOpacity={0.82}
                onPress={() => router.push("/settings")}
                style={[
                  styles.manageSettingsBtn,
                  {
                    backgroundColor: isDark ? "#211D19" : "#FFFFFF",
                    borderColor: isDark ? "#332C25" : "#E5DACD",
                  },
                ]}
              >
                <Settings size={14} color="#FF9826" strokeWidth={2.2} />
                <Text
                  style={[
                    styles.manageSettingsText,
                    { color: isDark ? "#FFF4E6" : colors.textPrimary },
                  ]}
                >
                  Manage Notification Preferences
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            filteredItems.map((item) => (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.85}
                onPress={() => handleNotificationPress(item)}
                style={[
                  styles.notificationCard,
                  {
                    backgroundColor: isDark ? "#211D19" : "#FFFFFF",
                    borderColor: item.isRead
                      ? isDark
                        ? "#2D2822"
                        : "#EFE6D9"
                      : "#FF9826",
                    borderWidth: item.isRead ? 1 : 1.5,
                  },
                ]}
              >
                {/* Icon Column */}
                <View
                  style={[
                    styles.iconCircle,
                    { backgroundColor: getIconBackground(item.type) },
                  ]}
                >
                  {renderIcon(item.type)}
                </View>

                {/* Content Column */}
                <View style={styles.cardContent}>
                  <View style={styles.cardHeaderRow}>
                    <Text
                      style={[
                        styles.cardTitle,
                        { color: isDark ? "#FFF4E6" : colors.textPrimary },
                      ]}
                      numberOfLines={1}
                    >
                      {item.title}
                    </Text>
                    <View style={styles.badgeRow}>
                      <Text
                        style={[
                          styles.timeText,
                          { color: isDark ? "#8A7C70" : "#998B7D" },
                        ]}
                      >
                        {item.timestamp}
                      </Text>
                      {!item.isRead && <View style={styles.unreadDot} />}
                    </View>
                  </View>

                  <Text
                    style={[
                      styles.cardMessage,
                      { color: isDark ? "#C4B7AA" : "#6E6256" },
                    ]}
                  >
                    {item.message}
                  </Text>

                  {item.actionLabel && (
                    <View style={styles.actionRow}>
                      <Text style={styles.actionLabel}>{item.actionLabel}</Text>
                      <ChevronRight size={13} color="#FF9826" strokeWidth={2.4} />
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  mainContainer: {
    flex: 1,
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 8,
    gap: 8,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  titleWrapper: {
    flex: 1,
  },
  title: {
    fontSize: 21,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 11.5,
    fontWeight: "500",
    marginTop: 1,
  },
  markReadBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: "rgba(255, 152, 38, 0.12)",
  },
  markReadText: {
    color: "#FF9826",
    fontSize: 11.5,
    fontWeight: "700",
  },
  settingsIconBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  filtersRow: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 11.5,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 32,
  },
  loadingContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 60,
    gap: 12,
  },
  loadingText: {
    fontSize: 13,
    fontWeight: "500",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    paddingHorizontal: 24,
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.2,
    marginBottom: 6,
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 13,
    lineHeight: 18,
    textAlign: "center",
    marginBottom: 20,
  },
  manageSettingsBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  manageSettingsText: {
    fontSize: 12.5,
    fontWeight: "700",
  },
  notificationCard: {
    flexDirection: "row",
    borderRadius: 18,
    padding: 14,
    marginBottom: 10,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  cardContent: {
    flex: 1,
  },
  cardHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: 13.5,
    fontWeight: "800",
    letterSpacing: -0.2,
    flex: 1,
    paddingRight: 6,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  timeText: {
    fontSize: 10.5,
    fontWeight: "500",
  },
  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: "#FF9826",
  },
  cardMessage: {
    fontSize: 12,
    lineHeight: 16.5,
    fontWeight: "500",
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 8,
  },
  actionLabel: {
    color: "#FF9826",
    fontSize: 11.5,
    fontWeight: "700",
  },
});
