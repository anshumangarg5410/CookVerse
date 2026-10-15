import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  User,
  Shield,
  Palette,
  Lock,
  Trash2,
  Download,
  ArrowLeft,
  Check,
  Moon,
  Sun,
  Smartphone,
  ChevronRight,
  LogOut,
  Sparkles,
} from "lucide-react-native";
import { useRouter } from "expo-router";

import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { authService } from "../services/authService";
import { Layout } from "../constants/Layout";
import { getUserAvatarSource } from "../utils/avatar";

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

interface SettingsViewProps {
  showBackButton?: boolean;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ showBackButton = false }) => {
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

  const avatarSource = getUserAvatarSource(currentUser?.avatarUrl, isDark);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={["top"]}>
      {/* ── Top Navigation / Header Bar ── */}
      <View style={[styles.topBar, { borderBottomColor: colors.cardBorder }]}>
        {showBackButton ? (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => router.back()}
            style={[styles.backBtn, { backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}
          >
            <ArrowLeft size={18} color={colors.textPrimary} />
          </TouchableOpacity>
        ) : (
          <View style={[styles.logoIconBadge, { backgroundColor: colors.badgeBg, borderColor: colors.cardBorderActive }]}>
            <Sparkles size={16} color={colors.primary} />
          </View>
        )}
        <View style={styles.titleWrap}>
          <Text style={[styles.pageTitle, { color: colors.textPrimary }]}>Settings</Text>
          <Text style={[styles.pageSubtitle, { color: colors.textSecondary }]}>
            Preferences, Themes & Account
          </Text>
        </View>
        <View style={{ width: showBackButton ? 38 : 10 }} />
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
            <Sparkles size={18} color="#10B981" />
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Dietary Preferences</Text>
          </View>
          <Text style={[styles.sectionHelpText, { color: colors.textSecondary }]}>
            Personalize recipes, recommendations, and AI prompts to suit your lifestyle.
          </Text>

          <View style={styles.chipsRow}>
            {DIETARY_OPTIONS.map((diet) => {
              const selected = selectedDiets.includes(diet);
              return (
                <TouchableOpacity
                  key={diet}
                  activeOpacity={0.8}
                  onPress={() => toggleDiet(diet)}
                  style={[
                    styles.dietChip,
                    {
                      backgroundColor: selected ? colors.badgeBg : colors.cardElevated,
                      borderColor: selected ? colors.primary : colors.cardBorder,
                    },
                  ]}
                >
                  {selected && <Check size={12} color={colors.primary} style={{ marginRight: 4 }} />}
                  <Text
                    style={[
                      styles.dietChipText,
                      { color: selected ? colors.primary : colors.textPrimary, fontWeight: selected ? "700" : "500" },
                    ]}
                  >
                    {diet}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* ── SECTION 4: NUTRITION TARGETS ── */}
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <View style={styles.cardHeader}>
            <User size={18} color="#EC4899" />
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Nutrition Goals</Text>
          </View>

          <View style={styles.twoColRow}>
            <View style={styles.colInput}>
              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Target Weight</Text>
              <TextInput
                style={[styles.textInput, { color: colors.textPrimary, backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}
                value={targetWeight}
                onChangeText={setTargetWeight}
                placeholder="e.g. 68 kg"
                placeholderTextColor={colors.textMuted}
              />
            </View>

            <View style={styles.colInput}>
              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Daily Calories</Text>
              <TextInput
                style={[styles.textInput, { color: colors.textPrimary, backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}
                value={dailyCalories}
                onChangeText={setDailyCalories}
                keyboardType="numeric"
                placeholder="2100"
                placeholderTextColor={colors.textMuted}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Protein Target (g/day)</Text>
            <TextInput
              style={[styles.textInput, { color: colors.textPrimary, backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}
              value={proteinGoal}
              onChangeText={setProteinGoal}
              keyboardType="numeric"
              placeholder="120"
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
                onPress={() => {
                  setPasswordModalVisible(false);
                  setPasswordError("");
                }}
                style={[styles.modalBtn, { backgroundColor: colors.cardElevated }]}
              >
                <Text style={{ color: colors.textSecondary, fontWeight: "600" }}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleChangePassword}
                style={[styles.modalBtn, { backgroundColor: colors.primary }]}
              >
                <Text style={{ color: colors.textInverse, fontWeight: "700" }}>Update</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default SettingsView;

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
    borderRadius: Layout.radius.md,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  logoIconBadge: {
    width: 36,
    height: 36,
    borderRadius: Layout.radius.md,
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
  sectionHelpText: {
    fontSize: 12,
    lineHeight: 16,
    marginBottom: Layout.spacing.md,
  },
  avatarRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Layout.spacing.md,
    marginBottom: Layout.spacing.md,
  },
  avatarBorder: {
    width: 60,
    height: 60,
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
    marginTop: 2,
  },
  tierBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Layout.radius.xs,
    alignSelf: "flex-start",
    marginTop: 4,
  },
  tierText: {
    fontSize: 10,
    fontWeight: "700",
  },
  fieldsContainer: {
    marginTop: Layout.spacing.xs,
  },
  inputGroup: {
    marginBottom: Layout.spacing.sm,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 4,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: Layout.radius.md,
    paddingHorizontal: Layout.spacing.md,
    paddingVertical: 9,
    fontSize: 13,
  },
  saveBtn: {
    paddingVertical: 10,
    borderRadius: Layout.radius.md,
    alignItems: "center",
    justifyContent: "center",
    marginTop: Layout.spacing.xs,
  },
  saveBtnText: {
    fontSize: 13,
    fontWeight: "700",
  },
  loginPromptBtn: {
    paddingVertical: 12,
    borderRadius: Layout.radius.md,
    alignItems: "center",
    justifyContent: "center",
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
    borderWidth: 1.5,
    gap: 6,
  },
  themeBtnText: {
    fontSize: 11,
    fontWeight: "700",
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  dietChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Layout.spacing.md,
    paddingVertical: 7,
    borderRadius: Layout.radius.full,
    borderWidth: 1,
  },
  dietChipText: {
    fontSize: 12,
  },
  twoColRow: {
    flexDirection: "row",
    gap: Layout.spacing.md,
    marginBottom: Layout.spacing.sm,
  },
  colInput: {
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
    marginTop: Layout.spacing.sm,
  },
  logoutText: {
    color: "#EF4444",
    fontSize: 13,
    fontWeight: "700",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    alignItems: "center",
    justifyContent: "center",
    padding: Layout.spacing.xl,
  },
  modalBox: {
    width: "100%",
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
    padding: Layout.spacing.lg,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: "700",
    marginBottom: Layout.spacing.md,
  },
  errorText: {
    color: "#EF4444",
    fontSize: 12,
    marginBottom: 8,
  },
  modalBtnRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: Layout.spacing.sm,
    marginTop: Layout.spacing.md,
  },
  modalBtn: {
    paddingHorizontal: Layout.spacing.lg,
    paddingVertical: 10,
    borderRadius: Layout.radius.md,
  },
});
