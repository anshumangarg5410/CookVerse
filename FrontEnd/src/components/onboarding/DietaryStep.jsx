import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Check,
  ArrowRight,
  ArrowLeft,
  Plus,
  X,
  AlertTriangle,
  ShieldAlert,
  Ban,
} from "lucide-react";
import ProgressBar from "./ProgressBar";

const DIETARY_OPTIONS = [
  {
    id: "Vegetarian",
    title: "Vegetarian",
    desc: "No meat, poultry or fish",
    icon: "🥗",
    bgColor: "from-emerald-500/10 to-green-500/5",
  },
  {
    id: "Vegan",
    title: "Vegan",
    desc: "No animal products",
    icon: "🌱",
    bgColor: "from-lime-500/10 to-emerald-500/5",
  },
  {
    id: "Non-Vegetarian",
    title: "Non-Vegetarian",
    desc: "Includes meat, poultry and fish",
    icon: "🥩",
    bgColor: "from-rose-500/10 to-orange-500/5",
  },
  {
    id: "Eggetarian",
    title: "Eggetarian",
    desc: "Includes eggs (No meat, poultry, fish)",
    icon: "🥚",
    bgColor: "from-amber-500/10 to-yellow-500/5",
  },
  {
    id: "Pescatarian",
    title: "Pescatarian",
    desc: "Includes fish & seafood",
    icon: "🐟",
    bgColor: "from-cyan-500/10 to-blue-500/5",
  },
  {
    id: "Flexitarian",
    title: "Flexitarian",
    desc: "Mostly plant-based",
    icon: "🍲",
    bgColor: "from-orange-500/10 to-amber-500/5",
  },
];

const COMMON_EXCLUSIONS = [
  "Pork",
  "Beef",
  "Alcohol",
  "Onion & Garlic",
  "Mushrooms",
  "Gelatin",
  "Refined Sugar",
  "Cilantro",
];

const COMMON_ALLERGIES = [
  "Peanuts",
  "Tree Nuts",
  "Dairy / Milk",
  "Gluten / Wheat",
  "Shellfish",
  "Eggs",
  "Fish",
  "Soy",
  "Sesame",
];

