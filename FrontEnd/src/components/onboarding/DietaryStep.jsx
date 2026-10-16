import React, { useState } from "react";
import { motion } from "framer-motion";
import { Check, ArrowRight, ArrowLeft, Plus, X, AlertTriangle } from "lucide-react";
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

const COMMON_ALLERGENS = ["Peanuts", "Dairy", "Gluten", "Shellfish", "Tree Nuts", "Soy"];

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
  const [customInput, setCustomInput] = useState("");
  const [isAllergyMode, setIsAllergyMode] = useState(false);
  const [error, setError] = useState("");

  const handleSelectDiet = (id) => {
    setError("");
    if (value === id) {
      onChange(null);
    } else {
      onChange(id);
    }
  };

  const handleToggleCommon = (item) => {
    if (isAllergyMode) {
      if (allergies.includes(item)) {
        onAllergiesChange(allergies.filter((a) => a !== item));
      } else {
        onAllergiesChange([...allergies, item]);
      }
    } else {
      if (exclusions.includes(item)) {
        onExclusionsChange(exclusions.filter((e) => e !== item));
      } else {
        onExclusionsChange([...exclusions, item]);
      }
    }
  };

  const handleAddCustom = (e) => {
    e.preventDefault();
    const clean = customInput.trim();
    if (!clean) return;

    if (isAllergyMode) {
      if (!allergies.includes(clean)) {
        onAllergiesChange([...allergies, clean]);
      }
    } else {
      if (!exclusions.includes(clean)) {
        onExclusionsChange([...exclusions, clean]);
      }
    }
    setCustomInput("");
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
      <div>
        <ProgressBar currentStep={2} totalSteps={6} onFinishEarly={onFinishEarly} />

        <div>
          <h2 className="text-xl sm:text-2xl font-black font-heading text-white tracking-tight">
            What are your dietary preferences?
          </h2>
          <p className="text-neutral-400 text-xs sm:text-sm mt-1">
            Help us show you recipes that match your lifestyle.
          </p>
        </div>

        {/* Dietary Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 my-5">
          {DIETARY_OPTIONS.map((opt) => {
            const isSelected = value === opt.id;
            return (
              <button
                type="button"
                key={opt.id}
                onClick={() => handleSelectDiet(opt.id)}
                className={`relative p-3.5 sm:p-4 rounded-2xl text-left border transition-all duration-200 cursor-pointer flex flex-col justify-between group ${
                  isSelected
                    ? "bg-[#FF7A1A]/10 border-[#FF7A1A] shadow-[0_0_20px_rgba(255,122,26,0.25)]"
                    : "bg-[#181C26]/80 border-white/10 hover:border-white/20 hover:bg-[#202533]"
                }`}
              >
                {/* Top Row: Icon + Checkmark Radio */}
                <div className="flex items-center justify-between mb-3 w-full">
                  <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center text-xl shadow-inner group-hover:scale-105 transition-transform">
                    {opt.icon}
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

                {/* Details */}
                <div>
                  <h3 className="text-white text-sm font-bold tracking-tight">
                    {opt.title}
                  </h3>
                  <p className="text-neutral-400 text-[11px] sm:text-xs mt-0.5 leading-snug">
                    {opt.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {error && (
          <div className="p-3 mb-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
            <AlertTriangle size={15} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Ingredients to Avoid / Exclusions / Allergies */}
        <div className="p-4 rounded-2xl bg-[#141822]/90 border border-white/10 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <label className="text-white text-xs sm:text-sm font-bold flex items-center gap-1.5">
                <span>Any specific ingredients you avoid?</span>
                <span className="text-neutral-400 font-normal text-xs">(Optional)</span>
              </label>
              <p className="text-neutral-400 text-[11px] mt-0.5">
                We'll filter out recipes containing these ingredients.
              </p>
            </div>

            {/* Strict Allergy toggle pill */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsAllergyMode(!isAllergyMode)}
                className={`text-[11px] px-2.5 py-1 rounded-full border transition-all flex items-center gap-1.5 cursor-pointer ${
                  isAllergyMode
                    ? "bg-amber-500/20 border-amber-500/40 text-amber-300 font-semibold"
                    : "bg-white/5 border-white/10 text-neutral-400 hover:text-white"
                }`}
              >
                <span>⚠️ Strict Allergy</span>
                <span className="text-[10px] opacity-75">
                  {isAllergyMode ? "ON" : "OFF"}
                </span>
              </button>
            </div>
          </div>

          {/* Quick Select allergen tags */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {COMMON_ALLERGENS.map((item) => {
              const isSelected = isAllergyMode
                ? allergies.includes(item)
                : exclusions.includes(item);
              return (
                <button
                  type="button"
                  key={item}
                  onClick={() => handleToggleCommon(item)}
                  className={`text-xs px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                    isSelected
                      ? isAllergyMode
                        ? "bg-amber-500/25 border-amber-500/50 text-amber-300 font-medium"
                        : "bg-[#FF7A1A]/20 border-[#FF7A1A]/50 text-[#FF9F43] font-medium"
                      : "bg-white/[0.04] border-white/10 text-neutral-300 hover:bg-white/10"
                  }`}
                >
                  {item} {isSelected ? "✓" : "+"}
                </button>
              );
            })}
          </div>

          {/* Active Tags list */}
          {(exclusions.length > 0 || allergies.length > 0) && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {allergies.map((item) => (
                <span
                  key={`all-${item}`}
                  className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 font-semibold"
                >
                  <span>⚠️ Allergy: {item}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveAllergy(item)}
                    className="hover:text-white"
                    aria-label={`Remove allergy ${item}`}
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
              {exclusions.map((item) => (
                <span
                  key={`ex-${item}`}
                  className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full bg-[#FF7A1A]/20 border border-[#FF7A1A]/40 text-[#FF9F43]"
                >
                  <span>Avoids: {item}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveExclusion(item)}
                    className="hover:text-white"
                    aria-label={`Remove avoidance ${item}`}
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Custom Ingredient Input */}
          <form onSubmit={handleAddCustom} className="flex items-center gap-2 pt-1">
            <input
              type="text"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              placeholder="e.g. nuts, dairy, mushrooms, shellfish..."
              className="flex-1 bg-white/[0.05] border border-white/10 focus:border-[#FF7A1A] focus:ring-1 focus:ring-[#FF7A1A]/40 rounded-xl px-3.5 py-2 text-xs text-white placeholder-neutral-500 outline-none transition-all"
            />
            <button
              type="submit"
              disabled={!customInput.trim()}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 text-white text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
            >
              <Plus size={14} />
              <span>Add</span>
            </button>
          </form>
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
