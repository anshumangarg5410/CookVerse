import React, { useState, useEffect } from "react";
import { Leaf, Plus, X, Check, Loader2 } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { updateUserPreferences } from "../../services/authService";

export default function DietaryPreferencesCard() {
  const { isDark } = useTheme();
  const { user, updateUser } = useAuth();

  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [newRestriction, setNewRestriction] = useState("");

  // Primary dietary type: "Vegetarian" vs "Non-Vegetarian"
  const [dietType, setDietType] = useState(
    user?.preferences?.dietaryPreference || "Vegetarian"
  );

  // Removable restriction chips
  const [restrictions, setRestrictions] = useState(
    user?.dietaryPreferences && user.dietaryPreferences.length > 0
      ? user.dietaryPreferences.filter(
          (p) => p !== "Vegetarian" && p !== "Non-Vegetarian"
        )
      : ["No Eggs", "No Seafood", "No Nuts"]
  );

  useEffect(() => {
    if (user?.preferences?.dietaryPreference) {
      setDietType(user.preferences.dietaryPreference);
    }
    if (user?.dietaryPreferences) {
      const filtered = user.dietaryPreferences.filter(
        (p) => p !== "Vegetarian" && p !== "Non-Vegetarian"
      );
      if (filtered.length > 0) {
        setRestrictions(filtered);
      }
    }
  }, [user]);

  const persistChanges = async (newType, newRestrictions) => {
    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const fullPreferencesList = [newType, ...newRestrictions];
      const res = await updateUserPreferences({
        dietaryPreferences: fullPreferencesList,
        preferences: {
          ...(user?.preferences || {}),
          dietaryPreference: newType,
        },
      });

      if (res.success) {
        updateUser(
          res.user || {
            dietaryPreferences: fullPreferencesList,
            preferences: {
              ...(user?.preferences || {}),
              dietaryPreference: newType,
            },
          }
        );
        setSuccessMessage("Preferences saved");
        setTimeout(() => setSuccessMessage(""), 2000);
      } else {
        setErrorMessage(res.message || "Failed to save preferences.");
      }
    } catch {
      setErrorMessage("Network error saving preferences.");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectDietType = (type) => {
    setDietType(type);
    persistChanges(type, restrictions);
  };

  const handleRemoveRestriction = (itemToRemove) => {
    const updated = restrictions.filter((r) => r !== itemToRemove);
    setRestrictions(updated);
    persistChanges(dietType, updated);
  };

  const handleAddRestriction = (e) => {
    e?.preventDefault();
    if (!newRestriction.trim()) {
      setIsAdding(false);
      return;
    }
    const clean = newRestriction.trim();
    if (!restrictions.includes(clean)) {
      const updated = [...restrictions, clean];
      setRestrictions(updated);
      persistChanges(dietType, updated);
    }
    setNewRestriction("");
    setIsAdding(false);
  };

  return (
    <div
      id="dietary"
      className={`relative w-full rounded-[26px] p-6 sm:p-7 border transition-all duration-300 shadow-sm flex flex-col justify-between overflow-hidden ${
        isDark
          ? "bg-[#181512] border-white/[0.08] text-[#FFF8EF]"
          : "bg-white border-stone-200 text-stone-900 shadow-sm"
      }`}
    >
      <div>
        {/* ── Header with 3D Salad Bowl Decoration ── */}
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-black/[0.06] dark:border-white/[0.06] relative">
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border ${
                isDark
                  ? "bg-[#132A1B] text-[#32D583] border-[#32D583]/25"
                  : "bg-[#E8F6EB] text-[#2F8A43] border-[#2F8A43]/25"
              }`}
            >
              <Leaf className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold">Dietary Preferences</h2>
              <p
                className={`text-xs ${
                  isDark ? "text-stone-400" : "text-stone-500"
                }`}
              >
                Set your dietary preferences and restrictions.
              </p>
            </div>
          </div>

          {/* Top-Right Decorative Salad Bowl Illustration */}
          <div className="hidden sm:block absolute -top-1 right-0 pointer-events-none select-none">
            <img
              src="/assets/settings/salad_bowl_clean.png"
              alt="Salad Bowl"
              className="w-16 h-14 object-contain drop-shadow-md"
              onError={(e) => {
                e.currentTarget.src = "/assets/settings/sticker_1.png";
              }}
            />
          </div>
        </div>

        {/* Status messages */}
        {successMessage && (
          <div className="p-2 mb-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5" />
            <span>{successMessage}</span>
          </div>
        )}
        {errorMessage && (
          <div className="p-2 mb-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium">
            {errorMessage}
          </div>
        )}

        {/* ── Dietary Preference Selector ── */}
        <div className="mb-5">
          <label
            className={`block text-xs font-medium mb-2 ${
              isDark ? "text-stone-400" : "text-stone-600"
            }`}
          >
            Dietary Preference
          </label>
          <div className="flex flex-wrap items-center gap-3">
            {/* Vegetarian Pill */}
            <button
              type="button"
              onClick={() => handleSelectDietType("Vegetarian")}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                dietType === "Vegetarian"
                  ? isDark
                    ? "bg-[#132A1B] text-[#32D583] border border-[#32D583]/60 shadow-[0_0_15px_rgba(50,213,131,0.2)]"
                    : "bg-[#E8F6EB] text-[#2F8A43] border border-[#BDE6C5] shadow-xs"
                  : isDark
                  ? "bg-[#201B16] text-stone-300 border border-white/10 hover:border-white/20"
                  : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
              }`}
            >
              <Leaf className="w-3.5 h-3.5 text-[#32D583]" />
              <span>Vegetarian</span>
            </button>

            {/* Non-Vegetarian Pill */}
            <button
              type="button"
              onClick={() => handleSelectDietType("Non-Vegetarian")}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                dietType === "Non-Vegetarian"
                  ? isDark
                    ? "bg-[#2E1815] text-[#FF5B49] border border-[#FF5B49]/60 shadow-[0_0_15px_rgba(255,91,73,0.2)]"
                    : "bg-rose-50 text-rose-700 border border-rose-200 shadow-xs"
                  : isDark
                  ? "bg-[#201B16] text-stone-300 border border-white/10 hover:border-white/20"
                  : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
              }`}
            >
              <div
                className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${
                  dietType === "Non-Vegetarian"
                    ? "border-[#FF5B49]"
                    : "border-stone-500"
                }`}
              >
                {dietType === "Non-Vegetarian" && (
                  <div className="w-1.5 h-1.5 rounded-full bg-[#FF5B49]" />
                )}
              </div>
              <span>Non-Vegetarian</span>
            </button>
          </div>
        </div>

        {/* ── Dietary Restrictions Chips ── */}
        <div>
          <label
            className={`block text-xs font-medium mb-2 ${
              isDark ? "text-stone-400" : "text-stone-600"
            }`}
          >
            Dietary Restrictions
          </label>
          <div className="flex flex-wrap items-center gap-2">
            {restrictions.map((item) => (
              <span
                key={item}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                  isDark
                    ? "bg-[#201B16] border-white/10 text-stone-200"
                    : "bg-stone-50 border-stone-200 text-stone-800"
                }`}
              >
                <span>{item}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveRestriction(item)}
                  className="p-0.5 rounded-full hover:bg-white/10 text-stone-400 hover:text-white transition-colors cursor-pointer"
                  title={`Remove ${item}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}

            {/* Inline Add Input or Button */}
            {isAdding ? (
              <form onSubmit={handleAddRestriction} className="flex items-center gap-1.5">
                <input
                  type="text"
                  autoFocus
                  placeholder="e.g. Gluten-Free"
                  value={newRestriction}
                  onChange={(e) => setNewRestriction(e.target.value)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border outline-none ${
                    isDark
                      ? "bg-[#201B16] border-[#FF922E] text-white"
                      : "bg-white border-[#C96A20] text-stone-900"
                  }`}
                />
                <button
                  type="submit"
                  className="p-1.5 rounded-full bg-[#FF922E] text-black font-bold text-xs"
                >
                  <Check className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="p-1.5 rounded-full text-stone-400 hover:text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setIsAdding(true)}
                className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                  isDark
                    ? "bg-[#2A1E14] text-[#FF922E] border-[#FF922E]/30 hover:bg-[#FF922E]/20"
                    : "bg-[#FCECDA] text-[#C96A20] border-[#C96A20]/30 hover:bg-[#FCECDA]/80"
                }`}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
