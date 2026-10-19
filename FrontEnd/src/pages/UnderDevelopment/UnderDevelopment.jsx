import React, { useState } from "react";
import {
  Sparkles,
  ChefHat,
  Utensils,
  Zap,
  CheckCircle2,
  Clock,
  Flame,
  Layers,
  ArrowRight,
  Lightbulb,
  ShieldCheck,
  Smartphone,
  RefreshCw,
} from "lucide-react";

const CULINARY_TIPS = [
  "Always salt your pasta water until it tastes like the sea for deeply flavorful noodles.",
  "Rest cooked proteins for 5 to 8 minutes to allow juices to redistribute evenly throughout.",
  "Never crowd the pan when sautéing mushrooms — moisture needs room to evaporate so they brown instead of steam.",
  "Add a tiny pinch of baking soda to onions to accelerate caramelization in less than half the time.",
  "Use cold butter cut into small cubes to emulsify pan sauces into silky, glossy restaurant-quality glazes.",
  "Store fresh herbs like bouquets of flowers in a jar with an inch of water in the fridge to keep them crisp for weeks.",
];

const PLANNED_FEATURES = [
  {
    icon: Sparkles,
    title: "AI Recipe Intelligence",
    status: "Ready",
    desc: "Generate personalized recipes tailored to whatever ingredients you have in your pantry.",
  },
  {
    icon: Layers,
    title: "Ingredient Decoder",
    status: "Ready",
    desc: "Scan packaged foods and understand complicated additive names in 3 to 4 everyday words.",
  },
  {
    icon: Utensils,
    title: "Smart Meal Planning",
    status: "Ready",
    desc: "Automated weekly calendars balancing nutrition, macros, and personal dietary goals.",
  },
  {
    icon: Smartphone,
    title: "Mobile App Companion",
    status: "In Progress",
    desc: "Take CookVerse on the go with instant native barcode scanning and offline recipe access.",
  },
];

