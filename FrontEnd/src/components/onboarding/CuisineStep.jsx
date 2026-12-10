import React, { useState } from "react";
import { motion } from "framer-motion";
import { Check, ArrowRight, ArrowLeft, Globe, AlertCircle } from "lucide-react";
import ProgressBar from "./ProgressBar";

const CUISINES = [
  { id: "Punjabi", name: "Punjabi", emoji: "🫓", desc: "Parathas, makki roti & rich curries" },
  { id: "Hyderabadi", name: "Hyderabadi", emoji: "🍛", desc: "Dum biryani, haleem & mirchi ka salan" },
  { id: "South Indian", name: "South Indian", emoji: "🥥", desc: "Dosa, idli, sambar & coastal flavors" },
  { id: "Gujarati", name: "Gujarati", emoji: "🥘", desc: "Dhokla, thepla & sweet-savory thali" },
  { id: "Rajasthani", name: "Rajasthani", emoji: "🏜️", desc: "Dal baati churma & spiced specialties" },
  { id: "Maharashtrian", name: "Maharashtrian", emoji: "🌶️", desc: "Misal pav, puran poli & vada pav" },
  { id: "Bengali", name: "Bengali", emoji: "🐟", desc: "Mustard curries, luchi & mishti" },
  { id: "Mughlai", name: "Mughlai", emoji: "🍖", desc: "Kebabs, korma & royal gravies" },
  { id: "Kashmiri", name: "Kashmiri", emoji: "🍵", desc: "Rogan josh, yakhni & saffron kahwa" },
  { id: "Goan", name: "Goan", emoji: "🍤", desc: "Coconut curries, xacuti & coastal" },
  { id: "Bihari", name: "Bihari", emoji: "🔥", desc: "Litti chokha, sattu & rustic classics" },
  { id: "Indo-Chinese", name: "Indo-Chinese", emoji: "🥡", desc: "Manchurian, hakka noodles & momos" },
];

export default function CuisineStep({
  selectedCuisines = [],
  onChange,
  onNext,
  onBack,
  onSkip,
  onFinishEarly,
}) {
  const [error, setError] = useState("");

  const toggleCuisine = (id) => {
    setError("");
    if (selectedCuisines.includes(id)) {
      onChange(selectedCuisines.filter((c) => c !== id));
    } else {
      onChange([...selectedCuisines, id]);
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
        <ProgressBar currentStep={4} totalSteps={6} onFinishEarly={onFinishEarly} />

        <div>
          <h2 className="text-xl sm:text-2xl font-black font-heading text-white tracking-tight">
            Which cuisines do you enjoy?
          </h2>
          <p className="text-neutral-400 text-xs sm:text-sm mt-1">
            Select your favorites. You can choose multiple options.
          </p>
        </div>

        {/* Cuisine Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-3 my-5">
          {CUISINES.map((cuisine) => {
            const isSelected = selectedCuisines.includes(cuisine.id);
            return (
              <button
                type="button"
                key={cuisine.id}
                onClick={() => toggleCuisine(cuisine.id)}
                className={`relative p-3 rounded-2xl text-left border transition-all duration-200 cursor-pointer flex flex-col justify-between group ${
                  isSelected
                    ? "bg-[#FF7A1A]/10 border-[#FF7A1A] shadow-[0_0_18px_rgba(255,122,26,0.25)]"
                    : "bg-[#181C26]/80 border-white/10 hover:border-white/20 hover:bg-[#202533]"
                }`}
              >
                {/* Top Row: Emoji / Icon + Checkmark */}
                <div className="flex items-center justify-between mb-2">
                  <span className="text-2xl group-hover:scale-110 transition-transform">
                    {cuisine.emoji}
                  </span>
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
                  <h3 className="text-white text-xs sm:text-sm font-bold tracking-tight">
                    {cuisine.name}
                  </h3>
                  <p className="text-neutral-400 text-[10px] mt-0.5 truncate">
                    {cuisine.desc}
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
