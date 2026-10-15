import React, { useState, useEffect } from "react";
import {
  Settings,
  Globe,
  Sun,
  Ruler,
  UtensilsCrossed,
  LayoutGrid,
  Edit2,
  Check,
  Loader2,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { updateUserPreferences } from "../../services/authService";

export default function AppPreferencesCard() {
  const { isDark, theme, setTheme } = useTheme();
  const { user, updateUser } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [prefs, setPrefs] = useState({
    language: user?.appPreferences?.language || "English",
    theme: theme || "Light",
    measurementUnits:
      user?.appPreferences?.measurementUnits || "Metric (kg, g, kcal)",
    defaultServings: user?.appPreferences?.defaultServings || 2,
    recipeDisplay: user?.appPreferences?.recipeDisplay || "Grid View",
  });

  useEffect(() => {
    if (user?.appPreferences) {
      setPrefs((prev) => ({
        ...prev,
        ...user.appPreferences,
        theme: theme || prev.theme,
      }));
    }
  }, [user, theme]);

  const handleThemeChange = (newTheme) => {
    setPrefs((prev) => ({ ...prev, theme: newTheme }));
    setTheme(newTheme.toLowerCase());
  };

  const handleSave = async () => {
    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const res = await updateUserPreferences({
        appPreferences: prefs,
      });

      if (res.success) {
        updateUser(res.user || { appPreferences: prefs });
        setSuccessMessage("App preferences updated!");
        setIsEditing(false);
        setTimeout(() => setSuccessMessage(""), 3000);
      } else {
        setErrorMessage(res.message || "Failed to update preferences.");
      }
    } catch {
      setErrorMessage("Network error updating preferences.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (user?.appPreferences) {
      setPrefs(user.appPreferences);
    }
    setIsEditing(false);
    setErrorMessage("");
  };

  return (
    <div
      id="app"
      className={`w-full h-full rounded-3xl p-5 sm:p-7 border transition-all duration-300 shadow-sm flex flex-col justify-between ${
        isDark
          ? "bg-[#1B1917]/95 border-white/[0.08] text-[#F8EFE3]"
          : "bg-[#FFFCF6]/95 border-[#EFE6D9] text-[#2D2119]"
      }`}
    >
      {/* ── Header ── */}
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-black/[0.06] dark:border-white/[0.06]">
        <div className="flex items-center gap-3">
          <div
            className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${
              isDark ? "bg-[#FF9828]/15 text-[#FF9828]" : "bg-[#FCECDA] text-[#C96A20]"
            }`}
          >
            <Settings className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold">App Preferences</h2>
            <p
              className={`text-xs ${
                isDark ? "text-[#A89E94]" : "text-[#7C6E65]"
              }`}
            >
              Customize your app experience.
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
              className="flex items-center gap-1 px-4 py-1.5 rounded-full text-xs font-bold bg-[#FF9828] hover:bg-orange-600 text-white shadow-md shadow-orange-500/20 cursor-pointer"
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

      {/* ── Rows ── */}
      <div className="space-y-3.5 text-xs sm:text-sm">
        {/* Language */}
        <div className="flex items-center justify-between py-1 border-b border-black/[0.04] dark:border-white/[0.04]">
          <span className="flex items-center gap-2.5 text-slate-500 dark:text-white/70">
            <Globe className="w-4 h-4 text-[#FF9828]" /> Language
          </span>
          <select
            disabled={!isEditing}
            value={prefs.language}
            onChange={(e) =>
              setPrefs((prev) => ({ ...prev, language: e.target.value }))
            }
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold outline-none cursor-pointer transition-colors ${
              isDark
                ? "bg-[#24211E] border-white/10 text-white"
                : "bg-white border-[#EFE6D9] text-[#2D2119]"
            } ${!isEditing ? "opacity-90" : ""}`}
          >
            <option value="English">English</option>
            <option value="Spanish">Spanish</option>
            <option value="French">French</option>
            <option value="German">German</option>
            <option value="Hindi">Hindi</option>
          </select>
        </div>

        {/* Theme: Light, Dark, System */}
        <div className="flex items-center justify-between py-1 border-b border-black/[0.04] dark:border-white/[0.04]">
          <span className="flex items-center gap-2.5 text-slate-500 dark:text-white/70">
            <Sun className="w-4 h-4 text-[#FF9828]" /> Theme
          </span>
          <select
            value={theme.charAt(0).toUpperCase() + theme.slice(1)}
            onChange={(e) => handleThemeChange(e.target.value)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold outline-none cursor-pointer transition-colors ${
              isDark
                ? "bg-[#24211E] border-[#FF9828]/40 text-[#FF9828]"
                : "bg-white border-[#C96A20]/40 text-[#C96A20]"
            }`}
          >
            <option value="Light">Light</option>
            <option value="Dark">Dark</option>
            <option value="System">System</option>
          </select>
        </div>

        {/* Measurement Units */}
        <div className="flex items-center justify-between py-1 border-b border-black/[0.04] dark:border-white/[0.04]">
          <span className="flex items-center gap-2.5 text-slate-500 dark:text-white/70">
            <Ruler className="w-4 h-4 text-[#FF9828]" /> Measurement Units
          </span>
          <select
            disabled={!isEditing}
            value={prefs.measurementUnits}
            onChange={(e) =>
              setPrefs((prev) => ({ ...prev, measurementUnits: e.target.value }))
            }
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold outline-none cursor-pointer transition-colors ${
              isDark
                ? "bg-[#24211E] border-white/10 text-white"
                : "bg-white border-[#EFE6D9] text-[#2D2119]"
            }`}
          >
            <option value="Metric (kg, g, kcal)">Metric (kg, g, kcal)</option>
            <option value="Imperial (lbs, oz, cal)">Imperial (lbs, oz, cal)</option>
          </select>
        </div>

        {/* Default Servings */}
        <div className="flex items-center justify-between py-1 border-b border-black/[0.04] dark:border-white/[0.04]">
          <span className="flex items-center gap-2.5 text-slate-500 dark:text-white/70">
            <UtensilsCrossed className="w-4 h-4 text-[#FF9828]" /> Default Servings
          </span>
          <select
            disabled={!isEditing}
            value={prefs.defaultServings}
            onChange={(e) =>
              setPrefs((prev) => ({ ...prev, defaultServings: Number(e.target.value) }))
            }
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold outline-none cursor-pointer transition-colors ${
              isDark
                ? "bg-[#24211E] border-white/10 text-white"
                : "bg-white border-[#EFE6D9] text-[#2D2119]"
            }`}
          >
            <option value={1}>1 Serving</option>
            <option value={2}>2 Servings</option>
            <option value={4}>4 Servings</option>
            <option value={6}>6 Servings</option>
            <option value={8}>8 Servings</option>
          </select>
        </div>

        {/* Recipe Display */}
        <div className="flex items-center justify-between py-1">
          <span className="flex items-center gap-2.5 text-slate-500 dark:text-white/70">
            <LayoutGrid className="w-4 h-4 text-[#FF9828]" /> Recipe Display
          </span>
          <select
            disabled={!isEditing}
            value={prefs.recipeDisplay}
            onChange={(e) =>
              setPrefs((prev) => ({ ...prev, recipeDisplay: e.target.value }))
            }
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold outline-none cursor-pointer transition-colors ${
              isDark
                ? "bg-[#24211E] border-white/10 text-white"
                : "bg-white border-[#EFE6D9] text-[#2D2119]"
            }`}
          >
            <option value="Grid View">Grid View</option>
            <option value="List View">List View</option>
          </select>
        </div>
      </div>
    </div>
  );
}
