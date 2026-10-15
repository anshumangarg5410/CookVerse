import React from "react";
import { Check, Sparkles, ChefHat } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import FeatureLayout from "../components/layout/FeatureLayout";

export default function PricingPage() {
  const { isDark } = useTheme();

  return (
    <FeatureLayout
      title="CookVerse Membership Plans"
      subtitle="Unlock unlimited AI chef generations, camera nutrition scanner, and precision weekly meal syncing."
      badgeText="Membership & Tiers"
      badgeColor="text-[#FF9F43] bg-[#FF9F43]/15"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto my-6">
        {/* Free Plan */}
        <div
          className={`rounded-3xl p-7 border flex flex-col justify-between ${
            isDark
              ? "bg-[#161A24]/90 border-white/10"
              : "bg-white border-slate-200 shadow-md"
          }`}
        >
          <div>
            <h3 className="text-xl font-bold mb-1">CookVerse Free</h3>
            <p className="text-xs opacity-60 mb-4">Essential tools to cook smarter every day.</p>
            <div className="flex items-baseline gap-1 mb-6">
              <span className="text-3xl font-extrabold">$0</span>
              <span className="text-xs opacity-60">/ forever</span>
            </div>

            <ul className="space-y-3 text-xs opacity-80 mb-8">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" /> 10 AI Recipe Generations / month
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" /> Basic Grocery Checklist
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" /> Community Recipe Database
              </li>
            </ul>
          </div>

          <button
            type="button"
            className={`w-full py-3 rounded-xl font-bold text-xs border cursor-pointer transition-colors ${
              isDark
                ? "bg-white/5 hover:bg-white/10 border-white/10 text-white"
                : "bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-800"
            }`}
          >
            Current Plan
          </button>
        </div>

        {/* Pro Plan */}
        <div
          className={`relative rounded-3xl p-7 border flex flex-col justify-between ${
            isDark
              ? "bg-gradient-to-b from-[#241A13] to-[#161A24] border-[#FF9F43]/40 shadow-[0_15px_40px_rgba(255,159,67,0.15)]"
              : "bg-gradient-to-b from-orange-50/80 to-white border-[#FF9F43]/40 shadow-xl"
          }`}
        >
          <span className="absolute -top-3 right-6 px-3 py-1 rounded-full text-[10px] font-extrabold tracking-wide uppercase bg-[#FF9F43] text-white shadow-md">
            RECOMMENDED
          </span>

          <div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-xl font-bold">Pro Executive Chef</h3>
              <Sparkles className="w-4 h-4 text-[#FF9F43]" />
            </div>
            <p className="text-xs opacity-60 mb-4">Complete AI culinary intelligence across all devices.</p>
            <div className="flex items-baseline gap-1 mb-6">
              <span className="text-3xl font-extrabold text-[#FF9F43]">$9.99</span>
              <span className="text-xs opacity-60">/ month</span>
            </div>

            <ul className="space-y-3 text-xs opacity-85 mb-8">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#FF9F43] shrink-0" /> Unlimited AI Recipe Generations
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#FF9F43] shrink-0" /> Instant Camera Ingredient Scanner & OCR
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#FF9F43] shrink-0" /> Smart 7-Day Meal Calendar & Sync
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#FF9F43] shrink-0" /> Advanced Micronutrient & Calorie Analytics
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#FF9F43] shrink-0" /> Cross-device sync with CookVerse Mobile
              </li>
            </ul>
          </div>

          <button
            type="button"
            className="w-full py-3 rounded-xl font-bold text-xs bg-[#FF9F43] hover:bg-[#ff922b] text-white shadow-lg shadow-orange-500/25 cursor-pointer transition-all"
          >
            Upgrade to Pro Chef
          </button>
        </div>
      </div>
    </FeatureLayout>
  );
}
