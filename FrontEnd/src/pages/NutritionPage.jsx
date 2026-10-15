import React from "react";
import {
  BarChart3,
  Flame,
  Activity,
  TrendingUp,
  Apple,
  Award,
  CheckCircle,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import FeatureLayout from "../components/layout/FeatureLayout";

export default function NutritionPage() {
  const { isDark } = useTheme();

  const macros = [
    { label: "Calories", current: 1640, goal: 2100, unit: "kcal", color: "bg-[#A855F7]", pct: 78 },
    { label: "Protein", current: 98, goal: 125, unit: "g", color: "bg-blue-500", pct: 78 },
    { label: "Carbs", current: 175, goal: 240, unit: "g", color: "bg-amber-500", pct: 72 },
    { label: "Healthy Fats", current: 52, goal: 65, unit: "g", color: "bg-emerald-500", pct: 80 },
  ];

  return (
    <FeatureLayout
      title="Nutrition Insights & Macro Tracking"
      subtitle="Gain complete visibility into your daily micronutrients, caloric intake, and clean metabolic energy balance."
      badgeText="Personal Health Analytics"
      badgeColor="text-[#A855F7] bg-[#A855F7]/15"
    >
      {/* ── Macro Gauges Grid ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {macros.map((m) => (
          <div
            key={m.label}
            className={`rounded-3xl p-6 border flex flex-col justify-between transition-all ${
              isDark
                ? "bg-[#161A24]/90 border-white/10 shadow-[0_12px_35px_rgba(0,0,0,0.5)]"
                : "bg-white border-slate-200 shadow-md"
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider opacity-60">
                  {m.label}
                </span>
                <span className="text-xs font-bold text-[#A855F7]">{m.pct}%</span>
              </div>
              <div className="flex items-baseline gap-1.5 mb-4">
                <span className="text-2xl font-extrabold">{m.current}</span>
                <span className="text-xs opacity-60">/ {m.goal} {m.unit}</span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${m.color}`}
                style={{ width: `${m.pct}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* ── Weekly Performance & Daily Breakdown ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Weekly Chart */}
        <div
          className={`lg:col-span-8 rounded-3xl p-6 sm:p-7 border ${
            isDark
              ? "bg-[#161A24]/90 border-white/10 shadow-[0_12px_35px_rgba(0,0,0,0.5)]"
              : "bg-white border-slate-200 shadow-md"
          }`}
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold">Weekly Caloric Consistency</h3>
              <p className="text-xs opacity-60">Daily energy balance compared to target target (2,100 kcal)</p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/10 text-[#A855F7]">
              Average: 1,980 kcal
            </span>
          </div>

          {/* Bar Chart Simulation */}
          <div className="h-48 flex items-end justify-between gap-3 pt-6 px-2">
            {[
              { day: "Mon", val: 85 },
              { day: "Tue", val: 92 },
              { day: "Wed", val: 78 },
              { day: "Thu", val: 95 },
              { day: "Fri", val: 88 },
              { day: "Sat", val: 102 },
              { day: "Sun", val: 80 },
            ].map((bar) => (
              <div key={bar.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <div
                  className="w-full max-w-[42px] rounded-t-xl bg-gradient-to-t from-[#A855F7] to-purple-400 transition-all duration-500 hover:brightness-110"
                  style={{ height: `${bar.val}%` }}
                />
                <span className="text-[11px] font-semibold opacity-70">{bar.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Nutrition Tips & Milestones */}
        <div
          className={`lg:col-span-4 rounded-3xl p-6 sm:p-7 border flex flex-col justify-between ${
            isDark
              ? "bg-[#161A24]/90 border-white/10 shadow-[0_12px_35px_rgba(0,0,0,0.5)]"
              : "bg-white border-slate-200 shadow-md"
          }`}
        >
          <div>
            <div className="flex items-center gap-2 mb-4 text-[#A855F7]">
              <Award className="w-5 h-5" />
              <h4 className="text-base font-bold">Health Milestones</h4>
            </div>
            <ul className="space-y-3 text-xs opacity-80">
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                7-day optimal hydration streak
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                Target protein exceeded on 5 of 7 days
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                Zero ultra-processed additives detected
              </li>
            </ul>
          </div>

          <div className="pt-6 border-t border-black/5 dark:border-white/5 mt-6">
            <span className="text-xs font-semibold text-purple-400">Chef Nutrition Tip:</span>
            <p className="text-xs opacity-75 mt-1">
              Add avocado or chia seeds to dinner to balance your healthy fats and sustain overnight satiety.
            </p>
          </div>
        </div>
      </div>
    </FeatureLayout>
  );
}
