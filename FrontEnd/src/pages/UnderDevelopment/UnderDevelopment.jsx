import { Sparkles, ChefHat } from "lucide-react";

export default function UnderDevelopment() {
  return (
    <div className="min-h-screen w-full bg-[#0b0a09] text-white font-sans flex items-center justify-center p-4 sm:p-8 relative overflow-hidden selection:bg-[#ff6b35] selection:text-white">
      {/* Subtle Background Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#ff6b35]/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Card */}
      <div className="relative z-10 max-w-lg w-full bg-[#161310]/90 border border-white/10 rounded-3xl p-8 sm:p-12 text-center shadow-2xl backdrop-blur-xl space-y-6">
        {/* Status Pill */}
        <div className="inline-flex items-center space-x-2 bg-[#ff6b35]/10 border border-[#ff6b35]/30 px-4 py-1.5 rounded-full text-xs font-mono font-bold text-amber-300">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#ff6b35] opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#ff6b35]" />
          </span>
          <span className="tracking-wider uppercase">Under Development</span>
        </div>

        {/* Brand Icon / Logo */}
        <div className="relative w-20 h-20 mx-auto flex items-center justify-center rounded-2xl bg-gradient-to-tr from-[#ff6b35]/20 to-amber-500/20 border border-white/10 shadow-lg shadow-[#ff6b35]/10">
          <ChefHat className="w-10 h-10 text-[#ff6b35] animate-pulse" />
        </div>

        {/* Title & Tagline */}
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Cook<span className="text-[#ff6b35]">Verse</span>
          </h1>
          <p className="text-base sm:text-lg font-semibold text-neutral-200 flex items-center justify-center gap-2">
            <span>Something delicious is brewing</span>
            <Sparkles className="w-4 h-4 text-amber-400" />
          </p>
        </div>

        {/* Description */}
        <p className="text-sm text-neutral-400 leading-relaxed max-w-md mx-auto">
          We are currently crafting a brand new culinary experience from scratch.
          Exciting things are coming soon. Stay tuned!
        </p>

        {/* Minimal Progress Line */}
        <div className="pt-2">
          <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/10">
            <div className="h-full w-2/3 bg-gradient-to-r from-[#ff6b35] via-amber-400 to-[#ff6b35] rounded-full animate-pulse" />
          </div>
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-white/10 text-xs text-neutral-500 font-mono">
          © {new Date().getFullYear()} CookVerse. All rights reserved.
        </div>
      </div>
    </div>
  );
}
