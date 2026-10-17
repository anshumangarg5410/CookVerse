import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  ArrowLeft,
  Bell,
  Heart,
  Sparkles,
  Clock,
  Apple,
  ChefHat,
  CheckCircle2,
  Utensils,
  X,
  Mail,
  Zap,
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import DashboardLayout from "../components/dashboard/DashboardLayout";

// ── 4 Feature Preview Cards (per specifications) ──
const FEATURE_PREVIEWS = [
  {
    id: "smart-planning",
    title: "Smart Planning",
    subtitle: "Plan your meals for the week.",
    icon: Calendar,
    color: "text-[#FF922E]",
    badgeBg: "bg-[#FF922E]/15",
    details:
      "Intelligent 7-day culinary calendar with drag-and-drop scheduling for breakfast, lunch, dinner, and healthy snacks.",
  },
  {
    id: "nutrition-tracking",
    title: "Nutrition Tracking",
    subtitle: "Keep track of your nutrition goals.",
    icon: Apple,
    color: "text-[#10B981]",
    badgeBg: "bg-[#10B981]/15",
    details:
      "Automated macro and calorie balancing that dynamically adapts your plan to your daily protein and energy targets.",
  },
  {
    id: "personalized",
    title: "Personalized",
    subtitle: "Discover meals based on your preferences.",
    icon: Zap,
    color: "text-[#F59E0B]",
    badgeBg: "bg-[#F59E0B]/15",
    details:
      "AI recommendations tailored to your dietary restrictions, favorite cuisines, and household portion sizes.",
  },
  {
    id: "save-time",
    title: "Save Time",
    subtitle: "Spend less time planning and more time cooking.",
    icon: Clock,
    color: "text-[#3B82F6]",
    badgeBg: "bg-[#3B82F6]/15",
    details:
      "Smart grocery list compilation and batch prep recommendations to reclaim hours of cooking time every week.",
  },
];