export default function UnderDevelopment() {
  const [activeFeatureIndex, setActiveFeatureIndex] = useState(0);
  const [currentTipIndex, setCurrentTipIndex] = useState(0);

  const handleNextTip = () => {
    setCurrentTipIndex((prev) => (prev + 1) % CULINARY_TIPS.length);
  };

  return (
    <div className="min-h-screen w-full bg-[#0B0F17] text-[#F8F7F4] font-sans flex items-center justify-center p-4 sm:p-8 relative overflow-hidden selection:bg-[#FF8A1C]/30 selection:text-white">
      {/* ── Ambient Background Lighting ── */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[540px] h-[540px] bg-[#FF8A1C]/15 rounded-full blur-[140px] pointer-events-none animate-pulse" />
      <div className="absolute bottom-8 right-12 w-96 h-96 bg-amber-500/10 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute top-12 left-10 w-80 h-80 bg-[#FF7200]/10 rounded-full blur-[110px] pointer-events-none" />

      {/* Subtle Tech-Kitchen Grid Texture */}
      <div
        className="absolute inset-0 opacity-[0.035] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(rgba(255, 255, 255, 0.25) 1px, transparent 1px)`,
          backgroundSize: "28px 28px",
        }}
      />

      {/* ── Centerpiece Glass Card ── */}
      <div className="relative z-10 max-w-xl w-full bg-[#131722]/90 border border-white/10 rounded-[32px] p-6 sm:p-10 shadow-[0_30px_80px_rgba(0,0,0,0.7)] backdrop-blur-2xl space-y-7">
        {/* Status Pill Header */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="inline-flex items-center space-x-2 bg-[#FF8A1C]/15 border border-[#FF8A1C]/35 px-3.5 py-1.5 rounded-full text-[11px] font-mono font-bold text-amber-300 shadow-[0_0_20px_rgba(255,138,28,0.2)]">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF8A1C] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF8A1C]" />
            </span>
            <span className="tracking-wider uppercase">Kitchen in Progress</span>
          </div>

          <div className="flex items-center gap-1.5 text-xs font-mono text-stone-400">
            <Clock size={13} className="text-[#FF8A1C]" />
            <span>Sprint 2.0</span>
          </div>
        </div>

        {/* Brand Icon & Heading */}
        <div className="text-center space-y-3">
          <div className="relative w-20 h-20 mx-auto flex items-center justify-center rounded-2xl bg-gradient-to-tr from-[#FF8A1C]/25 via-amber-500/20 to-orange-600/10 border border-[#FF8A1C]/35 shadow-xl shadow-[#FF8A1C]/20">
            <ChefHat className="w-10 h-10 text-[#FF8A1C] animate-pulse" />
            <div className="absolute -top-1.5 -right-1.5 bg-[#FF8A1C] text-black text-[9px] font-black px-1.5 py-0.5 rounded-full uppercase tracking-tighter">
              v2
            </div>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Cook<span className="text-[#FF8A1C]">Verse</span>
          </h1>

          <p className="text-sm sm:text-base font-semibold text-stone-200 flex items-center justify-center gap-2">
            <span>Something delicious is brewing in our kitchen</span>
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          </p>

          <p className="text-xs sm:text-sm text-stone-400 leading-relaxed max-w-md mx-auto">
            We are polishing our next-generation culinary platform. From smart AI recipe creation to instant food packaging decoders, exciting tools are being plated.
          </p>
        </div>

        {/* Progress Telemetry */}
        <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex justify-between items-center text-xs">
            <span className="font-mono text-stone-300 font-bold flex items-center gap-2">
              <Flame size={14} className="text-[#FF8A1C]" />
              Platform Readiness
            </span>
            <span className="font-mono font-extrabold text-amber-300 text-sm">
              88% Prepped
            </span>
          </div>

          <div className="w-full h-2.5 bg-black/40 rounded-full overflow-hidden border border-white/10 p-0.5 shadow-inner">
            <div
              className="h-full bg-gradient-to-r from-orange-500 via-amber-400 to-[#FF8A1C] rounded-full animate-pulse shadow-[0_0_12px_#FF8A1C]"
              style={{ width: "88%" }}
            />
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] font-mono text-stone-400">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={12} className="text-emerald-400 shrink-0" />
              <span className="truncate">AI Recipe Engine</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={12} className="text-emerald-400 shrink-0" />
              <span className="truncate">Ingredient Decoder</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={12} className="text-emerald-400 shrink-0" />
              <span className="truncate">Nutrition Analytics</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock size={12} className="text-amber-400 shrink-0" />
              <span className="truncate">Final Deployment</span>
            </div>
          </div>
        </div>

        {/* Feature Preview Selector */}
        <div className="space-y-2.5">
          <div className="text-[11px] uppercase font-mono tracking-wider font-bold text-stone-400 text-left">
            What's Cooking:
          </div>

          <div className="grid grid-cols-2 gap-2">
            {PLANNED_FEATURES.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = activeFeatureIndex === idx;

              return (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => setActiveFeatureIndex(idx)}
                  className={`flex items-center gap-2 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#FF8A1C]/15 border-[#FF8A1C]/50 text-white shadow-[0_0_15px_rgba(255,138,28,0.15)]"
                      : "bg-white/[0.02] border-white/5 text-stone-400 hover:text-stone-200 hover:border-white/15"
                  }`}
                >
                  <Icon
                    size={14}
                    className={isSelected ? "text-[#FF8A1C]" : "text-stone-400"}
                  />
                  <span className="text-xs font-bold truncate">{item.title}</span>
                </button>
              );
            })}
          </div>

          {/* Selected Feature Description Card */}
          <div className="bg-[#181D29]/70 border border-white/5 rounded-xl p-3 text-left space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">
                {PLANNED_FEATURES[activeFeatureIndex].title}
              </span>
              <span
                className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                  PLANNED_FEATURES[activeFeatureIndex].status === "Ready"
                    ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                    : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                }`}
              >
                {PLANNED_FEATURES[activeFeatureIndex].status}
              </span>
            </div>
            <p className="text-[11px] text-stone-400 leading-relaxed">
              {PLANNED_FEATURES[activeFeatureIndex].desc}
            </p>
          </div>
        </div>

        {/* Interactive Chef's Tip Widget (Zero Backend) */}
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 text-left space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
              <Lightbulb size={14} className="text-amber-400" />
              <span>Chef's Kitchen Secret</span>
            </div>
            <button
              type="button"
              onClick={handleNextTip}
              className="text-[11px] text-amber-300/80 hover:text-amber-200 flex items-center gap-1 cursor-pointer transition-colors"
              title="Next cooking secret"
            >
              <RefreshCw size={11} />
              <span>Next Tip</span>
            </button>
          </div>
          <p className="text-xs text-stone-300 italic leading-relaxed">
            "{CULINARY_TIPS[currentTipIndex]}"
          </p>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-stone-500 font-mono">
          <span>© {new Date().getFullYear()} CookVerse Platform</span>
          <span className="text-stone-400 flex items-center gap-1">
            <span>Crafted with</span>
            <span className="text-[#FF8A1C]">♥</span>
            <span>for culinary lovers</span>
          </span>
        </div>
      </div>
    </div>
  );
}
