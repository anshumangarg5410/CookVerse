import React, { useState, useEffect } from "react";
import {
  Settings,
  Globe,
  Sun,
  Moon,
  Ruler,
  Users,
  LayoutGrid,
  ChevronDown,
  Check,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { updateUserPreferences } from "../../services/authService";

export default function AppPreferencesCard() {
  const { isDark, theme, setTheme } = useTheme();
  const { user, updateUser } = useAuth();

  const [successMessage, setSuccessMessage] = useState("");

  const [prefs, setPrefs] = useState({
    language: user?.appPreferences?.language || "English",
    theme: theme ? theme.charAt(0).toUpperCase() + theme.slice(1) : "Dark",
    measurementUnits:
      user?.appPreferences?.measurementUnits || "Metric (g, kg, kcal)",
    defaultServings: user?.appPreferences?.defaultServings || 2,
    recipeDisplay: user?.appPreferences?.recipeDisplay || "Grid view",
  });

  useEffect(() => {
    if (user?.appPreferences) {
      setPrefs((prev) => ({
        ...prev,
        ...user.appPreferences,
      }));
    }
  }, [user]);

  useEffect(() => {
    if (theme) {
      setPrefs((prev) => ({
        ...prev,
        theme: theme.charAt(0).toUpperCase() + theme.slice(1),
      }));
    }
  }, [theme]);

  const savePrefs = async (updated) => {
    try {
      const res = await updateUserPreferences({
        appPreferences: updated,
      });
      if (res.success) {
        updateUser(res.user || { appPreferences: updated });
        setSuccessMessage("Saved");
        setTimeout(() => setSuccessMessage(""), 2000);
      }
    } catch (err) {
      console.warn("Preferences error:", err);
    }
  };

  const handleLanguageChange = (val) => {
    const updated = { ...prefs, language: val };
    setPrefs(updated);
    savePrefs(updated);
  };

  const handleThemeChange = (val) => {
    const lower = val.toLowerCase();
    setTheme(lower);
    const updated = { ...prefs, theme: val };
    setPrefs(updated);
    savePrefs(updated);
  };

  const handleUnitsChange = (val) => {
    const updated = { ...prefs, measurementUnits: val };
    setPrefs(updated);
    savePrefs(updated);
  };

  const handleServingsChange = (val) => {
    const updated = { ...prefs, defaultServings: Number(val) };
    setPrefs(updated);
    savePrefs(updated);
  };

  const handleDisplayChange = (val) => {
    const updated = { ...prefs, recipeDisplay: val };
    setPrefs(updated);
    savePrefs(updated);
  };

  return (
    <div
      id="app"
      className={`relative w-full rounded-[26px] p-6 sm:p-7 border transition-all duration-300 shadow-sm flex flex-col justify-between overflow-hidden ${
        isDark
          ? "bg-[#181512] border-white/[0.08] text-[#FFF8EF]"
          : "bg-white border-stone-200 text-stone-900 shadow-sm"
      }`}
    >
      <div>
        {/* ── Header with 3D Phone Sticker ── */}
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-black/[0.06] dark:border-white/[0.06] relative">
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border ${
                isDark
                  ? "bg-[#271836] text-[#A855F7] border-[#A855F7]/25"
                  : "bg-[#F3E8FF] text-[#9333EA] border-[#9333EA]/25"
              }`}
            >
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold">App Preferences</h2>
              <p
                className={`text-xs ${
                  isDark ? "text-stone-400" : "text-stone-500"
                }`}
              >
                Customize your app experience.
              </p>
            </div>
          </div>

          {/* Top-Right Decorative Phone Illustration */}
          <div className="hidden sm:block absolute -top-2 right-0 pointer-events-none select-none">
            <img
              src="/assets/settings/app_phone_chef.png"
              alt="App Preferences"
              className="w-16 h-16 object-contain drop-shadow-md"
              onError={(e) => {
                e.currentTarget.src = "/assets/settings/sticker_5.png";
              }}
            />
          </div>
        </div>

        {/* Status indicator */}
        {successMessage && (
          <div className="p-2 mb-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* ── 5 Rows ── */}
        <div className="space-y-3.5">
          {/* 1. Language */}
          <div className="flex items-center justify-between py-1">
            <span
              className={`text-xs font-medium ${
                isDark ? "text-stone-300" : "text-stone-700"
              }`}
            >
              Language
            </span>
            <div
              className={`relative flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all ${
                isDark
                  ? "bg-[#201B16] border-white/10 hover:border-white/20"
                  : "bg-white border-stone-200 hover:border-stone-300 shadow-2xs"
              }`}
            >
              <Globe className="w-3.5 h-3.5 text-[#FF922E] shrink-0" />
              <select
                value={prefs.language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="bg-transparent border-none outline-none text-xs font-bold appearance-none pr-5 text-inherit cursor-pointer"
              >
                <option value="English">English</option>
                <option value="Spanish">Spanish</option>
                <option value="Hindi">Hindi</option>
                <option value="French">French</option>
                <option value="German">German</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 absolute right-2 pointer-events-none opacity-50" />
            </div>
          </div>

          {/* 2. Theme */}
          <div className="flex items-center justify-between py-1">
            <span
              className={`text-xs font-medium ${
                isDark ? "text-stone-300" : "text-stone-700"
              }`}
            >
              Theme
            </span>
            <div
              className={`relative flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all ${
                isDark
                  ? "bg-[#201B16] border-white/10 hover:border-white/20"
                  : "bg-white border-stone-200 hover:border-stone-300 shadow-2xs"
              }`}
            >
              {isDark ? (
                <Moon className="w-3.5 h-3.5 text-[#FF922E] shrink-0" />
              ) : (
                <Sun className="w-3.5 h-3.5 text-[#C96A20] shrink-0" />
              )}
              <select
                value={prefs.theme}
                onChange={(e) => handleThemeChange(e.target.value)}
                className="bg-transparent border-none outline-none text-xs font-bold appearance-none pr-5 text-inherit cursor-pointer"
              >
                <option value="Dark">Dark</option>
                <option value="Light">Light</option>
                <option value="System">System</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 absolute right-2 pointer-events-none opacity-50" />
            </div>
          </div>

          {/* 3. Measurement Units */}
          <div className="flex items-center justify-between py-1">
            <span
              className={`text-xs font-medium ${
                isDark ? "text-stone-300" : "text-stone-700"
              }`}
            >
              Measurement Units
            </span>
            <div
              className={`relative flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all ${
                isDark
                  ? "bg-[#201B16] border-white/10 hover:border-white/20"
                  : "bg-white border-stone-200 hover:border-stone-300 shadow-2xs"
              }`}
            >
              <Ruler className="w-3.5 h-3.5 text-[#32D583] shrink-0" />
              <select
                value={prefs.measurementUnits}
                onChange={(e) => handleUnitsChange(e.target.value)}
                className="bg-transparent border-none outline-none text-xs font-bold appearance-none pr-5 text-inherit cursor-pointer"
              >
                <option value="Metric (g, kg, kcal)">Metric (g, kg, kcal)</option>
                <option value="Imperial (oz, lb, kcal)">Imperial (oz, lb, kcal)</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 absolute right-2 pointer-events-none opacity-50" />
            </div>
          </div>

          {/* 4. Default Servings */}
          <div className="flex items-center justify-between py-1">
            <span
              className={`text-xs font-medium ${
                isDark ? "text-stone-300" : "text-stone-700"
              }`}
            >
              Default Servings
            </span>
            <div
              className={`relative flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all ${
                isDark
                  ? "bg-[#201B16] border-white/10 hover:border-white/20"
                  : "bg-white border-stone-200 hover:border-stone-300 shadow-2xs"
              }`}
            >
              <Users className="w-3.5 h-3.5 text-blue-400 shrink-0" />
              <select
                value={prefs.defaultServings}
                onChange={(e) => handleServingsChange(e.target.value)}
                className="bg-transparent border-none outline-none text-xs font-bold appearance-none pr-5 text-inherit cursor-pointer"
              >
                <option value={1}>1 serving</option>
                <option value={2}>2 servings</option>
                <option value={4}>4 servings</option>
                <option value={6}>6 servings</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 absolute right-2 pointer-events-none opacity-50" />
            </div>
          </div>

          {/* 5. Recipe Display */}
          <div className="flex items-center justify-between py-1">
            <span
              className={`text-xs font-medium ${
                isDark ? "text-stone-300" : "text-stone-700"
              }`}
            >
              Recipe Display
            </span>
            <div
              className={`relative flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all ${
                isDark
                  ? "bg-[#201B16] border-white/10 hover:border-white/20"
                  : "bg-white border-stone-200 hover:border-stone-300 shadow-2xs"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5 text-[#FF922E] shrink-0" />
              <select
                value={prefs.recipeDisplay}
                onChange={(e) => handleDisplayChange(e.target.value)}
                className="bg-transparent border-none outline-none text-xs font-bold appearance-none pr-5 text-inherit cursor-pointer"
              >
                <option value="Grid view">Grid view</option>
                <option value="List view">List view</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 absolute right-2 pointer-events-none opacity-50" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
