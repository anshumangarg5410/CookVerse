import React, { useState } from "react";
import { motion } from "framer-motion";
import { ChefHat, Clock, User, Users, Check, ArrowRight, ArrowLeft, Star, AlertCircle } from "lucide-react";
import ProgressBar from "./ProgressBar";

const EXPERIENCE_LEVELS = [
  {
    id: "Beginner",
    title: "Beginner",
    desc: "New to cooking or just getting started",
    hats: 1,
  },
  {
    id: "Intermediate",
    title: "Intermediate",
    desc: "Comfortable with basic cooking",
    hats: 2,
  },
  {
    id: "Advanced",
    title: "Advanced",
    desc: "Experienced and love to experiment",
    hats: 3,
  },
];

const TIME_OPTIONS = [
  {
    id: "under_30_minutes",
    title: "Quick",
    subtitle: "Under 30 mins",
  },
  {
    id: "30_60_minutes",
    title: "Moderate",
    subtitle: "30–60 mins",
  },
  {
    id: "1_hour_plus",
    title: "Flexible",
    subtitle: "1 hour+",
  },
];

const SERVING_OPTIONS = [
  {
    id: "1",
    label: "Just for me",
    icon: User,
  },
  {
    id: "2-3",
    label: "2–3 people",
    icon: Users,
  },
  {
    id: "4+",
    label: "4+ people",
    icon: Users,
  },
];

export default function CookingPrefsStep({
  experience = null,
  cookingTime = null,
  servings = null,
  onExperienceChange,
  onCookingTimeChange,
  onServingsChange,
  onNext,
  onBack,
  onSkip,
  onFinishEarly,
}) {
  const [error, setError] = useState("");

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
        <ProgressBar currentStep={5} totalSteps={6} onFinishEarly={onFinishEarly} />

        <div>
          <h2 className="text-xl sm:text-2xl font-black font-heading text-white tracking-tight">
            What's your cooking experience?
          </h2>
          <p className="text-neutral-400 text-xs sm:text-sm mt-1">
            This helps us tailor recipes to your skill level.
          </p>
        </div>

        {/* 1. Skill Level Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-4 sm:my-5">
          {EXPERIENCE_LEVELS.map((lvl) => {
            const isSelected = experience === lvl.id;
            return (
              <button
                type="button"
                key={lvl.id}
                onClick={() => {
                  setError("");
                  onExperienceChange(isSelected ? null : lvl.id);
                }}
                className={`relative p-4 rounded-2xl text-left border transition-all duration-200 cursor-pointer flex flex-col justify-between group ${
                  isSelected
                    ? "bg-[#FF7A1A]/10 border-[#FF7A1A] shadow-[0_0_20px_rgba(255,122,26,0.25)]"
                    : "bg-[#181C26]/80 border-white/10 hover:border-white/20 hover:bg-[#202533]"
                }`}
              >
                {/* Hats & Checkmark */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1 text-[#FF9F43]">
                    {Array.from({ length: lvl.hats }).map((_, i) => (
                      <ChefHat key={i} size={18} className="group-hover:rotate-6 transition-transform" />
                    ))}
                    {lvl.hats === 3 && <Star size={13} className="text-amber-400 fill-amber-400" />}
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

                <div>
                  <h3 className="text-white text-sm font-bold tracking-tight">
                    {lvl.title}
                  </h3>
                  <p className="text-neutral-400 text-xs mt-0.5 leading-snug">
                    {lvl.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* 2. Typical Cooking Time */}
        <div className="mt-4 sm:mt-5">
          <label className="block text-white text-xs sm:text-sm font-bold mb-2">
            How much time do you usually have to cook?
          </label>
          <div className="grid grid-cols-3 gap-2.5">
            {TIME_OPTIONS.map((t) => {
              const isSelected = cookingTime === t.id;
              return (
                <button
                  type="button"
                  key={t.id}
                  onClick={() => {
                    setError("");
                    onCookingTimeChange(isSelected ? null : t.id);
                  }}
                  className={`p-3 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1 ${
                    isSelected
                      ? "bg-[#FF7A1A]/15 border-[#FF7A1A] text-white shadow-[0_0_15px_rgba(255,122,26,0.25)]"
                      : "bg-[#181C26]/70 border-white/10 text-neutral-300 hover:bg-[#202533]"
                  }`}
                >
                  <Clock
                    size={15}
                    className={isSelected ? "text-[#FF9F43]" : "text-neutral-400"}
                  />
                  <span className="text-xs font-bold">{t.title}</span>
                  <span className="text-[10px] text-neutral-400">({t.subtitle})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Usual Serving Size */}
        <div className="mt-4 sm:mt-5">
          <label className="block text-white text-xs sm:text-sm font-bold mb-2">
            How many people do you usually cook for?
          </label>
          <div className="grid grid-cols-3 gap-2.5">
            {SERVING_OPTIONS.map((s) => {
              const isSelected = servings === s.id;
              const Icon = s.icon;
              return (
                <button
                  type="button"
                  key={s.id}
                  onClick={() => {
                    setError("");
                    onServingsChange(isSelected ? null : s.id);
                  }}
                  className={`p-3 rounded-xl border text-center transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    isSelected
                      ? "bg-[#FF7A1A]/15 border-[#FF7A1A] text-white shadow-[0_0_15px_rgba(255,122,26,0.25)]"
                      : "bg-[#181C26]/70 border-white/10 text-neutral-300 hover:bg-[#202533]"
                  }`}
                >
                  <Icon
                    size={16}
                    className={isSelected ? "text-[#FF9F43]" : "text-neutral-400"}
                  />
                  <span className="text-xs font-bold">{s.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="p-3 mt-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
            <AlertCircle size={15} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}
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
