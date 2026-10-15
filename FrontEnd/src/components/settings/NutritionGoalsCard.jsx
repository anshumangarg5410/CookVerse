import React, { useState, useEffect } from "react";
import {
  BarChart3,
  Target,
  Scale,
  Flame,
  Dumbbell,
  Activity,
  Edit2,
  Check,
  X,
  Loader2,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { updateUserPreferences } from "../../services/authService";

export default function NutritionGoalsCard() {
  const { isDark } = useTheme();
  const { user, updateUser } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [goals, setGoals] = useState({
    goal: user?.nutritionGoals?.goal || "Gain Healthy Weight",
    targetWeight: user?.nutritionGoals?.targetWeight || "65 kg",
    dailyCalories: user?.nutritionGoals?.dailyCalories || 3000,
    proteinGoal: user?.nutritionGoals?.proteinGoal || 120,
    activityLevel: user?.nutritionGoals?.activityLevel || "Moderate (3-5 days/week)",
  });

  useEffect(() => {
    if (user?.nutritionGoals) {
      setGoals({
        goal: user.nutritionGoals.goal || "Gain Healthy Weight",
        targetWeight: user.nutritionGoals.targetWeight || "65 kg",
        dailyCalories: user.nutritionGoals.dailyCalories || 3000,
        proteinGoal: user.nutritionGoals.proteinGoal || 120,
        activityLevel: user.nutritionGoals.activityLevel || "Moderate (3-5 days/week)",
      });
    }
  }, [user]);

  const handleSave = async () => {
    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const res = await updateUserPreferences({
        nutritionGoals: goals,
      });

      if (res.success) {
        updateUser(res.user || { nutritionGoals: goals });
        setSuccessMessage("Nutrition goals updated!");
        setIsEditing(false);
        setTimeout(() => setSuccessMessage(""), 3000);
      } else {
        setErrorMessage(res.message || "Failed to update goals.");
      }
    } catch {
      setErrorMessage("Network error updating goals.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (user?.nutritionGoals) {
      setGoals(user.nutritionGoals);
    }
    setIsEditing(false);
    setErrorMessage("");
  };

  return (
    <div
      id="nutrition"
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
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold">Nutrition Goals</h2>
            <p
              className={`text-xs ${
                isDark ? "text-[#A89E94]" : "text-[#7C6E65]"
              }`}
            >
              Set your health and nutrition goals.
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

      {/* ── Goals Rows ── */}
      <div className="space-y-3.5 text-xs sm:text-sm">
        {/* Goal */}
        <div className="flex items-center justify-between py-1 border-b border-black/[0.04] dark:border-white/[0.04]">
          <span className="flex items-center gap-2.5 text-slate-500 dark:text-white/70">
            <Target className="w-4 h-4 text-emerald-500" /> Goal
          </span>
          {isEditing ? (
            <select
              value={goals.goal}
              onChange={(e) => setGoals((prev) => ({ ...prev, goal: e.target.value }))}
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold outline-none cursor-pointer ${
                isDark ? "bg-[#24211E] border-white/20 text-white" : "bg-white border-slate-300"
              }`}
            >
              <option value="Gain Healthy Weight">Gain Healthy Weight</option>
              <option value="Maintain Weight">Maintain Weight</option>
              <option value="Lose Weight">Lose Weight</option>
              <option value="Build Muscle">Build Muscle</option>
            </select>
          ) : (
            <span className="font-bold">{goals.goal}</span>
          )}
        </div>

        {/* Target Weight */}
        <div className="flex items-center justify-between py-1 border-b border-black/[0.04] dark:border-white/[0.04]">
          <span className="flex items-center gap-2.5 text-slate-500 dark:text-white/70">
            <Scale className="w-4 h-4 text-emerald-500" /> Target Weight
          </span>
          {isEditing ? (
            <input
              type="text"
              value={goals.targetWeight}
              onChange={(e) =>
                setGoals((prev) => ({ ...prev, targetWeight: e.target.value }))
              }
              className={`px-3 py-1 rounded-xl border text-xs font-bold text-right outline-none w-24 ${
                isDark ? "bg-[#24211E] border-white/20 text-white" : "bg-white border-slate-300"
              }`}
            />
          ) : (
            <span className="font-bold">{goals.targetWeight}</span>
          )}
        </div>

        {/* Daily Calorie Goal */}
        <div className="flex items-center justify-between py-1 border-b border-black/[0.04] dark:border-white/[0.04]">
          <span className="flex items-center gap-2.5 text-slate-500 dark:text-white/70">
            <Flame className="w-4 h-4 text-[#FF9828]" /> Daily Calorie Goal
          </span>
          {isEditing ? (
            <input
              type="number"
              value={goals.dailyCalories}
              onChange={(e) =>
                setGoals((prev) => ({ ...prev, dailyCalories: Number(e.target.value) }))
              }
              className={`px-3 py-1 rounded-xl border text-xs font-bold text-right outline-none w-28 ${
                isDark ? "bg-[#24211E] border-white/20 text-white" : "bg-white border-slate-300"
              }`}
            />
          ) : (
            <span className="font-bold">{goals.dailyCalories} kcal</span>
          )}
        </div>

        {/* Protein Goal */}
        <div className="flex items-center justify-between py-1 border-b border-black/[0.04] dark:border-white/[0.04]">
          <span className="flex items-center gap-2.5 text-slate-500 dark:text-white/70">
            <Dumbbell className="w-4 h-4 text-blue-500" /> Protein Goal
          </span>
          {isEditing ? (
            <input
              type="number"
              value={goals.proteinGoal}
              onChange={(e) =>
                setGoals((prev) => ({ ...prev, proteinGoal: Number(e.target.value) }))
              }
              className={`px-3 py-1 rounded-xl border text-xs font-bold text-right outline-none w-24 ${
                isDark ? "bg-[#24211E] border-white/20 text-white" : "bg-white border-slate-300"
              }`}
            />
          ) : (
            <span className="font-bold">{goals.proteinGoal} g</span>
          )}
        </div>

        {/* Activity Level */}
        <div className="flex items-center justify-between py-1">
          <span className="flex items-center gap-2.5 text-slate-500 dark:text-white/70">
            <Activity className="w-4 h-4 text-emerald-500" /> Activity Level
          </span>
          {isEditing ? (
            <select
              value={goals.activityLevel}
              onChange={(e) =>
                setGoals((prev) => ({ ...prev, activityLevel: e.target.value }))
              }
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold outline-none cursor-pointer ${
                isDark ? "bg-[#24211E] border-white/20 text-white" : "bg-white border-slate-300"
              }`}
            >
              <option value="Sedentary">Sedentary</option>
              <option value="Light (1-2 days/week)">Light (1-2 days/week)</option>
              <option value="Moderate (3-5 days/week)">Moderate (3-5 days/week)</option>
              <option value="Very Active (6-7 days/week)">Very Active (6-7 days/week)</option>
            </select>
          ) : (
            <span className="font-bold text-right">{goals.activityLevel}</span>
          )}
        </div>
      </div>
    </div>
  );
}
