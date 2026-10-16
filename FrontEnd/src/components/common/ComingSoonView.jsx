import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  ChefHat,
  UtensilsCrossed,
  Clock,
  Compass,
  CheckCircle2,
  BellRing,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function ComingSoonView({
  featureName = "Feature",
  heading = "Something Delicious Is Cooking!",
  subtitle = "We're currently perfecting this experience in our culinary workshop.",
  description = "Soon, you will be able to access this powerful tool to elevate your daily cooking, nutrition, and wellness.",
  illustration = "/dashboard/chef_robot.png",
  badgeColor = "text-[#FF9F43] bg-[#FF9F43]/15 border-[#FF9F43]/30",
  highlights = [],
}) {
  const { isDark } = useTheme();

  return (
    <div className="w-full max-w-4xl mx-auto py-4 sm:py-8 px-2 sm:px-4">
      {/* ── Main Glassmorphic Showcase Card ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className={`relative w-full rounded-3xl sm:rounded-[36px] p-6 sm:p-10 lg:p-12 border overflow-hidden backdrop-blur-xl transition-all duration-300 ${
          isDark
            ? "bg-[#161B26]/90 border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.6)]"
            : "bg-[#FFFDFC]/95 border-[#EFE5D8] shadow-[0_20px_50px_rgba(40,30,20,0.06)]"
        }`}
      >
        {/* Subtle Ambient Background Gradients */}
        <div
          className="absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl pointer-events-none opacity-30 bg-[#FF9F43]"
        />
        <div
          className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full blur-3xl pointer-events-none opacity-20 bg-[#10B981]"
        />

        {/* ── Top Header Strip: Status Badges ── */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 mb-8 pb-6 border-b border-black/5 dark:border-white/5">
          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border shadow-sm ${badgeColor}`}
            >
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              Coming Soon
            </span>

            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                isDark ? "bg-white/5 text-white/70" : "bg-black/5 text-slate-600"
              }`}
            >
              In Active Development
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-[#10B981]">
            <Clock className="w-3.5 h-3.5" />
            <span>Simmering to Perfection</span>
          </div>
        </div>

        {/* ── Center Stage: Illustration & Hero Text ── */}
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center mb-10">
          {/* Illustration Viewport */}
          <div className="md:col-span-5 flex justify-center">
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className={`relative w-48 h-48 sm:w-56 sm:h-56 rounded-3xl p-6 flex items-center justify-center border shadow-xl ${
                isDark
                  ? "bg-gradient-to-b from-[#222938] to-[#161C26] border-white/10"
                  : "bg-gradient-to-b from-[#FFF5EB] to-[#FFFBF6] border-[#FCE8D5]"
              }`}
            >
              <img
                src={illustration}
                alt={featureName}
                className="w-full h-full object-contain filter drop-shadow-lg"
                loading="eager"
              />
            </motion.div>
          </div>

          {/* Text Content */}
          <div className="md:col-span-7 flex flex-col justify-center">
            <span
              className={`text-xs sm:text-sm font-bold uppercase tracking-wider mb-2 font-mono ${
                isDark ? "text-[#FF9F43]" : "text-[#D97706]"
              }`}
            >
              {featureName}
            </span>

            <h2
              className={`text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight font-serif mb-3 transition-colors ${
                isDark ? "text-white" : "text-slate-900"
              }`}
            >
              {heading}
            </h2>

            <p
              className={`text-sm sm:text-base font-semibold mb-3 ${
                isDark ? "text-white/90" : "text-slate-800"
              }`}
            >
              {subtitle}
            </p>

            <p
              className={`text-xs sm:text-sm leading-relaxed ${
                isDark ? "text-white/65" : "text-slate-600"
              }`}
            >
              {description}
            </p>
          </div>
        </div>

        {/* ── Preview Highlights Section (What's in the kitchen) ── */}
        {highlights && highlights.length > 0 && (
          <div className="relative z-10 pt-6 mb-8 border-t border-black/5 dark:border-white/5">
            <h3
              className={`text-xs font-bold uppercase tracking-wider mb-4 flex items-center gap-2 ${
                isDark ? "text-white/60" : "text-slate-500"
              }`}
            >
              <ChefHat className="w-4 h-4 text-[#FF9F43]" />
              What to Expect in This Release
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {highlights.map((item, idx) => {
                const IconComponent = item.icon || CheckCircle2;
                return (
                  <div
                    key={idx}
                    className={`p-4 rounded-2xl border flex items-start gap-3 transition-colors ${
                      isDark
                        ? "bg-[#111622]/60 border-white/5 hover:border-white/10"
                        : "bg-[#FBF8F3] border-[#EDE4D6] hover:border-slate-300"
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                        isDark ? "bg-[#FF9F43]/20 text-[#FF9F43]" : "bg-[#FF9F43]/15 text-[#D97706]"
                      }`}
                    >
                      <IconComponent className="w-4 h-4" />
                    </div>
                    <div>
                      <h4
                        className={`text-xs sm:text-sm font-bold mb-0.5 ${
                          isDark ? "text-white" : "text-slate-900"
                        }`}
                      >
                        {item.title}
                      </h4>
                      <p
                        className={`text-xs leading-relaxed ${
                          isDark ? "text-white/60" : "text-slate-600"
                        }`}
                      >
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Action Bar: Navigation Buttons ── */}
        <div className="relative z-10 pt-6 flex flex-wrap items-center justify-between gap-4 border-t border-black/5 dark:border-white/5">
          <Link
            to="/dashboard"
            className={`inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold transition-all border ${
              isDark
                ? "bg-[#1E2433] hover:bg-[#272F42] border-white/10 text-white/80 hover:text-white"
                : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700 hover:text-slate-900 shadow-sm"
            }`}
          >
            <ArrowLeft className="w-4 h-4 text-[#FF9F43]" />
            Return to Dashboard
          </Link>

          <Link
            to="/recipes"
            className="inline-flex items-center gap-2.5 px-6 py-3 rounded-2xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-[#FF7A00] to-[#FF9F43] hover:from-[#E66E00] hover:to-[#E68E3C] shadow-lg shadow-orange-500/25 transition-all transform hover:-translate-y-0.5 cursor-pointer"
          >
            <UtensilsCrossed className="w-4 h-4" />
            Explore Live Recipes & Cookbook
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
