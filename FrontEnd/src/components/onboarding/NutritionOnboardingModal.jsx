import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  Sparkles,
  ShieldCheck,
  ChevronRight,
  ChevronLeft,
  X,
  Scale,
  Activity,
  Check,
  Info,
  Flame,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import productService from "../../services/productService";

export const HEALTH_GOALS_OPTIONS = [
  { id: "General healthy eating", label: "General healthy eating", desc: "Balanced whole foods and daily nutrition" },
  { id: "Fitness and muscle building", label: "Fitness and muscle building", desc: "Prioritize protein, energy, and recovery" },
  { id: "Weight management", label: "Weight management", desc: "Mindful portion sizes and caloric balance" },
  { id: "Weight loss", label: "Weight loss", desc: "Calorie awareness and nutrient density" },
  { id: "Healthy weight gain", label: "Healthy weight gain", desc: "Nutrient-rich calorie and protein density" },
  { id: "Better nutritional balance", label: "Better nutritional balance", desc: "Optimal fiber, micro, and macro nutrients" },
  { id: "Lower sugar consumption", label: "Lower sugar consumption", desc: "Screen for free sugars and added sweeteners" },
  { id: "Lower sodium consumption", label: "Lower sodium consumption", desc: "Screen for high salt formulations" },
  { id: "Monitoring saturated fat", label: "Monitoring saturated fat", desc: "Screen for palm, trans, and saturated fats" },
  { id: "Understanding ingredients and food labels", label: "Understanding ingredients and food labels", desc: "Decipher food additives and packaging claims" },
  { id: "Vegetarian or vegan nutrition", label: "Vegetarian or vegan nutrition", desc: "Plant-based nutrient and protein tracking" },
  { id: "Other personal goals", label: "Other personal goals", desc: "Specify your custom dietary focus" },
];

export const DIETARY_PREFERENCES_OPTIONS = [
  "Vegetarian",
  "Vegan",
  "Eggetarian",
  "Other dietary preferences",
];

export const COMMON_ALLERGIES = [
  "Gluten",
  "Dairy",
  "Nuts",
  "Eggs",
  "Soy",
  "Shellfish",
  "Fish",
  "Peanuts",
];

export const ACTIVITY_LEVELS = [
  { id: "Sedentary", label: "Sedentary", desc: "Little to no regular exercise" },
  { id: "Lightly Active", label: "Lightly Active", desc: "Light exercise 1-3 days/week" },
  { id: "Moderately Active", label: "Moderately Active", desc: "Moderate exercise 3-5 days/week" },
  { id: "Very Active", label: "Very Active", desc: "Hard exercise 6-7 days/week" },
  { id: "Extra Active", label: "Extra Active", desc: "Very hard physical labor or athletic training" },
];

