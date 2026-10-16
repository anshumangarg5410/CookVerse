import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Sparkles,
  BookOpen,
  Camera,
  Calendar,
  BarChart2,
  Leaf,
  ArrowRight,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { useAuthModal } from "../context/AuthModalContext";
import FeatureLayout from "../components/layout/FeatureLayout";

export default function FeaturesPage() {
  const { isDark } = useTheme();
  const { isAuthenticated } = useAuth();
  const { openSignUp, openLogin } = useAuthModal();

  const featuresList = [
    {
      id: "ai-recipe-generator",
      title: "AI Recipe Generator",
      tagline: "Instant Culinary Intelligence",
      description:
        "Transform whatever ingredients you have in your fridge or pantry into gourmet, chef-crafted recipes. Set dietary filters, preferred cook times, and portion counts in seconds.",
      illustration: "/dashboard/recipes.png",
      badge: "Flagship AI",
      badgeColor: "text-[#FF9F43] bg-[#FF9F43]/15 border-[#FF9F43]/30",
      highlights: [
        "Dynamic ingredient combination logic",
        "Dietary exclusions & allergy safeguards",
        "Step-by-step interactive cooking mode",
        "Preparation & cook time estimations",
      ],
      route: "/recipes",
      actionText: isAuthenticated ? "Launch Generator" : "Try Recipe Generator",
      isComingSoon: false,
    },
    {
      id: "personal-cookbook",
      title: "Personal Cookbook",
      tagline: "Your Cherished Kitchen Vault",
      description:
        "Organize, bookmark, and curate your favorite culinary creations into custom collections. Access your saved masterpieces anytime across desktop and mobile devices.",
      illustration: "/dashboard/saved_recipes.png",
      badge: "Saved Recipes",
      badgeColor: "text-rose-500 bg-rose-500/15 border-rose-500/30",
      highlights: [
        "One-click recipe bookmarking",
        "Categorized cuisine folders",
        "Fast recipe search & filtering",
        "Offline-ready recipe access",
      ],
      route: "/saved-recipes",
      actionText: isAuthenticated ? "Open My Cookbook" : "Start Your Cookbook",
      isComingSoon: false,
    },
    {
      id: "ingredient-scanner",
      title: "Ingredient Scanner",
      tagline: "Vision-Powered Pantry Recognition",
      description:
        "Scan barcodes, pantry shelves, or raw vegetables using your camera. Our neural vision engine instantly decodes nutrition facts, ingredients, and matching recipes.",
      illustration: "/dashboard/ingredient_scanner.png",
      badge: "Computer Vision",
      badgeColor: "text-amber-500 bg-amber-500/15 border-amber-500/30",
      highlights: [
        "Real-time food item recognition",
        "Automated macro & calorie decoding",
        "Pantry inventory auto-fill",
        "Expiration & freshness alerts",
      ],
      route: "/ingredient-scanner",
      actionText: isAuthenticated ? "Launch Scanner" : "Try Food Scanner",
      isComingSoon: false,
    },
    {
      id: "meal-planner",
      title: "Smart Meal Planner",
      tagline: "7-Day Nutritional Scheduling",
      description:
        "Effortlessly schedule your breakfasts, lunches, dinners, and snacks. Sync automated grocery lists and maintain balanced nutrition all week long without decision fatigue.",
      illustration: "/dashboard/meal_planner.png",
      badge: "Calendar Sync",
      badgeColor: "text-emerald-500 bg-emerald-500/15 border-emerald-500/30",
      highlights: [
        "Drag-and-drop weekly meal board",
        "Automated shopping list generation",
        "Family serving adjustments",
        "Macro balance over 7 days",
      ],
      route: "/meal-planner",
      actionText: isAuthenticated ? "Open Meal Planner" : "Start Planning Meals",
      isComingSoon: false,
    },
    {
      id: "nutrition-insights",
      title: "Nutrition Insights",
      tagline: "Metabolic & Macro Analytics",
      description:
        "Deep-dive into your caloric, protein, micronutrient, and vitamin intake with clear, actionable charts. Understand exactly how your culinary choices fuel your daily health.",
      illustration: "/dashboard/nutrition_insights.png",
      badge: "Macro Analytics",
      badgeColor: "text-blue-500 bg-blue-500/15 border-blue-500/30",
      highlights: [
        "Comprehensive macro & micro breakdowns",
        "Health goal progress indicators",
        "Sodium, sugar, and fiber monitoring",
        "Actionable daily nutritional tips",
      ],
      route: "/nutrition",
      actionText: isAuthenticated ? "View Nutrition Hub" : "Explore Nutrition",
      isComingSoon: false,
    },
    {
      id: "ai-diet-planner",
      title: "AI Diet Planner",
      tagline: "Targeted Metabolic Protocols",
      description:
        "Personalized nutritional protocols configured for your metabolic requirements—whether following Mediterranean Longevity, High-Protein Clean, Whole-Food Plant-Based, or Low-Carb.",
      illustration: "/dashboard/diet_planner.png",
      badge: "Coming Soon",
      badgeColor: "text-purple-400 bg-purple-500/15 border-purple-500/30",
      highlights: [
        "Goal-aligned macronutrient ratios",
        "Pre-workout & recovery nutrient timing",
        "Evidence-based dietary regimens",
        "Biological allergy safeguards",
      ],
      route: "/diet-planner",
      actionText: "Preview Protocols",
      isComingSoon: true,
    },
  ];

  return (
    <FeatureLayout
      title="CookVerse Feature Suite"
      subtitle="Discover the intelligent cooking tools engineered to help you prepare wholesome meals, save hours, and nourish your health."
      badgeText="Complete Platform Overview"
      badgeColor="text-[#FF9F43] bg-[#FF9F43]/15"
    >
      <div className="space-y-12 sm:space-y-16 pb-12">
        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {featuresList.map((item, index) => {
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-20px" }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
                className={`relative rounded-3xl p-6 sm:p-7 flex flex-col justify-between border transition-all duration-300 group overflow-hidden ${
                  isDark
                    ? "bg-[#141822]/90 hover:bg-[#181D2A] border-white/10 hover:border-[#FF9F43]/40 shadow-[0_12px_40px_rgba(0,0,0,0.5)]"
                    : "bg-white hover:bg-[#FFFDFB] border-[#EADFCF] hover:border-[#FF9F43]/50 shadow-[0_10px_35px_rgba(60,40,20,0.06)]"
                }`}
              >
                {/* Ambient glow in background on hover */}
                <div className="absolute -top-16 -right-16 w-36 h-36 bg-[#FF9F43]/10 rounded-full blur-2xl pointer-events-none group-hover:bg-[#FF9F43]/20 transition-all duration-500" />

                <div>
                  {/* Top Header & Badge */}
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border uppercase tracking-wider ${item.badgeColor}`}
                    >
                      {item.isComingSoon ? <Clock className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
                      {item.badge}
                    </span>
                    <span className="text-[11px] font-mono text-stone-400 font-semibold">
                      0{index + 1}
                    </span>
                  </div>

                  {/* Illustration Hero */}
                  <div className="w-full h-44 sm:h-48 rounded-2xl mb-5 flex items-center justify-center p-3 relative overflow-hidden bg-black/5 dark:bg-white/[0.03] border border-white/5">
                    <img
                      src={item.illustration}
                      alt={item.title}
                      className="max-h-full max-w-full object-contain select-none group-hover:scale-105 transition-transform duration-300 drop-shadow-md"
                      loading="lazy"
                    />
                  </div>

                  {/* Title & Tagline */}
                  <div className="mb-3">
                    <p className="text-xs font-semibold text-[#FF9F43] tracking-wide uppercase mb-1">
                      {item.tagline}
                    </p>
                    <h3
                      className={`text-xl sm:text-2xl font-bold font-serif tracking-tight transition-colors ${
                        isDark ? "text-white" : "text-stone-900"
                      }`}
                    >
                      {item.title}
                    </h3>
                  </div>

                  {/* Short Description */}
                  <p
                    className={`text-xs sm:text-sm leading-relaxed mb-5 transition-colors ${
                      isDark ? "text-stone-300" : "text-stone-600"
                    }`}
                  >
                    {item.description}
                  </p>

                  {/* Feature Highlights */}
                  <ul className="space-y-2 mb-6">
                    {item.highlights.map((h, i) => (
                      <li
                        key={i}
                        className={`flex items-start gap-2 text-xs transition-colors ${
                          isDark ? "text-stone-300" : "text-stone-700"
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Call to Action Button */}
                <div className="pt-2 border-t border-black/5 dark:border-white/10">
                  {isAuthenticated || item.isComingSoon ? (
                    <Link
                      to={item.route}
                      className={`w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer border ${
                        item.isComingSoon
                          ? isDark
                            ? "bg-white/[0.06] hover:bg-white/[0.12] text-purple-300 border-purple-500/30"
                            : "bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-200"
                          : isDark
                          ? "bg-gradient-to-r from-[#FF9F43] to-[#FF8008] text-black font-extrabold shadow-[0_4px_18px_rgba(255,159,67,0.3)] hover:shadow-[0_6px_22px_rgba(255,159,67,0.45)] hover:scale-[1.01]"
                          : "bg-gradient-to-r from-[#FF7A00] to-[#FF931E] text-white font-extrabold shadow-md hover:shadow-lg hover:scale-[1.01]"
                      }`}
                    >
                      <span>{item.actionText}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={openSignUp}
                      className={`w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer ${
                        isDark
                          ? "bg-gradient-to-r from-[#FF9F43] to-[#FF8008] text-black font-extrabold shadow-[0_4px_18px_rgba(255,159,67,0.3)] hover:shadow-[0_6px_22px_rgba(255,159,67,0.45)] hover:scale-[1.01]"
                          : "bg-gradient-to-r from-[#FF7A00] to-[#FF931E] text-white font-extrabold shadow-md hover:shadow-lg hover:scale-[1.01]"
                      }`}
                    >
                      <span>{item.actionText}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom Banner */}
        <div
          className={`rounded-3xl p-8 sm:p-10 border text-center max-w-4xl mx-auto ${
            isDark
              ? "bg-gradient-to-br from-[#1C1713] via-[#161A24] to-[#0E121B] border-[#FF9F43]/30 shadow-2xl"
              : "bg-gradient-to-br from-[#FFF7EC] via-white to-[#FDF4E7] border-orange-200 shadow-xl"
          }`}
        >
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-[#FF9F43] bg-[#FF9F43]/15 mb-4">
            <Zap className="w-3.5 h-3.5" /> All Features 100% Free
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold font-serif mb-3">
            Ready to Cook Smarter with AI?
          </h2>
          <p className="text-sm opacity-80 max-w-xl mx-auto mb-6">
            Join thousands of food lovers, busy parents, and fitness enthusiasts enjoying delicious homemade meals with CookVerse.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="px-6 py-3 rounded-full text-sm font-bold bg-gradient-to-r from-[#FF9F43] to-[#FF8008] text-black shadow-lg hover:shadow-xl hover:scale-105 transition-all"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <button
                  type="button"
                  onClick={openSignUp}
                  className="px-6 py-3 rounded-full text-sm font-bold bg-gradient-to-r from-[#FF9F43] to-[#FF8008] text-black shadow-lg hover:shadow-xl hover:scale-105 transition-all cursor-pointer"
                >
                  Get Started Free
                </button>
                <button
                  type="button"
                  onClick={openLogin}
                  className={`px-6 py-3 rounded-full text-sm font-bold border transition-all cursor-pointer ${
                    isDark
                      ? "bg-white/[0.08] hover:bg-white/[0.14] text-white border-white/20"
                      : "bg-white hover:bg-stone-50 text-stone-900 border-stone-300 shadow-sm"
                  }`}
                >
                  Sign In
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </FeatureLayout>
  );
}
