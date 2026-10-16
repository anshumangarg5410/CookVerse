import React, { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, ArrowRight, ArrowLeft, Loader2, AlertCircle } from "lucide-react";
import ProgressBar from "./ProgressBar";

export default function CompletionStep({
  preferences,
  onComplete,
  onBack,
  isSubmitting = false,
  apiError = "",
}) {
  const dietaryLabel = preferences.dietaryPreference || null;
  const goalsCount = preferences.healthGoals?.length || 0;
  const cuisinesCount = preferences.favoriteCuisines?.length || 0;
  const experienceLabel = preferences.cookingExperience || null;

  const timeLabel =
    preferences.preferredCookingTime === "under_30_minutes"
      ? "Under 30 mins"
      : preferences.preferredCookingTime === "30_60_minutes"
      ? "30–60 mins"
      : preferences.preferredCookingTime === "1_hour_plus"
      ? "1 hour+"
      : "Flexible time";

  const servingsLabel =
    preferences.usualServings === "1"
      ? "Just for me"
      : preferences.usualServings === "2-3"
      ? "2–3 people"
      : preferences.usualServings === "4+"
      ? "4+ people"
      : "Flexible servings";

  const summaryItems = [
    {
      title: "Dietary lifestyle",
      detail: dietaryLabel || "Not specified (All recipes shown)",
    },
    {
      title: "Dietary exclusions (avoiding)",
      detail:
        preferences.dietaryExclusions?.length > 0
          ? `Avoiding: ${preferences.dietaryExclusions.join(", ")}`
          : "None specified",
    },
    {
      title: "Allergies & intolerances",
      detail:
        preferences.allergies?.length > 0
          ? `⚠️ Strict alert: ${preferences.allergies.join(", ")}`
          : "None reported",
    },
    {
      title: "Health & lifestyle goals",
      detail:
        goalsCount > 0
          ? `${goalsCount} goal${goalsCount > 1 ? "s" : ""} selected`
          : "Not specified (General wellness)",
    },
    {
      title: "Favorite cuisines",
      detail:
        cuisinesCount > 0
          ? `${preferences.favoriteCuisines.slice(0, 3).join(", ")}${
              cuisinesCount > 3 ? ` +${cuisinesCount - 3} more` : ""
            }`
          : "All cuisines included",
    },
    {
      title: "Cooking skill level",
      detail: experienceLabel ? `${experienceLabel} skill level` : "All skill levels",
    },
    {
      title: "Cooking time & servings",
      detail: `${timeLabel} • ${servingsLabel}`,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      className="flex flex-col h-full justify-between"
    >
      <div>
        <ProgressBar currentStep={6} totalSteps={6} />

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl sm:text-3xl font-black font-heading text-white tracking-tight">
                All Set! 🎉
              </h2>
            </div>
            <p className="text-neutral-400 text-xs sm:text-sm mt-1">
              Your personalized cooking journey with CookVerse is ready.
            </p>
          </div>
        </div>

        {/* Card with summary & chef illustration */}
        <div className="relative my-5 p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#1C212E]/80 to-[#121620]/90 border border-white/10 flex flex-col md:flex-row items-center gap-6 overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-52 h-52 bg-[#FF7A1A]/10 rounded-full blur-3xl pointer-events-none" />

          {/* Checklist Summary */}
          <div className="flex-1 space-y-3 w-full z-10">
            {summaryItems.map((item, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 p-2.5 rounded-xl bg-white/[0.03] border border-white/5"
              >
                <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 size={15} strokeWidth={2.5} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-white text-xs sm:text-sm font-semibold truncate">
                    {item.title}
                  </p>
                  <p className="text-neutral-400 text-[11px] truncate">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Robot Chef Sizzling Wok Clipart */}
          <div className="shrink-0 relative w-40 h-40 sm:w-48 sm:h-48 flex items-center justify-center">
            <img
              src="/clipart/register/extracted/chef_wok_cooking.png"
              alt="CookVerse Robot Chef Cooking"
              className="w-full h-full object-contain filter drop-shadow-[0_12px_24px_rgba(255,122,26,0.35)] hover:scale-105 transition-transform duration-300"
            />
          </div>
        </div>

        {apiError && (
          <div className="p-3 mb-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0" />
            <span>{apiError}</span>
          </div>
        )}
      </div>

      {/* Navigation Buttons */}
      <div className="pt-5 border-t border-white/10 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          disabled={isSubmitting}
          className="px-5 py-2.5 rounded-xl border border-white/10 hover:border-white/20 hover:bg-white/5 text-neutral-300 font-semibold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer disabled:opacity-40"
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>

        <button
          type="button"
          onClick={onComplete}
          disabled={isSubmitting}
          className="px-7 py-3 rounded-xl bg-gradient-to-r from-[#FF7A1A] to-[#FF9F43] hover:from-[#FF6B00] hover:to-[#FF8E26] text-white font-bold text-xs sm:text-sm flex items-center gap-2.5 shadow-[0_4px_20px_rgba(255,122,26,0.4)] hover:shadow-[0_6px_25px_rgba(255,122,26,0.6)] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              <span>Saving Preferences...</span>
            </>
          ) : (
            <>
              <span>Start Exploring Recipes</span>
              <ArrowRight size={17} />
            </>
          )}
        </button>
      </div>
    </motion.div>
  );
}
