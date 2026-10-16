import React, { useState, useEffect } from "react";
import {
  Leaf,
  Heart,
  Egg,
  Milk,
  Wheat,
  Nut,
  Bean,
  Gauge,
  Sparkles,
  Plus,
  Check,
  Edit2,
  X,
  Loader2,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { updateUserPreferences } from "../../services/authService";

export default function DietaryPreferencesCard() {
  const { isDark } = useTheme();
  const { user, updateUser } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const defaultOptions = [
    { label: "Vegetarian", icon: Leaf },
    { label: "Vegan", icon: Heart },
    { label: "Eggetarian", icon: Egg },
    { label: "Dairy Free", icon: Milk },
    { label: "Gluten Free", icon: Wheat },
    { label: "Nut Free", icon: Nut },
    { label: "Soy Free", icon: Bean },
    { label: "Low Carb", icon: Gauge },
    { label: "Low Sugar", icon: Sparkles },
  ];

  const [selectedList, setSelectedList] = useState(
    user?.dietaryPreferences || []
  );

  const [customList, setCustomList] = useState([]);

  useEffect(() => {
    if (user?.dietaryPreferences) {
      setSelectedList(user.dietaryPreferences);
    }
  }, [user]);

  const toggleOption = (label) => {
    if (!isEditing) return;
    setSelectedList((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  };

  const handleAddCustom = () => {
    if (!isEditing) setIsEditing(true);
    const custom = prompt("Enter a custom dietary preference (e.g. Keto, Halal, Pescatarian):");
    if (custom && custom.trim()) {
      const clean = custom.trim();
      if (!selectedList.includes(clean)) {
        setSelectedList((prev) => [...prev, clean]);
      }
      if (!customList.includes(clean)) {
        setCustomList((prev) => [...prev, clean]);
      }
    }
  };

  const handleSave = async () => {
    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const res = await updateUserPreferences({
        dietaryPreferences: selectedList,
        preferences: {
          ...(user?.preferences || {}),
          dietaryPreference: selectedList[0] || null,
        },
      });

      if (res.success) {
        updateUser(res.user || {
          dietaryPreferences: selectedList,
          preferences: {
            ...(user?.preferences || {}),
            dietaryPreference: selectedList[0] || null,
          },
        });
        setSuccessMessage("Dietary preferences saved!");
        setIsEditing(false);
        setTimeout(() => setSuccessMessage(""), 3000);
      } else {
        setErrorMessage(res.message || "Failed to save preferences.");
      }
    } catch {
      setErrorMessage("Network error saving preferences.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setSelectedList(user?.dietaryPreferences || []);
    setIsEditing(false);
    setErrorMessage("");
  };

  // Combine default with custom
  const allChips = [
    ...defaultOptions,
    ...customList.map((c) => ({ label: c, icon: Leaf })),
  ];

  return (
    <div
      id="dietary"
      className={`w-full h-full rounded-3xl p-5 sm:p-7 border transition-all duration-300 shadow-sm flex flex-col justify-between ${
        isDark
          ? "bg-[#1B1917]/95 border-white/[0.08] text-[#F8EFE3]"
          : "bg-[#FFFCF6]/95 border-[#EFE6D9] text-[#2D2119]"
      }`}
    >
      <div>
        {/* ── Header ── */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-black/[0.06] dark:border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${
                isDark ? "bg-[#43C85A]/15 text-[#43C85A]" : "bg-[#E8F6EB] text-[#2F8A43]"
              }`}
            >
              <Leaf className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold">Dietary Preferences</h2>
              <p
                className={`text-xs ${
                  isDark ? "text-[#A89E94]" : "text-[#7C6E65]"
                }`}
              >
                Help us suggest better recipes for you.
              </p>
            </div>
          </div>

          {!isEditing ? (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                isDark
                  ? "bg-white/[0.06] hover:bg-white/[0.12] border-white/10 text-white"
                  : "bg-white hover:bg-slate-50 border-[#EFE6D9] text-[#2D2119] shadow-sm"
              }`}
            >
              <Edit2 className="w-3.5 h-3.5 text-[#FF9828]" />
              <span>Edit</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCancel}
                disabled={loading}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                  isDark ? "text-white/60 hover:text-white" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={loading}
                className="flex items-center gap-1 px-4 py-1.5 rounded-full text-xs font-bold bg-[#2F8A43] hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20 cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Check className="w-3.5 h-3.5" />
                )}
                Save
              </button>
            </div>
          )}
        </div>

        {/* Feedback messages */}
        {successMessage && (
          <div className="p-2.5 mb-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-medium">
            {successMessage}
          </div>
        )}
        {errorMessage && (
          <div className="p-2.5 mb-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-medium">
            {errorMessage}
          </div>
        )}

        {/* Unset / Skipped Info State */}
        {!isEditing && selectedList.length === 0 && (
          <div className="p-3 mb-3.5 rounded-2xl bg-[#FF9828]/10 border border-[#FF9828]/20 text-[#FF9828] text-xs flex items-center gap-2">
            <span>🥗</span>
            <span>No dietary restrictions set — all recipe categories will be recommended.</span>
          </div>
        )}

        {/* ── Chips Grid ── */}
        <div className="flex flex-wrap gap-2.5 mb-4">
          {allChips.map((chip) => {
            const isSelected = selectedList.includes(chip.label);
            const Icon = chip.icon;
            return (
              <button
                key={chip.label}
                type="button"
                onClick={() => toggleOption(chip.label)}
                disabled={!isEditing}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs sm:text-[13px] font-semibold transition-all duration-200 select-none ${
                  isEditing ? "cursor-pointer" : "cursor-default"
                } ${
                  isSelected
                    ? isDark
                      ? "bg-[#43C85A]/20 text-[#43C85A] border border-[#43C85A]/50 shadow-[0_0_15px_rgba(67,200,90,0.15)] font-bold"
                      : "bg-[#E8F6EB] text-[#2F8A43] border border-[#BDE6C5] shadow-sm font-bold"
                    : isDark
                    ? "bg-[#24211E]/80 hover:bg-[#2A2623] text-white/75 border border-white/[0.08]"
                    : "bg-white hover:bg-slate-50 text-[#5C4F45] border border-[#EFE6D9] shadow-sm"
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 ${
                    isSelected
                      ? isDark
                        ? "text-[#43C85A]"
                        : "text-[#2F8A43]"
                      : isDark
                      ? "text-white/50"
                      : "text-[#8E7E73]"
                  }`}
                />
                <span>{chip.label}</span>
                {isSelected && <Check className="w-3 h-3 ml-0.5" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Add Custom Preference Button */}
      <button
        type="button"
        onClick={handleAddCustom}
        className={`w-full py-2.5 rounded-2xl border border-dashed flex items-center justify-center gap-2 text-xs font-bold transition-all cursor-pointer ${
          isDark
            ? "border-white/20 hover:border-white/40 text-white/80 hover:text-white bg-white/[0.02]"
            : "border-[#D6CAB8] hover:border-[#B8A790] text-[#5C4F45] hover:text-[#2D2119] bg-[#F7F2EA]/40"
        }`}
      >
        <Plus className="w-4 h-4 text-[#FF9828]" />
        <span>+ Add Custom Preference</span>
      </button>

      {/* Retake Onboarding Flow Link */}
      <div className="pt-2 flex items-center justify-center">
        <a
          href="/onboarding?edit=true"
          className="text-xs text-[#FF9828] hover:text-[#FF7A1A] hover:underline font-semibold transition-colors"
        >
          Retake 6-Step Personalized Onboarding →
        </a>
      </div>
    </div>
  );
}
