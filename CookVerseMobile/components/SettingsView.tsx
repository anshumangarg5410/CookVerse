import React, { useState } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import Constants from "expo-constants";
import {
  Sun,
  User,
  Bell,
  Shield,
  HelpCircle,
  Info,
  Droplet,
  Globe,
  Leaf,
  Target,
  Crown,
  Calendar,
  Megaphone,
  Database,
  FileText,
  Mail,
  Star,
  Layers,
  Heart,
  ShieldAlert,
  Sparkles,
} from "lucide-react-native";

import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";

import {
  SettingsHeader,
  SettingsProfileCard,
  SettingsSection,
  SettingsRow,
  ThemeSelector,
  NotificationPreferenceRow,
  SettingsLogoutButton,
  SettingsModals,
  ModalType,
  IngredientExclusionsModal,
} from "./settings";

const IMG_DECOR_LEAVES = require("../assets/images/settings/settings-decorative-leaves.png");

interface SettingsViewProps {
  showBackButton?: boolean;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  showBackButton = false,
}) => {
  const router = useRouter();
  const { colors, isDark, accentColor } = useTheme();
  const { currentUser, updateUserPreferences } = useAuth();

  const [activeModal, setActiveModal] = useState<ModalType>("none");
  const [isExclusionsModalVisible, setIsExclusionsModalVisible] = useState(false);

  // Notification switches
  const [recipeRecs, setRecipeRecs] = useState(
    currentUser?.notifications?.recipeRecommendations ?? true
  );
  const [mealReminders, setMealReminders] = useState(
    currentUser?.notifications?.mealPlanReminders ?? true
  );
  const [newUpdates, setNewUpdates] = useState(
    currentUser?.notifications?.marketingUpdates ?? true
  );

  const handleToggleRecipeRecs = async (val: boolean) => {
    setRecipeRecs(val);
    await updateUserPreferences({
      notifications: {
        recipeRecommendations: val,
        mealPlanReminders: mealReminders,
        marketingUpdates: newUpdates,
      },
    });
  };

  const handleToggleMealReminders = async (val: boolean) => {
    setMealReminders(val);
    await updateUserPreferences({
      notifications: {
        recipeRecommendations: recipeRecs,
        mealPlanReminders: val,
        marketingUpdates: newUpdates,
      },
    });
  };

  const handleToggleNewUpdates = async (val: boolean) => {
    setNewUpdates(val);
    await updateUserPreferences({
      notifications: {
        recipeRecommendations: recipeRecs,
        mealPlanReminders: mealReminders,
        marketingUpdates: val,
      },
    });
  };

  const appVersion = Constants.expoConfig?.version || "1.0.0";

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      <View style={styles.mainContainer}>
        {/* ── 1. HEADER ── */}
        <SettingsHeader showBackButton={showBackButton} />

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
        >
        {/* ── A. PROFILE SUMMARY CARD ── */}
        <SettingsProfileCard onPress={() => router.push("/edit-profile")} />

        {/* ── B. PROFILE & PREFERENCES ── */}
        <SettingsSection
          title="Profile & Preferences"
          subtitle="Manage your personal information and goals"
          icon={<User size={16} color={colors.primary} strokeWidth={2.4} />}
        >
          <SettingsRow
            icon={<User size={18} color={colors.primary} strokeWidth={2.4} />}
            label="Edit Profile & Preferences"
            subtitle="Manage your personal details, dietary choices and health goals."
            showDivider={true}
            onPress={() => router.push("/edit-profile")}
          />
          <SettingsRow
            icon={<ShieldAlert size={18} color="#EF4444" strokeWidth={2.4} />}
            label="AI Ingredient Exclusions"
            subtitle="Exclude sugar, palm oil, or allergens. AI flags all hidden aliases."
            showDivider={false}
            onPress={() => setIsExclusionsModalVisible(true)}
          />
        </SettingsSection>

        {/* ── C. APPEARANCE SECTION ── */}
        <SettingsSection
          title="Appearance"
          subtitle="Customize how the app looks"
          icon={<Sun size={16} color={colors.textPrimary} strokeWidth={2.4} />}
        >
          {/* Theme Selector */}
          <ThemeSelector showDivider={true} />

          {/* App Color */}
          <SettingsRow
            icon={<Droplet size={18} color={colors.primary} strokeWidth={2.4} />}
            label="App Color"
            value={accentColor.name}
            showDivider={true}
            onPress={() => setActiveModal("appColor")}
          />

          {/* Language */}
          <SettingsRow
            icon={<Globe size={18} color={isDark ? "#D7CDC1" : "#54463B"} strokeWidth={2.2} />}
            label="Language"
            value={currentUser?.appPreferences?.language || "English"}
            showDivider={false}
            onPress={() => setActiveModal("language")}
          />
        </SettingsSection>

        {/* ── D. NOTIFICATIONS SECTION ── */}
        <SettingsSection
          title="Notifications"
          subtitle="Control what you want to be notified about"
          icon={<Bell size={16} color={colors.textPrimary} strokeWidth={2.4} />}
        >
          <NotificationPreferenceRow
            icon={<Bell size={18} color={isDark ? "#D7CDC1" : "#54463B"} strokeWidth={2.2} />}
            label="Recipe Recommendations"
            subtitle="Get personalized recipe suggestions"
            value={recipeRecs}
            onValueChange={handleToggleRecipeRecs}
            showDivider={true}
          />
          <NotificationPreferenceRow
            icon={<Calendar size={18} color={isDark ? "#D7CDC1" : "#54463B"} strokeWidth={2.2} />}
            label="Meal Reminders"
            subtitle="Reminders for your planned meals"
            value={mealReminders}
            onValueChange={handleToggleMealReminders}
            showDivider={true}
          />
          <NotificationPreferenceRow
            icon={<Megaphone size={18} color={isDark ? "#D7CDC1" : "#54463B"} strokeWidth={2.2} />}
            label="New Features & Updates"
            subtitle="Stay updated with new features"
            value={newUpdates}
            onValueChange={handleToggleNewUpdates}
            showDivider={false}
          />
        </SettingsSection>

        {/* ── E. ACCOUNT & SUBSCRIPTION SECTION ── */}
        <SettingsSection
          title="Account & Subscription"
          subtitle="Manage your account and subscription"
          icon={<Crown size={16} color="#D97706" strokeWidth={2.4} />}
        >
          <SettingsRow
            icon={<Crown size={18} color="#FF7A00" strokeWidth={2.4} />}
            label="Manage Subscription"
            value="Premium"
            valueColor="#FF7A00"
            showDivider={true}
            onPress={() => setActiveModal("subscription")}
          />
          <SettingsRow
            icon={<Database size={18} color={isDark ? "#D7CDC1" : "#54463B"} strokeWidth={2.2} />}
            label="Manage My Data"
            subtitle="View or delete your data"
            showDivider={false}
            onPress={() => setActiveModal("manageData")}
          />
        </SettingsSection>

        {/* ── F. SUPPORT SECTION ── */}
        <SettingsSection
          title="Support"
          subtitle="Get help or share your feedback"
          icon={<HelpCircle size={16} color={colors.textPrimary} strokeWidth={2.4} />}
        >
          <SettingsRow
            icon={<HelpCircle size={18} color={isDark ? "#D7CDC1" : "#54463B"} strokeWidth={2.2} />}
            label="Help & FAQs"
            showDivider={true}
            onPress={() => setActiveModal("helpFaq")}
          />
          <SettingsRow
            icon={<Mail size={18} color={isDark ? "#D7CDC1" : "#54463B"} strokeWidth={2.2} />}
            label="Contact Support"
            showDivider={true}
            onPress={() => setActiveModal("contactSupport")}
          />
          <SettingsRow
            icon={<Star size={18} color={isDark ? "#D7CDC1" : "#54463B"} strokeWidth={2.2} />}
            label="Rate CookVerse"
            showDivider={false}
            onPress={() => setActiveModal("rateApp")}
          />
        </SettingsSection>

        {/* ── G. LEGAL & ABOUT SECTION ── */}
        <SettingsSection
          title="Legal & About"
          subtitle="App information and legal details"
          icon={<Shield size={16} color={colors.textPrimary} strokeWidth={2.4} />}
        >
          <SettingsRow
            icon={<FileText size={18} color={isDark ? "#D7CDC1" : "#54463B"} strokeWidth={2.2} />}
            label="Privacy Policy"
            showDivider={true}
            onPress={() => setActiveModal("privacyPolicy")}
          />
          <SettingsRow
            icon={<FileText size={18} color={isDark ? "#D7CDC1" : "#54463B"} strokeWidth={2.2} />}
            label="Terms of Service"
            showDivider={true}
            onPress={() => setActiveModal("terms")}
          />
          <SettingsRow
            icon={<Layers size={18} color={isDark ? "#D7CDC1" : "#54463B"} strokeWidth={2.2} />}
            label="App Version"
            value={appVersion}
            showChevron={true}
            showDivider={true}
          />
          <SettingsRow
            icon={<Heart size={18} color={isDark ? "#D7CDC1" : "#54463B"} strokeWidth={2.2} />}
            label="Credits"
            showDivider={false}
            onPress={() => setActiveModal("credits")}
          />
        </SettingsSection>

        {/* ── H. LOG OUT / RESET ACCOUNT BUTTON ── */}
        <SettingsLogoutButton />

        {/* ── 10. BOTTOM DECORATIVE ARTWORK ── */}
        <View style={styles.bottomDecor}>
          <Image
            source={IMG_DECOR_LEAVES}
            style={styles.bottomLeavesImage}
            resizeMode="contain"
          />
        </View>
      </ScrollView>
      </View>

      {/* ── INTERACTIVE MODALS ── */}
      <SettingsModals
        activeModal={activeModal}
        onClose={() => setActiveModal("none")}
      />

      <IngredientExclusionsModal
        visible={isExclusionsModalVisible}
        onClose={() => setIsExclusionsModalVisible(false)}
      />
    </SafeAreaView>
  );
};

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
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 28,
  },
  bottomDecor: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 6,
    opacity: 0.8,
  },
  bottomLeavesImage: {
    width: 65,
    height: 45,
  },
});

export default SettingsView;
