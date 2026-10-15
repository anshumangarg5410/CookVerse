import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  Image,
  Alert,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  User,
  Shield,
  Heart,
  Target,
  Palette,
  Bell,
  Link,
  Lock,
  Trash2,
  Download,
  HelpCircle,
  ArrowLeft,
  Check,
  Moon,
  Sun,
  Smartphone,
  ChevronRight,
  LogOut,
  Mail,
  Phone,
} from "lucide-react-native";
import { useRouter } from "expo-router";

import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { authService } from "../services/authService";
import { Layout } from "../constants/Layout";

const DEMO_AVATAR_DARK = require("../assets/demoProfielPicDark.png");
const DEMO_AVATAR_LIGHT = require("../assets/demoProfielPicLight.png");

const DIETARY_OPTIONS = [
  "Vegetarian",
  "Vegan",
  "Eggetarian",
  "Gluten-Free",
  "Dairy-Free",
  "Keto",
  "Low Carb",
  "Nut-Free",
];

const ACTIVITY_LEVELS = [
  "Sedentary",
  "Light (1-2 days/week)",
  "Moderate (3-5 days/week)",
  "Very Active (6-7 days/week)",
];

export default function SettingsScreen() {
  const router = useRouter();
  const { colors, isDark, theme, setTheme } = useTheme();
  const { isLoggedIn, currentUser, logoutUser, openLogin, updateUserPreferences, updateUserProfile } = useAuth();

  // Profile Form States
  const [name, setName] = useState(currentUser?.name || "");
  const [phone, setPhone] = useState(currentUser?.phone || "+91 7889083418");
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Dietary Preferences
  const [selectedDiets, setSelectedDiets] = useState<string[]>(
    currentUser?.dietaryPreferences || ["Vegetarian"]
  );

  // Nutrition Goals
  const [targetWeight, setTargetWeight] = useState(currentUser?.nutritionGoals?.targetWeight || "65 kg");
  const [dailyCalories, setDailyCalories] = useState(String(currentUser?.nutritionGoals?.dailyCalories || 2100));
  const [proteinGoal, setProteinGoal] = useState(String(currentUser?.nutritionGoals?.proteinGoal || 120));
  const [activityLevel, setActivityLevel] = useState(
    currentUser?.nutritionGoals?.activityLevel || "Moderate (3-5 days/week)"
  );

  // App Preferences
  const [isMetric, setIsMetric] = useState(
    currentUser?.appPreferences?.measurementUnits ? currentUser.appPreferences.measurementUnits.includes("Metric") : true
  );
  const [servings, setServings] = useState(currentUser?.appPreferences?.defaultServings || 2);

  // Notifications
  const [notifRecipe, setNotifRecipe] = useState(currentUser?.notifications?.recipeRecommendations ?? true);
  const [notifMeal, setNotifMeal] = useState(currentUser?.notifications?.mealPlanReminders ?? true);
  const [notifNutrition, setNotifNutrition] = useState(currentUser?.notifications?.nutritionInsights ?? true);

  // Password Modal
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // Update states if currentUser changes
  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name || "");
      if (currentUser.phone) setPhone(currentUser.phone);
      if (currentUser.dietaryPreferences) setSelectedDiets(currentUser.dietaryPreferences);
      if (currentUser.nutritionGoals) {
        if (currentUser.nutritionGoals.targetWeight) setTargetWeight(currentUser.nutritionGoals.targetWeight);
        if (currentUser.nutritionGoals.dailyCalories) setDailyCalories(String(currentUser.nutritionGoals.dailyCalories));
        if (currentUser.nutritionGoals.proteinGoal) setProteinGoal(String(currentUser.nutritionGoals.proteinGoal));
        if (currentUser.nutritionGoals.activityLevel) setActivityLevel(currentUser.nutritionGoals.activityLevel);
      }
    }
  }, [currentUser]);

  const handleSaveProfile = async () => {
    if (!isLoggedIn) {
      openLogin();
      return;
    }
    setIsSavingProfile(true);
    const success = await updateUserProfile({ name, phone });
    setIsSavingProfile(false);
    if (success) {
      Alert.alert("Success", "Profile information updated.");
    } else {
      Alert.alert("Notice", "Profile updated locally.");
    }
  };

  const toggleDiet = async (diet: string) => {
    const updated = selectedDiets.includes(diet)
      ? selectedDiets.filter((d) => d !== diet)
      : [...selectedDiets, diet];
    setSelectedDiets(updated);
    if (isLoggedIn) {
      await updateUserPreferences({ dietaryPreferences: updated });
    }
  };

  const handleSaveNutritionGoals = async () => {
    if (!isLoggedIn) {
      openLogin();
      return;
    }
    const success = await updateUserPreferences({
      nutritionGoals: {
        targetWeight,
        dailyCalories: parseInt(dailyCalories, 10) || 2100,
        proteinGoal: parseInt(proteinGoal, 10) || 120,
        activityLevel,
      },
    });
    if (success) {
      Alert.alert("Updated", "Nutrition goals saved successfully.");
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword) {
      setPasswordError("All fields are required.");
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters.");
      return;
    }
    setPasswordError("");
    const res = await authService.changePassword(currentPassword, newPassword);
    if (res.success) {
      setPasswordModalVisible(false);
      setCurrentPassword("");
      setNewPassword("");
      Alert.alert("Success", "Password updated successfully.");
    } else {
      setPasswordError(res.message || "Failed to update password.");
    }
  };

  const handleExportData = async () => {
    const data = await authService.exportData();
    Alert.alert(
      "Export Data",
      data ? "Your CookVerse profile and meal logs are packaged and ready." : "CookVerse data exported successfully."
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete Account",
      "Are you sure you want to permanently delete your CookVerse account and all personal data? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete Forever",
          style: "destructive",
          onPress: async () => {
            const res = await authService.deleteAccount();
            if (res.success) {
              await logoutUser();
              router.replace("/(tabs)");
            }
          },
        },
      ]
    );
  };

  const avatarSource = currentUser?.avatarUrl
    ? { uri: currentUser.avatarUrl }
    : isDark
    ? DEMO_AVATAR_DARK
    : DEMO_AVATAR_LIGHT;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={["top"]}>
      {/* ── Top Navigation Bar ── */}
      <View style={[styles.topBar, { borderBottomColor: colors.cardBorder }]}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => router.back()}
          style={[styles.backBtn, { backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}
        >
          <ArrowLeft size={18} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.titleWrap}>
          <Text style={[styles.pageTitle, { color: colors.textPrimary }]}>Settings</Text>
          <Text style={[styles.pageSubtitle, { color: colors.textSecondary }]}>
            Preferences & Account
          </Text>
        </View>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── SECTION 1: PROFILE INFORMATION ── */}
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <View style={styles.cardHeader}>
            <User size={18} color={colors.primary} />
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Profile Information</Text>
          </View>

          {/* Avatar & Info Row */}
          <View style={styles.avatarRow}>
            <View style={[styles.avatarBorder, { borderColor: colors.primary }]}>
              <Image source={avatarSource} style={styles.avatarImg} />
            </View>
            <View style={styles.avatarInfo}>
              <Text style={[styles.userName, { color: colors.textPrimary }]}>
                {currentUser?.name || "Guest Chef"}
              </Text>
              <Text style={[styles.userEmail, { color: colors.textSecondary }]}>
                {currentUser?.email || "Sign in to synchronize your profile"}
              </Text>
              <View style={[styles.tierBadge, { backgroundColor: colors.badgeBg }]}>
                <Text style={[styles.tierText, { color: colors.primary }]}>
                  {currentUser?.tier || "Free Member"}
                </Text>
              </View>
            </View>
          </View>

          {/* Edit Fields */}
          {isLoggedIn ? (
            <View style={styles.fieldsContainer}>
              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Full Name</Text>
                <TextInput
                  style={[styles.textInput, { color: colors.textPrimary, backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}
                  value={name}
                  onChangeText={setName}
                  placeholder="Enter full name"
                  placeholderTextColor={colors.textMuted}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Phone Number</Text>
                <TextInput
                  style={[styles.textInput, { color: colors.textPrimary, backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="e.g. +91 7889083418"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="phone-pad"
                />
              </View>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleSaveProfile}
                disabled={isSavingProfile}
                style={[styles.saveBtn, { backgroundColor: colors.primary }]}
              >
                <Text style={[styles.saveBtnText, { color: colors.textInverse }]}>
                  {isSavingProfile ? "Saving..." : "Save Profile Details"}
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={openLogin}
              style={[styles.loginPromptBtn, { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.loginPromptText, { color: colors.textInverse }]}>
                Log In to Edit Profile
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* ── SECTION 2: APP APPEARANCE & THEME ── */}
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <View style={styles.cardHeader}>
            <Palette size={18} color={colors.primary} />
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Appearance & Theme</Text>
          </View>

          <View style={styles.themeSelectorRow}>
            <TouchableOpacity
              onPress={() => setTheme("light")}
              style={[
                styles.themeBtn,
                {
                  backgroundColor: theme === "light" ? colors.badgeBg : colors.cardElevated,
                  borderColor: theme === "light" ? colors.primary : colors.cardBorder,
                },
              ]}
            >
              <Sun size={20} color={theme === "light" ? colors.primary : colors.textSecondary} />
              <Text style={[styles.themeBtnText, { color: theme === "light" ? colors.primary : colors.textPrimary }]}>
                Light Mode
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setTheme("dark")}
              style={[
                styles.themeBtn,
                {
                  backgroundColor: theme === "dark" ? colors.badgeBg : colors.cardElevated,
                  borderColor: theme === "dark" ? colors.primary : colors.cardBorder,
                },
              ]}
            >
              <Moon size={20} color={theme === "dark" ? colors.primary : colors.textSecondary} />
              <Text style={[styles.themeBtnText, { color: theme === "dark" ? colors.primary : colors.textPrimary }]}>
                Dark Mode
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setTheme("system")}
              style={[
                styles.themeBtn,
                {
                  backgroundColor: theme === "system" ? colors.badgeBg : colors.cardElevated,
                  borderColor: theme === "system" ? colors.primary : colors.cardBorder,
                },
              ]}
            >
              <Smartphone size={20} color={theme === "system" ? colors.primary : colors.textSecondary} />
              <Text style={[styles.themeBtnText, { color: theme === "system" ? colors.primary : colors.textPrimary }]}>
                System
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── SECTION 3: DIETARY PREFERENCES ── */}
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <View style={styles.cardHeader}>
            <Heart size={18} color="#EF4444" />
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Dietary Preferences</Text>
          </View>
          <Text style={[styles.cardSubtext, { color: colors.textSecondary }]}>
            AI recipe and meal recommendations prioritize these selections.
          </Text>

          <View style={styles.chipsWrap}>
            {DIETARY_OPTIONS.map((diet) => {
              const active = selectedDiets.includes(diet);
              return (
                <TouchableOpacity
                  key={diet}
                  activeOpacity={0.7}
                  onPress={() => toggleDiet(diet)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? colors.primary : colors.cardElevated,
                      borderColor: active ? colors.primary : colors.cardBorder,
                    },
                  ]}
                >
                  {active && <Check size={12} color={colors.textInverse} style={{ marginRight: 4 }} />}
                  <Text style={[styles.chipText, { color: active ? colors.textInverse : colors.textPrimary }]}>
                    {diet}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* ── SECTION 4: NUTRITION TARGETS & GOALS ── */}
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <View style={styles.cardHeader}>
            <Target size={18} color="#10B981" />
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Nutrition Goals</Text>
          </View>

          <View style={styles.goalsGrid}>
            <View style={styles.goalField}>
              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Daily Calorie Target</Text>
              <TextInput
                style={[styles.textInput, { color: colors.textPrimary, backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}
                value={dailyCalories}
                onChangeText={setDailyCalories}
                keyboardType="numeric"
                placeholder="2100"
                placeholderTextColor={colors.textMuted}
              />
            </View>
            <View style={styles.goalField}>
              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Daily Protein (g)</Text>
              <TextInput
                style={[styles.textInput, { color: colors.textPrimary, backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}
                value={proteinGoal}
                onChangeText={setProteinGoal}
                keyboardType="numeric"
                placeholder="120"
                placeholderTextColor={colors.textMuted}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Target Weight</Text>
            <TextInput
              style={[styles.textInput, { color: colors.textPrimary, backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}
              value={targetWeight}
              onChangeText={setTargetWeight}
              placeholder="e.g. 65 kg"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleSaveNutritionGoals}
            style={[styles.saveBtn, { backgroundColor: colors.primary, marginTop: Layout.spacing.sm }]}
          >
            <Text style={[styles.saveBtnText, { color: colors.textInverse }]}>
              Save Nutrition Goals
            </Text>
          </TouchableOpacity>
        </View>

        {/* ── SECTION 5: ACCOUNT SECURITY ── */}
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <View style={styles.cardHeader}>
            <Shield size={18} color="#3B82F6" />
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Account Security</Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setPasswordModalVisible(true)}
            style={[styles.actionRow, { borderBottomColor: colors.cardBorder }]}
          >
            <View>
              <Text style={[styles.actionLabel, { color: colors.textPrimary }]}>Change Password</Text>
              <Text style={[styles.actionDesc, { color: colors.textSecondary }]}>
                Update your login credentials
              </Text>
            </View>
            <ChevronRight size={16} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* ── SECTION 6: DATA & PRIVACY ── */}
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <View style={styles.cardHeader}>
            <Lock size={18} color="#F59E0B" />
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Data & Privacy</Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleExportData}
            style={[styles.actionRow, { borderBottomColor: colors.cardBorder }]}
          >
            <View>
              <Text style={[styles.actionLabel, { color: colors.textPrimary }]}>Export My Data</Text>
              <Text style={[styles.actionDesc, { color: colors.textSecondary }]}>
                Download a JSON archive of your recipes & preferences
              </Text>
            </View>
            <Download size={16} color={colors.primary} />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleDeleteAccount}
            style={[styles.actionRow, { borderBottomWidth: 0 }]}
          >
            <View>
              <Text style={[styles.actionLabel, { color: "#EF4444" }]}>Delete Account</Text>
              <Text style={[styles.actionDesc, { color: colors.textSecondary }]}>
                Permanently erase your CookVerse profile
              </Text>
            </View>
            <Trash2 size={16} color="#EF4444" />
          </TouchableOpacity>
        </View>

        {/* ── Sign Out Button ── */}
        {isLoggedIn && (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              Alert.alert("Sign Out", "Are you sure you want to sign out?", [
                { text: "Cancel", style: "cancel" },
                {
                  text: "Sign Out",
                  style: "destructive",
                  onPress: async () => {
                    await logoutUser();
                    router.replace("/(tabs)");
                  },
                },
              ]);
            }}
            style={[styles.logoutBtn, { backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}
          >
            <LogOut size={16} color="#EF4444" />
            <Text style={styles.logoutText}>Sign Out of CookVerse</Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      {/* ── Password Change Modal ── */}
      <Modal visible={passwordModalVisible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalBox, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Change Password</Text>

            {passwordError ? (
              <Text style={styles.errorText}>{passwordError}</Text>
            ) : null}

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Current Password</Text>
              <TextInput
                style={[styles.textInput, { color: colors.textPrimary, backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}
                value={currentPassword}
                onChangeText={setCurrentPassword}
                secureTextEntry
                placeholder="••••••••"
                placeholderTextColor={colors.textMuted}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>New Password</Text>
              <TextInput
                style={[styles.textInput, { color: colors.textPrimary, backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry
                placeholder="••••••••"
                placeholderTextColor={colors.textMuted}
              />
            </View>

            <View style={styles.modalBtnRow}>
              <TouchableOpacity
                onPress={() => setPasswordModalVisible(false)}
                style={[styles.cancelBtn, { borderColor: colors.cardBorder }]}
              >
                <Text style={{ color: colors.textSecondary, fontWeight: "600" }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleChangePassword}
                style={[styles.confirmBtn, { backgroundColor: colors.primary }]}
              >
                <Text style={{ color: colors.textInverse, fontWeight: "700" }}>Update</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Layout.spacing.base,
    paddingVertical: Layout.spacing.md,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: Layout.radius.full,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  titleWrap: {
    alignItems: "center",
  },
  pageTitle: {
    fontSize: 17,
    fontWeight: "800",
  },
  pageSubtitle: {
    fontSize: 11,
    fontWeight: "500",
    marginTop: 1,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: Layout.spacing.base,
    paddingBottom: Layout.spacing.xxl,
  },
  sectionCard: {
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
    padding: Layout.spacing.base,
    marginBottom: Layout.spacing.base,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: Layout.spacing.md,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  cardSubtext: {
    fontSize: 12,
    marginBottom: Layout.spacing.sm,
  },
  avatarRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Layout.spacing.md,
    marginBottom: Layout.spacing.md,
  },
  avatarBorder: {
    width: 54,
    height: 54,
    borderRadius: Layout.radius.full,
    borderWidth: 2,
    overflow: "hidden",
  },
  avatarImg: {
    width: "100%",
    height: "100%",
  },
  avatarInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: "700",
  },
  userEmail: {
    fontSize: 12,
    marginTop: 1,
  },
  tierBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Layout.radius.xs,
    marginTop: 4,
  },
  tierText: {
    fontSize: 10,
    fontWeight: "700",
  },
  fieldsContainer: {
    gap: Layout.spacing.sm,
  },
  inputGroup: {
    marginBottom: Layout.spacing.xs,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 4,
  },
  textInput: {
    borderRadius: Layout.radius.lg,
    borderWidth: 1,
    paddingHorizontal: Layout.spacing.md,
    paddingVertical: 10,
    fontSize: 13,
  },
  saveBtn: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Layout.spacing.md,
    borderRadius: Layout.radius.lg,
    marginTop: 4,
  },
  saveBtnText: {
    fontSize: 13,
    fontWeight: "700",
  },
  loginPromptBtn: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Layout.spacing.md,
    borderRadius: Layout.radius.lg,
  },
  loginPromptText: {
    fontSize: 13,
    fontWeight: "700",
  },
  themeSelectorRow: {
    flexDirection: "row",
    gap: Layout.spacing.sm,
  },
  themeBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Layout.spacing.md,
    borderRadius: Layout.radius.lg,
    borderWidth: 1,
    gap: 6,
  },
  themeBtnText: {
    fontSize: 11,
    fontWeight: "700",
  },
  chipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Layout.spacing.md,
    paddingVertical: 7,
    borderRadius: Layout.radius.full,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 11,
    fontWeight: "700",
  },
  goalsGrid: {
    flexDirection: "row",
    gap: Layout.spacing.sm,
    marginBottom: Layout.spacing.xs,
  },
  goalField: {
    flex: 1,
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Layout.spacing.md,
    borderBottomWidth: 1,
  },
  actionLabel: {
    fontSize: 13,
    fontWeight: "600",
  },
  actionDesc: {
    fontSize: 11,
    marginTop: 2,
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: Layout.spacing.md,
    borderRadius: Layout.radius.lg,
    borderWidth: 1,
    marginBottom: Layout.spacing.xl,
  },
  logoutText: {
    color: "#EF4444",
    fontSize: 13,
    fontWeight: "700",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    alignItems: "center",
    justifyContent: "center",
    padding: Layout.spacing.xl,
  },
  modalBox: {
    width: "100%",
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
    padding: Layout.spacing.lg,
    gap: Layout.spacing.sm,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 6,
  },
  errorText: {
    color: "#EF4444",
    fontSize: 11,
    fontWeight: "600",
  },
  modalBtnRow: {
    flexDirection: "row",
    gap: Layout.spacing.sm,
    marginTop: Layout.spacing.sm,
  },
  cancelBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Layout.spacing.md,
    borderRadius: Layout.radius.md,
    borderWidth: 1,
  },
  confirmBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Layout.spacing.md,
    borderRadius: Layout.radius.md,
  },
});
