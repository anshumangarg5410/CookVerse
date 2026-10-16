import React from "react";
import { motion } from "framer-motion";
import { Utensils, Calendar, Sparkles, ArrowRight } from "lucide-react";
import ProgressBar from "./ProgressBar";

export default function WelcomeStep({ onNext, onFinishEarly }) {
  const benefits = [
    {
      icon: Utensils,
      title: "Personalized Recipes",
      desc: "Based on your preferences.",
    },
    {
      icon: Calendar,
      title: "Smart Meal Plans",
      desc: "Tailored to your goals.",
    },
    {
      icon: Sparkles,
      title: "AI Cooking Assistant",
      desc: "Guides you step-by-step.",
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
        <ProgressBar currentStep={1} totalSteps={6} onFinishEarly={onFinishEarly} />

        <div className="mt-2 sm:mt-4">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black font-heading text-white tracking-tight">
              Welcome to <span className="text-[#FF9F43]">CookVerse</span>
            </h1>
            <span className="text-2xl animate-bounce" role="img" aria-label="Chef hat">
              👨‍🍳
            </span>
          </div>

          <p className="text-neutral-400 text-xs sm:text-sm mt-2 leading-relaxed max-w-lg">
            Let's get to know you better so we can create a personalized cooking experience.
          </p>
        </div>

        {/* Hero Visual on Mobile / Tablet */}
        <div className="relative my-6 p-4 rounded-2xl bg-gradient-to-br from-[#1C212E]/80 to-[#121620]/90 border border-white/10 flex flex-col sm:flex-row items-center gap-6 overflow-hidden shadow-xl">
          <div className="absolute top-0 right-0 w-44 h-44 bg-[#FF7A1A]/10 rounded-full blur-2xl pointer-events-none" />

          {/* Left Benefit Highlights */}
          <div className="flex-1 space-y-3.5 z-10 w-full">
            {benefits.map((b, i) => {
              const Icon = b.icon;
              return (
                <div
                  key={i}
                  className="flex items-start gap-3.5 p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/5 transition-all duration-200"
                >
                  <div className="w-8 h-8 rounded-lg bg-[#FF7A1A]/15 border border-[#FF7A1A]/30 flex items-center justify-center shrink-0 text-[#FF9F43]">
                    <Icon size={16} />
                  </div>
                  <div>
                    <h3 className="text-white text-xs sm:text-sm font-semibold tracking-tight">
                      {b.title}
                    </h3>
                    <p className="text-neutral-400 text-[11px] sm:text-xs mt-0.5">
                      {b.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Chef Clipart Illustration */}
          <div className="shrink-0 relative w-36 h-36 sm:w-44 sm:h-44 flex items-center justify-center">
            <img
              src="/clipart/register/extracted/chef_salad_bowl.png"
              alt="CookVerse culinary assistant"
              className="w-full h-full object-contain filter drop-shadow-[0_12px_24px_rgba(255,122,26,0.3)] hover:scale-105 transition-transform duration-300"
            />
          </div>
        </div>
      </div>

      {/* Primary Action Button */}
      <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
        {onFinishEarly && (
          <button
            type="button"
            onClick={onFinishEarly}
            className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-neutral-400 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
          >
            Skip for Now
          </button>
        )}
        <button
          type="button"
          onClick={onNext}
          className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#FF7A1A] to-[#FF9F43] hover:from-[#FF6B00] hover:to-[#FF8E26] text-white font-bold text-sm flex items-center justify-center gap-2.5 shadow-[0_4px_20px_rgba(255,122,26,0.4)] hover:shadow-[0_6px_25px_rgba(255,122,26,0.6)] active:scale-[0.98] transition-all cursor-pointer ml-auto"
        >
          <span>Let's Get Started</span>
          <ArrowRight size={17} />
        </button>
      </div>
    </motion.div>
  );
}
