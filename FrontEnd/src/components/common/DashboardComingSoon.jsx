import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Bell,
  Sparkles,
  Clock,
  CheckCircle2,
  X,
  Mail,
  Home,
  ChevronRight,
  ShieldAlert,
} from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import DashboardLayout from "../dashboard/DashboardLayout";

/**
 * Reusable DashboardComingSoon component
 * Following the design system of MealPlannerPage:
 * - Warm cream background / dark background
 * - Soft peach and orange gradients
 * - Serif headings with subtle highlight glow
 * - Two-column responsive hero layout
 * - "What to Expect in This Release" 4-feature card grid
 * - Bottom Return to Dashboard action
 * - Early access email notification modal
 * - Feature detail preview modal
 */
export default function DashboardComingSoon({
  eyebrow = "COMING SOON",
  eyebrowIcon: EyebrowIcon = Sparkles,
  title = "Coming Soon",
  titleHighlight = "",
  supportingHeading = "",
  description = "",
  statusText = "Simmering to Perfection",
  statusBadges = ["COMING SOON", "IN ACTIVE DEVELOPMENT"],
  illustration = "/dashboard/nutrition_insights.png",
  illustrationAlt = "Feature illustration",
  speechBubbleText = "Coming Soon! ✨",
  speechBubbleIcon = "✨",
  featuresTitle = "What to Expect in This Release",
  featuresSubtitle = "Here is what our culinary AI team is actively preparing for this upcoming experience.",
  features = [],
  reassuranceText = "Stay tuned for something delicious! 🍽️ • We'll let you know as soon as it's ready!",
  featureName = "this feature",
  illustrationPosition = "left", // "left" or "right"
}) {
  const { isDark } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [isNotifyModalOpen, setIsNotifyModalOpen] = useState(false);
  const [notifyEmail, setNotifyEmail] = useState(user?.email || "");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [selectedFeature, setSelectedFeature] = useState(null);

  const handleNotifySubmit = (e) => {
    e.preventDefault();
    if (!notifyEmail.trim()) {
      toast.error("Please enter a valid email address.");
      return;
    }
    setIsSubscribed(true);
    toast.success(`You're on the early access list! We'll notify you as soon as ${featureName} is ready.`, {
      icon: "🎉",
      duration: 4500,
    });
    setIsNotifyModalOpen(false);
  };

  // Render the Hero Text Column
  const renderTextColumn = () => (
    <div className="flex flex-col items-start space-y-6 sm:space-y-7">
      {/* ── Status Badges Strip ── */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
        {/* Eyebrow badge */}
        <div
          className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase transition-colors ${
            isDark
              ? "bg-[#FF922E]/15 border border-[#FF922E]/30 text-[#FF922E]"
              : "bg-[#FFF0E0] border border-[#FF922E]/35 text-[#E67E22] shadow-2xs"
          }`}
        >
          <EyebrowIcon className="w-3.5 h-3.5 text-[#FF922E]" />
          <span>{eyebrow}</span>
        </div>

        {/* Coming soon badge */}
        <div
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider transition-colors ${
            isDark
              ? "bg-white/5 border border-white/10 text-stone-300"
              : "bg-white border border-[#EFE6D9] text-stone-700 shadow-2xs"
          }`}
        >
          <Sparkles className="w-3 h-3 text-[#FF922E]" />
          <span>{statusBadges[0] || "COMING SOON"}</span>
        </div>

        {/* In active development badge */}
        {statusBadges[1] && (
          <div
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
              isDark ? "bg-white/5 text-stone-400" : "bg-black/5 text-stone-600"
            }`}
          >
            <span>{statusBadges[1]}</span>
          </div>
        )}

        {/* Simmering to perfection text */}
        {statusText && (
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#10B981]">
            <Clock className="w-3.5 h-3.5" />
            <span>{statusText}</span>
          </div>
        )}
      </div>

      {/* ── Main Heading & Supporting Description ── */}
      <div className="space-y-3">
        <h1
          className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.18] font-serif ${
            isDark ? "text-[#FFF8EF]" : "text-stone-900"
          }`}
        >
          {title}{" "}
          {titleHighlight && (
            <span className="relative inline-block text-transparent bg-clip-text bg-gradient-to-r from-[#FF922E] to-[#FF7A00]">
              {titleHighlight}
              <span className="absolute bottom-1 left-0 right-0 h-1 bg-[#FF922E]/25 rounded-full -z-10" />
            </span>
          )}
        </h1>

        {supportingHeading && (
          <h2
            className={`text-base sm:text-lg font-semibold tracking-tight ${
              isDark ? "text-[#FF922E]" : "text-[#D97706]"
            }`}
          >
            {supportingHeading}
          </h2>
        )}

        <p
          className={`text-sm sm:text-base leading-relaxed max-w-xl font-normal ${
            isDark ? "text-stone-300/85" : "text-stone-600"
          }`}
        >
          {description}
        </p>
      </div>

      {/* ── Primary & Secondary Hero Actions ── */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1 w-full sm:w-auto">
        <Link
          to="/dashboard"
          className="flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-[#FF922E] hover:bg-[#E67E22] active:scale-[0.98] text-white font-bold text-xs sm:text-sm tracking-wide shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 transition-all duration-200 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Dashboard</span>
        </Link>

        <button
          type="button"
          onClick={() => setIsNotifyModalOpen(true)}
          className={`flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl font-bold text-xs sm:text-sm border transition-all duration-200 cursor-pointer ${
            isDark
              ? "bg-white/5 hover:bg-white/10 text-stone-200 border-white/10"
              : "bg-white/90 hover:bg-white text-stone-700 hover:text-stone-900 border-[#E5D7C7] shadow-2xs"
          }`}
        >
          <Bell className="w-4 h-4 text-[#FF922E]" />
          <span>{isSubscribed ? "Subscribed ✓" : "Get Notified"}</span>
        </button>
      </div>

      {/* Reassuring note */}
      {reassuranceText && (
        <p
          className={`text-xs flex items-center gap-1.5 font-medium ${
            isDark ? "text-stone-400" : "text-stone-500"
          }`}
        >
          <span>{reassuranceText}</span>
        </p>
      )}
    </div>
  );

  // Render the Hero Illustration Column
  const renderIllustrationColumn = () => (
    <div className="flex flex-col items-center justify-center relative w-full">
      {/* Speech bubble badge */}
      {speechBubbleText && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className={`absolute -top-3 sm:-top-5 right-2 sm:right-6 z-20 px-3.5 py-1.5 rounded-2xl border shadow-lg backdrop-blur-md select-none pointer-events-none flex items-center gap-1.5 text-xs font-bold transition-all ${
            isDark
              ? "bg-[#1F1812]/90 border-white/15 text-[#FFF8EF] shadow-black/50"
              : "bg-white/95 border-[#EFE2D2] text-stone-800 shadow-orange-950/10"
          }`}
        >
          <span className="text-[#FF922E] text-sm">{speechBubbleIcon}</span>
          <span className="tracking-tight">{speechBubbleText}</span>
        </motion.div>
      )}

      {/* Transparent Illustration Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="relative w-full max-w-[380px] sm:max-w-[420px] flex items-center justify-center p-2"
      >
        <img
          src={illustration}
          alt={illustrationAlt}
          className="w-full h-auto object-contain max-h-[340px] sm:max-h-[390px] drop-shadow-2xl select-none transition-transform duration-300 hover:scale-[1.03]"
          loading="eager"
        />
      </motion.div>
    </div>
  );

  return (
    <DashboardLayout>
      <div className="relative w-full max-w-7xl mx-auto py-2 sm:py-6">
        {/* ── Main Hero Section Card ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className={`relative w-full rounded-3xl sm:rounded-[36px] border p-6 sm:p-10 lg:p-14 overflow-hidden transition-all duration-300 shadow-xl ${
            isDark
              ? "bg-gradient-to-br from-[#1C1611] via-[#16120D] to-[#120E0A] border-white/10 shadow-black/40"
              : "bg-gradient-to-br from-[#FFFBF5] via-[#FFF5EB] to-[#FFEBD6] border-[#F2E5D5] shadow-orange-950/5"
          }`}
        >
          {/* Subtle Ambient Radial Lighting */}
          <div
            className={`absolute top-0 right-1/4 w-[460px] h-[460px] rounded-full pointer-events-none blur-3xl opacity-30 ${
              isDark ? "bg-[#FF922E]/10" : "bg-[#FF922E]/20"
            }`}
          />
          <div
            className={`absolute -bottom-24 -left-24 w-80 h-80 rounded-full pointer-events-none blur-3xl opacity-20 ${
              isDark ? "bg-[#32D583]/5" : "bg-[#FFB067]/25"
            }`}
          />

          {/* Decorative Floating Dots */}
          <div className="absolute top-12 left-1/3 w-3 h-3 rounded-full bg-[#10B981]/30 blur-[1px] pointer-events-none hidden sm:block" />
          <div className="absolute bottom-16 right-16 w-4 h-4 rounded-full bg-[#FF922E]/20 blur-[1px] pointer-events-none hidden sm:block" />

          {/* ── Two-Column Layout on Desktop ── */}
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {illustrationPosition === "left" ? (
              <>
                <div className="lg:col-span-5 order-2 lg:order-1 flex justify-center">
                  {renderIllustrationColumn()}
                </div>
                <div className="lg:col-span-7 order-1 lg:order-2">
                  {renderTextColumn()}
                </div>
              </>
            ) : (
              <>
                <div className="lg:col-span-7 order-1">
                  {renderTextColumn()}
                </div>
                <div className="lg:col-span-5 order-2 flex justify-center">
                  {renderIllustrationColumn()}
                </div>
              </>
            )}
          </div>
        </motion.div>

        {/* ── "What to Expect in This Release" Section ── */}
        {features && features.length > 0 && (
          <div className="mt-8 sm:mt-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FF922E] mb-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Roadmap Preview</span>
                </div>
                <h3
                  className={`text-xl sm:text-2xl font-extrabold font-serif ${
                    isDark ? "text-[#FFF8EF]" : "text-stone-900"
                  }`}
                >
                  {featuresTitle}
                </h3>
                {featuresSubtitle && (
                  <p
                    className={`text-xs sm:text-sm mt-1 max-w-2xl ${
                      isDark ? "text-stone-400" : "text-stone-500"
                    }`}
                  >
                    {featuresSubtitle}
                  </p>
                )}
              </div>

              <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-stone-400">
                <span>Click any card for preview details</span>
              </div>
            </div>

            {/* 4 Feature Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {features.map((feature, idx) => {
                const IconComponent = feature.icon || Sparkles;
                const iconColor = feature.color || "text-[#FF922E]";
                const badgeBg = feature.badgeBg || "bg-[#FF922E]/15";

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedFeature(feature)}
                    className={`text-left p-5 sm:p-6 rounded-3xl border transition-all duration-300 group cursor-pointer flex flex-col justify-between hover:-translate-y-1 ${
                      isDark
                        ? "bg-[#18130E] border-white/10 hover:border-[#FF922E]/40 hover:shadow-lg hover:shadow-black/60"
                        : "bg-white border-[#EFE6D9] shadow-xs hover:border-[#FF922E]/40 hover:shadow-md hover:shadow-orange-950/5"
                    }`}
                  >
                    <div>
                      {/* Icon & Tag */}
                      <div className="flex items-center justify-between mb-4">
                        <div
                          className={`w-11 h-11 rounded-2xl ${badgeBg} flex items-center justify-center transition-transform duration-300 group-hover:scale-110`}
                        >
                          <IconComponent className={`w-5 h-5 ${iconColor}`} />
                        </div>
                        {feature.tag && (
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                              isDark
                                ? "bg-white/5 text-stone-400 border border-white/5"
                                : "bg-stone-100 text-stone-600 border border-stone-200/60"
                            }`}
                          >
                            {feature.tag}
                          </span>
                        )}
                      </div>

                      {/* Card Title */}
                      <h4
                        className={`text-sm sm:text-base font-bold tracking-tight mb-2 group-hover:text-[#FF922E] transition-colors ${
                          isDark ? "text-stone-100" : "text-stone-900"
                        }`}
                      >
                        {feature.title}
                      </h4>

                      {/* Card Description */}
                      <p
                        className={`text-xs sm:text-sm leading-relaxed ${
                          isDark ? "text-stone-400" : "text-stone-600"
                        }`}
                      >
                        {feature.description}
                      </p>
                    </div>

                    {/* Bottom Preview Link */}
                    <div className="pt-4 mt-4 border-t border-stone-200/50 dark:border-white/5 flex items-center justify-between text-xs font-semibold text-[#FF922E]">
                      <span>Planned Capability</span>
                      <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Bottom Action Section ── */}
        <div
          className={`mt-8 sm:mt-12 rounded-3xl p-6 sm:p-8 border flex flex-col md:flex-row items-center justify-between gap-6 transition-all ${
            isDark
              ? "bg-[#18130E] border-white/10"
              : "bg-white border-[#EFE6D9] shadow-xs"
          }`}
        >
          <div className="flex items-center gap-4 text-center md:text-left">
            <div className="hidden sm:flex w-12 h-12 rounded-2xl bg-[#FF922E]/10 border border-[#FF922E]/20 items-center justify-center shrink-0">
              <Home className="w-6 h-6 text-[#FF922E]" />
            </div>
            <div>
              <h3
                className={`text-base sm:text-lg font-bold ${
                  isDark ? "text-[#FFF8EF]" : "text-stone-900"
                }`}
              >
                Ready to head back to your culinary dashboard?
              </h3>
              <p
                className={`text-xs sm:text-sm mt-0.5 ${
                  isDark ? "text-stone-400" : "text-stone-500"
                }`}
              >
                Access all active AI recipes, ingredient scanning, and your saved cookbook collections.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0 w-full md:w-auto justify-center">
            <Link
              to="/dashboard"
              className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#FF922E] hover:bg-[#E67E22] active:scale-[0.98] text-white font-bold text-xs sm:text-sm tracking-wide shadow-md shadow-orange-500/25 transition-all duration-200 cursor-pointer w-full sm:w-auto"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Dashboard</span>
            </Link>
          </div>
        </div>

        {/* ── Feature Detail Modal ── */}
        <AnimatePresence>
          {selectedFeature && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={`w-full max-w-md rounded-3xl p-6 border shadow-2xl transition-all ${
                  isDark
                    ? "bg-[#1A140F] border-white/15 text-[#FFF8EF]"
                    : "bg-white border-stone-200 text-stone-900"
                }`}
              >
                <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-white/10 mb-4">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`p-2 rounded-xl ${
                        selectedFeature.badgeBg || "bg-[#FF922E]/15"
                      }`}
                    >
                      {React.createElement(selectedFeature.icon || Sparkles, {
                        className: `w-5 h-5 ${
                          selectedFeature.color || "text-[#FF922E]"
                        }`,
                      })}
                    </div>
                    <div>
                      <h3 className="font-bold text-base">
                        {selectedFeature.title}
                      </h3>
                      {selectedFeature.tag && (
                        <span className="text-[10px] font-semibold text-[#FF922E]">
                          {selectedFeature.tag}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedFeature(null)}
                    className="p-1 rounded-full text-stone-400 hover:text-stone-200 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <p
                  className={`text-sm leading-relaxed mb-5 ${
                    isDark ? "text-stone-300" : "text-stone-600"
                  }`}
                >
                  {selectedFeature.details || selectedFeature.description}
                </p>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-[11px] font-semibold text-[#FF922E]">
                    In Active Development • CookVerse 2.0
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedFeature(null)}
                    className="px-4 py-2 rounded-xl bg-[#FF922E] hover:bg-[#E67E22] text-white text-xs font-bold cursor-pointer"
                  >
                    Got It
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* ── Early Access / Get Notified Modal ── */}
        <AnimatePresence>
          {isNotifyModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={`w-full max-w-md rounded-3xl p-6 border shadow-2xl transition-all ${
                  isDark
                    ? "bg-[#1A140F] border-white/15 text-[#FFF8EF]"
                    : "bg-white border-stone-200 text-stone-900"
                }`}
              >
                <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-white/10 mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-2xl bg-[#FF922E]/15 border border-[#FF922E]/30 flex items-center justify-center text-[#FF922E]">
                      <Bell className="w-4.5 h-4.5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-base">Get Early Access</h3>
                      <p className="text-xs text-stone-400">
                        Be first to try {featureName}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsNotifyModalOpen(false)}
                    className="p-1 rounded-full text-stone-400 hover:text-stone-200 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleNotifySubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 opacity-80">
                      Your Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-3 w-4 h-4 text-stone-400" />
                      <input
                        type="email"
                        required
                        value={notifyEmail}
                        onChange={(e) => setNotifyEmail(e.target.value)}
                        placeholder="you@cookverse.com"
                        className={`w-full pl-10 pr-4 py-2.5 rounded-2xl text-xs sm:text-sm border outline-none ${
                          isDark
                            ? "bg-[#120E0A] border-white/10 focus:border-[#FF922E] text-white"
                            : "bg-white border-stone-200 focus:border-[#FF922E] text-stone-800"
                        }`}
                      />
                    </div>
                  </div>

                  <p className="text-[11px] text-stone-400">
                    We'll only notify you when {featureName} is live. No spam ever.
                  </p>

                  <div className="flex items-center justify-end gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsNotifyModalOpen(false)}
                      className={`px-4 py-2.5 rounded-2xl text-xs font-semibold ${
                        isDark
                          ? "hover:bg-white/10 text-stone-400"
                          : "hover:bg-stone-100 text-stone-600"
                      }`}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-2xl bg-[#FF922E] hover:bg-[#E67E22] text-white text-xs font-bold shadow-md shadow-orange-500/25 cursor-pointer"
                    >
                      Notify Me
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </DashboardLayout>
  );
}
