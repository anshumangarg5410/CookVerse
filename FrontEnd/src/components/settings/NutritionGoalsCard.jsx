import React, { useState, useEffect } from "react";
import { BarChart2, Flame, Leaf, Activity, Check, ChevronDown, Loader2 } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { updateUserPreferences } from "../../services/authService";

export default function NutritionGoalsCard() {
  const { isDark } = useTheme();
  const { user, updateUser } = useAuth();

  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const [goals, setGoals] = useState({
    dailyCalories: user?.nutritionGoals?.dailyCalories || 2200,
    proteinGoal: user?.nutritionGoals?.proteinGoal || 120,
    activityLevel: user?.nutritionGoals?.activityLevel || "Moderate (3-5 days/week)",
  });

  useEffect(() => {
    if (user?.nutritionGoals) {
      setGoals({
        dailyCalories: user.nutritionGoals.dailyCalories || 2200,
        proteinGoal: user.nutritionGoals.proteinGoal || 120,
        activityLevel: user.nutritionGoals.activityLevel || "Moderate (3-5 days/week)",
      });
    }
  }, [user]);

  const saveGoals = async (updatedGoals) => {
    setLoading(true);
    try {
      const res = await updateUserPreferences({
        nutritionGoals: updatedGoals,
      });
      if (res.success) {
        updateUser(res.user || { nutritionGoals: updatedGoals });
        setSuccessMessage("Goals saved");
        setTimeout(() => setSuccessMessage(""), 2000);
      }
    } catch (err) {
      console.warn("Goals error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCaloriesChange = (val) => {
    const updated = { ...goals, dailyCalories: Number(val) || 0 };
    setGoals(updated);
  };

  const handleProteinChange = (val) => {
    const updated = { ...goals, proteinGoal: Number(val) || 0 };
    setGoals(updated);
  };

  const handleActivityChange = (val) => {
    const updated = { ...goals, activityLevel: val };
    setGoals(updated);
    saveGoals(updated);
  };

  return (
    <div
      id="nutrition"
      className={`relative w-full rounded-[26px] p-6 sm:p-7 border transition-all duration-300 shadow-sm flex flex-col justify-between overflow-hidden ${
        isDark
          ? "bg-[#181512] border-white/[0.08] text-[#FFF8EF]"
          : "bg-white border-stone-200 text-stone-900 shadow-sm"
      }`}
    >
      <div>
        {/* ── Header with 3D Target Sticker ── */}
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-black/[0.06] dark:border-white/[0.06] relative">
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border ${
                isDark
                  ? "bg-[#2D2115] text-[#FF922E] border-[#FF922E]/25"
                  : "bg-[#FCECDA] text-[#C96A20] border-[#C96A20]/25"
              }`}
            >
              <BarChart2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold">Nutrition Goals</h2>
              <p
                className={`text-xs ${
                  isDark ? "text-stone-400" : "text-stone-500"
                }`}
              >
                Set your daily nutrition goals.
              </p>
            </div>
          </div>

          {/* Top-Right Decorative Target Illustration */}
          <div className="hidden sm:block absolute -top-1 right-0 pointer-events-none select-none">
            <img
              src="/assets/settings/nutrition_goals_badge.png"
              alt="Nutrition Target"
              className="w-16 h-14 object-contain drop-shadow-md"
              onError={(e) => {
                e.currentTarget.src = "/assets/settings/sticker_4.png";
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

        {/* ── Rows ── */}
        <div className="space-y-4">
          {/* Daily Calorie Goal */}
          <div className="flex items-center justify-between py-1">
            <span
              className={`text-xs font-medium ${
                isDark ? "text-stone-300" : "text-stone-700"
              }`}
            >
              Daily Calorie Goal
            </span>
            <div className="flex items-center gap-2">
              <div
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all ${
                  isDark
                    ? "bg-[#201B16] border-white/10 focus-within:border-[#FF922E]/60"
                    : "bg-white border-stone-200 focus-within:border-[#C96A20]/60 shadow-2xs"
                }`}
              >
                <Flame className="w-4 h-4 text-[#FF922E] shrink-0" />
                <input
                  type="number"
                  value={goals.dailyCalories}
                  onChange={(e) => handleCaloriesChange(e.target.value)}
                  onBlur={() => saveGoals(goals)}
                  className="bg-transparent border-none outline-none text-xs font-bold w-14 text-right text-inherit"
                />
              </div>
              <span
                className={`text-xs font-medium w-8 ${
                  isDark ? "text-stone-400" : "text-stone-500"
                }`}
              >
                kcal
              </span>
            </div>
          </div>

          {/* Daily Protein Goal */}
          <div className="flex items-center justify-between py-1">
            <span
              className={`text-xs font-medium ${
                isDark ? "text-stone-300" : "text-stone-700"
              }`}
            >
              Daily Protein Goal
            </span>
            <div className="flex items-center gap-2">
              <div
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all ${
                  isDark
                    ? "bg-[#201B16] border-white/10 focus-within:border-[#32D583]/60"
                    : "bg-white border-stone-200 focus-within:border-[#2F8A43]/60 shadow-2xs"
                }`}
              >
                <Leaf className="w-4 h-4 text-[#32D583] shrink-0" />
                <input
                  type="number"
                  value={goals.proteinGoal}
                  onChange={(e) => handleProteinChange(e.target.value)}
                  onBlur={() => saveGoals(goals)}
                  className="bg-transparent border-none outline-none text-xs font-bold w-14 text-right text-inherit"
                />
              </div>
              <span
                className={`text-xs font-medium w-8 ${
                  isDark ? "text-stone-400" : "text-stone-500"
                }`}
              >
                g
              </span>
            </div>
          </div>

          {/* Activity Level */}
          <div className="flex items-center justify-between py-1">
            <span
              className={`text-xs font-medium ${
                isDark ? "text-stone-300" : "text-stone-700"
              }`}
            >
              Activity Level
            </span>
            <div
              className={`relative flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all ${
                isDark
                  ? "bg-[#201B16] border-white/10 hover:border-white/20"
                  : "bg-white border-stone-200 hover:border-stone-300 shadow-2xs"
              }`}
            >
              <Activity className="w-4 h-4 text-[#FF922E] shrink-0" />
              <select
                value={goals.activityLevel}
                onChange={(e) => handleActivityChange(e.target.value)}
                className="bg-transparent border-none outline-none text-xs font-bold appearance-none pr-5 text-inherit cursor-pointer"
              >
                <option value="Sedentary">Sedentary</option>
                <option value="Light (1-2 days/week)">Light (1-2 days/week)</option>
                <option value="Moderate (3-5 days/week)">Moderate (3-5 days/week)</option>
                <option value="Very Active (6-7 days/week)">Very Active (6-7 days/week)</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 absolute right-2 pointer-events-none opacity-50" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
