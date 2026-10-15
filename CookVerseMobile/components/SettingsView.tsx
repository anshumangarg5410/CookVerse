import React, { useState, useEffect, useRef } from "react";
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
  Platform,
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
  Mail,
  ShieldCheck,
  Globe,
  Ruler,
  UtensilsCrossed,
  LayoutGrid,
  Bell,
  BookOpen,
  Calendar,
  BarChart3,
  Scan,
  Send,
  Link2,
  FileText,
  HelpCircle,
  AlertTriangle,
  X,
  Info,
  Scale,
  Activity,
  RefreshCw,
} from "lucide-react-native";
import { useRouter } from "expo-router";

import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { useAppUpdates } from "../context/UpdateContext";
import { authService, UserData } from "../services/authService";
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

const LANGUAGES = ["English", "Spanish", "French", "German", "Hindi"];
const UNITS = ["Metric (kg, g, kcal)", "Imperial (lbs, oz, cal)"];
const SERVINGS_OPTIONS = [1, 2, 4, 6, 8];
const DISPLAY_MODES = ["Grid View", "List View"];

interface SettingsViewProps {
  showBackButton?: boolean;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ showBackButton = false }) => {
  const router = useRouter();
  const { colors, isDark, theme, setTheme } = useTheme();
  const { isLoggedIn, currentUser, logoutUser, openLogin, updateUserPreferences, updateUserProfile } = useAuth();
  const { checkForUpdates, isChecking: isCheckingUpdates } = useAppUpdates();
  const scrollViewRef = useRef<ScrollView>(null);

  // Active section pills for quick navigation
  const [activeTab, setActiveTab] = useState("account");

  // Profile Form States
  const [name, setName] = useState(currentUser?.name || "");
  const [phone, setPhone] = useState(currentUser?.phone || "+91 7889083418");
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState("");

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
  const [nutritionSuccess, setNutritionSuccess] = useState("");

  // App Preferences
  const [language, setLanguage] = useState(currentUser?.appPreferences?.language || "English");
  const [measurementUnits, setMeasurementUnits] = useState(
    currentUser?.appPreferences?.measurementUnits || "Metric (kg, g, kcal)"
  );
  const [defaultServings, setDefaultServings] = useState(currentUser?.appPreferences?.defaultServings || 2);
  const [recipeDisplay, setRecipeDisplay] = useState(currentUser?.appPreferences?.recipeDisplay || "Grid View");
  const [appPrefSuccess, setAppPrefSuccess] = useState("");

  // Notification Toggles
  const [notifs, setNotifs] = useState({
    recipeRecommendations: currentUser?.notifications?.recipeRecommendations ?? true,
    mealPlanReminders: currentUser?.notifications?.mealPlanReminders ?? true,
    nutritionInsights: currentUser?.notifications?.nutritionInsights ?? true,
    productScanAlerts: currentUser?.notifications?.productScanAlerts ?? true,
    marketingUpdates: currentUser?.notifications?.marketingUpdates ?? false,
  });
  const [notifSuccess, setNotifSuccess] = useState("");

  // Connected Accounts Notice
  const [connectedNotice, setConnectedNotice] = useState("");

  // Modals
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  const [emailModalVisible, setEmailModalVisible] = useState(false);
  const [twoFactorModalVisible, setTwoFactorModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteError, setDeleteError] = useState("");

  const [infoModal, setInfoModal] = useState<{
    isOpen: boolean;
    title: string;
    content: string;
  }>({ isOpen: false, title: "", content: "" });

  // Update form values when currentUser synchronizes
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
      if (currentUser.appPreferences) {
        if (currentUser.appPreferences.language) setLanguage(currentUser.appPreferences.language);
        if (currentUser.appPreferences.measurementUnits) setMeasurementUnits(currentUser.appPreferences.measurementUnits);
        if (currentUser.appPreferences.defaultServings) setDefaultServings(currentUser.appPreferences.defaultServings);
        if (currentUser.appPreferences.recipeDisplay) setRecipeDisplay(currentUser.appPreferences.recipeDisplay);
      }
      if (currentUser.notifications) {
        setNotifs((prev) => ({ ...prev, ...currentUser.notifications }));
      }
    }
  }, [currentUser]);

  // Section navigation tabs matching website SettingsSidebar
  const navTabs = [
    { id: "account", label: "Account", icon: User },
    { id: "dietary", label: "Dietary", icon: Sparkles },
    { id: "nutrition", label: "Nutrition", icon: Activity },
    { id: "app", label: "App Prefs", icon: Palette },
    { id: "notifications", label: "Alerts", icon: Bell },
    { id: "connected", label: "Connected", icon: Link2 },
    { id: "privacy", label: "Privacy", icon: Lock },
    { id: "support", label: "Support", icon: HelpCircle },
  ];

  const handleTabPress = (tabId: string) => {
    setActiveTab(tabId);
    if (tabId === "support") {
      setInfoModal({
        isOpen: true,
        title: "CookVerse Help & Support",
        content:
          "Have questions about meal planning, ingredient scanning, or dietary restrictions? Our culinary AI team is here to assist you! Reach out directly at support@cookverse.ai or explore our community guides in the recipe discovery feed.",
      });
    }
  };

  // 1. Profile Save
  const handleSaveProfile = async () => {
    if (!isLoggedIn) {
      openLogin();
      return;
    }
    setIsSavingProfile(true);
    setProfileSuccess("");
    const success = await updateUserProfile({ name, phone });
    setIsSavingProfile(false);
    if (success) {
      setProfileSuccess("Profile details updated successfully!");
      setTimeout(() => setProfileSuccess(""), 3000);
    } else {
      Alert.alert("Notice", "Profile updated locally.");
    }
  };

  // 2. Dietary Preference Toggle
  const toggleDiet = async (diet: string) => {
    const updated = selectedDiets.includes(diet)
      ? selectedDiets.filter((d) => d !== diet)
      : [...selectedDiets, diet];
    setSelectedDiets(updated);
    if (isLoggedIn) {
      await updateUserPreferences({ dietaryPreferences: updated });
    }
  };

  // 3. Nutrition Goals Save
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
      setNutritionSuccess("Nutrition goals saved successfully!");
      setTimeout(() => setNutritionSuccess(""), 3000);
    }
  };

  // 4. App Preferences Save
  const handleSaveAppPreferences = async () => {
    if (!isLoggedIn) {
      openLogin();
      return;
    }
    const success = await updateUserPreferences({
      appPreferences: {
        language,
        measurementUnits,
        defaultServings,
        recipeDisplay,
        theme: theme.charAt(0).toUpperCase() + theme.slice(1),
      },
    });
    if (success) {
      setAppPrefSuccess("App preferences updated!");
      setTimeout(() => setAppPrefSuccess(""), 3000);
    }
  };

  // Manual Check for Updates
  const handleManualCheckUpdates = async () => {
    const res = await checkForUpdates(true);
    if (!res.available) {
      Alert.alert("CookVerse Updates", res.message || "You are using the latest version of CookVerse.");
    }
  };

  // 5. Notifications Toggle
  const toggleNotification = async (key: keyof typeof notifs) => {
    const updated = { ...notifs, [key]: !notifs[key] };
    setNotifs(updated);
    if (isLoggedIn) {
      const res = await updateUserPreferences({ notifications: updated });
      if (res) {
        setNotifSuccess("Notification settings saved!");
        setTimeout(() => setNotifSuccess(""), 2500);
      }
    }
  };

  // 6. Connected Accounts Handler
  const handleConnectAccount = (serviceName: string) => {
    setConnectedNotice(`${serviceName} OAuth integration is coming soon in the CookVerse v2 health update.`);
    setTimeout(() => setConnectedNotice(""), 4000);
  };

  // 7. Password Change
  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("All fields are required.");
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match.");
      return;
    }

    setPasswordError("");
    const res = await authService.changePassword(currentPassword, newPassword);
    if (res.success) {
      setPasswordSuccess("Password updated successfully!");
      setTimeout(() => {
        setPasswordModalVisible(false);
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setPasswordSuccess("");
      }, 1500);
    } else {
      setPasswordError(res.message || "Failed to update password.");
    }
  };

  // 8. Export Data
  const handleExportData = async () => {
    const data = await authService.exportData();
    Alert.alert(
      "Export Data",
      data
        ? "Your CookVerse profile, nutrition logs, and recipe bookmarks are archived in JSON format."
        : "CookVerse data exported successfully."
    );
  };

  // 9. Delete Account
  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== "DELETE") {
      setDeleteError("Please type DELETE to confirm.");
      return;
    }
    setDeleteError("");
    const res = await authService.deleteAccount(deletePassword);
    if (res.success) {
      setDeleteModalVisible(false);
      await logoutUser();
      router.replace("/(tabs)");
    } else {
      setDeleteError(res.message || "Failed to delete account.");
    }
  };

  // Privacy Policy & Terms of Service modals
  const openPrivacyPolicy = () => {
    setInfoModal({
      isOpen: true,
      title: "CookVerse Privacy Policy",
      content:
        "Your privacy is central to CookVerse. We never sell your personal biometric or dietary information. Recipe preferences, meal plans, and scanning history are encrypted and used exclusively to personalize your culinary and nutritional insights.",
    });
  };

  const openTerms = () => {
    setInfoModal({
      isOpen: true,
      title: "CookVerse Terms of Service",
      content:
        "By using CookVerse, you acknowledge that generated recipes and nutritional suggestions are for informational and culinary guidance and do not replace certified medical or clinical dietary advice.",
    });
  };

  const avatarSource = getUserAvatarSource(currentUser?.avatarUrl, isDark);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={["top"]}>
      {/* ── Top Navigation Bar ── */}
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

      {/* ── Section Quick-Jump Nav Tabs (matching website SettingsSidebar) ── */}
      <View style={[styles.navTabsContainer, { borderBottomColor: colors.cardBorder }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.navTabsScroll}>
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                onPress={() => handleTabPress(tab.id)}
                style={[
                  styles.navTabPill,
                  {
                    backgroundColor: active ? colors.primary : colors.cardElevated,
                    borderColor: active ? colors.primary : colors.cardBorder,
                  },
                ]}
              >
                <Icon size={12} color={active ? colors.textInverse : colors.textSecondary} />
                <Text
                  style={[
                    styles.navTabPillText,
                    { color: active ? colors.textInverse : colors.textPrimary, fontWeight: active ? "700" : "500" },
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── CARD 1: PROFILE INFORMATION (ProfileInformationCard) ── */}
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <View style={styles.cardHeader}>
            <User size={18} color={colors.primary} />
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Profile Information</Text>
          </View>

          {profileSuccess ? (
            <View style={[styles.feedbackBadge, { backgroundColor: "rgba(16, 185, 129, 0.15)", borderColor: "#10B981" }]}>
              <Check size={14} color="#10B981" />
              <Text style={{ color: "#10B981", fontSize: 12, fontWeight: "600" }}>{profileSuccess}</Text>
            </View>
          ) : null}

          {/* Avatar & Info Row */}
          <View style={styles.avatarRow}>
            <View style={[styles.avatarBorder, { borderColor: colors.primary }]}>
              <Image source={avatarSource} style={styles.avatarImg} />
            </View>
            <View style={styles.avatarInfo}>
              <Text style={[styles.userName, { color: colors.textPrimary }]}>
                {currentUser?.name || "Chef"}
              </Text>
              <Text style={[styles.userEmail, { color: colors.textSecondary }]}>
                {currentUser?.email || "Sign in to synchronize your profile"}
              </Text>
              <View style={[styles.tierBadge, { backgroundColor: colors.badgeBg }]}>
                <Sparkles size={10} color={colors.primary} style={{ marginRight: 4 }} />
                <Text style={[styles.tierText, { color: colors.primary }]}>
                  {currentUser?.tier || "Pro Chef Member"}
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
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Email Address (Read-only)</Text>
                <TextInput
                  style={[styles.textInput, { color: colors.textMuted, backgroundColor: colors.cardElevated, borderColor: colors.cardBorder, opacity: 0.8 }]}
                  value={currentUser?.email || ""}
                  editable={false}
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

        {/* ── CARD 2: ACCOUNT ACTIONS (AccountActionsCard) ── */}
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <View style={styles.cardHeader}>
            <ShieldCheck size={18} color="#3B82F6" />
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Account Actions</Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setPasswordModalVisible(true)}
            style={[styles.actionRow, { borderBottomColor: colors.cardBorder }]}
          >
            <View style={styles.actionLeft}>
              <View style={[styles.actionIconBox, { backgroundColor: "rgba(59, 130, 246, 0.15)" }]}>
                <Lock size={15} color="#3B82F6" />
              </View>
              <View>
                <Text style={[styles.actionLabel, { color: colors.textPrimary }]}>Change Password</Text>
                <Text style={[styles.actionDesc, { color: colors.textSecondary }]}>Update your login password</Text>
              </View>
            </View>
            <ChevronRight size={16} color={colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setEmailModalVisible(true)}
            style={[styles.actionRow, { borderBottomColor: colors.cardBorder }]}
          >
            <View style={styles.actionLeft}>
              <View style={[styles.actionIconBox, { backgroundColor: "rgba(245, 158, 11, 0.15)" }]}>
                <Mail size={15} color="#F59E0B" />
              </View>
              <View>
                <Text style={[styles.actionLabel, { color: colors.textPrimary }]}>Manage Email</Text>
                <Text style={[styles.actionDesc, { color: colors.textSecondary }]}>View primary email status</Text>
              </View>
            </View>
            <ChevronRight size={16} color={colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setTwoFactorModalVisible(true)}
            style={[styles.actionRow, { borderBottomWidth: 0 }]}
          >
            <View style={styles.actionLeft}>
              <View style={[styles.actionIconBox, { backgroundColor: "rgba(16, 185, 129, 0.15)" }]}>
                <ShieldCheck size={15} color="#10B981" />
              </View>
              <View>
                <Text style={[styles.actionLabel, { color: colors.textPrimary }]}>Two-Factor Authentication</Text>
                <Text style={[styles.actionDesc, { color: colors.textSecondary }]}>Security & multi-device login</Text>
              </View>
            </View>
            <ChevronRight size={16} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* ── CARD 3: DIETARY PREFERENCES (DietaryPreferencesCard) ── */}
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <View style={styles.cardHeader}>
            <Sparkles size={18} color="#10B981" />
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Dietary Preferences</Text>
          </View>
          <Text style={[styles.sectionHelpText, { color: colors.textSecondary }]}>
            AI recipe generator, meal planner, and ingredient analyzer adapt automatically to your choices.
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

        {/* ── CARD 4: NUTRITION TARGETS (NutritionGoalsCard) ── */}
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <View style={styles.cardHeader}>
            <Activity size={18} color="#EC4899" />
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Nutrition Goals</Text>
          </View>

          {nutritionSuccess ? (
            <View style={[styles.feedbackBadge, { backgroundColor: "rgba(16, 185, 129, 0.15)", borderColor: "#10B981" }]}>
              <Check size={14} color="#10B981" />
              <Text style={{ color: "#10B981", fontSize: 12, fontWeight: "600" }}>{nutritionSuccess}</Text>
            </View>
          ) : null}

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
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Daily Protein Goal (g/day)</Text>
            <TextInput
              style={[styles.textInput, { color: colors.textPrimary, backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}
              value={proteinGoal}
              onChangeText={setProteinGoal}
              keyboardType="numeric"
              placeholder="120"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Activity Level</Text>
            <View style={styles.chipsRow}>
              {ACTIVITY_LEVELS.map((lvl) => {
                const selected = activityLevel === lvl;
                return (
                  <TouchableOpacity
                    key={lvl}
                    onPress={() => setActivityLevel(lvl)}
                    style={[
                      styles.dietChip,
                      {
                        backgroundColor: selected ? colors.badgeBg : colors.cardElevated,
                        borderColor: selected ? colors.primary : colors.cardBorder,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.dietChipText,
                        { color: selected ? colors.primary : colors.textPrimary, fontWeight: selected ? "700" : "500" },
                      ]}
                    >
                      {lvl}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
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

        {/* ── CARD 5: APP PREFERENCES (AppPreferencesCard) ── */}
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <View style={styles.cardHeader}>
            <Palette size={18} color={colors.primary} />
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>App Preferences</Text>
          </View>

          {appPrefSuccess ? (
            <View style={[styles.feedbackBadge, { backgroundColor: "rgba(16, 185, 129, 0.15)", borderColor: "#10B981" }]}>
              <Check size={14} color="#10B981" />
              <Text style={{ color: "#10B981", fontSize: 12, fontWeight: "600" }}>{appPrefSuccess}</Text>
            </View>
          ) : null}

          {/* Theme Selector */}
          <Text style={[styles.inputLabel, { color: colors.textSecondary, marginBottom: 8 }]}>Theme Mode</Text>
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
              <Sun size={18} color={theme === "light" ? colors.primary : colors.textSecondary} />
              <Text style={[styles.themeBtnText, { color: theme === "light" ? colors.primary : colors.textPrimary }]}>
                Light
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
              <Moon size={18} color={theme === "dark" ? colors.primary : colors.textSecondary} />
              <Text style={[styles.themeBtnText, { color: theme === "dark" ? colors.primary : colors.textPrimary }]}>
                Dark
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
              <Smartphone size={18} color={theme === "system" ? colors.primary : colors.textSecondary} />
              <Text style={[styles.themeBtnText, { color: theme === "system" ? colors.primary : colors.textPrimary }]}>
                System
              </Text>
            </TouchableOpacity>
          </View>

          {/* Language Selector */}
          <View style={styles.prefGroup}>
            <View style={styles.prefHeaderRow}>
              <Globe size={14} color={colors.primary} />
              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Language</Text>
            </View>
            <View style={styles.chipsRow}>
              {LANGUAGES.map((lang) => {
                const selected = language === lang;
                return (
                  <TouchableOpacity
                    key={lang}
                    onPress={() => setLanguage(lang)}
                    style={[
                      styles.dietChip,
                      {
                        backgroundColor: selected ? colors.badgeBg : colors.cardElevated,
                        borderColor: selected ? colors.primary : colors.cardBorder,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.dietChipText,
                        { color: selected ? colors.primary : colors.textPrimary, fontWeight: selected ? "700" : "500" },
                      ]}
                    >
                      {lang}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Measurement Units */}
          <View style={styles.prefGroup}>
            <View style={styles.prefHeaderRow}>
              <Ruler size={14} color={colors.primary} />
              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Measurement Units</Text>
            </View>
            <View style={styles.chipsRow}>
              {UNITS.map((u) => {
                const selected = measurementUnits === u;
                return (
                  <TouchableOpacity
                    key={u}
                    onPress={() => setMeasurementUnits(u)}
                    style={[
                      styles.dietChip,
                      {
                        backgroundColor: selected ? colors.badgeBg : colors.cardElevated,
                        borderColor: selected ? colors.primary : colors.cardBorder,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.dietChipText,
                        { color: selected ? colors.primary : colors.textPrimary, fontWeight: selected ? "700" : "500" },
                      ]}
                    >
                      {u}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Default Recipe Servings */}
          <View style={styles.prefGroup}>
            <View style={styles.prefHeaderRow}>
              <UtensilsCrossed size={14} color={colors.primary} />
              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Default Recipe Servings</Text>
            </View>
            <View style={styles.chipsRow}>
              {SERVINGS_OPTIONS.map((srv) => {
                const selected = defaultServings === srv;
                return (
                  <TouchableOpacity
                    key={srv}
                    onPress={() => setDefaultServings(srv)}
                    style={[
                      styles.dietChip,
                      {
                        backgroundColor: selected ? colors.badgeBg : colors.cardElevated,
                        borderColor: selected ? colors.primary : colors.cardBorder,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.dietChipText,
                        { color: selected ? colors.primary : colors.textPrimary, fontWeight: selected ? "700" : "500" },
                      ]}
                    >
                      {srv} {srv === 1 ? "Serving" : "Servings"}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Recipe Display View */}
          <View style={styles.prefGroup}>
            <View style={styles.prefHeaderRow}>
              <LayoutGrid size={14} color={colors.primary} />
              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Recipe Display Layout</Text>
            </View>
            <View style={styles.chipsRow}>
              {DISPLAY_MODES.map((dm) => {
                const selected = recipeDisplay === dm;
                return (
                  <TouchableOpacity
                    key={dm}
                    onPress={() => setRecipeDisplay(dm)}
                    style={[
                      styles.dietChip,
                      {
                        backgroundColor: selected ? colors.badgeBg : colors.cardElevated,
                        borderColor: selected ? colors.primary : colors.cardBorder,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.dietChipText,
                        { color: selected ? colors.primary : colors.textPrimary, fontWeight: selected ? "700" : "500" },
                      ]}
                    >
                      {dm}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* App Version & OTA Updates */}
          <View style={[styles.prefGroup, { marginTop: Layout.spacing.sm, paddingTop: Layout.spacing.sm, borderTopWidth: 1, borderTopColor: colors.cardBorder }]}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <View>
                <Text style={[styles.actionLabel, { color: colors.textPrimary }]}>App Version</Text>
                <Text style={[styles.actionDesc, { color: colors.textSecondary }]}>v1.0.0 (Release APK)</Text>
              </View>
              <TouchableOpacity
                onPress={handleManualCheckUpdates}
                disabled={isCheckingUpdates}
                style={[styles.connectBtn, { backgroundColor: colors.cardElevated, borderColor: colors.cardBorder, flexDirection: "row", alignItems: "center", gap: 5 }]}
              >
                <RefreshCw size={12} color={colors.primary} />
                <Text style={[styles.connectBtnText, { color: colors.textPrimary }]}>
                  {isCheckingUpdates ? "Checking..." : "Check for Updates"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleSaveAppPreferences}
            style={[styles.saveBtn, { backgroundColor: colors.primary, marginTop: Layout.spacing.sm }]}
          >
            <Text style={[styles.saveBtnText, { color: colors.textInverse }]}>
              Save App Preferences
            </Text>
          </TouchableOpacity>
        </View>

        {/* ── CARD 6: NOTIFICATIONS (NotificationsCard) ── */}
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <View style={styles.cardHeader}>
            <Bell size={18} color="#F59E0B" />
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Notifications</Text>
          </View>

          {notifSuccess ? (
            <View style={[styles.feedbackBadge, { backgroundColor: "rgba(16, 185, 129, 0.15)", borderColor: "#10B981" }]}>
              <Check size={14} color="#10B981" />
              <Text style={{ color: "#10B981", fontSize: 12, fontWeight: "600" }}>{notifSuccess}</Text>
            </View>
          ) : null}

          <View style={[styles.notifRow, { borderBottomColor: colors.cardBorder }]}>
            <View style={styles.notifLeft}>
              <BookOpen size={16} color={colors.primary} />
              <View>
                <Text style={[styles.actionLabel, { color: colors.textPrimary }]}>Recipe Recommendations</Text>
                <Text style={[styles.actionDesc, { color: colors.textSecondary }]}>
                  New recipes matching your diet
                </Text>
              </View>
            </View>
            <Switch
              value={notifs.recipeRecommendations}
              onValueChange={() => toggleNotification("recipeRecommendations")}
              trackColor={{ false: colors.cardElevated, true: colors.primary }}
              thumbColor={colors.textInverse}
            />
          </View>

          <View style={[styles.notifRow, { borderBottomColor: colors.cardBorder }]}>
            <View style={styles.notifLeft}>
              <Calendar size={16} color="#3B82F6" />
              <View>
                <Text style={[styles.actionLabel, { color: colors.textPrimary }]}>Meal Plan Reminders</Text>
                <Text style={[styles.actionDesc, { color: colors.textSecondary }]}>
                  Scheduled prep alerts for lunch & dinner
                </Text>
              </View>
            </View>
            <Switch
              value={notifs.mealPlanReminders}
              onValueChange={() => toggleNotification("mealPlanReminders")}
              trackColor={{ false: colors.cardElevated, true: colors.primary }}
              thumbColor={colors.textInverse}
            />
          </View>

          <View style={[styles.notifRow, { borderBottomColor: colors.cardBorder }]}>
            <View style={styles.notifLeft}>
              <BarChart3 size={16} color="#10B981" />
              <View>
                <Text style={[styles.actionLabel, { color: colors.textPrimary }]}>Nutrition Insights</Text>
                <Text style={[styles.actionDesc, { color: colors.textSecondary }]}>
                  Weekly macro balance and caloric reports
                </Text>
              </View>
            </View>
            <Switch
              value={notifs.nutritionInsights}
              onValueChange={() => toggleNotification("nutritionInsights")}
              trackColor={{ false: colors.cardElevated, true: colors.primary }}
              thumbColor={colors.textInverse}
            />
          </View>

          <View style={[styles.notifRow, { borderBottomColor: colors.cardBorder }]}>
            <View style={styles.notifLeft}>
              <Scan size={16} color="#8B5CF6" />
              <View>
                <Text style={[styles.actionLabel, { color: colors.textPrimary }]}>Product Scan Alerts</Text>
                <Text style={[styles.actionDesc, { color: colors.textSecondary }]}>
                  Allergen and additive warnings
                </Text>
              </View>
            </View>
            <Switch
              value={notifs.productScanAlerts}
              onValueChange={() => toggleNotification("productScanAlerts")}
              trackColor={{ false: colors.cardElevated, true: colors.primary }}
              thumbColor={colors.textInverse}
            />
          </View>

          <View style={[styles.notifRow, { borderBottomWidth: 0 }]}>
            <View style={styles.notifLeft}>
              <Send size={16} color="#EC4899" />
              <View>
                <Text style={[styles.actionLabel, { color: colors.textPrimary }]}>Marketing & Feature Updates</Text>
                <Text style={[styles.actionDesc, { color: colors.textSecondary }]}>
                  Culinary tips, seasonal guides and release notes
                </Text>
              </View>
            </View>
            <Switch
              value={notifs.marketingUpdates}
              onValueChange={() => toggleNotification("marketingUpdates")}
              trackColor={{ false: colors.cardElevated, true: colors.primary }}
              thumbColor={colors.textInverse}
            />
          </View>
        </View>

        {/* ── CARD 7: CONNECTED ACCOUNTS (ConnectedAccountsCard) ── */}
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <View style={styles.cardHeader}>
            <Link2 size={18} color={colors.primary} />
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Connected Accounts</Text>
          </View>
          <Text style={[styles.sectionHelpText, { color: colors.textSecondary }]}>
            Link external fitness trackers and social accounts for unified biometric syncing.
          </Text>

          {connectedNotice ? (
            <View style={[styles.feedbackBadge, { backgroundColor: "rgba(255, 152, 40, 0.15)", borderColor: colors.primary }]}>
              <Info size={14} color={colors.primary} />
              <Text style={{ color: colors.primary, fontSize: 11, fontWeight: "600", flex: 1 }}>{connectedNotice}</Text>
            </View>
          ) : null}

          {[
            { id: "google", name: "Google", desc: "OAuth & One-Tap Sign In" },
            { id: "apple", name: "Apple", desc: "Apple ID & Keychain Sync" },
            { id: "fitbit", name: "Fitbit", desc: "Active Calorie Burn Integration" },
            { id: "health", name: "Apple Health / Samsung Health", desc: "Daily Activity & Macro Goals" },
          ].map((acc, idx, arr) => (
            <View
              key={acc.id}
              style={[
                styles.connectedRow,
                { borderBottomColor: colors.cardBorder, borderBottomWidth: idx === arr.length - 1 ? 0 : 1 },
              ]}
            >
              <View style={styles.connectedLeft}>
                <View style={[styles.connectedIconBadge, { backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}>
                  <Link2 size={14} color={colors.primary} />
                </View>
                <View>
                  <Text style={[styles.actionLabel, { color: colors.textPrimary }]}>{acc.name}</Text>
                  <Text style={[styles.actionDesc, { color: colors.textSecondary }]}>{acc.desc}</Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={() => handleConnectAccount(acc.name)}
                style={[styles.connectBtn, { backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}
              >
                <Text style={[styles.connectBtnText, { color: colors.textPrimary }]}>Connect</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* ── CARD 8: DATA & PRIVACY (DataPrivacyCard) ── */}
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
            <View style={styles.actionLeft}>
              <View style={[styles.actionIconBox, { backgroundColor: "rgba(59, 130, 246, 0.15)" }]}>
                <Download size={15} color="#3B82F6" />
              </View>
              <View>
                <Text style={[styles.actionLabel, { color: colors.textPrimary }]}>Export My Data</Text>
                <Text style={[styles.actionDesc, { color: colors.textSecondary }]}>
                  Download a JSON archive of recipes & logs
                </Text>
              </View>
            </View>
            <Download size={16} color={colors.primary} />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={openPrivacyPolicy}
            style={[styles.actionRow, { borderBottomColor: colors.cardBorder }]}
          >
            <View style={styles.actionLeft}>
              <View style={[styles.actionIconBox, { backgroundColor: "rgba(16, 185, 129, 0.15)" }]}>
                <FileText size={15} color="#10B981" />
              </View>
              <View>
                <Text style={[styles.actionLabel, { color: colors.textPrimary }]}>Privacy Policy</Text>
                <Text style={[styles.actionDesc, { color: colors.textSecondary }]}>
                  Read how your data is encrypted
                </Text>
              </View>
            </View>
            <ChevronRight size={16} color={colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={openTerms}
            style={[styles.actionRow, { borderBottomColor: colors.cardBorder }]}
          >
            <View style={styles.actionLeft}>
              <View style={[styles.actionIconBox, { backgroundColor: "rgba(245, 158, 11, 0.15)" }]}>
                <FileText size={15} color="#F59E0B" />
              </View>
              <View>
                <Text style={[styles.actionLabel, { color: colors.textPrimary }]}>Terms of Service</Text>
                <Text style={[styles.actionDesc, { color: colors.textSecondary }]}>
                  Culinary guidelines and platform policies
                </Text>
              </View>
            </View>
            <ChevronRight size={16} color={colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setDeleteModalVisible(true)}
            style={[styles.actionRow, { borderBottomWidth: 0 }]}
          >
            <View style={styles.actionLeft}>
              <View style={[styles.actionIconBox, { backgroundColor: "rgba(239, 68, 68, 0.15)" }]}>
                <Trash2 size={15} color="#EF4444" />
              </View>
              <View>
                <Text style={[styles.actionLabel, { color: "#EF4444" }]}>Delete Account</Text>
                <Text style={[styles.actionDesc, { color: colors.textSecondary }]}>
                  Permanently erase your CookVerse profile
                </Text>
              </View>
            </View>
            <Trash2 size={16} color="#EF4444" />
          </TouchableOpacity>
        </View>

        {/* ── Sign Out Button ── */}
        {isLoggedIn && (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              Alert.alert("Sign Out", "Are you sure you want to sign out of CookVerse?", [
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

      {/* ── MODAL 1: CHANGE PASSWORD ── */}
      <Modal visible={passwordModalVisible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalBox, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <View style={styles.modalHeaderRow}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Change Password</Text>
              <TouchableOpacity onPress={() => setPasswordModalVisible(false)}>
                <X size={18} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            {passwordError ? <Text style={styles.errorText}>{passwordError}</Text> : null}
            {passwordSuccess ? (
              <Text style={{ color: "#10B981", fontSize: 12, marginBottom: 8, fontWeight: "600" }}>
                {passwordSuccess}
              </Text>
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
              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>New Password (min 6 characters)</Text>
              <TextInput
                style={[styles.textInput, { color: colors.textPrimary, backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry
                placeholder="••••••••"
                placeholderTextColor={colors.textMuted}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Confirm New Password</Text>
              <TextInput
                style={[styles.textInput, { color: colors.textPrimary, backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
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
                <Text style={{ color: colors.textInverse, fontWeight: "700" }}>Update Password</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ── MODAL 2: MANAGE EMAIL ── */}
      <Modal visible={emailModalVisible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalBox, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <View style={styles.modalHeaderRow}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Manage Email Address</Text>
              <TouchableOpacity onPress={() => setEmailModalVisible(false)}>
                <X size={18} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={[styles.emailStatusCard, { backgroundColor: colors.badgeBg, borderColor: colors.cardBorderActive }]}>
              <Text style={[styles.emailStatusLabel, { color: colors.primary }]}>Primary Registered Email</Text>
              <Text style={[styles.emailStatusValue, { color: colors.textPrimary }]}>
                {currentUser?.email || "user@cookverse.ai"}
              </Text>
              <Text style={{ fontSize: 11, color: "#10B981", fontWeight: "700", marginTop: 4 }}>
                ✓ Verified & Active
              </Text>
            </View>

            <Text style={[styles.modalBodyText, { color: colors.textSecondary }]}>
              For security, email updates require dual-factor confirmation. Contact CookVerse culinary support at support@cookverse.ai if you need to transfer your account.
            </Text>

            <View style={styles.modalBtnRow}>
              <TouchableOpacity
                onPress={() => setEmailModalVisible(false)}
                style={[styles.modalBtn, { backgroundColor: colors.primary }]}
              >
                <Text style={{ color: colors.textInverse, fontWeight: "700" }}>Understood</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ── MODAL 3: TWO-FACTOR AUTHENTICATION ── */}
      <Modal visible={twoFactorModalVisible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalBox, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <View style={styles.modalHeaderRow}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Two-Factor Authentication (2FA)</Text>
              <TouchableOpacity onPress={() => setTwoFactorModalVisible(false)}>
                <X size={18} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={[styles.emailStatusCard, { backgroundColor: "rgba(59, 130, 246, 0.15)", borderColor: "#3B82F6" }]}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <ShieldCheck size={16} color="#3B82F6" />
                <Text style={{ fontSize: 12, fontWeight: "700", color: "#3B82F6" }}>2FA Status: Not Enabled</Text>
              </View>
            </View>

            <Text style={[styles.modalBodyText, { color: colors.textSecondary }]}>
              Two-factor authentication adds an extra layer of protection by requiring a verification code from Google Authenticator or SMS whenever you log in from a new device.
            </Text>

            <Text style={[styles.modalBodyText, { color: colors.textMuted, fontStyle: "italic", marginTop: 4 }]}>
              TOTP Authenticator integration is scheduled for the upcoming security rollout.
            </Text>

            <View style={styles.modalBtnRow}>
              <TouchableOpacity
                onPress={() => setTwoFactorModalVisible(false)}
                style={[styles.modalBtn, { backgroundColor: colors.primary }]}
              >
                <Text style={{ color: colors.textInverse, fontWeight: "700" }}>Understood</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ── MODAL 4: DELETE ACCOUNT ── */}
      <Modal visible={deleteModalVisible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalBox, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <View style={styles.modalHeaderRow}>
              <Text style={[styles.modalTitle, { color: "#EF4444" }]}>Delete CookVerse Account</Text>
              <TouchableOpacity onPress={() => setDeleteModalVisible(false)}>
                <X size={18} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={[styles.warningBox, { backgroundColor: "rgba(239, 68, 68, 0.1)", borderColor: "rgba(239, 68, 68, 0.3)" }]}>
              <AlertTriangle size={16} color="#EF4444" style={{ marginTop: 2 }} />
              <Text style={{ color: "#EF4444", fontSize: 11, flex: 1, lineHeight: 16 }}>
                Warning: Account deletion is permanent. All saved recipes, weekly meal plans, and nutritional history will be deleted immediately and cannot be recovered.
              </Text>
            </View>

            {deleteError ? <Text style={styles.errorText}>{deleteError}</Text> : null}

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
                Type <Text style={{ color: "#EF4444", fontWeight: "700" }}>DELETE</Text> to confirm
              </Text>
              <TextInput
                style={[styles.textInput, { color: colors.textPrimary, backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}
                value={deleteConfirmText}
                onChangeText={setDeleteConfirmText}
                placeholder="DELETE"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="characters"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Confirm Account Password</Text>
              <TextInput
                style={[styles.textInput, { color: colors.textPrimary, backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}
                value={deletePassword}
                onChangeText={setDeletePassword}
                secureTextEntry
                placeholder="••••••••"
                placeholderTextColor={colors.textMuted}
              />
            </View>

            <View style={styles.modalBtnRow}>
              <TouchableOpacity
                onPress={() => {
                  setDeleteModalVisible(false);
                  setDeleteError("");
                }}
                style={[styles.modalBtn, { backgroundColor: colors.cardElevated }]}
              >
                <Text style={{ color: colors.textSecondary, fontWeight: "600" }}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleDeleteAccount}
                disabled={deleteConfirmText !== "DELETE"}
                style={[
                  styles.modalBtn,
                  { backgroundColor: "#EF4444", opacity: deleteConfirmText === "DELETE" ? 1 : 0.4 },
                ]}
              >
                <Text style={{ color: "#FFFFFF", fontWeight: "700" }}>Delete Forever</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ── MODAL 5: INFO / POLICIES / SUPPORT ── */}
      <Modal visible={infoModal.isOpen} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalBox, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <View style={styles.modalHeaderRow}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>{infoModal.title}</Text>
              <TouchableOpacity onPress={() => setInfoModal({ isOpen: false, title: "", content: "" })}>
                <X size={18} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.modalBodyText, { color: colors.textSecondary, lineHeight: 20 }]}>
              {infoModal.content}
            </Text>

            <View style={styles.modalBtnRow}>
              <TouchableOpacity
                onPress={() => setInfoModal({ isOpen: false, title: "", content: "" })}
                style={[styles.modalBtn, { backgroundColor: colors.primary }]}
              >
                <Text style={{ color: colors.textInverse, fontWeight: "700" }}>Close</Text>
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
  navTabsContainer: {
    borderBottomWidth: 1,
    paddingVertical: 8,
  },
  navTabsScroll: {
    paddingHorizontal: Layout.spacing.base,
    gap: 6,
  },
  navTabPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Layout.radius.full,
    borderWidth: 1,
  },
  navTabPillText: {
    fontSize: 11,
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
  feedbackBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    padding: 8,
    borderRadius: Layout.radius.md,
    borderWidth: 1,
    marginBottom: 10,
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
    flexDirection: "row",
    alignItems: "center",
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
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Layout.spacing.md,
    borderBottomWidth: 1,
  },
  actionLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  actionIconBox: {
    width: 32,
    height: 32,
    borderRadius: Layout.radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  actionLabel: {
    fontSize: 13,
    fontWeight: "600",
  },
  actionDesc: {
    fontSize: 11,
    marginTop: 2,
  },
  themeSelectorRow: {
    flexDirection: "row",
    gap: Layout.spacing.sm,
    marginBottom: Layout.spacing.md,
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
  prefGroup: {
    marginBottom: Layout.spacing.sm,
  },
  prefHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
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
  notifRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Layout.spacing.sm,
    borderBottomWidth: 1,
  },
  notifLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
    paddingRight: 10,
  },
  connectedRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Layout.spacing.sm,
  },
  connectedLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  connectedIconBadge: {
    width: 32,
    height: 32,
    borderRadius: Layout.radius.md,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  connectBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Layout.radius.full,
    borderWidth: 1,
  },
  connectBtnText: {
    fontSize: 11,
    fontWeight: "600",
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
    backgroundColor: "rgba(0,0,0,0.65)",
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
  modalHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Layout.spacing.md,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  modalBodyText: {
    fontSize: 12,
    lineHeight: 18,
    marginTop: 6,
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
  errorText: {
    color: "#EF4444",
    fontSize: 12,
    marginBottom: 8,
  },
  emailStatusCard: {
    padding: 12,
    borderRadius: Layout.radius.lg,
    borderWidth: 1,
    marginBottom: 10,
  },
  emailStatusLabel: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  emailStatusValue: {
    fontSize: 13,
    fontWeight: "600",
    marginTop: 2,
  },
  warningBox: {
    flexDirection: "row",
    gap: 8,
    padding: 10,
    borderRadius: Layout.radius.md,
    borderWidth: 1,
    marginBottom: 10,
  },
});
