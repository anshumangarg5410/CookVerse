import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  Image,
  TextInput,
  ActivityIndicator,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  ChevronLeft,
  ArrowRight,
  Leaf,
  Utensils,
  Sprout,
  Egg,
  Scale,
  TrendingDown,
  TrendingUp,
  Dumbbell,
  Heart,
  Zap,
  Calendar,
  Ruler,
  Activity,
  Check,
} from "lucide-react-native";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { authService } from "../../services/authService";

const DIET_TYPES = [
  { id: "Vegetarian", label: "Vegetarian", icon: Leaf },
  { id: "Non-Vegetarian", label: "Non-Vegetarian", icon: Utensils },
  { id: "Vegan", label: "Vegan", icon: Sprout },
  { id: "Eggetarian", label: "Eggetarian", icon: Egg },
];

const RESTRICTIONS = [
  "Gluten Free",
  "Dairy Free",
  "Nut Free",
  "Low Carb",
  "Keto",
  "Low Sodium",
];

const HEALTH_GOALS = [
  { id: "Maintain Weight", label: "Maintain Weight", icon: Scale },
  { id: "Lose Weight", label: "Lose Weight", icon: TrendingDown },
  { id: "Gain Weight", label: "Gain Weight", icon: TrendingUp },
  { id: "Build Muscle", label: "Build Muscle", icon: Dumbbell },
  { id: "Eat Healthier", label: "Eat Healthier", icon: Heart },
  { id: "Improve Stamina", label: "Improve Stamina", icon: Zap },
];

const ACTIVITY_LEVELS = [
  "Sedentary",
  "Lightly Active",
  "Moderately Active",
  "Very Active",
  "Extremely Active",
];

