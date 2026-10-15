import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Switch,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  User,
  Sparkles,
  Heart,
  Settings,
  Bell,
  Scale,
  LogOut,
  ChevronRight,
  ShieldCheck,
  LogIn,
} from "lucide-react-native";
import { useRouter } from "expo-router";

import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { AppHeader } from "../../components/AppHeader";
import { SectionHeader } from "../../components/SectionHeader";
import { recipeService } from "../../services/recipeService";
import { UserProfile } from "../../types";
import { Layout } from "../../constants/Layout";

const DEMO_AVATAR_DARK = require("../../assets/demoProfielPicDark.png");
const DEMO_AVATAR_LIGHT = require("../../assets/demoProfielPicLight.png");

export default function ProfileScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { isLoggedIn, currentUser, logoutUser, openLogin } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [isMetric, setIsMetric] = useState(true);

  useEffect(() => {
    (async () => {
      const data = await recipeService.getUserProfile();
      setProfile(data);
    })();
  }, []);

  const handleLogout = () => {
    Alert.alert(
      "Sign Out",
      "Are you sure you want to sign out of CookVerse?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Sign Out",
          style: "destructive",
          onPress: async () => {
            await logoutUser();
            router.replace("/(tabs)");
          },
        },
      ]
    );
  };

  const currentAvatar = currentUser?.avatarUrl
    ? { uri: currentUser.avatarUrl }
    : isDark
    ? DEMO_AVATAR_DARK
    : DEMO_AVATAR_LIGHT;

  const activeDiets = currentUser?.dietaryPreferences?.length
    ? currentUser.dietaryPreferences
    : profile?.dietaryPreferences || ["Vegetarian"];

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={["top"]}>
      <AppHeader title="Profile" subtitle="Account & Dietary Preferences" showAvatar={false} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* ── User Avatar & Identity Card / Guest Card ── */}
        {!isLoggedIn ? (
          <View style={[styles.guestCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <View style={styles.guestHeaderRow}>
              <View style={[styles.guestIconBadge, { backgroundColor: colors.badgeBg }]}>
                <Sparkles size={20} color={colors.primary} />
              </View>
              <View style={styles.guestTextWrap}>
                <Text style={[styles.guestTitle, { color: colors.textPrimary }]}>Sign in to CookVerse</Text>
                <Text style={[styles.guestSubtitle, { color: colors.textSecondary }]}>
                  Save AI recipes, plan weekly meals, and track nutritional goals across devices.
                </Text>
              </View>
            </View>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={openLogin}
              style={[styles.guestLoginButton, { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.guestLoginButtonText, { color: colors.textInverse }]}>Log In / Sign Up</Text>
              <LogIn size={15} color={colors.textInverse} />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={[styles.profileCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <View style={styles.avatarRow}>
              <View style={[styles.avatarWrap, { borderColor: colors.primary }]}>
                <Image source={currentAvatar} style={styles.avatar} />
              </View>

              <View style={styles.identityTextWrap}>
                <Text style={[styles.userName, { color: colors.textPrimary }]}>
                  {currentUser?.name || "Chef"}
                </Text>
                <Text style={[styles.userEmail, { color: colors.textSecondary }]}>
                  {currentUser?.email || ""}
                </Text>

                <View style={[styles.tierPill, { backgroundColor: colors.badgeBg }]}>
                  <Sparkles size={11} color={colors.primary} />
                  <Text style={[styles.tierText, { color: colors.primary }]}>
                    {currentUser?.tier || "Pro Chef Member"}
                  </Text>
                </View>
              </View>
            </View>

            {/* Quick Action: Open Full Settings */}
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => router.push("/settings")}
              style={[styles.manageSettingsBtn, { backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}
            >
              <View style={styles.manageLeft}>
                <Settings size={15} color={colors.primary} />
                <Text style={[styles.manageText, { color: colors.textPrimary }]}>
                  Manage All Account Settings
                </Text>
              </View>
              <ChevronRight size={15} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
        )}

        {/* ── Dietary Preferences Overview ── */}
        <SectionHeader
          title="Dietary Preferences"
          subtitle="Recipes automatically adapt to your diet"
          actionText="Edit"
          onActionPress={() => router.push("/settings")}
        />

        <View style={[styles.chipsCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <Text style={[styles.cardSublabel, { color: colors.textSecondary }]}>Active Diets</Text>
          <View style={styles.chipsWrapper}>
            {activeDiets.map((diet) => (
              <View key={diet} style={[styles.prefChip, { backgroundColor: colors.badgeBg, borderColor: colors.cardBorderActive }]}>
                <ShieldCheck size={13} color="#10B981" />
                <Text style={[styles.prefChipText, { color: colors.textPrimary }]}>{diet}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ── Quick App Settings ── */}
        <SectionHeader title="Preferences" subtitle="Display & Notification Defaults" />

        <View style={[styles.settingsCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          {/* Unit Toggle */}
          <View style={styles.settingRow}>
            <View style={styles.settingLabelGroup}>
              <Scale size={18} color={colors.primary} />
              <View>
                <Text style={[styles.settingTitle, { color: colors.textPrimary }]}>Units of Measurement</Text>
                <Text style={[styles.settingDesc, { color: colors.textSecondary }]}>
                  {isMetric ? "Metric (grams, ml, °C)" : "Imperial (cups, oz, °F)"}
                </Text>
              </View>
            </View>
            <Switch
              value={isMetric}
              onValueChange={setIsMetric}
              trackColor={{ false: colors.cardElevated, true: colors.primary }}
              thumbColor={colors.textInverse}
            />
          </View>

          <View style={[styles.settingBorder, { backgroundColor: colors.cardBorder }]} />

          {/* Notifications Toggle */}
          <View style={styles.settingRow}>
            <View style={styles.settingLabelGroup}>
              <Bell size={18} color={colors.secondary} />
              <View>
                <Text style={[styles.settingTitle, { color: colors.textPrimary }]}>Meal Reminder Alerts</Text>
                <Text style={[styles.settingDesc, { color: colors.textSecondary }]}>
                  Daily lunch & dinner preparation tips
                </Text>
              </View>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: colors.cardElevated, true: colors.primary }}
              thumbColor={colors.textInverse}
            />
          </View>
        </View>

        {/* ── Logout Button ── */}
        {isLoggedIn ? (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleLogout}
            style={[styles.logoutButton, { backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}
          >
            <LogOut size={16} color="#EF4444" />
            <Text style={styles.logoutText}>Sign Out of CookVerse</Text>
          </TouchableOpacity>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: Layout.spacing.xxl,
  },
  guestCard: {
    margin: Layout.spacing.base,
    padding: Layout.spacing.base,
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
  },
  guestHeaderRow: {
    flexDirection: "row",
    gap: Layout.spacing.md,
    marginBottom: Layout.spacing.md,
  },
  guestIconBadge: {
    width: 44,
    height: 44,
    borderRadius: Layout.radius.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  guestTextWrap: {
    flex: 1,
  },
  guestTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  guestSubtitle: {
    fontSize: 12,
    lineHeight: 16,
    marginTop: 2,
  },
  guestLoginButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Layout.spacing.md,
    borderRadius: Layout.radius.lg,
    gap: 6,
  },
  guestLoginButtonText: {
    fontSize: 13,
    fontWeight: "700",
  },
  profileCard: {
    margin: Layout.spacing.base,
    padding: Layout.spacing.base,
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
  },
  avatarRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Layout.spacing.md,
    marginBottom: Layout.spacing.md,
  },
  avatarWrap: {
    width: 58,
    height: 58,
    borderRadius: Layout.radius.full,
    borderWidth: 2,
    overflow: "hidden",
  },
  avatar: {
    width: "100%",
    height: "100%",
  },
  identityTextWrap: {
    flex: 1,
  },
  userName: {
    fontSize: 17,
    fontWeight: "800",
  },
  userEmail: {
    fontSize: 12,
    marginTop: 1,
  },
  tierPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Layout.radius.xs,
    alignSelf: "flex-start",
    marginTop: 4,
  },
  tierText: {
    fontSize: 10,
    fontWeight: "700",
  },
  manageSettingsBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Layout.spacing.sm,
    paddingHorizontal: Layout.spacing.md,
    borderRadius: Layout.radius.lg,
    borderWidth: 1,
  },
  manageLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  manageText: {
    fontSize: 12,
    fontWeight: "600",
  },
  chipsCard: {
    marginHorizontal: Layout.spacing.base,
    padding: Layout.spacing.base,
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
    marginBottom: Layout.spacing.base,
  },
  cardSublabel: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    marginBottom: 8,
  },
  chipsWrapper: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  prefChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: Layout.spacing.md,
    paddingVertical: 6,
    borderRadius: Layout.radius.full,
    borderWidth: 1,
  },
  prefChipText: {
    fontSize: 11,
    fontWeight: "600",
  },
  settingsCard: {
    marginHorizontal: Layout.spacing.base,
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: Layout.spacing.base,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Layout.spacing.base,
  },
  settingLabelGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: Layout.spacing.md,
    flex: 1,
  },
  settingTitle: {
    fontSize: 13,
    fontWeight: "700",
  },
  settingDesc: {
    fontSize: 11,
    marginTop: 1,
  },
  settingBorder: {
    height: 1,
    marginHorizontal: Layout.spacing.base,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginHorizontal: Layout.spacing.base,
    marginTop: Layout.spacing.md,
    marginBottom: Layout.spacing.xl,
    paddingVertical: Layout.spacing.md,
    borderRadius: Layout.radius.lg,
    borderWidth: 1,
  },
  logoutText: {
    color: "#EF4444",
    fontSize: 13,
    fontWeight: "700",
  },
});
