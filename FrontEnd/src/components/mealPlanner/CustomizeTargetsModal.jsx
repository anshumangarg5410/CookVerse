import React, { useState } from "react";
import { X, Edit3, Flame, Check } from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "../../context/ThemeContext";

export default function CustomizeTargetsModal({
  isOpen,
  onClose,
  initialTargets = {
    targetCalories: 2000,
    targetProtein: 130,
    targetCarbs: 220,
    targetFat: 65,
  },
  onSaveTargets,
}) {
  const { isDark } = useTheme();

  const [cal, setCal] = useState(String(initialTargets.targetCalories || 2000));
  const [pro, setPro] = useState(String(initialTargets.targetProtein || 130));
  const [carb, setCarb] = useState(String(initialTargets.targetCarbs || 220));
  const [fat, setFat] = useState(String(initialTargets.targetFat || 65));
  const [applyToAllDays, setApplyToAllDays] = useState(true);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const c = parseInt(cal);
    if (isNaN(c) || c < 800 || c > 6000) {
      toast.error("Please enter realistic target calories (800 - 6,000).");
      return;
    }

    onSaveTargets({
      targetCalories: c,
      targetProtein: parseInt(pro) || 120,
      targetCarbs: parseInt(carb) || 200,
      targetFat: parseInt(fat) || 60,
      applyToAllDays,
    });

    toast.success("Nutritional targets updated! 🎯", {
      description: applyToAllDays ? "Applied to all 7 days of this week." : "Updated for selected day.",
      duration: 3000,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div
        className={`w-full max-w-md rounded-3xl border p-6 shadow-2xl transition-all ${
          isDark
            ? "bg-[#18130E] border-white/15 text-[#FFF8EF]"
            : "bg-white border-stone-200 text-stone-900"
        }`}
      >
        <div className="flex items-center justify-between pb-3 border-b border-stone-200/60 dark:border-white/10 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#FF922E]/15 border border-[#FF922E]/30 flex items-center justify-center text-[#FF922E]">
              <Edit3 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base">Customize Daily Targets</h3>
              <p className="text-xs text-stone-400">Set custom calorie & macro budget</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-full text-stone-400 hover:text-stone-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-[11px] font-bold block mb-1 text-[#FF922E]">
              Daily Calorie Target (kcal)
            </label>
            <input
              type="number"
              required
              min={800}
              max={6000}
              value={cal}
              onChange={(e) => setCal(e.target.value)}
              className={`w-full px-3 py-2 rounded-xl text-sm font-bold border outline-none ${
                isDark ? "bg-white/5 border-white/10 text-white" : "bg-stone-50 border-stone-200"
              }`}
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="text-[10px] font-bold block mb-1 text-[#10B981]">Protein (g)</label>
              <input
                type="number"
                value={pro}
                onChange={(e) => setPro(e.target.value)}
                className={`w-full px-2 py-1.5 text-center rounded-xl text-xs font-bold border outline-none ${
                  isDark ? "bg-white/5 border-white/10 text-white" : "bg-stone-50 border-stone-200"
                }`}
              />
            </div>
            <div>
              <label className="text-[10px] font-bold block mb-1 text-[#F59E0B]">Carbs (g)</label>
              <input
                type="number"
                value={carb}
                onChange={(e) => setCarb(e.target.value)}
                className={`w-full px-2 py-1.5 text-center rounded-xl text-xs font-bold border outline-none ${
                  isDark ? "bg-white/5 border-white/10 text-white" : "bg-stone-50 border-stone-200"
                }`}
              />
            </div>
            <div>
              <label className="text-[10px] font-bold block mb-1 text-[#EC4899]">Fat (g)</label>
              <input
                type="number"
                value={fat}
                onChange={(e) => setFat(e.target.value)}
                className={`w-full px-2 py-1.5 text-center rounded-xl text-xs font-bold border outline-none ${
                  isDark ? "bg-white/5 border-white/10 text-white" : "bg-stone-50 border-stone-200"
                }`}
              />
            </div>
          </div>

          <label className="flex items-center gap-2 cursor-pointer pt-1 text-xs select-none">
            <input
              type="checkbox"
              checked={applyToAllDays}
              onChange={(e) => setApplyToAllDays(e.target.checked)}
              className="accent-[#FF922E]"
            />
            <span className="opacity-90">Apply these targets to all 7 days of this week</span>
          </label>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-stone-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#FF922E] hover:bg-[#E67E22] text-white text-xs font-bold shadow-md cursor-pointer"
            >
              Save Targets
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