export default function MealPlannerPage() {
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
    toast.success("You're on the early access list! We'll notify you as soon as Meal Planner is ready.", {
      icon: "🎉",
      duration: 4500,
    });
    setIsNotifyModalOpen(false);
  };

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

          {/* Decorative Floating Leaves (Matching Reference Art) */}
          <div className="absolute top-12 left-1/3 w-3 h-3 rounded-full bg-[#10B981]/30 blur-[1px] pointer-events-none hidden sm:block" />
          <div className="absolute bottom-16 left-12 w-4 h-4 rounded-full bg-[#FF922E]/20 blur-[1px] pointer-events-none hidden sm:block" />

          {/* ── Two-Column Layout on Desktop ── */}
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* ── LEFT COLUMN: Text & Actions (7 Cols) ── */}
            <div className="lg:col-span-7 flex flex-col items-start space-y-6 sm:space-y-7">
              {/* Top Small Label / Badge */}
              <div
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase transition-colors ${
                  isDark
                    ? "bg-[#FF922E]/15 border border-[#FF922E]/30 text-[#FF922E]"
                    : "bg-[#FFF0E0] border border-[#FF922E]/35 text-[#E67E22] shadow-2xs"
                }`}
              >
                <Calendar className="w-3.5 h-3.5 text-[#FF922E]" />
                <span>MEAL PLANNER</span>
              </div>

              {/* Main Heading: "Meal Planner is in Progress" */}
              <div className="space-y-1.5">
                <h1
                  className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.15] font-serif ${
                    isDark ? "text-[#FFF8EF]" : "text-stone-900"
                  }`}
                >
                  Meal Planner <br className="hidden sm:inline" />
                  <span className="inline-flex items-baseline">
                    is&nbsp;
                    <span className="relative text-transparent bg-clip-text bg-gradient-to-r from-[#FF922E] to-[#FF7A00]">
                      in Progress
                      {/* Stylized Underline Glow */}
                      <span className="absolute bottom-1 left-0 right-0 h-1 bg-[#FF922E]/25 rounded-full -z-10" />
                    </span>
                  </span>
                </h1>

                {/* Supporting Text */}
                <p
                  className={`text-sm sm:text-base leading-relaxed max-w-xl pt-2 font-normal ${
                    isDark ? "text-stone-300/85" : "text-stone-600"
                  }`}
                >
                  We're working hard to bring you a smart and personalized meal planning
                  experience. Soon, you'll be able to plan your meals, track your
                  nutrition, and stay on top of your health goals.
                </p>
              </div>

              {/* ── Feature Preview Cards (4 Compact Columns) ── */}
              <div
                className={`w-full rounded-2xl sm:rounded-3xl p-3 sm:p-4 border grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 transition-colors ${
                  isDark
                    ? "bg-[#18130E]/80 border-white/10"
                    : "bg-white/85 border-[#EFE6D9] shadow-xs"
                }`}
              >
                {FEATURE_PREVIEWS.map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => setSelectedFeature(card)}
                      className={`text-left p-2.5 sm:p-3 rounded-xl sm:rounded-2xl transition-all duration-200 group cursor-pointer ${
                        isDark
                          ? "hover:bg-white/5 active:bg-white/10"
                          : "hover:bg-[#FFF8F0] active:bg-[#FFF0E0]"
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-xl ${card.badgeBg} flex items-center justify-center mb-2 transition-transform duration-200 group-hover:scale-110`}
                      >
                        <Icon className={`w-4 h-4 ${card.color}`} />
                      </div>
                      <h2
                        className={`text-xs font-bold tracking-tight line-clamp-1 ${
                          isDark ? "text-stone-200" : "text-stone-800"
                        }`}
                      >
                        {card.title}
                      </h2>
                      <p
                        className={`text-[11px] leading-tight line-clamp-2 mt-0.5 ${
                          isDark ? "text-stone-400" : "text-stone-500"
                        }`}
                      >
                        {card.subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* ── Primary Action Area ── */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3.5 pt-1 w-full sm:w-auto">
                {/* Primary Button: Back to Dashboard (per Section 6 specifications) */}
                <Link
                  to="/dashboard"
                  className="flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-[#FF922E] hover:bg-[#E67E22] active:scale-[0.98] text-white font-bold text-xs sm:text-sm tracking-wide shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 transition-all duration-200 cursor-pointer w-full sm:w-auto"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to Dashboard</span>
                </Link>

                {/* Secondary Action: Get Notified (Matching Reference Screenshot) */}
                <button
                  type="button"
                  onClick={() => setIsNotifyModalOpen(true)}
                  className={`flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl font-bold text-xs sm:text-sm border transition-all duration-200 cursor-pointer w-full sm:w-auto ${
                    isDark
                      ? "bg-white/5 hover:bg-white/10 text-stone-200 border-white/10"
                      : "bg-white/90 hover:bg-white text-stone-700 hover:text-stone-900 border-[#E5D7C7] shadow-2xs"
                  }`}
                >
                  <Bell className="w-4 h-4 text-[#FF922E]" />
                  <span>{isSubscribed ? "Subscribed ✓" : "Get Notified"}</span>
                </button>
              </div>

              {/* Reassuring Message (per Section 6 specifications) */}
              <p
                className={`text-xs flex items-center gap-1.5 font-medium ${
                  isDark ? "text-stone-400" : "text-stone-500"
                }`}
              >
                <span>Stay tuned for something delicious! 🍽️</span>
                <span className="hidden sm:inline opacity-40">•</span>
                <span className="hidden sm:inline">We'll let you know as soon as it's ready!</span>
              </p>
            </div>

            {/* ── RIGHT COLUMN: Chef Robot Illustration (5 Cols) ── */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center relative">
              {/* Cute Floating "Healthy Meals Happy You! 🧡" Speech Bubble */}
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
                <span className="text-[#FF922E] text-sm">🧡</span>
                <span className="tracking-tight">Healthy Meals Happy You!</span>
              </motion.div>

              {/* The 3D Chef Robot with Meal Plan Checklist & Vegetables */}
              <motion.div
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                className="relative w-full max-w-[380px] sm:max-w-[430px] lg:max-w-none flex items-center justify-center"
              >
                <img
                  src="/assets/meal-planner/meal_planner_hero_checklist_chef.png"
                  alt="CookVerse Robot Chef planning healthy weekly meals"
                  className="w-full h-auto object-contain max-h-[380px] sm:max-h-[420px] drop-shadow-2xl select-none transition-transform duration-300 hover:scale-[1.02]"
                  loading="eager"
                />
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* ── Additional Visual Touchpoint: Upcoming Features Preview Strip ── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mt-6 sm:mt-8">
          <div
            className={`rounded-3xl p-5 sm:p-6 border flex items-center gap-4 transition-all ${
              isDark ? "bg-[#18130E] border-white/10" : "bg-white border-[#EFE6D9] shadow-2xs"
            }`}
          >
            <div className="w-16 h-16 rounded-2xl bg-[#FF922E]/10 border border-[#FF922E]/20 flex items-center justify-center overflow-hidden flex-shrink-0">
              <img
                src="/assets/meal-planner/weekly_plan_board.png"
                alt="Weekly calendar"
                className="w-12 h-12 object-contain"
              />
            </div>
            <div>
              <h3 className={`text-sm font-bold ${isDark ? "text-stone-100" : "text-stone-900"}`}>
                Weekly Calendar Grid
              </h3>
              <p className={`text-xs mt-1 leading-relaxed ${isDark ? "text-stone-400" : "text-stone-500"}`}>
                Interactive 7-day culinary schedule tailored to your household.
              </p>
            </div>
          </div>

          <div
            className={`rounded-3xl p-5 sm:p-6 border flex items-center gap-4 transition-all ${
              isDark ? "bg-[#18130E] border-white/10" : "bg-white border-[#EFE6D9] shadow-2xs"
            }`}
          >
            <div className="w-16 h-16 rounded-2xl bg-[#10B981]/10 border border-[#10B981]/20 flex items-center justify-center overflow-hidden flex-shrink-0">
              <img
                src="/assets/meal-planner/fresh_ingredients_basket.png"
                alt="Fresh ingredients basket"
                className="w-12 h-12 object-contain"
              />
            </div>
            <div>
              <h3 className={`text-sm font-bold ${isDark ? "text-stone-100" : "text-stone-900"}`}>
                Auto Grocery Sync
              </h3>
              <p className={`text-xs mt-1 leading-relaxed ${isDark ? "text-stone-400" : "text-stone-500"}`}>
                Compiled ingredient lists automatically formatted for easy shopping.
              </p>
            </div>
          </div>

          <div
            className={`rounded-3xl p-5 sm:p-6 border flex items-center gap-4 transition-all ${
              isDark ? "bg-[#18130E] border-white/10" : "bg-white border-[#EFE6D9] shadow-2xs"
            }`}
          >
            <div className="w-16 h-16 rounded-2xl bg-[#3B82F6]/10 border border-[#3B82F6]/20 flex items-center justify-center overflow-hidden flex-shrink-0">
              <img
                src="/assets/meal-planner/meal_prep_containers.png"
                alt="Meal prep containers"
                className="w-12 h-12 object-contain"
              />
            </div>
            <div>
              <h3 className={`text-sm font-bold ${isDark ? "text-stone-100" : "text-stone-900"}`}>
                Prep & Batch Cooking
              </h3>
              <p className={`text-xs mt-1 leading-relaxed ${isDark ? "text-stone-400" : "text-stone-500"}`}>
                Smart Sunday prep steps so dinner is ready in under 15 minutes.
              </p>
            </div>
          </div>
        </div>

        {/* ── Feature Detail Modal (Interactive Information) ── */}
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
                    <div className={`p-2 rounded-xl ${selectedFeature.badgeBg}`}>
                      {React.createElement(selectedFeature.icon, {
                        className: `w-5 h-5 ${selectedFeature.color}`,
                      })}
                    </div>
                    <h3 className="font-bold text-base">{selectedFeature.title}</h3>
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
                  {selectedFeature.details}
                </p>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-[11px] font-semibold text-[#FF922E]">
                    Coming in CookVerse 2.0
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

        {/* ── Get Notified Modal ── */}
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
                      <p className="text-xs text-stone-400">Be first to try Meal Planner</p>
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
                    We'll only notify you when the meal planner is live. No spam ever.
                  </p>

                  <div className="flex items-center justify-end gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsNotifyModalOpen(false)}
                      className={`px-4 py-2.5 rounded-2xl text-xs font-semibold ${
                        isDark ? "hover:bg-white/10 text-stone-400" : "hover:bg-stone-100 text-stone-600"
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
