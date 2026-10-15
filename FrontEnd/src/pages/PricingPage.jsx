import React from "react";
import { Link } from "react-router-dom";
import {
  Check,
  Sparkles,
  Heart,
  ShieldCheck,
  UtensilsCrossed,
  ArrowRight,
  Flame,
  Zap,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import FeatureLayout from "../components/layout/FeatureLayout";

export default function PricingPage() {
  const { isDark } = useTheme();

  const allFeatures = [
    "Unlimited AI Recipe Generations with custom ingredient matching",
    "Instant Camera Ingredient Scanner & Nutrition OCR",
    "Smart 7-Day Meal Calendar with auto-grocery sync",
    "Advanced Micronutrient, Calorie & Metabolic Insights",
    "Interactive Supermarket Aisle Grocery & Shopping List",
    "Personalized AI Diet Protocols (Mediterranean, High-Protein, Plant-Based, Low-Carb)",
    "Cross-device real-time sync with CookVerse Android Mobile App",
    "Interactive Step-by-Step Cooking Assistant & Ingredients Checklist",
    "Zero Advertisements, Zero Hidden Paywalls, 100% Free Forever",
  ];

  const pillars = [
    {
      icon: Heart,
      color: "text-rose-500 bg-rose-500/10",
      title: "Good Health Is A Need",
      desc: "Nutritious food and bodily wellness are fundamental human rights, never a privilege reserved for paid subscribers.",
    },
    {
      icon: Zap,
      color: "text-[#FF9F43] bg-[#FF9F43]/10",
      title: "Zero Paywalls Ever",
      desc: "Every single AI capability, from pantry vision to custom macro calculations, is unlocked for all users on day one.",
    },
    {
      icon: ShieldCheck,
      color: "text-emerald-500 bg-emerald-500/10",
      title: "Your Data Is Sacred",
      desc: "Being free doesn't mean you are the product. We never sell your personal biometrics or dietary choices.",
    },
  ];

  return (
    <FeatureLayout
      title="CookVerse Is 100% Free Forever"
      subtitle="Because good health is a need, not an option."
      badgeText="Universal Health Access"
      badgeColor="text-[#10B981] bg-[#10B981]/15"
    >
      <div className="max-w-4xl mx-auto space-y-8 my-4">
        {/* ── Main Manifesto Card ── */}
        <div
          className={`relative rounded-3xl p-8 sm:p-10 border overflow-hidden ${
            isDark
              ? "bg-gradient-to-br from-[#1C1713] via-[#161A24] to-[#0E121B] border-[#FF9F43]/30 shadow-[0_20px_50px_rgba(0,0,0,0.6)]"
              : "bg-gradient-to-br from-[#FFF7EC] via-white to-[#FDF4E7] border-orange-200 shadow-xl"
          }`}
        >
          {/* Subtle glow highlight */}
          <div className="absolute -top-24 -right-24 w-72 h-72 bg-[#FF9828]/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 text-center max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-[#FF9828] bg-[#FF9828]/15 mb-4">
              <Sparkles className="w-3.5 h-3.5" /> Our Core Philosophy
            </span>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-serif tracking-tight leading-tight mb-4">
              COOKVERSE IS FREE BECAUSE GOOD HEALTH IS A NEED NOT AN OPTION !
            </h2>

            <p className="text-sm sm:text-base opacity-80 leading-relaxed mb-6">
              We built CookVerse with a steadfast conviction: nobody should ever be locked out of smart nutrition, healthy culinary inspiration, or kitchen planning by a monthly subscription. Every human deserves the tools to eat well and live healthier.
            </p>

            <div className="inline-flex items-baseline gap-2 px-6 py-3 rounded-2xl border bg-black/10 dark:bg-white/5 border-white/10 mb-2">
              <span className="text-4xl sm:text-5xl font-black text-[#10B981]">$0</span>
              <span className="text-xs sm:text-sm font-semibold opacity-75">
                / forever for everyone on Earth
              </span>
            </div>
          </div>
        </div>

        {/* ── All Features Included Section ── */}
        <div
          className={`rounded-3xl p-6 sm:p-8 border ${
            isDark
              ? "bg-[#161A24]/90 border-white/10 shadow-[0_12px_35px_rgba(0,0,0,0.5)]"
              : "bg-white border-slate-200 shadow-md"
          }`}
        >
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-black/5 dark:border-white/5">
            <div>
              <h3 className="text-lg sm:text-xl font-bold flex items-center gap-2">
                <UtensilsCrossed className="w-5 h-5 text-[#FF9828]" />
                Everything Unlocked for All Cooks
              </h3>
              <p className="text-xs opacity-60 mt-0.5">
                Every premium feature is accessible immediately — no upgrades, no trial periods.
              </p>
            </div>
            <span className="hidden sm:inline-flex px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-500">
              100% Unlocked
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 mb-8">
            {allFeatures.map((feature) => (
              <div
                key={feature}
                className={`flex items-start gap-3 p-3.5 rounded-2xl border transition-all ${
                  isDark
                    ? "bg-white/[0.03] border-white/5 hover:border-emerald-500/30"
                    : "bg-slate-50 border-slate-100 hover:border-emerald-300"
                }`}
              >
                <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
                <span className="text-xs sm:text-sm font-medium opacity-90 leading-snug">
                  {feature}
                </span>
              </div>
            ))}
          </div>

          {/* Call to Action Navigation Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 border-t border-black/5 dark:border-white/5">
            <Link
              to="/dashboard"
              className="w-full sm:w-auto px-8 py-3.5 rounded-2xl font-bold text-xs sm:text-sm bg-[#FF9828] hover:bg-[#ff8c12] text-white shadow-lg shadow-orange-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              Open Your Free Dashboard <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/recipes"
              className={`w-full sm:w-auto px-8 py-3.5 rounded-2xl font-bold text-xs sm:text-sm border transition-all flex items-center justify-center gap-2 cursor-pointer ${
                isDark
                  ? "bg-white/5 hover:bg-white/10 border-white/10 text-white"
                  : "bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-800"
              }`}
            >
              Explore Free AI Recipes
            </Link>
          </div>
        </div>

        {/* ── 3 Value Pillars ── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.title}
                className={`rounded-3xl p-6 border transition-all ${
                  isDark
                    ? "bg-[#161A24]/90 border-white/10"
                    : "bg-white border-slate-200 shadow-sm"
                }`}
              >
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center mb-4 ${p.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-bold mb-1.5">{p.title}</h4>
                <p className="text-xs opacity-70 leading-relaxed">{p.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </FeatureLayout>
  );
}