export default function DietaryStep({
  value,
  exclusions = [],
  allergies = [],
  onChange,
  onExclusionsChange,
  onAllergiesChange,
  onNext,
  onBack,
  onSkip,
  onFinishEarly,
}) {
  const [customExclusion, setCustomExclusion] = useState("");
  const [customAllergy, setCustomAllergy] = useState("");
  const [error, setError] = useState("");

  const handleSelectDiet = (id) => {
    setError("");
    if (value === id) {
      onChange(null);
    } else {
      onChange(id);
    }
  };

  // Toggle exclusion pill
  const handleToggleExclusion = (item) => {
    if (exclusions.includes(item)) {
      onExclusionsChange(exclusions.filter((e) => e !== item));
    } else {
      onExclusionsChange([...exclusions, item]);
    }
  };

  // Toggle allergy pill
  const handleToggleAllergy = (item) => {
    if (allergies.includes(item)) {
      onAllergiesChange(allergies.filter((a) => a !== item));
    } else {
      onAllergiesChange([...allergies, item]);
    }
  };

  // Add custom exclusion
  const handleAddCustomExclusion = (e) => {
    e.preventDefault();
    const clean = customExclusion.trim();
    if (!clean) return;
    if (!exclusions.includes(clean)) {
      onExclusionsChange([...exclusions, clean]);
    }
    setCustomExclusion("");
  };

  // Add custom allergy
  const handleAddCustomAllergy = (e) => {
    e.preventDefault();
    const clean = customAllergy.trim();
    if (!clean) return;
    if (!allergies.includes(clean)) {
      onAllergiesChange([...allergies, clean]);
    }
    setCustomAllergy("");
  };

  const handleRemoveExclusion = (item) => {
    onExclusionsChange(exclusions.filter((e) => e !== item));
  };

  const handleRemoveAllergy = (item) => {
    onAllergiesChange(allergies.filter((a) => a !== item));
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
      <div className="overflow-y-auto max-h-[70vh] pr-1.5 scrollbar-thin scrollbar-thumb-white/10">
        <ProgressBar currentStep={2} totalSteps={6} onFinishEarly={onFinishEarly} />

        <div>
          <h2 className="text-xl sm:text-2xl font-black font-heading text-white tracking-tight">
            Dietary Preferences, Exclusions & Allergies
          </h2>
          <p className="text-neutral-400 text-xs sm:text-sm mt-1">
            Tailor your recipes and grocery recommendations to your exact dietary and health needs.
          </p>
        </div>

        {/* ── 1. DIETARY LIFESTYLE CARDS ── */}
        <div className="mt-4 mb-5">
          <label className="text-xs font-bold text-neutral-300 uppercase tracking-wider block mb-2.5">
            1. Primary Dietary Lifestyle <span className="text-neutral-500 font-normal lowercase">(optional)</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {DIETARY_OPTIONS.map((opt) => {
              const isSelected = value === opt.id;
              return (
                <button
                  type="button"
                  key={opt.id}
                  onClick={() => handleSelectDiet(opt.id)}
                  className={`relative p-3 rounded-2xl text-left border transition-all duration-200 cursor-pointer flex flex-col justify-between group ${
                    isSelected
                      ? "bg-[#FF7A1A]/10 border-[#FF7A1A] shadow-[0_0_20px_rgba(255,122,26,0.25)]"
                      : "bg-[#181C26]/80 border-white/10 hover:border-white/20 hover:bg-[#202533]"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2 w-full">
                    <span className="text-xl">{opt.icon}</span>
                    <div
                      className={`w-4 h-4 rounded-full flex items-center justify-center border transition-all ${
                        isSelected
                          ? "bg-[#FF7A1A] border-[#FF7A1A] text-white"
                          : "border-white/20 bg-black/20"
                      }`}
                    >
                      {isSelected && <Check size={10} strokeWidth={3} />}
                    </div>
                  </div>
                  <div>
                    <h3 className="text-white text-xs sm:text-sm font-bold tracking-tight">
                      {opt.title}
                    </h3>
                    <p className="text-neutral-400 text-[10px] sm:text-[11px] mt-0.5 leading-snug">
                      {opt.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="p-3 mb-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
            <AlertTriangle size={15} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* ── 2. TWO DEDICATED SECTIONS: EXCLUSIONS & ALLERGIES ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {/* Card A: Dietary Exclusions */}
          <div className="p-4 rounded-2xl bg-[#141822]/90 border border-white/10 flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <label className="text-white text-xs sm:text-sm font-bold flex items-center gap-1.5">
                  <Ban className="w-4 h-4 text-[#FF9828]" />
                  <span>Dietary Exclusions</span>
                </label>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-500/10 text-[#FF9828] border border-orange-500/20 font-semibold">
                  Avoid
                </span>
              </div>
              <p className="text-neutral-400 text-[11px] leading-tight">
                Ingredients you avoid for personal, religious, or taste reasons.
              </p>
            </div>

            {/* Quick Select exclusion pills */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {COMMON_EXCLUSIONS.map((item) => {
                const isSelected = exclusions.includes(item);
                return (
                  <button
                    type="button"
                    key={`ex-pill-${item}`}
                    onClick={() => handleToggleExclusion(item)}
                    className={`text-[11px] px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                      isSelected
                        ? "bg-[#FF7A1A]/20 border-[#FF7A1A]/60 text-[#FF9F43] font-semibold"
                        : "bg-white/[0.04] border-white/10 text-neutral-300 hover:bg-white/10"
                    }`}
                  >
                    {item} {isSelected ? "✓" : "+"}
                  </button>
                );
              })}
            </div>

            {/* Active Exclusions Tags */}
            {exclusions.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {exclusions.map((item) => (
                  <span
                    key={`ex-active-${item}`}
                    className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full bg-[#FF7A1A]/20 border border-[#FF7A1A]/40 text-[#FF9F43] font-medium"
                  >
                    <span>Avoid: {item}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveExclusion(item)}
                      className="hover:text-white ml-0.5"
                      aria-label={`Remove exclusion ${item}`}
                    >
                      <X size={11} />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Custom Exclusion Input */}
            <form onSubmit={handleAddCustomExclusion} className="flex items-center gap-2 pt-1">
              <input
                type="text"
                value={customExclusion}
                onChange={(e) => setCustomExclusion(e.target.value)}
                placeholder="e.g. Pork, Alcohol, Sugar..."
                className="flex-1 bg-white/[0.05] border border-white/10 focus:border-[#FF7A1A] focus:ring-1 focus:ring-[#FF7A1A]/40 rounded-xl px-3 py-1.5 text-xs text-white placeholder-neutral-500 outline-none transition-all"
              />
              <button
                type="submit"
                disabled={!customExclusion.trim()}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 text-white text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer shrink-0"
              >
                <Plus size={13} />
                <span>Add</span>
              </button>
            </form>
          </div>

          {/* Card B: Allergies & Intolerances */}
          <div className="p-4 rounded-2xl bg-[#141822]/90 border border-amber-500/20 flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <label className="text-white text-xs sm:text-sm font-bold flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-amber-400" />
                  <span>Allergies & Intolerances</span>
                </label>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30 font-semibold">
                  ⚠️ Strict
                </span>
              </div>
              <p className="text-neutral-400 text-[11px] leading-tight">
                Strict safety filters. Recipes containing these allergens will be excluded.
              </p>
            </div>

            {/* Quick Select allergy pills */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {COMMON_ALLERGIES.map((item) => {
                const isSelected = allergies.includes(item);
                return (
                  <button
                    type="button"
                    key={`al-pill-${item}`}
                    onClick={() => handleToggleAllergy(item)}
                    className={`text-[11px] px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                      isSelected
                        ? "bg-amber-500/25 border-amber-500/60 text-amber-300 font-semibold"
                        : "bg-white/[0.04] border-white/10 text-neutral-300 hover:bg-white/10"
                    }`}
                  >
                    {item} {isSelected ? "✓" : "+"}
                  </button>
                );
              })}
            </div>

            {/* Active Allergies Tags */}
            {allergies.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {allergies.map((item) => (
                  <span
                    key={`al-active-${item}`}
                    className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 font-semibold"
                  >
                    <span>⚠️ {item}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveAllergy(item)}
                      className="hover:text-white ml-0.5"
                      aria-label={`Remove allergy ${item}`}
                    >
                      <X size={11} />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Custom Allergy Input */}
            <form onSubmit={handleAddCustomAllergy} className="flex items-center gap-2 pt-1">
              <input
                type="text"
                value={customAllergy}
                onChange={(e) => setCustomAllergy(e.target.value)}
                placeholder="e.g. Peanuts, Gluten, Dairy..."
                className="flex-1 bg-white/[0.05] border border-white/10 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/40 rounded-xl px-3 py-1.5 text-xs text-white placeholder-neutral-500 outline-none transition-all"
              />
              <button
                type="submit"
                disabled={!customAllergy.trim()}
                className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 disabled:opacity-40 text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer shrink-0"
              >
                <Plus size={13} />
                <span>Add</span>
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3 shrink-0">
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
