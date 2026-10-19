import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  RotateCcw,
  Sliders,
  Info,
  Scale,
  Check,
  Sparkles,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Activity,
  Heart,
  Save,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import productService from "../../services/productService";

export default function NutritionThresholdsCard() {
  const { user, updateUser } = useAuth();
  const { isDark } = useTheme();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileData, setProfileData] = useState(null);
  const [bmiData, setBmiData] = useState(null);
  const [standards, setStandards] = useState({});

  // Threshold edit state
  const [thresholds, setThresholds] = useState({});
  const [customizingKey, setCustomizingKey] = useState(null);

  // Biometrics edit state
  const [isEditingBiometrics, setIsEditingBiometrics] = useState(false);
  const [heightCm, setHeightCm] = useState("");
  const [currentWeightKg, setCurrentWeightKg] = useState("");
  const [targetWeightKg, setTargetWeightKg] = useState("");
  const [age, setAge] = useState("");
  const [activityLevel, setActivityLevel] = useState("Moderately Active");

  // Load nutrition profile from backend
  const loadProfile = async () => {
    try {
      setLoading(true);
      const res = await productService.getNutritionProfile();
      if (res.success && res.data) {
        setProfileData(res.data.nutritionProfile);
        setBmiData(res.data.bmiAssessment);
        setStandards(res.data.authoritativeStandards || {});

        const initialThresholds = res.data.nutritionProfile?.configuredThresholds || {};
        setThresholds(initialThresholds);

        // Biometrics
        setHeightCm(res.data.nutritionProfile?.heightCm ? String(res.data.nutritionProfile.heightCm) : "");
        setCurrentWeightKg(
          res.data.nutritionProfile?.currentWeightKg ? String(res.data.nutritionProfile.currentWeightKg) : ""
        );
        setTargetWeightKg(
          res.data.nutritionProfile?.targetWeightKg ? String(res.data.nutritionProfile.targetWeightKg) : ""
        );
        setAge(res.data.nutritionProfile?.age ? String(res.data.nutritionProfile.age) : "");
        setActivityLevel(res.data.nutritionProfile?.activityLevel || "Moderately Active");
      }
    } catch (err) {
      console.warn("Failed to load nutrition profile:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleUseDefault = (key) => {
    const std = standards[key];
    if (!std) return;

    setThresholds((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        value: std.defaultValue,
        isCustomized: false,
      },
    }));
    setCustomizingKey(null);
  };

  const handleStartCustomize = (key) => {
    setCustomizingKey(key);
  };

  const handleCustomValueChange = (key, rawVal) => {
    const num = parseFloat(rawVal);
    setThresholds((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        value: isNaN(num) ? 0 : num,
        isCustomized: true,
      },
    }));
  };

  const handleSaveThresholds = async () => {
    setSaving(true);
    try {
      const res = await productService.updateNutritionProfile({
        configuredThresholds: thresholds,
      });

      if (res.success && res.data) {
        setProfileData(res.data.nutritionProfile);
        setThresholds(res.data.nutritionProfile.configuredThresholds);
        toast.success("Nutrition screening thresholds updated successfully.");
        if (updateUser) {
          updateUser({
            ...user,
            nutritionProfile: res.data.nutritionProfile,
          });
        }
      } else {
        toast.error(res.message || "Failed to save thresholds.");
      }
    } catch (err) {
      toast.error(err.message || "An error occurred while saving thresholds.");
    } finally {
      setSaving(false);
      setCustomizingKey(null);
    }
  };

  const handleResetAllDefaults = async () => {
    if (!window.confirm("Restore all product screening thresholds to authoritative WHO/public-health defaults?")) {
      return;
    }

    setSaving(true);
    try {
      const res = await productService.resetNutritionThresholds();
      if (res.success && res.data) {
        setThresholds(res.data.configuredThresholds);
        setProfileData(res.data.nutritionProfile);
        toast.success("Restored authoritative public-health defaults.");
        if (updateUser) {
          updateUser({
            ...user,
            nutritionProfile: res.data.nutritionProfile,
          });
        }
      } else {
        toast.error(res.message || "Failed to reset thresholds.");
      }
    } catch (err) {
      toast.error(err.message || "Failed to reset thresholds.");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveBiometrics = async () => {
    setSaving(true);
    try {
      const payload = {
        heightCm: heightCm ? parseFloat(heightCm) : null,
        currentWeightKg: currentWeightKg ? parseFloat(currentWeightKg) : null,
        targetWeightKg: targetWeightKg ? parseFloat(targetWeightKg) : null,
        age: age ? parseInt(age, 10) : null,
        activityLevel,
      };

      const res = await productService.updateNutritionProfile(payload);
      if (res.success && res.data) {
        setProfileData(res.data.nutritionProfile);
        setBmiData(res.data.bmiAssessment);
        setIsEditingBiometrics(false);
        toast.success("Biometrics and BMI assessment updated successfully.");
        if (updateUser) {
          updateUser({
            ...user,
            nutritionProfile: res.data.nutritionProfile,
          });
        }
      } else {
        toast.error(res.message || "Failed to update biometrics.");
      }
    } catch (err) {
      toast.error(err.message || "Failed to update biometrics.");
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "Not recorded";
    try {
      return new Date(dateStr).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return "Recently";
    }
  };

  const supportedKeys = ["sugar", "addedSugar", "saturatedFat", "sodium", "calories", "protein", "fiber"];

  return (
    <div
      id="nutrition-preferences"
      className={`w-full rounded-[26px] p-6 sm:p-7 border shadow-sm transition-all space-y-6 ${
        isDark
          ? "bg-[#181512]/90 border-white/[0.08] text-stone-100"
          : "bg-white border-stone-200/90 text-stone-900"
      }`}
    >
      {/* ── Card Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-black/[0.06] dark:border-white/[0.06]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-8 h-8 rounded-xl bg-[#FF922E]/10 border border-[#FF922E]/20 flex items-center justify-center text-[#FF922E]">
              <Sliders className="w-4 h-4" />
            </span>
            <h2 className="text-xl sm:text-2xl font-black font-serif tracking-tight text-stone-900 dark:text-white">
              Nutrition Preferences & Thresholds
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400">
            Control the nutritional thresholds CookVerse uses when evaluating scanned packaged food products.
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetAllDefaults}
          disabled={saving}
          className="self-start sm:self-center px-3.5 py-1.5 rounded-xl border border-stone-300 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 text-stone-600 dark:text-stone-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Restore All Defaults
        </button>
      </div>

      {/* ── Public Health Distinction & Transparency Alert ── */}
      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-700 dark:text-amber-300 leading-relaxed space-y-2">
        <div className="font-bold flex items-center gap-1.5 text-amber-800 dark:text-amber-200">
          <Info className="w-4 h-4 shrink-0" />
          Authoritative Reference Standards & Screening Distinction
        </div>
        <p>
          Default thresholds are anchored in established public-health guidance from authoritative organizations such as the <strong>World Health Organization (WHO)</strong> and the <strong>European Food Safety Authority (EFSA)</strong>.
        </p>
        <p>
          Customized thresholds serve as your <em>personal screening preferences</em> for comparing products in the scanner and do not constitute a medical or dietitian-prescribed dietary limit.
        </p>
      </div>

      {/* ── Adult Body Mass Index (BMI) & Biometrics ── */}
      <div className="p-5 rounded-2xl border border-black/[0.06] dark:border-white/[0.08] bg-stone-50/70 dark:bg-white/[0.02] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <Scale className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-stone-900 dark:text-white">
                Biometric Screening & Adult BMI
              </h3>
              <p className="text-[11px] text-stone-400">
                Weight last updated: <span className="font-medium text-stone-600 dark:text-stone-300">{formatDate(profileData?.weightLastUpdated)}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsEditingBiometrics(!isEditingBiometrics)}
            className="text-xs font-bold text-[#FF922E] hover:underline cursor-pointer"
          >
            {isEditingBiometrics ? "Cancel" : "Update Biometrics"}
          </button>
        </div>

        {/* Display BMI Assessment Card */}
        {bmiData?.isAvailable ? (
          <div className="p-3.5 rounded-xl bg-white dark:bg-black/20 border border-stone-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-black font-serif text-stone-900 dark:text-white">
                  BMI: {bmiData.bmi}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    bmiData.category === "Normal weight"
                      ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                      : bmiData.category === "Underweight" || bmiData.category === "Overweight"
                      ? "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                      : "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                  }`}
                >
                  {bmiData.category}
                </span>
              </div>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 leading-normal">
                {bmiData.message}
              </p>
            </div>

            <div className="text-[11px] text-stone-400 max-w-xs leading-tight">
              ⚠️ {bmiData.limitations}
            </div>
          </div>
        ) : (
          <div className="text-xs text-stone-400 italic">
            Enter height and weight to calculate adult BMI screening metrics.
          </div>
        )}

        {/* Biometrics Edit Form */}
        {isEditingBiometrics && (
          <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.06] space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-stone-600 dark:text-stone-300 mb-1">
                  Height (cm)
                </label>
                <input
                  type="number"
                  placeholder="e.g. 175"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-white/10 bg-white dark:bg-white/5 text-xs text-stone-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FF922E]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-600 dark:text-stone-300 mb-1">
                  Current Weight (kg)
                </label>
                <input
                  type="number"
                  step="0.5"
                  placeholder="e.g. 70"
                  value={currentWeightKg}
                  onChange={(e) => setCurrentWeightKg(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-white/10 bg-white dark:bg-white/5 text-xs text-stone-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FF922E]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-600 dark:text-stone-300 mb-1">
                  Target Weight (kg, optional)
                </label>
                <input
                  type="number"
                  step="0.5"
                  placeholder="e.g. 68"
                  value={targetWeightKg}
                  onChange={(e) => setTargetWeightKg(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-white/10 bg-white dark:bg-white/5 text-xs text-stone-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FF922E]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsEditingBiometrics(false)}
                className="px-3.5 py-1.5 text-xs font-semibold text-stone-500 hover:text-stone-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveBiometrics}
                className="px-4 py-1.5 bg-[#FF922E] hover:bg-[#e88022] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                {saving ? "Saving..." : "Save Biometrics"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Supported Nutrients Thresholds List ── */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
          Screening Thresholds by Nutrient
        </h3>

        <div className="grid grid-cols-1 gap-3.5">
          {supportedKeys.map((key) => {
            const std = standards[key] || {};
            const current = thresholds[key] || {};
            const isCustomized = current.isCustomized ?? false;
            const activeVal = current.value ?? std.defaultValue ?? 0;
            const isEditing = customizingKey === key;

            return (
              <div
                key={key}
                className={`p-4 rounded-2xl border transition-all ${
                  isDark
                    ? "bg-[#1f1b17]/60 border-white/[0.08]"
                    : "bg-stone-50/70 border-stone-200/80"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  {/* Left: Nutrient Identity & Status */}
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-base font-bold text-stone-900 dark:text-white">
                        {std.name || key}
                      </h4>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          isCustomized
                            ? "bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20"
                            : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                        }`}
                      >
                        {isCustomized ? "Personalized" : "WHO / Default Reference"}
                      </span>
                    </div>

                    <div className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                      Configured screening threshold:{" "}
                      <strong className="text-stone-900 dark:text-white">
                        {activeVal} {std.unit || "g"} per serving
                      </strong>{" "}
                      <span className="opacity-70">(Default: {std.defaultValue} {std.unit || "g"})</span>
                    </div>
                  </div>

                  {/* Right: Action Buttons ([Use Default] / [Customize]) */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleUseDefault(key)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        !isCustomized
                          ? "bg-emerald-500 text-white border-emerald-500 shadow-2xs"
                          : "border-stone-300 dark:border-white/10 text-stone-600 dark:text-stone-300 hover:bg-black/5 dark:hover:bg-white/5"
                      }`}
                    >
                      Use Default
                    </button>

                    <button
                      type="button"
                      onClick={() => handleStartCustomize(key)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        isCustomized
                          ? "bg-purple-600 text-white border-purple-600 shadow-2xs"
                          : "border-stone-300 dark:border-white/10 text-stone-600 dark:text-stone-300 hover:bg-black/5 dark:hover:bg-white/5"
                      }`}
                    >
                      Customize
                    </button>
                  </div>
                </div>

                {/* Inline Customization Input */}
                {isEditing && (
                  <div className="mt-3 pt-3 border-t border-black/[0.06] dark:border-white/[0.06] flex items-center gap-3">
                    <label className="text-xs font-semibold text-stone-700 dark:text-stone-300 shrink-0">
                      Set custom threshold ({std.unit || "g"} per serving):
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={activeVal}
                      onChange={(e) => handleCustomValueChange(key, e.target.value)}
                      className="w-24 px-2.5 py-1.5 rounded-lg border border-purple-400 dark:border-purple-500 bg-white dark:bg-white/10 text-xs font-bold text-stone-900 dark:text-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleSaveThresholds}
                      disabled={saving}
                      className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setCustomizingKey(null)}
                      className="text-xs text-stone-400 hover:text-stone-600 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}

                {/* Authoritative Basis Explanation */}
                <div className="mt-2.5 pt-2 border-t border-black/[0.04] dark:border-white/[0.04] flex items-start gap-1.5 text-[11px] text-stone-500 dark:text-stone-400 leading-relaxed">
                  <span className="font-bold text-stone-700 dark:text-stone-300 shrink-0">Reference Basis:</span>
                  <span>{std.basis || "Public health dietary recommendation."}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
