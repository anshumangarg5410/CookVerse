import React, { useState } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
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
} from "./settings";

const IMG_DECOR_LEAVES = require("../assets/images/settings/settings-decorative-leaves.png");

interface SettingsViewProps {
  showBackButton?: boolean;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  showBackButton = false,
}) => {
  const { colors, isDark } = useTheme();
  const { currentUser, updateUserPreferences } = useAuth();

  const [activeModal, setActiveModal] = useState<ModalType>("none");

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
  const primaryDiet =
    currentUser?.dietaryPreferences && currentUser.dietaryPreferences.length > 0
      ? currentUser.dietaryPreferences[0]
      : "Vegetarian";

  const primaryGoal =
    currentUser?.nutritionGoals?.targetWeight || "Maintain Weight";

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      {/* ── 1. HEADER ── */}
      <SettingsHeader showBackButton={showBackButton} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* ── 2. TOP PROFILE CARD ── */}
        <SettingsProfileCard onPress={() => setActiveModal("editProfile")} />

        {/* ── 3. APPEARANCE SECTION ── */}
        <SettingsSection
          title="Appearance"
          icon={<Sun size={16} color={colors.textPrimary} strokeWidth={2.4} />}
        >
          {/* Theme Selector */}
          <ThemeSelector showDivider={true} />

          {/* App Color */}
          <SettingsRow
            icon={<Droplet size={18} color="#FF7A00" strokeWidth={2.4} />}
            label="App Color"
            value="Default Orange"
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

        {/* ── 4. ACCOUNT SECTION ── */}
        <SettingsSection
          title="Account"
          icon={<User size={16} color={colors.textPrimary} strokeWidth={2.4} />}
        >
          {/* Edit Profile */}
          <SettingsRow
            icon={<User size={18} color={isDark ? "#D7CDC1" : "#54463B"} strokeWidth={2.2} />}
            label="Edit Profile"
            showDivider={true}
            onPress={() => setActiveModal("editProfile")}
          />

          {/* Dietary Preferences */}
          <SettingsRow
            icon={<Leaf size={18} color="#16A34A" strokeWidth={2.4} />}
            label="Dietary Preferences"
            badge={{
              text: primaryDiet,
              bg: isDark ? "rgba(34, 197, 94, 0.18)" : "#EAF7ED",
              color: isDark ? "#4ADE80" : "#16A34A",
            }}
            showDivider={true}
            onPress={() => setActiveModal("dietary")}
          />

          {/* Health Goals */}
          <SettingsRow
            icon={<Target size={18} color="#FF7A00" strokeWidth={2.4} />}
            label="Health Goals"
            value={primaryGoal}
            showDivider={true}
            onPress={() => setActiveModal("healthGoals")}
          />

          {/* Manage Subscription */}
          <SettingsRow
            icon={<Crown size={18} color="#D97706" strokeWidth={2.4} />}
            label="Manage Subscription"
            value="Premium"
            valueColor="#FF7A00"
            showDivider={false}
            onPress={() => setActiveModal("subscription")}
          />
        </SettingsSection>

        {/* ── 5. NOTIFICATIONS SECTION ── */}
        <SettingsSection
          title="Notifications"
          icon={<Bell size={16} color={colors.textPrimary} strokeWidth={2.4} />}
        >
          <NotificationPreferenceRow
            icon={<Bell size={18} color={isDark ? "#D7CDC1" : "#54463B"} strokeWidth={2.2} />}
            label="Recipe Recommendations"
            value={recipeRecs}
            onValueChange={handleToggleRecipeRecs}
            showDivider={true}
          />
          <NotificationPreferenceRow
            icon={<Calendar size={18} color={isDark ? "#D7CDC1" : "#54463B"} strokeWidth={2.2} />}
            label="Meal Reminders"
            value={mealReminders}
            onValueChange={handleToggleMealReminders}
            showDivider={true}
          />
          <NotificationPreferenceRow
            icon={<Megaphone size={18} color={isDark ? "#D7CDC1" : "#54463B"} strokeWidth={2.2} />}
            label="New Features & Updates"
            value={newUpdates}
            onValueChange={handleToggleNewUpdates}
            showDivider={false}
          />
        </SettingsSection>

        {/* ── 6. DATA & PRIVACY SECTION ── */}
        <SettingsSection
          title="Data & Privacy"
          icon={<Shield size={16} color={colors.textPrimary} strokeWidth={2.4} />}
        >
          <SettingsRow
            icon={<Database size={18} color={isDark ? "#D7CDC1" : "#54463B"} strokeWidth={2.2} />}
            label="Manage My Data"
            showDivider={true}
            onPress={() => setActiveModal("manageData")}
          />
          <SettingsRow
            icon={<FileText size={18} color={isDark ? "#D7CDC1" : "#54463B"} strokeWidth={2.2} />}
            label="Privacy Policy"
            showDivider={true}
            onPress={() => setActiveModal("privacyPolicy")}
          />
          <SettingsRow
            icon={<FileText size={18} color={isDark ? "#D7CDC1" : "#54463B"} strokeWidth={2.2} />}
            label="Terms of Service"
            showDivider={false}
            onPress={() => setActiveModal("terms")}
          />
        </SettingsSection>

        {/* ── 7. SUPPORT SECTION ── */}
        <SettingsSection
          title="Support"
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

        {/* ── 8. ABOUT SECTION ── */}
        <SettingsSection
          title="About"
          icon={<Info size={16} color={colors.textPrimary} strokeWidth={2.4} />}
        >
          <SettingsRow
            icon={<Layers size={18} color={isDark ? "#D7CDC1" : "#54463B"} strokeWidth={2.2} />}
            label="App Version"
            value={appVersion}
            showChevron={false}
            showDivider={true}
          />
          <SettingsRow
            icon={<Heart size={18} color={isDark ? "#D7CDC1" : "#54463B"} strokeWidth={2.2} />}
            label="Credits"
            showDivider={false}
            onPress={() => setActiveModal("credits")}
          />
        </SettingsSection>

        {/* ── 9. LOG OUT BUTTON ── */}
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

      {/* ── INTERACTIVE MODALS ── */}
      <SettingsModals
        activeModal={activeModal}
        onClose={() => setActiveModal("none")}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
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
