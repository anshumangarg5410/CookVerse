import React from "react";
import { Sparkles, Heart, ChefHat, Flame, ShieldCheck } from "lucide-react";

export default function AuthBrandingPanel() {
  return (
    <div className="relative w-full md:w-[42%] lg:w-[40%] shrink-0 bg-gradient-to-b from-[#141824] via-[#0E121A] to-[#0A0D14] p-6 sm:p-8 md:p-9 flex flex-col justify-between overflow-hidden border-b md:border-b-0 md:border-r border-white/10 select-none">
      {/* Background ambient radial glows */}
      <div className="absolute -top-24 -left-24 w-72 h-72 bg-[#FF7A1A]/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-[#FF9F43]/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Branding Section */}
      <div className="relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#FF7A1A] to-[#FF9F43] flex items-center justify-center shadow-[0_4px_16px_rgba(255,122,26,0.4)]">
            <ChefHat size={22} className="text-white" />
          </div>
          <div>
            <span className="font-heading font-black text-white text-xl sm:text-2xl tracking-tight block leading-none">
              Cook<span className="text-[#FF9F43]">Verse</span>
            </span>
            <span className="text-[10px] sm:text-[11px] font-semibold text-neutral-400 tracking-wider uppercase mt-1 block">
              Your Food Companion
            </span>
          </div>
        </div>
      </div>

      {/* Center 3D Culinary Assistant Robot Illustration & Glow */}
      <div className="relative my-6 sm:my-8 flex flex-col items-center justify-center z-10">
        <div className="relative w-48 h-48 sm:w-56 sm:h-56 md:w-64 md:h-64 flex items-center justify-center">
          {/* Subtle pulsating backdrop glow */}
          <div className="absolute inset-4 bg-gradient-to-tr from-[#FF7A1A]/20 via-[#FF9F43]/15 to-transparent rounded-full blur-2xl animate-pulse" />

          {/* Robot Chef Clipart */}
          <img
            src="/registerPngClipart.png"
            alt="CookVerse Robot Chef"
            className="w-full h-full object-contain filter drop-shadow-[0_16px_30px_rgba(0,0,0,0.5)] transform hover:scale-[1.02] transition-transform duration-500"
          />

          {/* Floating Warm Heart Badge */}
          <div className="absolute top-2 right-4 w-9 h-9 rounded-full bg-[#181C26]/90 border border-[#FF7A1A]/40 flex items-center justify-center text-rose-500 shadow-lg animate-bounce">
            <Heart size={16} fill="currentColor" />
          </div>

          {/* Floating Sparkles Badge */}
          <div className="absolute bottom-4 left-3 w-8 h-8 rounded-full bg-[#181C26]/90 border border-white/10 flex items-center justify-center text-[#FF9F43] shadow-lg">
            <Sparkles size={15} />
          </div>
        </div>

        {/* Feature Highlights beneath Robot */}
        <div className="mt-4 text-center max-w-xs hidden sm:block">
          <p className="text-white text-sm font-bold tracking-tight">
            Personalized Culinary Intelligence
          </p>
          <p className="text-neutral-400 text-xs mt-1 leading-relaxed">
            Tailoring recipes, meal plans, and step-by-step guidance to your unique palate.
          </p>
        </div>
      </div>

      {/* Bottom Feature Badges / Trust Pillars */}
      <div className="relative z-10 pt-4 border-t border-white/10 flex items-center justify-between text-neutral-400 text-[11px]">
        <div className="flex items-center gap-1.5">
          <Flame size={14} className="text-[#FF7A1A]" />
          <span>Smart Suggestions</span>
        </div>
        <div className="flex items-center gap-1.5">
          <ShieldCheck size={14} className="text-emerald-400" />
          <span>Verified Diet Safe</span>
        </div>
      </div>
    </div>
  );
}