export default function NutritionOnboardingModal({ isOpen, onClose, onCompleted }) {
  const { user, updateUser } = useAuth();
  const { isDark } = useTheme();

  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State initialized from user profile if existing
  const currentProfile = user?.nutritionProfile || {};

  const [age, setAge] = useState(currentProfile.age ? String(currentProfile.age) : "");
  const [sex, setSex] = useState(currentProfile.sex || "");
  const [heightCm, setHeightCm] = useState(currentProfile.heightCm ? String(currentProfile.heightCm) : "");
  const [currentWeightKg, setCurrentWeightKg] = useState(currentProfile.currentWeightKg ? String(currentProfile.currentWeightKg) : "");
  const [targetWeightKg, setTargetWeightKg] = useState(currentProfile.targetWeightKg ? String(currentProfile.targetWeightKg) : "");
  const [activityLevel, setActivityLevel] = useState(currentProfile.activityLevel || "Moderately Active");

  const [selectedGoals, setSelectedGoals] = useState(
    Array.isArray(currentProfile.healthGoals) && currentProfile.healthGoals.length > 0
      ? currentProfile.healthGoals
      : ["General healthy eating"]
  );
  const [otherGoalText, setOtherGoalText] = useState(currentProfile.healthGoalsOther || "");

  const [selectedDiet, setSelectedDiet] = useState(
    Array.isArray(currentProfile.dietaryPreferences) ? currentProfile.dietaryPreferences : []
  );
  const [selectedAllergies, setSelectedAllergies] = useState(
    Array.isArray(currentProfile.allergies) ? currentProfile.allergies : []
  );
  const [customAllergyInput, setCustomAllergyInput] = useState("");

  if (!isOpen) return null;

  const toggleGoal = (id) => {
    setSelectedGoals((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev; // Keep at least one
        return prev.filter((item) => item !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  const toggleDiet = (pref) => {
    setSelectedDiet((prev) =>
      prev.includes(pref) ? prev.filter((item) => item !== pref) : [...prev, pref]
    );
  };

  const toggleAllergy = (allergy) => {
    setSelectedAllergies((prev) =>
      prev.includes(allergy) ? prev.filter((item) => item !== allergy) : [...prev, allergy]
    );
  };

  const addCustomAllergy = () => {
    const clean = customAllergyInput.trim();
    if (clean && !selectedAllergies.includes(clean)) {
      setSelectedAllergies((prev) => [...prev, clean]);
      setCustomAllergyInput("");
    }
  };

  const removeAllergy = (allergy) => {
    setSelectedAllergies((prev) => prev.filter((item) => item !== allergy));
  };

  const handleSkip = () => {
    sessionStorage.setItem("cookverse_nutrition_onboarding_dismissed", "true");
    if (onClose) onClose();
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const payload = {
        onboardingCompleted: true,
        age: age ? parseInt(age, 10) : null,
        sex: sex || null,
        heightCm: heightCm ? parseFloat(heightCm) : null,
        currentWeightKg: currentWeightKg ? parseFloat(currentWeightKg) : null,
        targetWeightKg: targetWeightKg ? parseFloat(targetWeightKg) : null,
        activityLevel,
        healthGoals: selectedGoals,
        healthGoalsOther: selectedGoals.includes("Other personal goals") ? otherGoalText.trim() : "",
        dietaryPreferences: selectedDiet,
        allergies: selectedAllergies,
      };

      const res = await productService.updateNutritionProfile(payload);
      if (res.success && res.data) {
        toast.success("Personalized nutrition profile configured successfully!");
        if (updateUser) {
          updateUser({
            ...user,
            nutritionProfile: res.data.nutritionProfile,
            onboardingCompleted: true,
          });
        }
        if (onCompleted) onCompleted(res.data.nutritionProfile);
        if (onClose) onClose();
      } else {
        toast.error(res.message || "Failed to save nutrition profile. Please try again.");
      }
    } catch (err) {
      toast.error(err.message || "An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ duration: 0.2 }}
        className={`relative w-full max-w-2xl rounded-3xl border shadow-2xl overflow-hidden my-auto ${
          isDark
            ? "bg-[#14120F] border-white/10 text-stone-100"
            : "bg-white border-stone-200 text-stone-900"
        }`}
      >
        {/* Top Header Glow */}
        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#FF922E] via-amber-400 to-[#FF922E]" />

        {/* Modal Controls Bar */}
        <div className="px-6 pt-6 pb-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 text-[11px] font-bold tracking-wider uppercase rounded-full bg-[#FF922E]/10 text-[#FF922E] border border-[#FF922E]/20">
              Personalized Nutrition
            </span>
            <span className="text-xs text-stone-400 font-medium">Step {step} of 3</span>
          </div>

          <button
            type="button"
            onClick={handleSkip}
            className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/5 text-stone-400 hover:text-stone-200 transition-colors cursor-pointer"
            title="Skip for now"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Welcoming Subtitle Banner */}
        <div className="px-6 py-2">
          <h2 className="text-xl sm:text-2xl font-black font-serif tracking-tight text-stone-900 dark:text-white">
            {step === 1 && "Personal Information & Biometrics"}
            {step === 2 && "What does healthy eating mean to you?"}
            {step === 3 && "Dietary Preferences & Screening"}
          </h2>
          <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1 leading-relaxed">
            "Everyone has different nutritional needs. Let's personalize CookVerse to help you understand what you eat."
          </p>
        </div>

        {/* Dynamic Step Content */}
        <div className="px-6 py-4 max-h-[60vh] overflow-y-auto space-y-5">
          {/* ──── STEP 1: Personal Information ──── */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-[#FF922E]/5 border border-[#FF922E]/15 flex items-start gap-2.5 text-xs text-stone-600 dark:text-stone-300">
                <Info className="w-4 h-4 text-[#FF922E] shrink-0 mt-0.5" />
                <span>
                  CookVerse collects only the minimal information needed to calculate optional metric BMI screening and evaluate serving trade-offs. You may skip optional fields.
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Age */}
                <div>
                  <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
                    Age (years)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    placeholder="e.g. 28"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-white/10 bg-stone-50 dark:bg-white/5 text-stone-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#FF922E]/50"
                  />
                  <p className="text-[11px] text-stone-400 mt-1">Adult BMI standards apply to ages 18+</p>
                </div>

                {/* Sex (Optional) */}
                <div>
                  <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
                    Biological Sex <span className="text-[11px] font-normal text-stone-400">(Optional)</span>
                  </label>
                  <select
                    value={sex}
                    onChange={(e) => setSex(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-white/10 bg-stone-50 dark:bg-white/5 text-stone-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#FF922E]/50 cursor-pointer"
                  >
                    <option value="">Prefer not to say</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                  <p className="text-[11px] text-stone-400 mt-1">Nutrient limits are never derived from sex alone</p>
                </div>

                {/* Height */}
                <div>
                  <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
                    Height (cm)
                  </label>
                  <input
                    type="number"
                    min="50"
                    max="260"
                    placeholder="e.g. 175"
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-white/10 bg-stone-50 dark:bg-white/5 text-stone-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#FF922E]/50"
                  />
                </div>

                {/* Current Weight */}
                <div>
                  <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
                    Current Weight (kg)
                  </label>
                  <input
                    type="number"
                    min="20"
                    max="400"
                    step="0.5"
                    placeholder="e.g. 70"
                    value={currentWeightKg}
                    onChange={(e) => setCurrentWeightKg(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-white/10 bg-stone-50 dark:bg-white/5 text-stone-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#FF922E]/50"
                  />
                </div>

                {/* Target Weight (Optional) */}
                <div>
                  <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
                    Target Weight (kg) <span className="text-[11px] font-normal text-stone-400">(Optional)</span>
                  </label>
                  <input
                    type="number"
                    min="20"
                    max="400"
                    step="0.5"
                    placeholder="e.g. 68"
                    value={targetWeightKg}
                    onChange={(e) => setTargetWeightKg(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-white/10 bg-stone-50 dark:bg-white/5 text-stone-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#FF922E]/50"
                  />
                </div>

                {/* Activity Level */}
                <div>
                  <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
                    Activity Level
                  </label>
                  <select
                    value={activityLevel}
                    onChange={(e) => setActivityLevel(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-white/10 bg-stone-50 dark:bg-white/5 text-stone-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#FF922E]/50 cursor-pointer"
                  >
                    {ACTIVITY_LEVELS.map((lvl) => (
                      <option key={lvl.id} value={lvl.id}>
                        {lvl.label} - {lvl.desc}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* ──── STEP 2: Health and Fitness Goals ──── */}
          {step === 2 && (
            <div className="space-y-3">
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Select one or more goals to calibrate your product scanner and nutrient highlights:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {HEALTH_GOALS_OPTIONS.map((goal) => {
                  const isSelected = selectedGoals.includes(goal.id);
                  return (
                    <button
                      key={goal.id}
                      type="button"
                      onClick={() => toggleGoal(goal.id)}
                      className={`text-left p-3 rounded-2xl border transition-all cursor-pointer flex items-start gap-2.5 ${
                        isSelected
                          ? "bg-[#FF922E]/10 border-[#FF922E] text-stone-900 dark:text-white shadow-xs"
                          : "bg-stone-50 dark:bg-white/5 border-stone-200 dark:border-white/10 hover:border-stone-300 dark:hover:border-white/20 text-stone-700 dark:text-stone-300"
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-md mt-0.5 flex items-center justify-center shrink-0 border transition-colors ${
                          isSelected
                            ? "bg-[#FF922E] border-[#FF922E] text-white"
                            : "border-stone-300 dark:border-white/20"
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <div>
                        <div className="text-xs font-bold leading-snug">{goal.label}</div>
                        <div className="text-[11px] text-stone-400 dark:text-stone-400 leading-tight mt-0.5">
                          {goal.desc}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* If "Other personal goals" is selected, show custom text input */}
              {selectedGoals.includes("Other personal goals") && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="pt-2"
                >
                  <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
                    Describe your other personal nutrition goal:
                  </label>
                  <input
                    type="text"
                    maxLength={200}
                    placeholder="e.g., Low FODMAP, intermittent fasting window, renal considerations..."
                    value={otherGoalText}
                    onChange={(e) => setOtherGoalText(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-white/10 bg-stone-50 dark:bg-white/5 text-stone-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#FF922E]/50"
                  />
                </motion.div>
              )}
            </div>
          )}

          {/* ──── STEP 3: Dietary Preferences & Allergies ──── */}
          {step === 3 && (
            <div className="space-y-5">
              {/* Dietary Preferences */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-2">
                  Dietary Patterns (Optional)
                </label>
                <div className="flex flex-wrap gap-2">
                  {DIETARY_PREFERENCES_OPTIONS.map((diet) => {
                    const isSelected = selectedDiet.includes(diet);
                    return (
                      <button
                        key={diet}
                        type="button"
                        onClick={() => toggleDiet(diet)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-[#FF922E] border-[#FF922E] text-white shadow-2xs"
                            : "bg-stone-50 dark:bg-white/5 border-stone-200 dark:border-white/10 text-stone-700 dark:text-stone-300 hover:border-stone-300"
                        }`}
                      >
                        {diet}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Food Allergies / Avoidance */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    Food Allergies & Avoidances
                  </label>
                  <span className="text-[11px] text-amber-500 font-medium">Not inferred from diet</span>
                </div>

                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-600 dark:text-amber-400 mb-3">
                  ⚠️ CookVerse evaluates explicit allergen statements and ingredient words. Allergies are never inferred from dietary preferences alone.
                </div>

                <div className="flex flex-wrap gap-2 mb-3">
                  {COMMON_ALLERGIES.map((allergy) => {
                    const isSelected = selectedAllergies.includes(allergy);
                    return (
                      <button
                        key={allergy}
                        type="button"
                        onClick={() => toggleAllergy(allergy)}
                        className={`px-3 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-rose-500 border-rose-500 text-white"
                            : "bg-stone-50 dark:bg-white/5 border-stone-200 dark:border-white/10 text-stone-700 dark:text-stone-300 hover:border-stone-300"
                        }`}
                      >
                        {allergy}
                      </button>
                    );
                  })}
                </div>

                {/* Custom Allergy / Avoidance Input */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add custom ingredient to avoid (e.g. Sesame, Corn)..."
                    value={customAllergyInput}
                    onChange={(e) => setCustomAllergyInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addCustomAllergy();
                      }
                    }}
                    className="flex-1 px-3 py-2 rounded-xl border border-stone-200 dark:border-white/10 bg-stone-50 dark:bg-white/5 text-stone-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-[#FF922E]/50"
                  />
                  <button
                    type="button"
                    onClick={addCustomAllergy}
                    className="px-3.5 py-2 rounded-xl bg-stone-900 dark:bg-white text-white dark:text-stone-900 text-xs font-bold hover:bg-stone-800 transition-colors cursor-pointer"
                  >
                    Add
                  </button>
                </div>

                {/* List of active custom tags */}
                {selectedAllergies.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {selectedAllergies.map((all) => (
                      <span
                        key={all}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-rose-500/10 text-rose-500 border border-rose-500/20"
                      >
                        {all}
                        <button
                          type="button"
                          onClick={() => removeAllergy(all)}
                          className="hover:text-rose-700 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Authoritative Thresholds Note */}
              <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-600 dark:text-emerald-400">
                <div className="font-bold flex items-center gap-1.5 mb-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  Authoritative Screening Defaults Ready
                </div>
                CookVerse starts with WHO dietary screening benchmarks (Free sugars &lt;10% of intake, sodium &lt;2,000mg/day, saturated fat &lt;10%). You can customize any threshold later in your Profile settings.
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="px-6 py-4 border-t border-stone-100 dark:border-white/10 flex items-center justify-between bg-stone-50/50 dark:bg-white/[0.02]">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="px-4 py-2 rounded-xl border border-stone-200 dark:border-white/10 text-xs font-semibold text-stone-700 dark:text-stone-300 hover:bg-black/5 dark:hover:bg-white/5 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSkip}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors cursor-pointer"
            >
              Skip for now
            </button>
          )}

          <div className="flex items-center gap-2">
            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="px-5 py-2.5 rounded-xl bg-[#FF922E] hover:bg-[#e88022] text-white text-xs font-bold transition-all shadow-md shadow-[#FF922E]/20 flex items-center gap-1.5 cursor-pointer"
              >
                Continue
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleSubmit}
                className="px-6 py-2.5 rounded-xl bg-[#FF922E] hover:bg-[#e88022] text-white text-xs font-bold transition-all shadow-md shadow-[#FF922E]/20 flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? "Personalizing..." : "Complete & Personalize"}
                <Sparkles className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
