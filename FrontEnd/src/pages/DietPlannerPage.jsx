import React, { useState } from "react";
import { Sparkles, Salad, Flame, CheckCircle2, ArrowRight } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import FeatureLayout from "../components/layout/FeatureLayout";

export default function DietPlannerPage() {
  const { isDark } = useTheme();

  const [dietGoal, setDietGoal] = useState("Muscle Gain & Energy");
  const [dietType, setDietType] = useState("Mediterranean");

  const dietTypes = [
    { name: "Mediterranean", desc: "Abundant olive oil, fresh fish, whole grains and colorful vegetables." },
    { name: "High-Protein Clean", desc: "Lean poultry, legumes, eggs, and targeted protein timing." },
    { name: "Plant-Based Whole Food", desc: "Unprocessed plants, hearty greens, seeds, and ancient grains." },
    { name: "Low-Carb Metabolic", desc: "Stable blood sugar, fiber-dense produce, healthy monounsaturated fats." },
  ];

  return (
    <FeatureLayout
      title="Personalized AI Diet Planner"
      subtitle="Craft a targeted dietary protocol based on your body composition, energy goals, and metabolic health."
      badgeText="Precision Nutrition AI"
      badgeColor="text-[#10B981] bg-[#10B981]/15"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Diet Protocol Selector */}
        <div className="lg:col-span-6 space-y-4">
          <h3 className="text-base font-bold mb-2">Select Your Dietary Approach</h3>
          {dietTypes.map((d) => (
            <div
              key={d.name}
              onClick={() => setDietType(d.name)}
              className={`p-5 rounded-2xl border transition-all cursor-pointer ${
                dietType === d.name
                  ? isDark
                    ? "bg-[#10B981]/15 border-[#10B981] shadow-lg shadow-emerald-500/10"
                    : "bg-emerald-50 border-emerald-500 shadow-md"
                  : isDark
                  ? "bg-[#161A24]/90 hover:bg-[#1c2230] border-white/10"
                  : "bg-white hover:bg-slate-50 border-slate-200 shadow-sm"
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <h4 className="text-sm font-bold">{d.name}</h4>
                {dietType === d.name && (
                  <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                )}
              </div>
              <p className="text-xs opacity-75">{d.desc}</p>
            </div>
          ))}
        </div>

        {/* Right: AI Plan Summary */}
        <div className="lg:col-span-6">
          <div
            className={`rounded-3xl p-6 sm:p-7 border ${
              isDark
                ? "bg-[#161A24]/90 border-white/10 shadow-[0_12px_35px_rgba(0,0,0,0.5)]"
                : "bg-white border-slate-200 shadow-md"
            }`}
          >
            <div className="flex items-center gap-2 mb-4 text-[#10B981]">
              <Sparkles className="w-5 h-5" />
              <h3 className="text-base font-bold">Your Custom AI Plan Summary</h3>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 mb-6">
              <span className="text-xs font-semibold opacity-75">Active Framework</span>
              <p className="text-lg font-bold text-[#10B981] mt-0.5">{dietType} Diet</p>
              <p className="text-xs opacity-80 mt-1">
                Optimized for steady daytime focus, lean muscle preservation, and digestive vitality.
              </p>
            </div>

            <h4 className="text-xs font-bold uppercase tracking-wider mb-3 opacity-80">
              Recommended Daily Targets
            </h4>
            <div className="grid grid-cols-3 gap-3 mb-6 text-center">
              <div className={`p-3 rounded-xl border ${isDark ? "bg-white/[0.04] border-white/5" : "bg-slate-50 border-slate-100"}`}>
                <p className="text-xs opacity-60">Calories</p>
                <p className="text-base font-bold text-[#10B981] mt-0.5">2,100</p>
              </div>
              <div className={`p-3 rounded-xl border ${isDark ? "bg-white/[0.04] border-white/5" : "bg-slate-50 border-slate-100"}`}>
                <p className="text-xs opacity-60">Protein</p>
                <p className="text-base font-bold text-[#10B981] mt-0.5">125g</p>
              </div>
              <div className={`p-3 rounded-xl border ${isDark ? "bg-white/[0.04] border-white/5" : "bg-slate-50 border-slate-100"}`}>
                <p className="text-xs opacity-60">Hydration</p>
                <p className="text-base font-bold text-[#10B981] mt-0.5">2.5 L</p>
              </div>
            </div>

            <button
              type="button"
              className="w-full py-3 rounded-xl font-bold text-xs sm:text-sm bg-[#10B981] hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/20 transition-all cursor-pointer"
            >
              Generate Weekly Meal Schedule →
            </button>
          </div>
        </div>
      </div>
    </FeatureLayout>
  );
}
