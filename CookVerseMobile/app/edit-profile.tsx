import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  ChevronLeft,
  Camera,
  Check,
  X,
  User,
  Leaf,
  Sprout,
  Egg,
  Drumstick,
  Wheat,
  WheatOff,
  Milk,
  MilkOff,
  ShieldAlert,
  Flame,
  Droplets,
  Scale,
  ArrowDownCircle,
  ArrowUpCircle,
  Dumbbell,
  Heart,
  Activity,
  FileText,
  ChevronDown,
  Sparkles,
} from "lucide-react-native";

import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { getUserAvatarSource } from "../utils/avatar";
import { productService } from "../services/productService";

const IMG_BANNER_CHEF = require("../assets/images/settings/edit-profile-banner-chef.png");

// ── OPTIONS DEFINITIONS ──
interface DietOption {
  id: string;
  label: string;
  icon: (color: string) => React.ReactNode;
}

const PRIMARY_DIETS: DietOption[] = [
  {
    id: "Vegetarian",
    label: "Vegetarian",
    icon: (c) => <Sprout size={18} color={c} strokeWidth={2.4} />,
  },
  {
    id: "Non-Vegetarian",
    label: "Non-Vegetarian",
    icon: (c) => <Drumstick size={18} color={c} strokeWidth={2.2} />,
  },
  {
    id: "Vegan",
    label: "Vegan",
    icon: (c) => <Leaf size={18} color={c} strokeWidth={2.4} />,
  },
  {
    id: "Eggetarian",
    label: "Eggetarian",
    icon: (c) => <Egg size={18} color={c} strokeWidth={2.2} />,
  },
];

interface RestrictionOption {
  id: string;
  label: string;
  icon: (color: string) => React.ReactNode;
}

const OTHER_PREFERENCES: RestrictionOption[] = [
  {
    id: "Gluten Free",
    label: "Gluten Free",
    icon: (c) => <WheatOff size={15} color={c} strokeWidth={2.2} />,
  },
  {
    id: "Dairy Free",
    label: "Dairy Free",
    icon: (c) => <MilkOff size={15} color={c} strokeWidth={2.2} />,
  },
  {
    id: "Nut Free",
    label: "Nut Free",
    icon: (c) => <ShieldAlert size={15} color={c} strokeWidth={2.2} />,
  },
  {
    id: "Low Carb",
    label: "Low Carb",
    icon: (c) => <Wheat size={15} color={c} strokeWidth={2.2} />,
  },
  {
    id: "Keto",
    label: "Keto",
    icon: (c) => <Flame size={15} color={c} strokeWidth={2.2} />,
  },
  {
    id: "Low Sodium",
    label: "Low Sodium",
    icon: (c) => <Droplets size={15} color={c} strokeWidth={2.2} />,
  },
];

interface GoalOption {
  id: string;
  label: string;
  icon: (color: string) => React.ReactNode;
  defaultColor?: string;
}

const HEALTH_GOALS: GoalOption[] = [
  {
    id: "Maintain Weight",
    label: "Maintain Weight",
    icon: (c) => <Scale size={18} color={c} strokeWidth={2.2} />,
  },
  {
    id: "Lose Weight",
    label: "Lose Weight",
    icon: (c) => <ArrowDownCircle size={18} color={c} strokeWidth={2.2} />,
    defaultColor: "#EF4444",
  },
  {
    id: "Gain Weight",
    label: "Gain Weight",
    icon: (c) => <ArrowUpCircle size={18} color={c} strokeWidth={2.2} />,
    defaultColor: "#10B981",
  },
  {
    id: "Build Muscle",
    label: "Build Muscle",
    icon: (c) => <Dumbbell size={18} color={c} strokeWidth={2.2} />,
    defaultColor: "#F59E0B",
  },
  {
    id: "Eat Healthier",
    label: "Eat Healthier",
    icon: (c) => <Heart size={18} color={c} strokeWidth={2.2} />,
    defaultColor: "#EC4899",
  },
  {
    id: "Improve Stamina",
    label: "Improve Stamina",
    icon: (c) => <Activity size={18} color={c} strokeWidth={2.2} />,
    defaultColor: "#FF9826",
  },
];

const HEIGHT_OPTIONS = [
  "5'0\" (152 cm)",
  "5'2\" (157 cm)",
  "5'4\" (163 cm)",
  "5'5\" (165 cm)",
  "5'6\" (168 cm)",
  "5'7\" (170 cm)",
  "5'8\" (173 cm)",
  "5'9\" (175 cm)",
  "5'10\" (178 cm)",
  "5'11\" (180 cm)",
  "6'0\" (183 cm)",
  "6'1\" (185 cm)",
  "6'2\" (188 cm)",
  "6'4\" (193 cm)",
];

const WEIGHT_OPTIONS = [
  "45 kg",
  "50 kg",
  "54 kg",
  "56 kg",
  "60 kg",
  "65 kg",
  "70 kg",
  "75 kg",
  "80 kg",
  "85 kg",
  "90 kg",
  "95 kg",
  "100+ kg",
];

const ACTIVITY_LEVELS = [
  "Sedentary",
  "Lightly Active",
  "Moderately Active",
  "Very Active",
  "Extremely Active",
];

const COUNTRY_CODES = [
  { flag: "🇮🇳", code: "+91", country: "India" },
  { flag: "🇺🇸", code: "+1", country: "USA" },
  { flag: "🇬🇧", code: "+44", country: "UK" },
  { flag: "🇦🇺", code: "+61", country: "Australia" },
  { flag: "🇦🇪", code: "+971", country: "UAE" },
  { flag: "🇨🇦", code: "+1", country: "Canada" },
  { flag: "🇸🇬", code: "+65", country: "Singapore" },
];

