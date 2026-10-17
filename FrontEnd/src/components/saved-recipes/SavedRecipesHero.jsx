import React from "react";
import { Heart } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function SavedRecipesHero() {
  const { isDark } = useTheme();

  return (
    <div
      className={`relative w-full rounded-3xl overflow-hidden p-6 sm:p-8 lg:p-9 transition-all duration-300 border ${
        isDark
          ? "bg-gradient-to-r from-[#1C150E] via-[#2A1D14] to-[#362214] border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.3)]"
          : "bg-gradient-to-r from-[#FFF4EA] via-[#FFEADB] to-[#FEDCC2] border-[#FED1AD] shadow-[0_4px_25px_rgba(255,146,46,0.12)]"
      }`}
    >
      {/* Subtle background ambient glow */}
      <div className="absolute -top-16 -right-16 w-64 h-64 bg-[#FF922E]/15 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6 lg:gap-8">
        {/* Left Column: Heading & Subtitle */}
        <div className="flex-1 max-w-2xl text-center lg:text-left">
          {/* Label Badge */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase mb-3 sm:mb-4 bg-rose-500/15 text-rose-500 border border-rose-500/30 shadow-2xs">
            <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
            <span>SAVED RECIPES</span>
          </div>

          {/* Heading */}
          <h1
            className={`text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight sm:leading-snug mb-3 sm:mb-4 ${
              isDark ? "text-[#FFF8EF]" : "text-stone-900"
            }`}
          >
            Your Bookmarked <br className="hidden sm:inline" />
            <span className="text-[#FF922E] relative inline-block">
              Recipe Favorites
              <span className="absolute left-0 bottom-1 w-full h-[3px] bg-[#FF922E]/30 rounded-full" />
            </span>
          </h1>

          {/* Supporting Text */}
          <p
            className={`text-sm sm:text-base leading-relaxed ${
              isDark ? "text-stone-300" : "text-stone-600"
            }`}
          >
            Your curated personal library of saved dishes, AI favorites, and bookmark recipes ready to cook anytime.
          </p>
        </div>

        {/* Right Column: Decorative CookVerse Mascot with Heart */}
        <div className="relative flex items-center justify-center shrink-0">
          <div className="relative group">
            <img
              src="/assets/my-recipes/saved_recipes_hero_chef.png"
              alt="CookVerse Robot Chef with Heart"
              className="w-40 sm:w-52 lg:w-60 h-auto object-contain drop-shadow-[0_10px_25px_rgba(0,0,0,0.18)] transition-transform duration-300 group-hover:scale-105"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
