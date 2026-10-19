import React from "react";
import { Sparkles, ArrowDown } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function AiRecipeHero({ onScrollToGenerator }) {
  const { isDark } = useTheme();

  return (
    <div
      className={`relative w-full rounded-3xl overflow-hidden p-6 sm:p-8 lg:p-9 transition-all duration-300 border ${
        isDark
          ? "bg-gradient-to-r from-[#1C150E] via-[#2A1D14] to-[#362214] border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.3)]"
          : "bg-gradient-to-r from-[#FFF4EA] via-[#FFEADB] to-[#FEDCC2] border-[#FED1AD] shadow-[0_4px_25px_rgba(255,146,46,0.12)]"
      }`}
    >
      {/* Subtle background glow */}
      <div className="absolute -top-16 -right-16 w-64 h-64 bg-[#FF922E]/15 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6 lg:gap-8">
        {/* Left Column: Heading & Subtitle */}
        <div className="flex-1 max-w-2xl text-center lg:text-left">
          {/* Label Badge */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase mb-3 sm:mb-4 bg-[#FF922E]/15 text-[#FF922E] border border-[#FF922E]/30 shadow-2xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Recipe Generator</span>
          </div>

          {/* Heading */}
          <h1
            className={`text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight sm:leading-snug mb-3 sm:mb-4 ${
              isDark ? "text-[#FFF8EF]" : "text-stone-900"
            }`}
          >
            Create Delicious Recipes <br className="hidden sm:inline" />
            with Your{" "}
            <span className="text-[#FF922E] relative inline-block">
              Available Ingredients
              <span className="absolute left-0 bottom-1 w-full h-[3px] bg-[#FF922E]/30 rounded-full" />
            </span>
          </h1>

          {/* Supporting Text */}
          <p
            className={`text-sm sm:text-base leading-relaxed mb-5 ${
              isDark ? "text-stone-300" : "text-stone-600"
            }`}
          >
            Tell us what you have in your kitchen and our AI will create
            personalized recipes just for you. Reduce food waste and discover new
            favorites!
          </p>

          {/* Explicit Entry Point: "Generate with AI" button */}
          <div className="flex items-center justify-center lg:justify-start gap-3">
            <button
              type="button"
              onClick={onScrollToGenerator}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#FF922E] hover:bg-[#E67E22] text-white font-bold text-xs sm:text-sm transition-all duration-200 cursor-pointer shadow-md hover:shadow-[0_4px_16px_rgba(255,146,46,0.35)] active:scale-[0.98]"
            >
              <Sparkles className="w-4 h-4" />
              <span>Generate with AI</span>
              <ArrowDown className="w-3.5 h-3.5 ml-0.5" />
            </button>
          </div>
        </div>

        {/* Right Column: Decorative Illustrations from Clipart Pack */}
        <div className="relative flex items-center justify-center gap-2 sm:gap-4 shrink-0">
          {/* Robot Chef with Wok / Spoon */}
          <div className="relative group">
            <img
              src="/assets/ai-recipes/chef_wok_stirfry.png"
              alt="CookVerse AI Chef cooking with wok"
              className="w-36 sm:w-48 lg:w-56 h-auto object-contain drop-shadow-[0_8px_20px_rgba(0,0,0,0.18)] transition-transform duration-300 group-hover:scale-105"
            />
          </div>

          {/* "Ingredients? Let's Cook!" Checklist clipboard */}
          <div className="hidden sm:block relative -ml-4 lg:-ml-6 rotate-3 hover:rotate-0 transition-transform duration-300">
            <img
              src="/assets/ai-recipes/recipe_clipboard_ingredients.png"
              alt="Ingredients Let's Cook checklist"
              className="w-28 sm:w-36 lg:w-44 h-auto object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,0.15)]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
