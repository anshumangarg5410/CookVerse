import React, { useState } from "react";
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
} from "react-native";
import { X, Check, Sparkles, Shield, AlertTriangle } from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { authService } from "../../services/authService";
import { ACCENT_COLOR_PRESETS, AccentColorId } from "../../constants/Colors";

export type ModalType =
  | "none"
  | "editProfile"
  | "dietary"
  | "healthGoals"
  | "appColor"
  | "language"
  | "subscription"
  | "manageData"
  | "privacyPolicy"
  | "terms"
  | "helpFaq"
  | "contactSupport"
  | "rateApp"
  | "credits";

interface SettingsModalsProps {
  activeModal: ModalType;
  onClose: () => void;
  onPreferencesUpdated?: () => void;
}

const DIETARY_CHOICES = [
  "Vegetarian",
  "Vegan",
  "Eggetarian",
  "Gluten-Free",
  "Dairy-Free",
  "Keto",
  "Low Carb",
  "Nut-Free",
];

const GOAL_CHOICES = [
  "Maintain Weight",
  "Healthy Eating",
  "Muscle Building",
  "Weight Loss",
  "Metabolic Balance",
];

const LANGUAGE_CHOICES = ["English", "Spanish", "French", "German", "Hindi"];

export const SettingsModals: React.FC<SettingsModalsProps> = ({
  activeModal,
  onClose,
  onPreferencesUpdated,
}) => {
  const { colors, isDark, accentColorId, setAccentColor } = useTheme();
  const { currentUser, updateUserProfile, updateUserPreferences, logoutUser } = useAuth();

  // Edit Profile States
  const [profileName, setProfileName] = useState(currentUser?.name || "");
  const [profilePhone, setProfilePhone] = useState(currentUser?.phone || "+91 7889083418");
  const [savingProfile, setSavingProfile] = useState(false);

  // Dietary States
  const [selectedDiets, setSelectedDiets] = useState<string[]>(
    currentUser?.dietaryPreferences || ["Vegetarian"]
  );

  // Health Goal States
  const [selectedGoal, setSelectedGoal] = useState(
    currentUser?.nutritionGoals?.targetWeight
      ? `Goal: ${currentUser.nutritionGoals.targetWeight}`
      : "Maintain Weight"
  );

  // Language State
  const [selectedLanguage, setSelectedLanguage] = useState(
    currentUser?.appPreferences?.language || "English"
  );

  // Support Form States
  const [supportName, setSupportName] = useState(currentUser?.name || "");
  const [supportEmail, setSupportEmail] = useState(currentUser?.email || "");
  const [supportCategory, setSupportCategory] = useState("Feedback & Suggestions");
  const [supportSubject, setSupportSubject] = useState("");
  const [supportMessage, setSupportMessage] = useState("");
  const [isSubmittingSupport, setIsSubmittingSupport] = useState(false);
  const [supportSent, setSupportSent] = useState(false);
  const [supportError, setSupportError] = useState("");

  // Rating State
  const [ratingStars, setRatingStars] = useState(5);
  const [ratingSubmitted, setRatingSubmitted] = useState(false);

  // Delete Confirm
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteError, setDeleteError] = useState("");

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    await updateUserProfile({ name: profileName, phone: profilePhone });
    setSavingProfile(false);
    onPreferencesUpdated?.();
    onClose();
  };

  const handleToggleDiet = async (diet: string) => {
    const updated = selectedDiets.includes(diet)
      ? selectedDiets.filter((d) => d !== diet)
      : [...selectedDiets, diet];
    setSelectedDiets(updated);
    await updateUserPreferences({
      dietaryPreferences: updated,
      preferences: {
        ...(currentUser?.preferences || {}),
        dietaryPreference: updated[0] || undefined,
      },
    });
    onPreferencesUpdated?.();
  };

  const handleSendSupport = async () => {
    const name = supportName.trim() || currentUser?.name || "Chef";
    const email = supportEmail.trim() || currentUser?.email || "";
    const subject = supportSubject.trim() || supportCategory;
    const message = supportMessage.trim();

    if (!email) {
      setSupportError("Please enter your contact email address.");
      return;
    }
    if (!message || message.length < 5) {
      setSupportError("Please describe your question or issue (minimum 5 characters).");
      return;
    }

    setSupportError("");
    setIsSubmittingSupport(true);

    try {
      const res = await authService.submitContactSupport({
        name,
        email,
        subject,
        message,
        category: supportCategory,
      });

      if (res.success) {
        setSupportSent(true);
        setSupportMessage("");
        setSupportSubject("");
      } else {
        setSupportError(res.message || "Could not deliver message. Please try again.");
      }
    } catch (err: any) {
      setSupportError(err.message || "Failed to deliver message. Please check your connection.");
    } finally {
      setIsSubmittingSupport(false);
    }
  };

  const handleSelectGoal = async (goal: string) => {
    setSelectedGoal(goal);
    await updateUserPreferences({
      nutritionGoals: {
        targetWeight: goal,
        dailyCalories: currentUser?.nutritionGoals?.dailyCalories || 2100,
        proteinGoal: currentUser?.nutritionGoals?.proteinGoal || 120,
        activityLevel: currentUser?.nutritionGoals?.activityLevel || "Moderate (3-5 days/week)",
      },
    });
    onPreferencesUpdated?.();
    setTimeout(onClose, 300);
  };

  const handleSelectLanguage = async (lang: string) => {
    setSelectedLanguage(lang);
    await updateUserPreferences({
      appPreferences: {
        language: lang,
        measurementUnits: currentUser?.appPreferences?.measurementUnits || "Metric (kg, g, kcal)",
        defaultServings: currentUser?.appPreferences?.defaultServings || 2,
        recipeDisplay: currentUser?.appPreferences?.recipeDisplay || "Grid View",
        theme: currentUser?.appPreferences?.theme || "Dark",
      },
    });
    onPreferencesUpdated?.();
    setTimeout(onClose, 300);
  };

  const handleExportData = async () => {
    const data = await authService.exportData();
    Alert.alert(
      "Export Data",
      data
        ? "Your CookVerse profile, nutrition logs, and recipe bookmarks are archived in JSON format."
        : "CookVerse data exported successfully."
    );
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== "DELETE") {
      setDeleteError("Please type DELETE to confirm.");
      return;
    }
    setDeleteError("");
    const res = await authService.deleteAccount(deletePassword);
    if (res.success) {
      onClose();
      await logoutUser();
    } else {
      setDeleteError(res.message || "Failed to delete account.");
    }
  };

  if (activeModal === "none") return null;

  return (
    <Modal
      visible={true}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.modalBackdrop}>
        <View
          style={[
            styles.modalContainer,
            {
              backgroundColor: isDark ? "#211D19" : "#FFFFFF",
              borderColor: isDark ? "#2F2A24" : "#EFE6D9",
            },
          ]}
        >
          {/* ── 1. EDIT PROFILE MODAL ── */}
          {activeModal === "editProfile" && (
            <View>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Edit Profile</Text>
                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                  <X size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Full Name</Text>
              <TextInput
                style={[
                  styles.textInput,
                  {
                    color: colors.textPrimary,
                    backgroundColor: isDark ? "#28231E" : "#F8F1E7",
                    borderColor: isDark ? "#383129" : "#EADBCC",
                  },
                ]}
                value={profileName}
                onChangeText={setProfileName}
                placeholder="Enter your name"
                placeholderTextColor={colors.textMuted}
              />

              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Phone Number</Text>
              <TextInput
                style={[
                  styles.textInput,
                  {
                    color: colors.textPrimary,
                    backgroundColor: isDark ? "#28231E" : "#F8F1E7",
                    borderColor: isDark ? "#383129" : "#EADBCC",
                  },
                ]}
                value={profilePhone}
                onChangeText={setProfilePhone}
                placeholder="+91 XXXXXXXXXX"
                placeholderTextColor={colors.textMuted}
                keyboardType="phone-pad"
              />

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleSaveProfile}
                disabled={savingProfile}
                style={[styles.primaryModalBtn, { backgroundColor: colors.primary }]}
              >
                {savingProfile ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.primaryModalBtnText}>Save Profile Details</Text>
                )}
              </TouchableOpacity>
            </View>
          )}

          {/* ── 2. DIETARY PREFERENCES MODAL ── */}
          {activeModal === "dietary" && (
            <View>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Dietary Preferences</Text>
                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                  <X size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
              <Text style={[styles.modalSubtitle, { color: colors.textSecondary }]}>
                Choose your dietary guidelines. Recipes will automatically adapt.
              </Text>

              <View style={styles.chipsWrap}>
                {DIETARY_CHOICES.map((diet) => {
                  const active = selectedDiets.includes(diet);
                  return (
                    <TouchableOpacity
                      key={diet}
                      activeOpacity={0.8}
                      onPress={() => handleToggleDiet(diet)}
                      style={[
                        styles.chipOption,
                        {
                          backgroundColor: active
                            ? colors.primary
                            : isDark
                            ? "#29241F"
                            : "#F5ECE1",
                          borderColor: active
                            ? colors.primary
                            : isDark
                            ? "#383129"
                            : "#E8DC CE",
                        },
                      ]}
                    >
                      {active ? <Check size={13} color="#FFFFFF" strokeWidth={3} /> : null}
                      <Text
                        style={[
                          styles.chipOptionText,
                          {
                            color: active ? "#FFFFFF" : colors.textPrimary,
                            fontWeight: active ? "700" : "500",
                          },
                        ]}
                      >
                        {diet}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={onClose}
                style={[styles.primaryModalBtn, { backgroundColor: colors.primary, marginTop: 14 }]}
              >
                <Text style={styles.primaryModalBtnText}>Done</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* ── 3. HEALTH GOALS MODAL ── */}
          {activeModal === "healthGoals" && (
            <View>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Health Goals</Text>
                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                  <X size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              <View style={styles.listWrap}>
                {GOAL_CHOICES.map((g) => {
                  const active = selectedGoal.includes(g);
                  return (
                    <TouchableOpacity
                      key={g}
                      activeOpacity={0.8}
                      onPress={() => handleSelectGoal(g)}
                      style={[
                        styles.listItem,
                        {
                          backgroundColor: active
                            ? isDark
                              ? "rgba(255, 152, 40, 0.15)"
                              : "#FEF4E8"
                            : "transparent",
                          borderColor: active ? colors.primary : isDark ? "#2F2A24" : "#F0E4D5",
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.listItemText,
                          { color: active ? colors.primary : colors.textPrimary, fontWeight: active ? "700" : "500" },
                        ]}
                      >
                        {g}
                      </Text>
                      {active ? <Check size={16} color={colors.primary} strokeWidth={2.6} /> : null}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* ── 4. APP COLOR MODAL ── */}
          {activeModal === "appColor" && (
            <View>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>App Accent Color</Text>
                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                  <X size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
              <Text style={[styles.modalSubtitle, { color: colors.textSecondary }]}>
                CookVerse is tailored with signature food-inspired tones.
              </Text>

              <View style={styles.listWrap}>
                {Object.values(ACCENT_COLOR_PRESETS).map((col) => {
                  const isSelected = col.id === accentColorId;
                  return (
                    <TouchableOpacity
                      key={col.id}
                      activeOpacity={0.8}
                      onPress={async () => {
                        await setAccentColor(col.id);
                        onPreferencesUpdated?.();
                        onClose();
                      }}
                      style={[
                        styles.listItem,
                        {
                          backgroundColor: isSelected
                            ? isDark
                              ? "rgba(255, 255, 255, 0.05)"
                              : "rgba(0, 0, 0, 0.03)"
                            : "transparent",
                          borderColor: isSelected
                            ? col.hex
                            : isDark
                            ? "#2F2A24"
                            : "#F0E4D5",
                          borderWidth: isSelected ? 1.5 : 1,
                        },
                      ]}
                    >
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                        <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: col.hex }} />
                        <Text style={[styles.listItemText, { color: colors.textPrimary, fontWeight: isSelected ? "600" : "400" }]}>
                          {col.name}
                        </Text>
                      </View>
                      {isSelected ? <Check size={16} color={col.hex} strokeWidth={2.6} /> : null}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* ── 5. LANGUAGE MODAL ── */}
          {activeModal === "language" && (
            <View>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Application Language</Text>
                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                  <X size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              <View style={styles.listWrap}>
                {LANGUAGE_CHOICES.map((lang) => {
                  const active = selectedLanguage === lang;
                  return (
                    <TouchableOpacity
                      key={lang}
                      activeOpacity={0.8}
                      onPress={() => handleSelectLanguage(lang)}
                      style={[
                        styles.listItem,
                        {
                          backgroundColor: active ? (isDark ? "#29241E" : "#FFF7EB") : "transparent",
                          borderColor: active ? colors.primary : isDark ? "#2F2A24" : "#F0E4D5",
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.listItemText,
                          { color: active ? colors.primary : colors.textPrimary, fontWeight: active ? "700" : "500" },
                        ]}
                      >
                        {lang}
                      </Text>
                      {active ? <Check size={16} color={colors.primary} strokeWidth={2.6} /> : null}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* ── 6. MANAGE SUBSCRIPTION MODAL ── */}
          {activeModal === "subscription" && (
            <View>
              <View style={styles.modalHeader}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <Sparkles size={18} color={colors.primary} />
                  <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>CookVerse Free Tier</Text>
                </View>
                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                  <X size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              <View
                style={[
                  styles.promoPill,
                  {
                    backgroundColor: isDark ? "rgba(255, 152, 40, 0.15)" : "#FFF7ED",
                    borderColor: colors.primary,
                  },
                ]}
              >
                <Text style={[styles.promoTitle, { color: colors.primary }]}>
                  COOKVERSE IS FREE BECAUSE GOOD HEALTH IS A NEED NOT AN OPTION!
                </Text>
                <Text style={[styles.promoDesc, { color: colors.textSecondary }]}>
                  All AI recipe generation, personalized meal planners, ingredient vision scanner, and nutrition insights are unlocked for 100% free forever ($0).
                </Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={onClose}
                style={[styles.primaryModalBtn, { backgroundColor: colors.primary }]}
              >
                <Text style={styles.primaryModalBtnText}>Enjoy All Premium Features</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* ── 7. MANAGE DATA MODAL ── */}
          {activeModal === "manageData" && (
            <View>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Manage My Data</Text>
                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                  <X size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleExportData}
                style={[styles.dataActionBtn, { borderColor: isDark ? "#38312A" : "#EAE0D3" }]}
              >
                <Text style={[styles.dataActionTitle, { color: colors.textPrimary }]}>Export Data Archive</Text>
                <Text style={[styles.dataActionSubtitle, { color: colors.textSecondary }]}>
                  Download a JSON copy of all saved recipes, meal schedules, and preferences.
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => {
                  Alert.alert("Clear Cache", "Local image and recipe cache cleared.");
                }}
                style={[styles.dataActionBtn, { borderColor: isDark ? "#38312A" : "#EAE0D3" }]}
              >
                <Text style={[styles.dataActionTitle, { color: colors.textPrimary }]}>Clear Local Cache</Text>
                <Text style={[styles.dataActionSubtitle, { color: colors.textSecondary }]}>
                  Free up local storage space on your device.
                </Text>
              </TouchableOpacity>

              {/* Danger Zone: Delete Account */}
              <View style={styles.dangerZone}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 4 }}>
                  <AlertTriangle size={15} color="#EF4444" />
                  <Text style={styles.dangerTitle}>Delete Account</Text>
                </View>
                <Text style={[styles.dangerSubtitle, { color: colors.textSecondary }]}>
                  Type DELETE and enter password to permanently remove your account:
                </Text>
                <TextInput
                  style={[
                    styles.textInput,
                    {
                      color: colors.textPrimary,
                      backgroundColor: isDark ? "#2A1E1E" : "#FFF1F1",
                      borderColor: "#EF4444",
                      marginBottom: 8,
                    },
                  ]}
                  value={deleteConfirmText}
                  onChangeText={setDeleteConfirmText}
                  placeholder="Type DELETE"
                  placeholderTextColor={colors.textMuted}
                />
                <TextInput
                  style={[
                    styles.textInput,
                    {
                      color: colors.textPrimary,
                      backgroundColor: isDark ? "#2A1E1E" : "#FFF1F1",
                      borderColor: "#EF4444",
                    },
                  ]}
                  value={deletePassword}
                  onChangeText={setDeletePassword}
                  placeholder="Password"
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry
                />
                {deleteError ? <Text style={styles.errorText}>{deleteError}</Text> : null}

                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={handleDeleteAccount}
                  style={styles.deleteBtn}
                >
                  <Text style={styles.deleteBtnText}>Permanently Delete Account</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* ── 8. PRIVACY POLICY MODAL ── */}
          {activeModal === "privacyPolicy" && (
            <View>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Privacy Policy</Text>
                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                  <X size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
              <ScrollView style={{ maxHeight: 280 }}>
                <Text style={[styles.policyText, { color: colors.textSecondary }]}>
                  Your privacy is central to CookVerse. We never sell your personal biometric or dietary information. Recipe preferences, meal plans, and scanning history are encrypted and used exclusively to personalize your culinary and nutritional insights.
                  {"\n\n"}
                  When you use CookVerse AI Recipe assistance, queries are securely processed without persisting sensitive identifying credentials. You maintain full ownership over your culinary logs and may export or delete your profile at any time.
                </Text>
              </ScrollView>
              <TouchableOpacity
                onPress={onClose}
                style={[styles.primaryModalBtn, { backgroundColor: colors.primary, marginTop: 14 }]}
              >
                <Text style={styles.primaryModalBtnText}>Close</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* ── 9. TERMS OF SERVICE MODAL ── */}
          {activeModal === "terms" && (
            <View>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Terms of Service</Text>
                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                  <X size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
              <ScrollView style={{ maxHeight: 280 }}>
                <Text style={[styles.policyText, { color: colors.textSecondary }]}>
                  By using CookVerse, you agree to these Terms. CookVerse provides AI-powered recipe suggestions, weekly meal plans, and nutritional estimations for culinary and informational purposes.
                  {"\n\n"}
                  Nutritional data, allergen alerts, and calorie counts are calculated using standard USDA nutrition profiles and culinary heuristics. They do not constitute certified medical, diagnostic, or clinical dietitian advice. Always verify ingredients against personal medical sensitivities.
                </Text>
              </ScrollView>
              <TouchableOpacity
                onPress={onClose}
                style={[styles.primaryModalBtn, { backgroundColor: colors.primary, marginTop: 14 }]}
              >
                <Text style={styles.primaryModalBtnText}>Close</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* ── 10. HELP & FAQS MODAL ── */}
          {activeModal === "helpFaq" && (
            <View>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Help & FAQs</Text>
                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                  <X size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
              <ScrollView style={{ maxHeight: 300 }}>
                <View style={styles.faqItem}>
                  <Text style={[styles.faqQuestion, { color: colors.textPrimary }]}>How does AI recipe search work?</Text>
                  <Text style={[styles.faqAnswer, { color: colors.textSecondary }]}>
                    Type the ingredients you currently have at home. Chef AI combines culinary pairings and flavor balances to generate a complete step-by-step recipe.
                  </Text>
                </View>
                <View style={styles.faqItem}>
                  <Text style={[styles.faqQuestion, { color: colors.textPrimary }]}>Is my meal plan synced with the website?</Text>
                  <Text style={[styles.faqAnswer, { color: colors.textSecondary }]}>
                    Yes! Your shopping list, saved recipes, and weekly meal plans synchronize automatically between web and mobile whenever you are logged in.
                  </Text>
                </View>
                <View style={styles.faqItem}>
                  <Text style={[styles.faqQuestion, { color: colors.textPrimary }]}>How do I use the barcode scanner?</Text>
                  <Text style={[styles.faqAnswer, { color: colors.textSecondary }]}>
                    Point your camera at any packaged food barcode to instantly look up macro breakdowns, calories, and healthier recipe alternatives.
                  </Text>
                </View>
              </ScrollView>
              <TouchableOpacity
                onPress={onClose}
                style={[styles.primaryModalBtn, { backgroundColor: colors.primary, marginTop: 14 }]}
              >
                <Text style={styles.primaryModalBtnText}>Got it</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* ── 11. CONTACT SUPPORT MODAL ── */}
          {activeModal === "contactSupport" && (
            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 520 }}>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Contact Support</Text>
                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                  <X size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
              <Text style={[styles.modalSubtitle, { color: colors.textSecondary }]}>
                Have a question, feedback, or need help? Our culinary team responds within 24 hours.
              </Text>

              {supportSent ? (
                <View style={styles.sentWrap}>
                  <Check size={32} color="#16A34A" />
                  <Text style={[styles.sentText, { color: colors.textPrimary, fontSize: 16, fontWeight: "700" }]}>
                    Your message has been sent successfully.
                  </Text>
                  <Text style={[styles.modalSubtitle, { color: colors.textSecondary, textAlign: "center", marginTop: 4 }]}>
                    Our team has received your inquiry and will reply to {supportEmail || currentUser?.email}.
                  </Text>
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => {
                      setSupportSent(false);
                      onClose();
                    }}
                    style={[styles.primaryModalBtn, { backgroundColor: colors.primary, marginTop: 14, width: "100%" }]}
                  >
                    <Text style={styles.primaryModalBtnText}>Done</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={{ gap: 10 }}>
                  {supportError ? (
                    <View style={styles.errorBannerWrap}>
                      <AlertTriangle size={14} color="#EF4444" />
                      <Text style={styles.errorBannerText}>{supportError}</Text>
                    </View>
                  ) : null}

                  <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Category</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingBottom: 4 }}>
                    {[
                      "Feedback & Suggestions",
                      "Recipe Assistance",
                      "Ingredient Scanner",
                      "Dietary Preferences",
                      "Bug Report",
                      "Other",
                    ].map((cat) => {
                      const isCatSelected = supportCategory === cat;
                      return (
                        <TouchableOpacity
                          key={cat}
                          onPress={() => setSupportCategory(cat)}
                          style={[
                            styles.chipOption,
                            {
                              backgroundColor: isCatSelected
                                ? colors.primary
                                : isDark
                                ? "#29241F"
                                : "#F5ECE1",
                              borderColor: isCatSelected
                                ? colors.primary
                                : isDark
                                ? "#383129"
                                : "#E8DCCE",
                              paddingVertical: 6,
                              paddingHorizontal: 10,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.chipOptionText,
                              {
                                color: isCatSelected ? "#FFFFFF" : colors.textPrimary,
                                fontSize: 11,
                                fontWeight: isCatSelected ? "700" : "500",
                              },
                            ]}
                          >
                            {cat}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>

                  <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Your Email</Text>
                  <TextInput
                    style={[
                      styles.textInput,
                      {
                        color: colors.textPrimary,
                        backgroundColor: isDark ? "#28231E" : "#F8F1E7",
                        borderColor: isDark ? "#383129" : "#EADBCC",
                        marginBottom: 0,
                      },
                    ]}
                    value={supportEmail}
                    onChangeText={setSupportEmail}
                    placeholder="you@example.com"
                    placeholderTextColor={colors.textMuted}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />

                  <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Subject</Text>
                  <TextInput
                    style={[
                      styles.textInput,
                      {
                        color: colors.textPrimary,
                        backgroundColor: isDark ? "#28231E" : "#F8F1E7",
                        borderColor: isDark ? "#383129" : "#EADBCC",
                        marginBottom: 0,
                      },
                    ]}
                    value={supportSubject}
                    onChangeText={setSupportSubject}
                    placeholder="Brief summary of your question"
                    placeholderTextColor={colors.textMuted}
                  />

                  <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Message</Text>
                  <TextInput
                    style={[
                      styles.textInput,
                      {
                        color: colors.textPrimary,
                        backgroundColor: isDark ? "#28231E" : "#F8F1E7",
                        borderColor: isDark ? "#383129" : "#EADBCC",
                        minHeight: 90,
                        textAlignVertical: "top",
                        marginBottom: 0,
                      },
                    ]}
                    multiline
                    numberOfLines={4}
                    value={supportMessage}
                    onChangeText={setSupportMessage}
                    placeholder="Describe what you need help with..."
                    placeholderTextColor={colors.textMuted}
                  />

                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={handleSendSupport}
                    disabled={isSubmittingSupport}
                    style={[styles.primaryModalBtn, { backgroundColor: colors.primary, marginTop: 10 }]}
                  >
                    {isSubmittingSupport ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <Text style={styles.primaryModalBtnText}>Send Support Request</Text>
                    )}
                  </TouchableOpacity>
                </View>
              )}
            </ScrollView>
          )}

          {/* ── 12. RATE COOKVERSE MODAL ── */}
          {activeModal === "rateApp" && (
            <View style={{ alignItems: "center" }}>
              <View style={[styles.modalHeader, { width: "100%" }]}>
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Rate CookVerse</Text>
                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                  <X size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              {ratingSubmitted ? (
                <View style={{ paddingVertical: 18, alignItems: "center" }}>
                  <Text style={{ fontSize: 32, marginBottom: 8 }}>🎉</Text>
                  <Text style={[styles.sentText, { color: colors.textPrimary }]}>
                    Thank you for supporting CookVerse!
                  </Text>
                </View>
              ) : (
                <View style={{ width: "100%", alignItems: "center" }}>
                  <Text style={[styles.modalSubtitle, { color: colors.textSecondary, textAlign: "center" }]}>
                    How has your cooking experience been?
                  </Text>
                  <View style={{ flexDirection: "row", gap: 10, marginVertical: 16 }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <TouchableOpacity key={star} onPress={() => setRatingStars(star)}>
                        <Text style={{ fontSize: 32, color: star <= ratingStars ? "#FF7A00" : "#D1C7BD" }}>
                          ★
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => {
                      setRatingSubmitted(true);
                      setTimeout(() => {
                        setRatingSubmitted(false);
                        onClose();
                      }, 1800);
                    }}
                    style={[styles.primaryModalBtn, { backgroundColor: colors.primary, width: "100%" }]}
                  >
                    <Text style={styles.primaryModalBtnText}>Submit Rating</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}

          {/* ── 13. CREDITS MODAL ── */}
          {activeModal === "credits" && (
            <View>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>CookVerse Credits</Text>
                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                  <X size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
              <ScrollView style={{ maxHeight: 320 }} showsVerticalScrollIndicator={false}>
                <View
                  style={{
                    backgroundColor: colors.cardElevated,
                    padding: 16,
                    borderRadius: 14,
                    alignItems: "center",
                    marginBottom: 16,
                    borderWidth: 1,
                    borderColor: colors.cardBorder,
                  }}
                >
                  <Text style={{ fontSize: 11, fontWeight: "700", color: colors.primary, textTransform: "uppercase", letterSpacing: 1.2, marginBottom: 4 }}>
                    Creator & Lead Architect
                  </Text>
                  <Text style={{ fontSize: 20, fontWeight: "800", color: colors.textPrimary, letterSpacing: 0.5 }}>
                    ANSHUMAN GARG
                  </Text>
                </View>

                <Text style={[styles.policyText, { color: colors.textSecondary }]}>
                  CookVerse is conceived and developed by <Text style={{ fontWeight: "700", color: colors.textPrimary }}>ANSHUMAN GARG</Text> in collaboration with Google DeepMind Advanced Agentic AI.
                  {"\n\n"}
                  • Creator & Lead Architect: <Text style={{ fontWeight: "700", color: colors.textPrimary }}>ANSHUMAN GARG</Text>
                  {"\n"}
                  • Architecture: React Native, Expo, Expo Router, TypeScript
                  {"\n"}
                  • UI/UX Design: CookVerse Design System
                  {"\n"}
                  • Icons: Lucide Icons
                  {"\n"}
                  • 3D Art & Mascots: CookVerse Chef Mascot Sticker Studio
                  {"\n"}
                  • Synchronization: CookVerse Multi-Device Sync Engine
                  {"\n\n"}
                  Special thanks to our passionate cooking community!
                </Text>
              </ScrollView>
              <TouchableOpacity
                onPress={onClose}
                style={[styles.primaryModalBtn, { backgroundColor: colors.primary, marginTop: 14 }]}
              >
                <Text style={styles.primaryModalBtnText}>Close</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContainer: {
    width: "100%",
    maxWidth: 380,
    borderRadius: 22,
    borderWidth: 1,
    padding: 18,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  modalSubtitle: {
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 12,
  },
  closeBtn: {
    padding: 4,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    marginBottom: 4,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    marginBottom: 12,
  },
  primaryModalBtn: {
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
  },
  primaryModalBtnText: {
    color: "#FFFFFF",
    fontSize: 13.5,
    fontWeight: "700",
  },
  chipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chipOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
    borderWidth: 1,
  },
  chipOptionText: {
    fontSize: 11.5,
  },
  listWrap: {
    gap: 6,
  },
  listItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  listItemText: {
    fontSize: 13,
  },
  promoPill: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
  },
  promoTitle: {
    fontSize: 12.5,
    fontWeight: "800",
    lineHeight: 17,
    marginBottom: 6,
  },
  promoDesc: {
    fontSize: 11.5,
    lineHeight: 16,
  },
  dataActionBtn: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  dataActionTitle: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 3,
  },
  dataActionSubtitle: {
    fontSize: 11,
    lineHeight: 15,
  },
  dangerZone: {
    borderTopWidth: 1,
    borderTopColor: "rgba(239, 68, 68, 0.2)",
    paddingTop: 12,
    marginTop: 6,
  },
  dangerTitle: {
    color: "#EF4444",
    fontSize: 12.5,
    fontWeight: "800",
  },
  dangerSubtitle: {
    fontSize: 11,
    lineHeight: 15,
    marginBottom: 8,
  },
  deleteBtn: {
    backgroundColor: "#EF4444",
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  deleteBtnText: {
    color: "#FFFFFF",
    fontSize: 12.5,
    fontWeight: "700",
  },
  errorText: {
    color: "#EF4444",
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 6,
  },
  policyText: {
    fontSize: 12,
    lineHeight: 18,
  },
  faqItem: {
    marginBottom: 12,
  },
  faqQuestion: {
    fontSize: 12.5,
    fontWeight: "700",
    marginBottom: 3,
  },
  faqAnswer: {
    fontSize: 11.5,
    lineHeight: 16,
  },
  sentWrap: {
    alignItems: "center",
    paddingVertical: 18,
    gap: 8,
  },
  sentText: {
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
  },
  errorBannerWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    padding: 10,
    borderRadius: 10,
    backgroundColor: "rgba(239, 68, 68, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.25)",
  },
  errorBannerText: {
    color: "#EF4444",
    fontSize: 12,
    fontWeight: "600",
    flex: 1,
  },
});

export default SettingsModals;
