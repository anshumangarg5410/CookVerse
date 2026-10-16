import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  BicepsFlexed,
  Scale,
  Heart,
  TrendingUp,
  Zap,
  Activity,
  ChefHat,
  Leaf,
  Check,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
} from "lucide-react";
import ProgressBar from "./ProgressBar";

const HEALTH_GOALS = [
  {
    id: "build_muscle",
    title: "Build Muscle",
    desc: "High protein recipes",
    icon: BicepsFlexed,
    iconColor: "text-amber-400",
  },
  {
    id: "lose_weight",
    title: "Lose Weight",
    desc: "Calorie-conscious meals",
    icon: Scale,
    iconColor: "text-sky-400",
  },
  {
    id: "stay_healthy",
    title: "Stay Healthy",
    desc: "Balanced nutrition",
    icon: Heart,
    iconColor: "text-rose-400",
  },
  {
    id: "gain_weight",
    title: "Gain Weight",
    desc: "Calorie-rich meals",
    icon: TrendingUp,
    iconColor: "text-emerald-400",
  },
  {
    id: "improve_energy",
    title: "Improve Energy",
    desc: "Nutrient-dense foods",
    icon: Zap,
    iconColor: "text-yellow-400",
  },
  {
    id: "manage_condition",
    title: "Manage a Condition",
    desc: "e.g. diabetes, hypertension",
    icon: Activity,
    iconColor: "text-red-400",
  },
  {
    id: "better_cooking_habits",
    title: "Better Cooking Habits",
    desc: "Learn and experiment",
    icon: ChefHat,
    iconColor: "text-orange-400",
  },
  {
    id: "general_wellness",
    title: "General Wellness",
    desc: "Feel good every day",
    icon: Leaf,
    iconColor: "text-green-400",
  },
];

export default function HealthGoalsStep({
  selectedGoals = [],
  onChange,
  onNext,
  onBack,
  onSkip,
  onFinishEarly,
}) {
  const [error, setError] = useState("");

  const toggleGoal = (id) => {
    setError("");
    if (selectedGoals.includes(id)) {
      onChange(selectedGoals.filter((g) => g !== id));
    } else {
      onChange([...selectedGoals, id]);
    }
  };

  const handleSkip = () => {
    if (onSkip) {
      onSkip();
    } else {
      onNext();
    }
  };

  const handleContinue = () => {
    onNext();
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      className="flex flex-col h-full justify-between"
    >
      <div>
        <ProgressBar currentStep={3} totalSteps={6} onFinishEarly={onFinishEarly} />

        <div>
          <h2 className="text-xl sm:text-2xl font-black font-heading text-white tracking-tight">
            What are your health & lifestyle goals?
          </h2>
          <p className="text-neutral-400 text-xs sm:text-sm mt-1">
            We'll suggest recipes and meal plans to help you achieve them.
          </p>
        </div>

        {/* Goals Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 my-5">
          {HEALTH_GOALS.map((goal) => {
            const isSelected = selectedGoals.includes(goal.id);
            const Icon = goal.icon;
            return (
              <button
                type="button"
                key={goal.id}
                onClick={() => toggleGoal(goal.id)}
                className={`relative p-3.5 sm:p-4 rounded-2xl text-left border transition-all duration-200 cursor-pointer flex flex-col justify-between group ${
                  isSelected
                    ? "bg-[#FF7A1A]/10 border-[#FF7A1A] shadow-[0_0_20px_rgba(255,122,26,0.25)]"
                    : "bg-[#181C26]/80 border-white/10 hover:border-white/20 hover:bg-[#202533]"
                }`}
              >
                {/* Top Row: Icon + Checkmark Badge */}
                <div className="flex items-center justify-between mb-3 w-full">
                  <div
                    className={`w-9 h-9 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center ${goal.iconColor} group-hover:scale-105 transition-transform`}
                  >
                    <Icon size={18} />
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all ${
                      isSelected
                        ? "bg-[#FF7A1A] border-[#FF7A1A] text-white"
                        : "border-white/20 bg-black/20"
                    }`}
                  >
                    {isSelected && <Check size={12} strokeWidth={3} />}
                  </div>
                </div>

                {/* Content */}
                <div>
                  <h3 className="text-white text-xs sm:text-sm font-bold tracking-tight">
                    {goal.title}
                  </h3>
                  <p className="text-neutral-400 text-[11px] mt-0.5 leading-snug">
                    {goal.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {error && (
          <div className="p-3 mb-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
            <AlertCircle size={15} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/5 flex items-center gap-2.5 text-neutral-400 text-xs">
          <span className="text-sm">💡</span>
          <span>You can choose multiple goals to tailor recipe discovery and meal scheduling.</span>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="pt-5 border-t border-white/10 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="px-5 py-2.5 rounded-xl border border-white/10 hover:border-white/20 hover:bg-white/5 text-neutral-300 font-semibold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer"
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={handleSkip}
            className="px-4 py-2.5 rounded-xl text-neutral-400 hover:text-white hover:bg-white/5 font-semibold text-xs sm:text-sm transition-all cursor-pointer"
          >
            Skip for Now
          </button>

          <button
            type="button"
            onClick={handleContinue}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#FF7A1A] to-[#FF9F43] hover:from-[#FF6B00] hover:to-[#FF8E26] text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-[0_4px_16px_rgba(255,122,26,0.35)] active:scale-[0.98] transition-all cursor-pointer"
          >
            <span>Next</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