const AVATAR_PRESETS = [
  { id: "default_dark", label: "CookVerse Chef", uri: "demoDark" },
  { id: "default_light", label: "CookVerse Mascot", uri: "demoLight" },
  {
    id: "robot_chef",
    label: "AI Robot Chef",
    uri: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=200&q=80",
  },
  {
    id: "baker",
    label: "Pastry Baker",
    uri: "https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=200&q=80",
  },
  {
    id: "gourmet",
    label: "Gourmet Master",
    uri: "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=200&q=80",
  },
];

export default function EditProfileScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { currentUser, updateUserProfile, updateUserPreferences } = useAuth();

  // ── FORM STATE ──
  const [name, setName] = useState(currentUser?.name || "");
  const [email] = useState(currentUser?.email || "");
  const [avatarUrl, setAvatarUrl] = useState(currentUser?.avatarUrl || "");

  // Phone parsing: check if phone starts with country code
  const initialPhone = currentUser?.phone || "";
  const matchedCountry =
    COUNTRY_CODES.find((c) => initialPhone.startsWith(c.code)) || COUNTRY_CODES[0];
  const [countryCode, setCountryCode] = useState(matchedCountry);
  const [phone, setPhone] = useState(
    initialPhone ? initialPhone.replace(matchedCountry.code, "").trim() : ""
  );

  // Dietary Preferences
  const initialDiet =
    currentUser?.dietaryPreferences && currentUser.dietaryPreferences.length > 0
      ? currentUser.dietaryPreferences[0]
      : "Vegetarian";
  const [selectedDiet, setSelectedDiet] = useState<string>(initialDiet);

  const initialRestrictions = currentUser?.dietaryExclusions || [];
  const [selectedRestrictions, setSelectedRestrictions] = useState<string[]>(
    initialRestrictions
  );

  // Health Goals
  const initialGoal =
    currentUser?.nutritionGoals?.goal ||
    currentUser?.nutritionGoals?.targetWeight ||
    "Maintain Weight";
  const [selectedGoal, setSelectedGoal] = useState<string>(initialGoal);

  // Additional Information (Optional)
  const initialAge = (currentUser?.nutritionGoals as any)?.age || "";
  const initialHeight = (currentUser?.nutritionGoals as any)?.height || "";
  const initialWeight =
    (currentUser?.nutritionGoals as any)?.weight ||
    currentUser?.nutritionGoals?.targetWeight ||
    "";
  const initialActivity =
    currentUser?.nutritionGoals?.activityLevel?.includes("Moderate")
      ? "Moderately Active"
      : currentUser?.nutritionGoals?.activityLevel || "Moderately Active";

  const [age, setAge] = useState(String(initialAge));
  const [height, setHeight] = useState(initialHeight);
  const [weight, setWeight] = useState(initialWeight);
  const [activityLevel, setActivityLevel] = useState(initialActivity);

  // Modal selector states
  const [activeModal, setActiveModal] = useState<
    "none" | "country" | "height" | "weight" | "activity" | "photo"
  >("none");
  const [customPhotoUrl, setCustomPhotoUrl] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Track changes to warn on back press
  useEffect(() => {
    setHasChanges(true);
  }, [
    name,
    phone,
    countryCode,
    avatarUrl,
    selectedDiet,
    selectedRestrictions,
    selectedGoal,
    age,
    height,
    weight,
    activityLevel,
  ]);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(tabs)/profile");
    }
  };

  const handleToggleRestriction = (id: string) => {
    if (selectedRestrictions.includes(id)) {
      setSelectedRestrictions(selectedRestrictions.filter((item) => item !== id));
    } else {
      setSelectedRestrictions([...selectedRestrictions, id]);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Validation Error", "Full name cannot be empty.");
      return;
    }

    setIsSaving(true);
    try {
      const fullPhone = `${countryCode.code} ${phone.trim()}`;

      // 1. Update basic profile info
      const profileSuccess = await updateUserProfile({
        name: name.trim(),
        phone: fullPhone,
        avatarUrl: avatarUrl ? avatarUrl.trim() : undefined,
      });

      // 2. Update dietary preferences & health goals
      const prefSuccess = await updateUserPreferences({
        dietaryPreferences: [selectedDiet],
        dietaryExclusions: selectedRestrictions,
        preferences: {
          dietaryPreference: selectedDiet,
          dietaryExclusions: selectedRestrictions,
        },
        nutritionGoals: {
          goal: selectedGoal,
          targetWeight: weight,
          activityLevel,
          age: age ? parseInt(age, 10) : undefined,
          height,
          weight,
        } as any,
      });

      // 3. Synchronize with personalized nutrition profile API
      const parsedHeight = (() => {
        const m = String(height).match(/(\d+(?:\.\d+)?)\s*cm/i);
        return m ? parseFloat(m[1]) : undefined;
      })();
      const parsedWeight = (() => {
        const m = String(weight).match(/(\d+(?:\.\d+)?)\s*kg/i);
        return m ? parseFloat(m[1]) : undefined;
      })();

      productService
        .updateNutritionProfile({
          height: parsedHeight,
          currentWeight: parsedWeight,
          activityLevel,
          healthGoals: [selectedGoal],
          dietaryPreferences: [selectedDiet],
          allergies: selectedRestrictions,
        })
        .catch((err) => console.warn("Nutrition profile sync error:", err));

      setIsSaving(false);

      if (profileSuccess || prefSuccess) {
        Alert.alert(
          "Profile Updated",
          "Your profile and personalization preferences have been saved successfully.",
          [{ text: "OK", onPress: () => router.back() }]
        );
      } else {
        Alert.alert(
          "Save Completed",
          "Your profile preferences have been updated locally.",
          [{ text: "OK", onPress: () => router.back() }]
        );
      }
    } catch (err) {
      setIsSaving(false);
      Alert.alert(
        "Update Failed",
        "Could not save profile changes. Please verify your connection."
      );
    }
  };

  const avatarSource = getUserAvatarSource(avatarUrl, isDark);

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        { backgroundColor: isDark ? "#0D0C0A" : colors.background },
      ]}
      edges={["top"]}
    >
      <KeyboardAvoidingView
        style={styles.flexContainer}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* ── 1. HEADER ── */}
        <View style={styles.header}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleBack}
            style={styles.backButton}
            accessibilityLabel="Go back"
          >
            <ChevronLeft
              size={24}
              color={isDark ? "#FFF4E6" : colors.textPrimary}
              strokeWidth={2.4}
            />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text
              style={[
                styles.headerTitle,
                { color: isDark ? "#FFF4E6" : colors.textPrimary },
              ]}
            >
              Edit Profile
            </Text>
            <Text
              style={[
                styles.headerSubtitle,
                { color: isDark ? "#B5AAA0" : "#7D7063" },
              ]}
            >
              Update your personal information and preferences
            </Text>
          </View>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ── 2. PERSONALIZATION BANNER ── */}
          <View
            style={[
              styles.bannerCard,
              {
                backgroundColor: isDark ? "#0F291E" : "#EAF7EE",
                borderColor: isDark ? "#1E4D37" : "#BFE7CB",
              },
            ]}
          >
            <View style={styles.bannerTextCol}>
              <Text style={styles.bannerTitle}>
                Personalize Your{"\n"}
                <Text style={styles.bannerTitleHighlight}>CookVerse</Text>{" "}
                Experience
              </Text>
              <Text
                style={[
                  styles.bannerSubtitle,
                  { color: isDark ? "#A0D5B8" : "#2E7D4E" },
                ]}
              >
                Help us provide better recipe recommendations for you!
              </Text>
            </View>
            <View style={styles.bannerImageWrapper}>
              <Image
                source={IMG_BANNER_CHEF}
                style={styles.bannerChefImage}
                resizeMode="contain"
              />
            </View>
          </View>

          {/* ── 3. PROFILE INFORMATION ── */}
          <View style={styles.sectionHeader}>
            <View
              style={[
                styles.sectionIconPill,
                { backgroundColor: "rgba(255, 152, 38, 0.16)" },
              ]}
            >
              <User size={15} color="#FF9826" strokeWidth={2.4} />
            </View>
            <View style={styles.sectionTitleBlock}>
              <Text
                style={[
                  styles.sectionTitle,
                  { color: isDark ? "#FFF4E6" : colors.textPrimary },
                ]}
              >
                Profile Information
              </Text>
              <Text
                style={[
                  styles.sectionSubtitle,
                  { color: isDark ? "#A3978B" : "#8A7B6E" },
                ]}
              >
                Basic details about you
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.card,
              {
                backgroundColor: isDark ? "#211D19" : "#FFFFFF",
                borderColor: isDark ? "#332C25" : "#EFE6D9",
              },
            ]}
          >
            {/* Avatar Row */}
            <View style={styles.avatarRow}>
              <View style={styles.avatarWrapper}>
                <View style={[styles.avatarBorder, { borderColor: "#FF9826" }]}>
                  <Image source={avatarSource} style={styles.avatarImage} />
                </View>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setActiveModal("photo")}
                  style={styles.cameraBadge}
                >
                  <Camera size={12} color="#FFFFFF" strokeWidth={2.4} />
                </TouchableOpacity>
              </View>

              <View style={styles.avatarActions}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setActiveModal("photo")}
                  style={[
                    styles.changePhotoBtn,
                    {
                      backgroundColor: isDark ? "#2C2621" : "#F4ECE2",
                      borderColor: isDark ? "#443B33" : "#E5DACD",
                    },
                  ]}
                >
                  <Camera size={14} color="#FF9826" strokeWidth={2.2} />
                  <Text
                    style={[
                      styles.changePhotoText,
                      { color: isDark ? "#FFF4E6" : colors.textPrimary },
                    ]}
                  >
                    Change Photo
                  </Text>
                </TouchableOpacity>
                <Text
                  style={[
                    styles.photoHintText,
                    { color: isDark ? "#8A7C70" : "#998B7D" },
                  ]}
                >
                  JPG, PNG up to 5MB
                </Text>
              </View>
            </View>

            {/* Full Name */}
            <View style={styles.inputGroup}>
              <Text
                style={[
                  styles.inputLabel,
                  { color: isDark ? "#DCD0C3" : "#54463B" },
                ]}
              >
                Full Name
              </Text>
              <TextInput
                style={[
                  styles.inputField,
                  {
                    backgroundColor: isDark ? "#181512" : "#F9F4EE",
                    borderColor: isDark ? "#2D2620" : "#E6DBD0",
                    color: isDark ? "#FFF4E6" : colors.textPrimary,
                  },
                ]}
                value={name}
                onChangeText={setName}
                placeholder="Enter your full name"
                placeholderTextColor={isDark ? "#6E6256" : "#A6988B"}
              />
            </View>

            {/* Email (Read Only) */}
            <View style={styles.inputGroup}>
              <Text
                style={[
                  styles.inputLabel,
                  { color: isDark ? "#DCD0C3" : "#54463B" },
                ]}
              >
                Email
              </Text>
              <TextInput
                style={[
                  styles.inputField,
                  styles.readOnlyInput,
                  {
                    backgroundColor: isDark ? "#181512" : "#F9F4EE",
                    borderColor: isDark ? "#2D2620" : "#E6DBD0",
                    color: isDark ? "#8A7C70" : "#8A7B6E",
                  },
                ]}
                value={email}
                editable={false}
              />
            </View>

            {/* Phone Number */}
            <View style={styles.inputGroup}>
              <Text
                style={[
                  styles.inputLabel,
                  { color: isDark ? "#DCD0C3" : "#54463B" },
                ]}
              >
                Phone Number
              </Text>
              <View style={styles.phoneRow}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setActiveModal("country")}
                  style={[
                    styles.countryCodeBtn,
                    {
                      backgroundColor: isDark ? "#181512" : "#F9F4EE",
                      borderColor: isDark ? "#2D2620" : "#E6DBD0",
                    },
                  ]}
                >
                  <Text style={styles.countryFlag}>{countryCode.flag}</Text>
                  <Text
                    style={[
                      styles.countryCodeText,
                      { color: isDark ? "#FFF4E6" : colors.textPrimary },
                    ]}
                  >
                    {countryCode.code}
                  </Text>
                  <ChevronDown
                    size={12}
                    color={isDark ? "#8A7C70" : "#7D7063"}
                    strokeWidth={2.4}
                  />
                </TouchableOpacity>

                <TextInput
                  style={[
                    styles.inputField,
                    styles.phoneInput,
                    {
                      backgroundColor: isDark ? "#181512" : "#F9F4EE",
                      borderColor: isDark ? "#2D2620" : "#E6DBD0",
                      color: isDark ? "#FFF4E6" : colors.textPrimary,
                    },
                  ]}
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="Phone number"
                  placeholderTextColor={isDark ? "#6E6256" : "#A6988B"}
                  keyboardType="phone-pad"
                />
              </View>
            </View>
          </View>

          {/* ── 4. DIETARY PREFERENCES ── */}
          <View style={styles.sectionHeader}>
            <View
              style={[
                styles.sectionIconPill,
                { backgroundColor: "rgba(32, 164, 90, 0.16)" },
              ]}
            >
              <Sprout size={15} color="#20A45A" strokeWidth={2.4} />
            </View>
            <View style={styles.sectionTitleBlock}>
              <Text
                style={[
                  styles.sectionTitle,
                  { color: isDark ? "#FFF4E6" : colors.textPrimary },
                ]}
              >
                Dietary Preferences
              </Text>
              <Text
                style={[
                  styles.sectionSubtitle,
                  { color: isDark ? "#A3978B" : "#8A7B6E" },
                ]}
              >
                Tell us about your food preferences
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.card,
              {
                backgroundColor: isDark ? "#211D19" : "#FFFFFF",
                borderColor: isDark ? "#332C25" : "#EFE6D9",
              },
            ]}
          >
            {/* Primary Diet 2x2 Grid */}
            <View style={styles.grid2Col}>
              {PRIMARY_DIETS.map((item) => {
                const isSelected = selectedDiet === item.id;
                return (
                  <TouchableOpacity
                    key={item.id}
                    activeOpacity={0.78}
                    onPress={() => setSelectedDiet(item.id)}
                    style={[
                      styles.primaryDietCard,
                      {
                        backgroundColor: isSelected
                          ? isDark
                            ? "rgba(32, 164, 90, 0.16)"
                            : "#E8F8EE"
                          : isDark
                          ? "#181512"
                          : "#F9F4EE",
                        borderColor: isSelected
                          ? "#20A45A"
                          : isDark
                          ? "#2D2620"
                          : "#E6DBD0",
                      },
                    ]}
                  >
                    <View style={styles.dietIconWrapper}>
                      {item.icon(
                        isSelected
                          ? "#20A45A"
                          : isDark
                          ? "#FF9826"
                          : "#E67E10"
                      )}
                    </View>
                    <Text
                      style={[
                        styles.primaryDietText,
                        {
                          color: isSelected
                            ? isDark
                              ? "#FFF4E6"
                              : "#166534"
                            : isDark
                            ? "#DCD0C3"
                            : colors.textPrimary,
                          fontWeight: isSelected ? "700" : "600",
                        },
                      ]}
                      numberOfLines={1}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Other Preferences Subheading */}
            <Text
              style={[
                styles.subCategoryHeading,
                { color: isDark ? "#DCD0C3" : "#54463B" },
              ]}
            >
              Other Preferences
            </Text>

            {/* 6 Chips Grid (3 columns) */}
            <View style={styles.restrictionGrid}>
              {OTHER_PREFERENCES.map((item) => {
                const isSelected = selectedRestrictions.includes(item.id);
                return (
                  <TouchableOpacity
                    key={item.id}
                    activeOpacity={0.78}
                    onPress={() => handleToggleRestriction(item.id)}
                    style={[
                      styles.restrictionChip,
                      {
                        backgroundColor: isSelected
                          ? isDark
                            ? "rgba(255, 152, 38, 0.16)"
                            : "#FFF2E2"
                          : isDark
                          ? "#181512"
                          : "#F9F4EE",
                        borderColor: isSelected
                          ? "#FF9826"
                          : isDark
                          ? "#2D2620"
                          : "#E6DBD0",
                      },
                    ]}
                  >
                    {item.icon(
                      isSelected
                        ? "#FF9826"
                        : isDark
                        ? "#B5AAA0"
                        : "#7D7063"
                    )}
                    <Text
                      style={[
                        styles.restrictionText,
                        {
                          color: isSelected
                            ? "#FF9826"
                            : isDark
                            ? "#DCD0C3"
                            : colors.textPrimary,
                          fontWeight: isSelected ? "700" : "500",
                        },
                      ]}
                      numberOfLines={1}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* ── 5. HEALTH GOALS ── */}
          <View style={styles.sectionHeader}>
            <View
              style={[
                styles.sectionIconPill,
                { backgroundColor: "rgba(255, 152, 38, 0.16)" },
              ]}
            >
              <Scale size={15} color="#FF9826" strokeWidth={2.4} />
            </View>
            <View style={styles.sectionTitleBlock}>
              <Text
                style={[
                  styles.sectionTitle,
                  { color: isDark ? "#FFF4E6" : colors.textPrimary },
                ]}
              >
                Health Goals
              </Text>
              <Text
                style={[
                  styles.sectionSubtitle,
                  { color: isDark ? "#A3978B" : "#8A7B6E" },
                ]}
              >
                Help us recommend recipes based on your goals
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.card,
              {
                backgroundColor: isDark ? "#211D19" : "#FFFFFF",
                borderColor: isDark ? "#332C25" : "#EFE6D9",
              },
            ]}
          >
            <View style={styles.grid2Col}>
              {HEALTH_GOALS.map((item) => {
                const isSelected = selectedGoal === item.id;
                const iconColor = isSelected
                  ? "#FF9826"
                  : item.defaultColor || (isDark ? "#FF9826" : "#E67E10");

                return (
                  <TouchableOpacity
                    key={item.id}
                    activeOpacity={0.78}
                    onPress={() => setSelectedGoal(item.id)}
                    style={[
                      styles.goalCard,
                      {
                        backgroundColor: isSelected
                          ? isDark
                            ? "rgba(255, 152, 38, 0.15)"
                            : "#FFF2E2"
                          : isDark
                          ? "#181512"
                          : "#F9F4EE",
                        borderColor: isSelected
                          ? "#FF9826"
                          : isDark
                          ? "#2D2620"
                          : "#E6DBD0",
                      },
                    ]}
                  >
                    <View style={styles.goalIconWrapper}>
                      {item.icon(iconColor)}
                    </View>
                    <Text
                      style={[
                        styles.goalText,
                        {
                          color: isSelected
                            ? isDark
                              ? "#FFF4E6"
                              : "#C25D00"
                            : isDark
                            ? "#DCD0C3"
                            : colors.textPrimary,
                          fontWeight: isSelected ? "700" : "600",
                        },
                      ]}
                      numberOfLines={1}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* ── 6. ADDITIONAL INFORMATION ── */}
          <View style={styles.sectionHeader}>
            <View
              style={[
                styles.sectionIconPill,
                { backgroundColor: "rgba(255, 152, 38, 0.16)" },
              ]}
            >
              <FileText size={15} color="#FF9826" strokeWidth={2.4} />
            </View>
            <View style={styles.sectionTitleBlock}>
              <Text
                style={[
                  styles.sectionTitle,
                  { color: isDark ? "#FFF4E6" : colors.textPrimary },
                ]}
              >
                Additional Information
              </Text>
              <Text
                style={[
                  styles.sectionSubtitle,
                  { color: isDark ? "#A3978B" : "#8A7B6E" },
                ]}
              >
                Optional details for better recommendations
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.card,
              {
                backgroundColor: isDark ? "#211D19" : "#FFFFFF",
                borderColor: isDark ? "#332C25" : "#EFE6D9",
              },
            ]}
          >
            {/* Row 1: Age & Height */}
            <View style={styles.infoRow2Col}>
              <View style={styles.infoCol}>
                <Text
                  style={[
                    styles.inputLabel,
                    { color: isDark ? "#DCD0C3" : "#54463B" },
                  ]}
                >
                  Age <Text style={styles.optionalTag}>(Optional)</Text>
                </Text>
                <TextInput
                  style={[
                    styles.inputField,
                    {
                      backgroundColor: isDark ? "#181512" : "#F9F4EE",
                      borderColor: isDark ? "#2D2620" : "#E6DBD0",
                      color: isDark ? "#FFF4E6" : colors.textPrimary,
                    },
                  ]}
                  value={age}
                  onChangeText={setAge}
                  placeholder="20"
                  placeholderTextColor={isDark ? "#6E6256" : "#A6988B"}
                  keyboardType="numeric"
                  maxLength={3}
                />
              </View>

              <View style={styles.infoCol}>
                <Text
                  style={[
                    styles.inputLabel,
                    { color: isDark ? "#DCD0C3" : "#54463B" },
                  ]}
                >
                  Height <Text style={styles.optionalTag}>(Optional)</Text>
                </Text>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setActiveModal("height")}
                  style={[
                    styles.selectorBtn,
                    {
                      backgroundColor: isDark ? "#181512" : "#F9F4EE",
                      borderColor: isDark ? "#2D2620" : "#E6DBD0",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.selectorBtnText,
                      { color: isDark ? "#FFF4E6" : colors.textPrimary },
                    ]}
                    numberOfLines={1}
                  >
                    {height}
                  </Text>
                  <ChevronDown
                    size={14}
                    color={isDark ? "#8A7C70" : "#7D7063"}
                    strokeWidth={2.4}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Row 2: Weight & Activity Level */}
            <View style={styles.infoRow2Col}>
              <View style={styles.infoCol}>
                <Text
                  style={[
                    styles.inputLabel,
                    { color: isDark ? "#DCD0C3" : "#54463B" },
                  ]}
                >
                  Weight <Text style={styles.optionalTag}>(Optional)</Text>
                </Text>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setActiveModal("weight")}
                  style={[
                    styles.selectorBtn,
                    {
                      backgroundColor: isDark ? "#181512" : "#F9F4EE",
                      borderColor: isDark ? "#2D2620" : "#E6DBD0",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.selectorBtnText,
                      { color: isDark ? "#FFF4E6" : colors.textPrimary },
                    ]}
                    numberOfLines={1}
                  >
                    {weight}
                  </Text>
                  <ChevronDown
                    size={14}
                    color={isDark ? "#8A7C70" : "#7D7063"}
                    strokeWidth={2.4}
                  />
                </TouchableOpacity>
              </View>

              <View style={styles.infoCol}>
                <Text
                  style={[
                    styles.inputLabel,
                    { color: isDark ? "#DCD0C3" : "#54463B" },
                  ]}
                >
                  Activity Level <Text style={styles.optionalTag}>(Optional)</Text>
                </Text>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setActiveModal("activity")}
                  style={[
                    styles.selectorBtn,
                    {
                      backgroundColor: isDark ? "#181512" : "#F9F4EE",
                      borderColor: isDark ? "#2D2620" : "#E6DBD0",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.selectorBtnText,
                      { color: isDark ? "#FFF4E6" : colors.textPrimary },
                    ]}
                    numberOfLines={1}
                  >
                    {activityLevel}
                  </Text>
                  <ChevronDown
                    size={14}
                    color={isDark ? "#8A7C70" : "#7D7063"}
                    strokeWidth={2.4}
                  />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* ── 7. SAVE CHANGES BUTTON ── */}
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={handleSave}
            disabled={isSaving}
            style={[styles.saveChangesBtn, { backgroundColor: "#FF9826" }]}
          >
            {isSaving ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.saveChangesBtnText}>Save Changes</Text>
            )}
          </TouchableOpacity>

          {/* Bottom Spacing */}
          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* ── SELECTOR MODAL: HEIGHT ── */}
      <Modal
        visible={activeModal === "height"}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveModal("none")}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.pickerModalContainer,
              {
                backgroundColor: isDark ? "#211D19" : "#FFFFFF",
                borderColor: isDark ? "#332C25" : "#EFE6D9",
              },
            ]}
          >
            <View style={styles.pickerModalHeader}>
              <Text
                style={[
                  styles.pickerModalTitle,
                  { color: isDark ? "#FFF4E6" : colors.textPrimary },
                ]}
              >
                Select Height
              </Text>
              <TouchableOpacity onPress={() => setActiveModal("none")}>
                <X size={20} color={isDark ? "#B5AAA0" : "#7D7063"} />
              </TouchableOpacity>
            </View>
            <ScrollView style={{ maxHeight: 280 }}>
              {HEIGHT_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt}
                  onPress={() => {
                    setHeight(opt);
                    setActiveModal("none");
                  }}
                  style={[
                    styles.pickerOptionRow,
                    height === opt && {
                      backgroundColor: isDark
                        ? "rgba(255, 152, 38, 0.15)"
                        : "#FFF2E2",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.pickerOptionText,
                      {
                        color:
                          height === opt
                            ? "#FF9826"
                            : isDark
                            ? "#FFF4E6"
                            : colors.textPrimary,
                        fontWeight: height === opt ? "700" : "500",
                      },
                    ]}
                  >
                    {opt}
                  </Text>
                  {height === opt && (
                    <Check size={16} color="#FF9826" strokeWidth={2.4} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ── SELECTOR MODAL: WEIGHT ── */}
      <Modal
        visible={activeModal === "weight"}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveModal("none")}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.pickerModalContainer,
              {
                backgroundColor: isDark ? "#211D19" : "#FFFFFF",
                borderColor: isDark ? "#332C25" : "#EFE6D9",
              },
            ]}
          >
            <View style={styles.pickerModalHeader}>
              <Text
                style={[
                  styles.pickerModalTitle,
                  { color: isDark ? "#FFF4E6" : colors.textPrimary },
                ]}
              >
                Select Weight
              </Text>
              <TouchableOpacity onPress={() => setActiveModal("none")}>
                <X size={20} color={isDark ? "#B5AAA0" : "#7D7063"} />
              </TouchableOpacity>
            </View>
            <ScrollView style={{ maxHeight: 280 }}>
              {WEIGHT_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt}
                  onPress={() => {
                    setWeight(opt);
                    setActiveModal("none");
                  }}
                  style={[
                    styles.pickerOptionRow,
                    weight === opt && {
                      backgroundColor: isDark
                        ? "rgba(255, 152, 38, 0.15)"
                        : "#FFF2E2",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.pickerOptionText,
                      {
                        color:
                          weight === opt
                            ? "#FF9826"
                            : isDark
                            ? "#FFF4E6"
                            : colors.textPrimary,
                        fontWeight: weight === opt ? "700" : "500",
                      },
                    ]}
                  >
                    {opt}
                  </Text>
                  {weight === opt && (
                    <Check size={16} color="#FF9826" strokeWidth={2.4} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ── SELECTOR MODAL: ACTIVITY LEVEL ── */}
      <Modal
        visible={activeModal === "activity"}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveModal("none")}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.pickerModalContainer,
              {
                backgroundColor: isDark ? "#211D19" : "#FFFFFF",
                borderColor: isDark ? "#332C25" : "#EFE6D9",
              },
            ]}
          >
            <View style={styles.pickerModalHeader}>
              <Text
                style={[
                  styles.pickerModalTitle,
                  { color: isDark ? "#FFF4E6" : colors.textPrimary },
                ]}
              >
                Select Activity Level
              </Text>
              <TouchableOpacity onPress={() => setActiveModal("none")}>
                <X size={20} color={isDark ? "#B5AAA0" : "#7D7063"} />
              </TouchableOpacity>
            </View>
            <ScrollView style={{ maxHeight: 280 }}>
              {ACTIVITY_LEVELS.map((opt) => (
                <TouchableOpacity
                  key={opt}
                  onPress={() => {
                    setActivityLevel(opt);
                    setActiveModal("none");
                  }}
                  style={[
                    styles.pickerOptionRow,
                    activityLevel === opt && {
                      backgroundColor: isDark
                        ? "rgba(255, 152, 38, 0.15)"
                        : "#FFF2E2",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.pickerOptionText,
                      {
                        color:
                          activityLevel === opt
                            ? "#FF9826"
                            : isDark
                            ? "#FFF4E6"
                            : colors.textPrimary,
                        fontWeight: activityLevel === opt ? "700" : "500",
                      },
                    ]}
                  >
                    {opt}
                  </Text>
                  {activityLevel === opt && (
                    <Check size={16} color="#FF9826" strokeWidth={2.4} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ── SELECTOR MODAL: COUNTRY CODE ── */}
      <Modal
        visible={activeModal === "country"}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveModal("none")}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.pickerModalContainer,
              {
                backgroundColor: isDark ? "#211D19" : "#FFFFFF",
                borderColor: isDark ? "#332C25" : "#EFE6D9",
              },
            ]}
          >
            <View style={styles.pickerModalHeader}>
              <Text
                style={[
                  styles.pickerModalTitle,
                  { color: isDark ? "#FFF4E6" : colors.textPrimary },
                ]}
              >
                Select Country Code
              </Text>
              <TouchableOpacity onPress={() => setActiveModal("none")}>
                <X size={20} color={isDark ? "#B5AAA0" : "#7D7063"} />
              </TouchableOpacity>
            </View>
            <ScrollView style={{ maxHeight: 280 }}>
              {COUNTRY_CODES.map((opt) => (
                <TouchableOpacity
                  key={opt.code + opt.country}
                  onPress={() => {
                    setCountryCode(opt);
                    setActiveModal("none");
                  }}
                  style={[
                    styles.pickerOptionRow,
                    countryCode.code === opt.code && {
                      backgroundColor: isDark
                        ? "rgba(255, 152, 38, 0.15)"
                        : "#FFF2E2",
                    },
                  ]}
                >
                  <Text style={{ fontSize: 18, marginRight: 8 }}>{opt.flag}</Text>
                  <Text
                    style={[
                      styles.pickerOptionText,
                      {
                        flex: 1,
                        color:
                          countryCode.code === opt.code
                            ? "#FF9826"
                            : isDark
                            ? "#FFF4E6"
                            : colors.textPrimary,
                        fontWeight: countryCode.code === opt.code ? "700" : "500",
                      },
                    ]}
                  >
                    {opt.country} ({opt.code})
                  </Text>
                  {countryCode.code === opt.code && (
                    <Check size={16} color="#FF9826" strokeWidth={2.4} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ── SELECTOR MODAL: CHANGE PHOTO ── */}
      <Modal
        visible={activeModal === "photo"}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveModal("none")}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.pickerModalContainer,
              {
                backgroundColor: isDark ? "#211D19" : "#FFFFFF",
                borderColor: isDark ? "#332C25" : "#EFE6D9",
              },
            ]}
          >
            <View style={styles.pickerModalHeader}>
              <Text
                style={[
                  styles.pickerModalTitle,
                  { color: isDark ? "#FFF4E6" : colors.textPrimary },
                ]}
              >
                Choose Profile Photo
              </Text>
              <TouchableOpacity onPress={() => setActiveModal("none")}>
                <X size={20} color={isDark ? "#B5AAA0" : "#7D7063"} />
              </TouchableOpacity>
            </View>

            <Text
              style={[
                styles.modalSubheading,
                { color: isDark ? "#B5AAA0" : "#7D7063" },
              ]}
            >
              Select a CookVerse avatar preset or enter a direct image URL.
            </Text>

            <ScrollView style={{ maxHeight: 240 }}>
              {AVATAR_PRESETS.map((preset) => (
                <TouchableOpacity
                  key={preset.id}
                  onPress={() => {
                    if (preset.uri === "demoDark" || preset.uri === "demoLight") {
                      setAvatarUrl("");
                    } else {
                      setAvatarUrl(preset.uri);
                    }
                    setActiveModal("none");
                  }}
                  style={styles.pickerOptionRow}
                >
                  <View
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 16,
                      borderWidth: 1.5,
                      borderColor: "#FF9826",
                      overflow: "hidden",
                      marginRight: 10,
                    }}
                  >
                    <Image
                      source={getUserAvatarSource(
                        preset.uri.startsWith("http") ? preset.uri : undefined,
                        isDark
                      )}
                      style={{ width: "100%", height: "100%" }}
                    />
                  </View>
                  <Text
                    style={[
                      styles.pickerOptionText,
                      { color: isDark ? "#FFF4E6" : colors.textPrimary },
                    ]}
                  >
                    {preset.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={{ marginTop: 14 }}>
              <Text
                style={[
                  styles.inputLabel,
                  { color: isDark ? "#DCD0C3" : "#54463B" },
                ]}
              >
                Or Image URL
              </Text>
              <TextInput
                style={[
                  styles.inputField,
                  {
                    backgroundColor: isDark ? "#181512" : "#F9F4EE",
                    borderColor: isDark ? "#2D2620" : "#E6DBD0",
                    color: isDark ? "#FFF4E6" : colors.textPrimary,
                  },
                ]}
                value={customPhotoUrl}
                onChangeText={setCustomPhotoUrl}
                placeholder="https://example.com/avatar.jpg"
                placeholderTextColor={isDark ? "#6E6256" : "#A6988B"}
                autoCapitalize="none"
              />
              {customPhotoUrl.trim().length > 0 && (
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => {
                    setAvatarUrl(customPhotoUrl.trim());
                    setActiveModal("none");
                  }}
                  style={[
                    styles.primaryModalBtn,
                    { backgroundColor: "#FF9826", marginTop: 10 },
                  ]}
                >
                  <Text style={styles.primaryModalBtnText}>Use Image URL</Text>
                </TouchableOpacity>
              )}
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
  flexContainer: {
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
    paddingBottom: 10,
    gap: 10,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitleContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 21,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  headerSubtitle: {
    fontSize: 11.5,
    fontWeight: "500",
    marginTop: 1,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 32,
  },
  bannerCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 18,
    overflow: "hidden",
  },
  bannerTextCol: {
    flex: 1,
    paddingRight: 8,
  },
  bannerTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#FFF4E6",
    letterSpacing: -0.3,
    lineHeight: 22,
  },
  bannerTitleHighlight: {
    color: "#FF9826",
  },
  bannerSubtitle: {
    fontSize: 11,
    fontWeight: "500",
    marginTop: 6,
    lineHeight: 15,
  },
  bannerImageWrapper: {
    width: 86,
    height: 86,
    alignItems: "center",
    justifyContent: "center",
  },
  bannerChefImage: {
    width: 86,
    height: 86,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
    marginTop: 6,
    paddingLeft: 2,
  },
  sectionIconPill: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitleBlock: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 14.5,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  sectionSubtitle: {
    fontSize: 11,
    fontWeight: "500",
    marginTop: 1,
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  avatarRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginBottom: 14,
  },
  avatarWrapper: {
    position: "relative",
  },
  avatarBorder: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    overflow: "hidden",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  cameraBadge: {
    position: "absolute",
    bottom: -2,
    right: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#FF9826",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#211D19",
  },
  avatarActions: {
    flex: 1,
    gap: 4,
  },
  changePhotoBtn: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    borderWidth: 1,
  },
  changePhotoText: {
    fontSize: 12,
    fontWeight: "700",
  },
  photoHintText: {
    fontSize: 10.5,
    fontWeight: "500",
    marginLeft: 2,
  },
  inputGroup: {
    marginTop: 12,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 6,
    letterSpacing: -0.1,
  },
  optionalTag: {
    fontSize: 10.5,
    fontWeight: "500",
    opacity: 0.7,
  },
  inputField: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 13.5,
    fontWeight: "600",
  },
  readOnlyInput: {
    opacity: 0.75,
  },
  phoneRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  countryCodeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  countryFlag: {
    fontSize: 16,
  },
  countryCodeText: {
    fontSize: 13,
    fontWeight: "700",
  },
  phoneInput: {
    flex: 1,
  },
  grid2Col: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  primaryDietCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    width: "48%",
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  dietIconWrapper: {
    width: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryDietText: {
    fontSize: 12.5,
    letterSpacing: -0.2,
    flex: 1,
  },
  subCategoryHeading: {
    fontSize: 12.5,
    fontWeight: "800",
    marginTop: 18,
    marginBottom: 10,
    letterSpacing: -0.1,
  },
  restrictionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  restrictionChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    width: "31.5%",
    borderRadius: 12,
    borderWidth: 1.2,
    paddingHorizontal: 8,
    paddingVertical: 9,
    justifyContent: "center",
  },
  restrictionText: {
    fontSize: 11,
    letterSpacing: -0.1,
  },
  goalCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    width: "48%",
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 12,
    paddingVertical: 13,
  },
  goalIconWrapper: {
    width: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  goalText: {
    fontSize: 12,
    letterSpacing: -0.2,
    flex: 1,
  },
  infoRow2Col: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },
  infoCol: {
    flex: 1,
  },
  selectorBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  selectorBtnText: {
    fontSize: 12.5,
    fontWeight: "600",
    flex: 1,
  },
  saveChangesBtn: {
    height: 50,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
    marginBottom: 16,
    shadowColor: "#FF9826",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 3,
  },
  saveChangesBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  pickerModalContainer: {
    width: "100%",
    maxWidth: 340,
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
  },
  pickerModalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  pickerModalTitle: {
    fontSize: 16,
    fontWeight: "800",
  },
  modalSubheading: {
    fontSize: 11.5,
    fontWeight: "500",
    marginBottom: 12,
    lineHeight: 16,
  },
  pickerOptionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 11,
    paddingHorizontal: 10,
    borderRadius: 10,
    marginVertical: 2,
  },
  pickerOptionText: {
    fontSize: 13.5,
  },
  primaryModalBtn: {
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryModalBtnText: {
    color: "#FFFFFF",
    fontSize: 13.5,
    fontWeight: "700",
  },
});