export default function PersonalizationScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { setHasCompletedPersonalization, currentUser, refreshProfile } = useAuth();

  // Wizard Step: 1, 2, 3, 4 (Completion)
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1: Dietary Preferences
  const [selectedDiet, setSelectedDiet] = useState<string>("Vegetarian");
  const [selectedRestrictions, setSelectedRestrictions] = useState<string[]>([]);

  // Step 2: Health Goals
  const [selectedGoals, setSelectedGoals] = useState<string[]>(["Maintain Weight"]);

  // Step 3: Optional Details
  const [age, setAge] = useState<string>("25");
  const [height, setHeight] = useState<string>("5'8\" (173 cm)");
  const [weight, setWeight] = useState<string>("70 kg");
  const [activityLevel, setActivityLevel] = useState<string>("Moderately Active");
  const [showActivityPicker, setShowActivityPicker] = useState<boolean>(false);

  const [saving, setSaving] = useState<boolean>(false);

  const toggleRestriction = (item: string) => {
    if (selectedRestrictions.includes(item)) {
      setSelectedRestrictions(selectedRestrictions.filter((r) => r !== item));
    } else {
      setSelectedRestrictions([...selectedRestrictions, item]);
    }
  };

  const toggleGoal = (goalId: string) => {
    if (selectedGoals.includes(goalId)) {
      if (selectedGoals.length > 1) {
        setSelectedGoals(selectedGoals.filter((g) => g !== goalId));
      }
    } else {
      setSelectedGoals([...selectedGoals, goalId]);
    }
  };

  const handleNextStep = () => {
    if (step === 1) setStep(2);
    else if (step === 2) setStep(3);
    else if (step === 3) setStep(4);
  };

  const handleBackStep = () => {
    if (step === 2) setStep(1);
    else if (step === 3) setStep(2);
    else if (step === 4) setStep(3);
  };

  const handleSkip = () => {
    // Skipping advances to next step or completes
    if (step === 1) setStep(2);
    else if (step === 2) setStep(3);
    else if (step === 3) setStep(4);
    else finishSetup();
  };

  const finishSetup = async () => {
    if (saving) return;
    setSaving(true);

    try {
      // Persist preferences to backend
      await authService.updatePreferences({
        preferences: {
          dietaryPreference: selectedDiet,
          dietaryExclusions: selectedRestrictions,
          allergies: [],
          healthGoals: selectedGoals,
          favoriteCuisines: [],
        },
        dietaryPreferences: [selectedDiet, ...selectedRestrictions],
        nutritionGoals: {
          goal: selectedGoals[0] || "Eat Healthier",
          targetWeight: weight,
          age: age ? parseInt(age, 10) : undefined,
          height,
          weight,
          activityLevel,
        },
        // @ts-ignore
        onboardingCompleted: true,
      }).catch((err) => console.warn("Could not save preferences to backend:", err));

      await refreshProfile().catch(() => null);
      await setHasCompletedPersonalization(true);

      // Navigate into the main application
      router.replace("/(tabs)");
    } catch (err) {
      console.warn("Personalization finish error:", err);
      await setHasCompletedPersonalization(true);
      router.replace("/(tabs)");
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? "light" : "dark"} />

      {/* Top Bar (Steps 1-3) */}
      {step < 4 ? (
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={step > 1 ? handleBackStep : undefined}
            activeOpacity={0.7}
            style={[
              styles.backButton,
              { backgroundColor: isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.06)" },
              step === 1 && styles.buttonHidden,
            ]}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <ChevronLeft size={24} color={colors.textPrimary} />
          </TouchableOpacity>

          {/* Step Progress Segments */}
          <View style={styles.progressContainer}>
            <View style={styles.segmentsRow}>
              <View style={[styles.segment, step >= 1 && styles.segmentActive]} />
              <View style={[styles.segment, step >= 2 && styles.segmentActive]} />
              <View style={[styles.segment, step >= 3 && styles.segmentActive]} />
            </View>
            <Text style={styles.stepIndicatorText}>Step {step} of 3</Text>
          </View>

          {/* Skip for Now */}
          <TouchableOpacity
            onPress={handleSkip}
            activeOpacity={0.7}
            style={styles.skipButton}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          step === 4 && styles.scrollContentCenter,
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── STEP 1: DIETARY PREFERENCES ── */}
        {step === 1 && (
          <View style={styles.stepWrapper}>
            <View style={styles.stepHeader}>
              <Text style={styles.stepTitle}>
                What's Your <Text style={styles.orangeText}>Dietary Preference?</Text>
              </Text>
              <Text style={styles.stepDescription}>
                Tell us about your food preferences so we can personalize your experience.
              </Text>
            </View>

            {/* Primary Diet Type Grid */}
            <View style={styles.dietGrid}>
              {DIET_TYPES.map((diet) => {
                const IconComponent = diet.icon;
                const isSelected = selectedDiet === diet.id;
                return (
                  <TouchableOpacity
                    key={diet.id}
                    onPress={() => setSelectedDiet(diet.id)}
                    activeOpacity={0.85}
                    style={[
                      styles.dietCard,
                      isSelected && styles.dietCardActive,
                    ]}
                  >
                    {isSelected && (
                      <View style={styles.checkBadge}>
                        <Check size={11} color="#0D0C0A" strokeWidth={3} />
                      </View>
                    )}
                    <IconComponent
                      size={28}
                      color={isSelected ? "#FF9826" : "#20A45A"}
                      style={styles.dietIcon}
                    />
                    <Text
                      style={[
                        styles.dietLabel,
                        isSelected && styles.dietLabelActive,
                      ]}
                    >
                      {diet.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Additional Restrictions */}
            <View style={styles.restrictionsSection}>
              <Text style={styles.sectionSubtitle}>Additional Dietary Restrictions</Text>
              <View style={styles.chipsWrap}>
                {RESTRICTIONS.map((item) => {
                  const isSelected = selectedRestrictions.includes(item);
                  return (
                    <TouchableOpacity
                      key={item}
                      onPress={() => toggleRestriction(item)}
                      activeOpacity={0.8}
                      style={[
                        styles.chip,
                        isSelected && styles.chipActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          isSelected && styles.chipTextActive,
                        ]}
                      >
                        {item}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </View>
        )}

        {/* ── STEP 2: HEALTH GOALS ── */}
        {step === 2 && (
          <View style={styles.stepWrapper}>
            <View style={styles.stepHeader}>
              <Text style={styles.stepTitle}>
                What Are Your <Text style={styles.orangeText}>Health Goals?</Text>
              </Text>
              <Text style={styles.stepDescription}>
                This helps us suggest the best recipes and meal plans for you.
              </Text>
            </View>

            {/* Health Goals Grid */}
            <View style={styles.goalsGrid}>
              {HEALTH_GOALS.map((goal) => {
                const IconComponent = goal.icon;
                const isSelected = selectedGoals.includes(goal.id);
                return (
                  <TouchableOpacity
                    key={goal.id}
                    onPress={() => toggleGoal(goal.id)}
                    activeOpacity={0.85}
                    style={[
                      styles.goalCard,
                      isSelected && styles.goalCardActive,
                    ]}
                  >
                    {isSelected && (
                      <View style={styles.checkBadge}>
                        <Check size={11} color="#0D0C0A" strokeWidth={3} />
                      </View>
                    )}
                    <IconComponent
                      size={24}
                      color={isSelected ? "#FF9826" : "#B5AAA0"}
                      style={styles.goalIcon}
                    />
                    <Text
                      style={[
                        styles.goalLabel,
                        isSelected && styles.goalLabelActive,
                      ]}
                    >
                      {goal.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* ── STEP 3: OPTIONAL DETAILS ── */}
        {step === 3 && (
          <View style={styles.stepWrapper}>
            <View style={styles.stepHeader}>
              <Text style={styles.stepTitle}>
                A Few More Details <Text style={styles.optionalTag}>(Optional)</Text>
              </Text>
              <Text style={styles.stepDescription}>
                These details help us provide better recommendations.
              </Text>
            </View>

            {/* Details Fields */}
            <View style={styles.detailsForm}>
              <View style={styles.detailsRow}>
                {/* Age */}
                <View style={styles.detailsCol}>
                  <Text style={styles.fieldLabel}>Age</Text>
                  <View style={styles.inputWrapper}>
                    <Calendar size={16} color="#B5AAA0" style={styles.fieldIcon} />
                    <TextInput
                      value={age}
                      onChangeText={setAge}
                      placeholder="25"
                      placeholderTextColor="#7A726A"
                      keyboardType="numeric"
                      style={styles.fieldInput}
                    />
                  </View>
                </View>

                {/* Height */}
                <View style={styles.detailsCol}>
                  <Text style={styles.fieldLabel}>Height</Text>
                  <View style={styles.inputWrapper}>
                    <Ruler size={16} color="#B5AAA0" style={styles.fieldIcon} />
                    <TextInput
                      value={height}
                      onChangeText={setHeight}
                      placeholder={'5\'8" (173 cm)'}
                      placeholderTextColor="#7A726A"
                      style={styles.fieldInput}
                    />
                  </View>
                </View>
              </View>

              <View style={styles.detailsRow}>
                {/* Weight */}
                <View style={styles.detailsCol}>
                  <Text style={styles.fieldLabel}>Weight</Text>
                  <View style={styles.inputWrapper}>
                    <Activity size={16} color="#B5AAA0" style={styles.fieldIcon} />
                    <TextInput
                      value={weight}
                      onChangeText={setWeight}
                      placeholder="70 kg"
                      placeholderTextColor="#7A726A"
                      style={styles.fieldInput}
                    />
                  </View>
                </View>

                {/* Activity Level Selector */}
                <View style={styles.detailsCol}>
                  <Text style={styles.fieldLabel}>Activity Level</Text>
                  <TouchableOpacity
                    onPress={() => setShowActivityPicker(!showActivityPicker)}
                    activeOpacity={0.8}
                    style={styles.inputWrapper}
                  >
                    <Text style={styles.pickerText} numberOfLines={1}>
                      {activityLevel}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Activity Picker List */}
              {showActivityPicker && (
                <View style={styles.pickerListContainer}>
                  {ACTIVITY_LEVELS.map((lvl) => (
                    <TouchableOpacity
                      key={lvl}
                      onPress={() => {
                        setActivityLevel(lvl);
                        setShowActivityPicker(false);
                      }}
                      style={[
                        styles.pickerItem,
                        activityLevel === lvl && styles.pickerItemActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.pickerItemText,
                          activityLevel === lvl && styles.pickerItemTextActive,
                        ]}
                      >
                        {lvl}
                      </Text>
                      {activityLevel === lvl && (
                        <Check size={14} color="#FF9826" strokeWidth={2.5} />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          </View>
        )}

        {/* ── STEP 4: YOU'RE ALL SET! ── */}
        {step === 4 && (
          <View style={styles.allSetWrapper}>
            {/* Celebratory Mascot Illustration */}
            <View style={styles.mascotWrapper}>
              <Image
                source={require("../../assets/images/onboarding/cookverse-success-mascot.png")}
                style={styles.mascotImage}
                resizeMode="contain"
              />
            </View>

            <Text style={styles.allSetHeading}>You're All Set! 🎉</Text>
            <Text style={styles.allSetDescription}>
              Welcome to CookVerse! Let's make something amazing today.
            </Text>

            {/* Go to Home Button */}
            <TouchableOpacity
              onPress={finishSetup}
              disabled={saving}
              activeOpacity={0.88}
              style={[styles.primaryButton, saving && styles.buttonDisabled]}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Text style={styles.primaryButtonText}>Go to Home</Text>
                  <ArrowRight size={18} color="#FFFFFF" strokeWidth={2.4} />
                </>
              )}
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Bottom Sticky Action for Steps 1-3 */}
      {step < 4 ? (
        <View style={styles.bottomArea}>
          <TouchableOpacity
            onPress={step === 3 ? handleNextStep : handleNextStep}
            activeOpacity={0.88}
            style={styles.primaryButton}
          >
            <Text style={styles.primaryButtonText}>
              {step === 3 ? "Complete Setup" : "Next"}
            </Text>
            <ArrowRight size={18} color="#FFFFFF" strokeWidth={2.4} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleSkip}
            activeOpacity={0.7}
            style={styles.skipForNowButton}
          >
            <Text style={styles.skipForNowText}>Skip for Now</Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0D0C0A",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
    height: 52,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  buttonHidden: {
    opacity: 0,
  },
  progressContainer: {
    alignItems: "center",
    gap: 4,
  },
  segmentsRow: {
    flexDirection: "row",
    gap: 6,
  },
  segment: {
    width: 24,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  },
  segmentActive: {
    backgroundColor: "#FF9826",
  },
  stepIndicatorText: {
    color: "#B5AAA0",
    fontSize: 11,
    fontWeight: "600",
  },
  skipButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  skipText: {
    color: "#B5AAA0",
    fontSize: 13.5,
    fontWeight: "600",
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 24,
  },
  scrollContentCenter: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  stepWrapper: {
    width: "100%",
  },
  stepHeader: {
    marginBottom: 24,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#FFF4E6",
    letterSpacing: -0.4,
  },
  orangeText: {
    color: "#FF9826",
  },
  optionalTag: {
    fontSize: 16,
    color: "#B5AAA0",
    fontWeight: "500",
  },
  stepDescription: {
    fontSize: 13.5,
    color: "#B5AAA0",
    marginTop: 6,
    lineHeight: 19,
  },
  dietGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 24,
  },
  dietCard: {
    width: "48%",
    backgroundColor: "#191613",
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: "#332C25",
    paddingVertical: 20,
    paddingHorizontal: 12,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  dietCardActive: {
    borderColor: "#FF9826",
    backgroundColor: "rgba(255, 152, 38, 0.12)",
  },
  checkBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#FF9826",
    alignItems: "center",
    justifyContent: "center",
  },
  dietIcon: {
    marginBottom: 10,
  },
  dietLabel: {
    color: "#FFF4E6",
    fontSize: 14,
    fontWeight: "700",
    textAlign: "center",
  },
  dietLabelActive: {
    color: "#FF9826",
  },
  restrictionsSection: {
    marginTop: 8,
  },
  sectionSubtitle: {
    color: "#FFF4E6",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 12,
  },
  chipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#191613",
    borderWidth: 1,
    borderColor: "#332C25",
  },
  chipActive: {
    backgroundColor: "rgba(255, 152, 38, 0.18)",
    borderColor: "#FF9826",
  },
  chipText: {
    color: "#B5AAA0",
    fontSize: 13,
    fontWeight: "600",
  },
  chipTextActive: {
    color: "#FF9826",
  },
  goalsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 20,
  },
  goalCard: {
    width: "48%",
    backgroundColor: "#191613",
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: "#332C25",
    paddingVertical: 18,
    paddingHorizontal: 12,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  goalCardActive: {
    borderColor: "#FF9826",
    backgroundColor: "rgba(255, 152, 38, 0.12)",
  },
  goalIcon: {
    marginBottom: 8,
  },
  goalLabel: {
    color: "#FFF4E6",
    fontSize: 13,
    fontWeight: "700",
    textAlign: "center",
  },
  goalLabelActive: {
    color: "#FF9826",
  },
  detailsForm: {
    width: "100%",
    gap: 14,
  },
  detailsRow: {
    flexDirection: "row",
    gap: 12,
  },
  detailsCol: {
    flex: 1,
  },
  fieldLabel: {
    color: "#FFF4E6",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#191613",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#332C25",
    paddingHorizontal: 12,
    height: 48,
  },
  fieldIcon: {
    marginRight: 8,
  },
  fieldInput: {
    flex: 1,
    color: "#FFF4E6",
    fontSize: 14,
    height: "100%",
  },
  pickerText: {
    color: "#FFF4E6",
    fontSize: 13,
    fontWeight: "500",
  },
  pickerListContainer: {
    backgroundColor: "#191613",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#332C25",
    marginTop: 4,
    overflow: "hidden",
  },
  pickerItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#26221E",
  },
  pickerItemActive: {
    backgroundColor: "rgba(255, 152, 38, 0.1)",
  },
  pickerItemText: {
    color: "#B5AAA0",
    fontSize: 13.5,
  },
  pickerItemTextActive: {
    color: "#FF9826",
    fontWeight: "700",
  },
  allSetWrapper: {
    alignItems: "center",
    paddingHorizontal: 20,
    width: "100%",
  },
  mascotWrapper: {
    width: 220,
    height: 220,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  mascotImage: {
    width: "100%",
    height: "100%",
  },
  allSetHeading: {
    fontSize: 28,
    fontWeight: "800",
    color: "#FFF4E6",
    textAlign: "center",
    marginBottom: 8,
  },
  allSetDescription: {
    fontSize: 14,
    lineHeight: 21,
    color: "#B5AAA0",
    textAlign: "center",
    marginBottom: 32,
    maxWidth: 280,
  },
  bottomArea: {
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === "ios" ? 16 : 24,
    alignItems: "center",
    backgroundColor: "#0D0C0A",
  },
  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    width: "100%",
    height: 52,
    borderRadius: 26,
    backgroundColor: "#FF9826",
    shadowColor: "#FF9826",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 6,
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  skipForNowButton: {
    marginTop: 12,
    paddingVertical: 6,
  },
  skipForNowText: {
    color: "#B5AAA0",
    fontSize: 13,
    fontWeight: "600",
  },
});
