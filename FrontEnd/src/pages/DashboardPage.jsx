import React from "react";
import { motion } from "framer-motion";
import {
  Sparkles,
  BookOpen,
  Calendar,
  PlusCircle,
  Scan,
  Upload,
  BarChart3,
  History,
  Heart,
  Bookmark,
  ShoppingCart,
  ListPlus,
  CheckSquare,
  Salad,
  User,
  Sliders,
  Settings as SettingsIcon,
  ChefHat,
  Leaf,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import DashboardCard from "../components/dashboard/DashboardCard";
import Footer from "../components/layout/Footer";

export default function DashboardPage() {
  const { isDark } = useTheme();
  const { user } = useAuth();

  // Dynamic user name from auth context
  const userName = user?.name || "Anshuman";

  // Configuration for 8 Feature Cards
  const cardsData = [
    {
      id: "recipes",
      title: "Recipes",
      description: "Discover & create amazing recipes",
      illustration: "/dashboard/recipes.png",
      route: "/recipes",
      features: [
        { label: "AI Recipe Generator", icon: Sparkles },
        { label: "Recipe Results", icon: BookOpen },
        { label: "Recipe Details", icon: BookOpen },
        { label: "Cooking Assistant", icon: ChefHat },
      ],
      themeConfig: {
        light: {
          cardBg: "bg-[#FFF4EA]/95 hover:bg-[#FFF1E4]",
          borderColor: "border-[#FDE0C7]",
          shadowClass: "shadow-[0_10px_25px_rgba(255,159,67,0.08)] hover:shadow-[0_15px_35px_rgba(255,159,67,0.15)]",
          arrowBg: "bg-[#FF9F43]",
          iconBadge: "bg-[#FF9F43]/15",
          iconColor: "text-[#FF9F43]",
          glowColor: "bg-[#FF9F43]",
        },
        dark: {
          cardBg: "bg-gradient-to-b from-[#221612]/95 to-[#160E0B]/95 hover:from-[#2A1B16]/95 hover:to-[#1B110E]/95",
          borderColor: "border-[#FF9F43]/25 hover:border-[#FF9F43]/45",
          shadowClass: "shadow-[0_12px_35px_rgba(0,0,0,0.6)] hover:shadow-[0_18px_45px_rgba(255,159,67,0.18)]",
          arrowBg: "bg-[#FF9F43]",
          iconBadge: "bg-[#FF9F43]/20",
          iconColor: "text-[#FF9F43]",
          glowColor: "bg-[#FF9F43]",
        },
      },
    },
    {
      id: "meal-planner",
      title: "Meal Planner",
      description: "Plan your meals for the week",
      illustration: "/dashboard/meal_planner.png",
      route: "/meal-planner",
      isComingSoon: true,
      features: [
        { label: "Weekly Calendar", icon: Calendar },
        { label: "Add / Edit Meals", icon: PlusCircle },
        { label: "Shopping List Integration", icon: ShoppingCart },
      ],
      themeConfig: {
        light: {
          cardBg: "bg-[#EFFBF2]/95 hover:bg-[#E7F8EC]",
          borderColor: "border-[#C6F2D1]",
          shadowClass: "shadow-[0_10px_25px_rgba(34,197,94,0.08)] hover:shadow-[0_15px_35px_rgba(34,197,94,0.15)]",
          arrowBg: "bg-[#22C55E]",
          iconBadge: "bg-[#22C55E]/15",
          iconColor: "text-[#22C55E]",
          glowColor: "bg-[#22C55E]",
        },
        dark: {
          cardBg: "bg-gradient-to-b from-[#10241A]/95 to-[#0B1711]/95 hover:from-[#152E21]/95 hover:to-[#0E1E16]/95",
          borderColor: "border-[#22C55E]/25 hover:border-[#22C55E]/45",
          shadowClass: "shadow-[0_12px_35px_rgba(0,0,0,0.6)] hover:shadow-[0_18px_45px_rgba(34,197,94,0.18)]",
          arrowBg: "bg-[#22C55E]",
          iconBadge: "bg-[#22C55E]/20",
          iconColor: "text-[#22C55E]",
          glowColor: "bg-[#22C55E]",
        },
      },
    },
    {
      id: "ingredient-scanner",
      title: "Ingredient Scanner",
      description: "Scan & analyze food items",
      illustration: "/dashboard/ingredient_scanner.png",
      route: "/ingredient-scanner",
      isComingSoon: true,
      features: [
        { label: "Barcode Scanning", icon: Scan },
        { label: "Upload Ingredient Label", icon: Upload },
        { label: "Ingredient Analysis", icon: Sparkles },
        { label: "Nutritional Information", icon: BarChart3 },
      ],
      themeConfig: {
        light: {
          cardBg: "bg-[#EDF5FF]/95 hover:bg-[#E3EFFF]",
          borderColor: "border-[#C7DEFE]",
          shadowClass: "shadow-[0_10px_25px_rgba(59,130,246,0.08)] hover:shadow-[0_15px_35px_rgba(59,130,246,0.15)]",
          arrowBg: "bg-[#3B82F6]",
          iconBadge: "bg-[#3B82F6]/15",
          iconColor: "text-[#3B82F6]",
          glowColor: "bg-[#3B82F6]",
        },
        dark: {
          cardBg: "bg-gradient-to-b from-[#121E33]/95 to-[#0B1321]/95 hover:from-[#172742]/95 hover:to-[#0E1A2D]/95",
          borderColor: "border-[#3B82F6]/25 hover:border-[#3B82F6]/45",
          shadowClass: "shadow-[0_12px_35px_rgba(0,0,0,0.6)] hover:shadow-[0_18px_45px_rgba(59,130,246,0.18)]",
          arrowBg: "bg-[#3B82F6]",
          iconBadge: "bg-[#3B82F6]/20",
          iconColor: "text-[#3B82F6]",
          glowColor: "bg-[#3B82F6]",
        },
      },
    },
    {
      id: "nutrition",
      title: "Nutrition Insights",
      description: "Track your health and nutrition",
      illustration: "/dashboard/nutrition_insights.png",
      route: "/nutrition",
      isComingSoon: true,
      features: [
        { label: "Daily Overview", icon: BarChart3 },
        { label: "Nutrition History", icon: History },
        { label: "Goal Tracking", icon: CheckSquare },
      ],
      themeConfig: {
        light: {
          cardBg: "bg-[#F6EEFF]/95 hover:bg-[#EEE2FF]",
          borderColor: "border-[#E1CBFE]",
          shadowClass: "shadow-[0_10px_25px_rgba(168,85,247,0.08)] hover:shadow-[0_15px_35px_rgba(168,85,247,0.15)]",
          arrowBg: "bg-[#A855F7]",
          iconBadge: "bg-[#A855F7]/15",
          iconColor: "text-[#A855F7]",
          glowColor: "bg-[#A855F7]",
        },
        dark: {
          cardBg: "bg-gradient-to-b from-[#211432]/95 to-[#130B1E]/95 hover:from-[#2B1B41]/95 hover:to-[#190E27]/95",
          borderColor: "border-[#A855F7]/25 hover:border-[#A855F7]/45",
          shadowClass: "shadow-[0_12px_35px_rgba(0,0,0,0.6)] hover:shadow-[0_18px_45px_rgba(168,85,247,0.18)]",
          arrowBg: "bg-[#A855F7]",
          iconBadge: "bg-[#A855F7]/20",
          iconColor: "text-[#A855F7]",
          glowColor: "bg-[#A855F7]",
        },
      },
    },
    {
      id: "saved-recipes",
      title: "Saved Recipes",
      description: "Your favorite recipes in one place",
      illustration: "/dashboard/saved_recipes.png",
      route: "/saved-recipes",
      features: [
        { label: "Saved Recipes", icon: Heart },
        { label: "Recipe History", icon: History },
        { label: "Collections", icon: Bookmark },
      ],
      themeConfig: {
        light: {
          cardBg: "bg-[#FFF0F3]/95 hover:bg-[#FFE5EA]",
          borderColor: "border-[#FCC8D3]",
          shadowClass: "shadow-[0_10px_25px_rgba(244,63,94,0.08)] hover:shadow-[0_15px_35px_rgba(244,63,94,0.15)]",
          arrowBg: "bg-[#F43F5E]",
          iconBadge: "bg-[#F43F5E]/15",
          iconColor: "text-[#F43F5E]",
          glowColor: "bg-[#F43F5E]",
        },
        dark: {
          cardBg: "bg-gradient-to-b from-[#2A1118]/95 to-[#17090D]/95 hover:from-[#36161F]/95 hover:to-[#1E0C12]/95",
          borderColor: "border-[#F43F5E]/25 hover:border-[#F43F5E]/45",
          shadowClass: "shadow-[0_12px_35px_rgba(0,0,0,0.6)] hover:shadow-[0_18px_45px_rgba(244,63,94,0.18)]",
          arrowBg: "bg-[#F43F5E]",
          iconBadge: "bg-[#F43F5E]/20",
          iconColor: "text-[#F43F5E]",
          glowColor: "bg-[#F43F5E]",
        },
      },
    },
    {
      id: "shopping-list",
      title: "Shopping List",
      description: "Auto-generate from your meals",
      illustration: "/dashboard/shopping_list.png",
      route: "/shopping-list",
      isComingSoon: true,
      features: [
        { label: "Generate Shopping Lists", icon: ListPlus },
        { label: "Add or Remove Ingredients", icon: ShoppingCart },
        { label: "Mark Items as Purchased", icon: CheckSquare },
      ],
      themeConfig: {
        light: {
          cardBg: "bg-[#FFFCEB]/95 hover:bg-[#FFF9D6]",
          borderColor: "border-[#FDE68A]",
          shadowClass: "shadow-[0_10px_25px_rgba(245,158,11,0.08)] hover:shadow-[0_15px_35px_rgba(245,158,11,0.15)]",
          arrowBg: "bg-[#F59E0B]",
          iconBadge: "bg-[#F59E0B]/15",
          iconColor: "text-[#F59E0B]",
          glowColor: "bg-[#F59E0B]",
        },
        dark: {
          cardBg: "bg-gradient-to-b from-[#261C0E]/95 to-[#161008]/95 hover:from-[#312412]/95 hover:to-[#1C140A]/95",
          borderColor: "border-[#F59E0B]/25 hover:border-[#F59E0B]/45",
          shadowClass: "shadow-[0_12px_35px_rgba(0,0,0,0.6)] hover:shadow-[0_18px_45px_rgba(245,158,11,0.18)]",
          arrowBg: "bg-[#F59E0B]",
          iconBadge: "bg-[#F59E0B]/20",
          iconColor: "text-[#F59E0B]",
          glowColor: "bg-[#F59E0B]",
        },
      },
    },
    {
      id: "diet-planner",
      title: "AI Diet Planner",
      description: "Get personalized meal plans",
      illustration: "/dashboard/diet_planner.png",
      route: "/diet-planner",
      isComingSoon: true,
      features: [
        { label: "Personalized Meal Plans", icon: Sparkles },
        { label: "Dietary Preferences", icon: Salad },
        { label: "Nutrition Goals", icon: CheckSquare },
      ],
      themeConfig: {
        light: {
          cardBg: "bg-[#F0FDF4]/95 hover:bg-[#E4FBEA]",
          borderColor: "border-[#BBF7D0]",
          shadowClass: "shadow-[0_10px_25px_rgba(16,185,129,0.08)] hover:shadow-[0_15px_35px_rgba(16,185,129,0.15)]",
          arrowBg: "bg-[#10B981]",
          iconBadge: "bg-[#10B981]/15",
          iconColor: "text-[#10B981]",
          glowColor: "bg-[#10B981]",
        },
        dark: {
          cardBg: "bg-gradient-to-b from-[#13251B]/95 to-[#0B1710]/95 hover:from-[#193023]/95 hover:to-[#0E1E15]/95",
          borderColor: "border-[#10B981]/25 hover:border-[#10B981]/45",
          shadowClass: "shadow-[0_12px_35px_rgba(0,0,0,0.6)] hover:shadow-[0_18px_45px_rgba(16,185,129,0.18)]",
          arrowBg: "bg-[#10B981]",
          iconBadge: "bg-[#10B981]/20",
          iconColor: "text-[#10B981]",
          glowColor: "bg-[#10B981]",
        },
      },
    },
    {
      id: "settings",
      title: "Profile & Settings",
      description: "Manage your account and preferences",
      illustration: "/dashboard/profile_settings.png",
      route: "/settings",
      features: [
        { label: "Personal Information", icon: User },
        { label: "Dietary Preferences", icon: Sliders },
        { label: "App Settings", icon: SettingsIcon },
      ],
      themeConfig: {
        light: {
          cardBg: "bg-[#FAF4EC]/95 hover:bg-[#F3EADB]",
          borderColor: "border-[#E7D7C5]",
          shadowClass: "shadow-[0_10px_25px_rgba(180,83,9,0.08)] hover:shadow-[0_15px_35px_rgba(180,83,9,0.15)]",
          arrowBg: "bg-[#B45309]",
          iconBadge: "bg-[#B45309]/15",
          iconColor: "text-[#B45309]",
          glowColor: "bg-[#B45309]",
        },
        dark: {
          cardBg: "bg-gradient-to-b from-[#221A13]/95 to-[#15100B]/95 hover:from-[#2B2118]/95 hover:to-[#1A140E]/95",
          borderColor: "border-[#D97706]/25 hover:border-[#D97706]/45",
          shadowClass: "shadow-[0_12px_35px_rgba(0,0,0,0.6)] hover:shadow-[0_18px_45px_rgba(217,119,6,0.18)]",
          arrowBg: "bg-[#B45309]",
          iconBadge: "bg-[#B45309]/20",
          iconColor: "text-[#B45309]",
          glowColor: "bg-[#B45309]",
        },
      },
    },
  ];

  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between overflow-x-hidden selection:bg-[#FF9F43]/30">
      {/* ── Background Kitchen Image + Ambient Filter ── */}
      <div
        className="fixed inset-0 pointer-events-none z-0 bg-cover bg-center bg-no-repeat transition-all duration-700"
        style={{
          backgroundImage: `url('${isDark ? "/bg_Dark.png" : "/bg_Light.png"}')`,
        }}
      >
        {/* Soft Contrast Veil Layer */}
        <div
          className={`absolute inset-0 transition-colors duration-700 ${
            isDark
              ? "bg-[#0B0F17]/75 backdrop-blur-[1.5px]"
              : "bg-[#FAF7F2]/70 backdrop-blur-[1px]"
          }`}
        />
      </div>

      {/* ── Foreground Interactive UI (Header, Welcome, 8-Card Grid, Footer) ── */}
      <div className="relative z-10 flex-1 flex flex-col">
        {/* Top Floating Header */}
        <DashboardHeader />

        {/* Decorative Side Callouts (Desktop XL screens) */}
        <div className="hidden 2xl:block fixed left-6 top-1/2 -translate-y-1/2 pointer-events-none select-none z-10 text-center">
          <p
            className={`font-serif italic text-lg opacity-40 transition-colors ${
              isDark ? "text-orange-200" : "text-amber-900"
            }`}
            style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
          >
            Good Food • A Brighter You ♡
          </p>
        </div>

        <div className="hidden 2xl:block fixed right-6 top-1/2 -translate-y-1/2 pointer-events-none select-none z-10 text-center">
          <p
            className={`font-serif italic text-lg opacity-40 transition-colors ${
              isDark ? "text-orange-200" : "text-amber-900"
            }`}
            style={{ writingMode: "vertical-rl" }}
          >
            Better Ingredients • Happier You ♡
          </p>
        </div>

        {/* ── Main Content Container ── */}
        <main className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-12 flex-1 flex flex-col justify-between">
          {/* Centered Welcome Title Section */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-center mb-8 sm:mb-10"
          >
            {/* Small Tracking Tagline */}
            <span
              className={`inline-block text-[11px] sm:text-[12px] font-bold tracking-[0.22em] uppercase mb-2 ${
                isDark ? "text-[#FF9F43]/90" : "text-[#D97706]"
              }`}
            >
              YOUR PERSONAL COOKING COMPANION
            </span>

            {/* Main Welcome Heading with Serif Styling */}
            <h1
              className={`text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight font-serif mb-2 transition-colors ${
                isDark ? "text-white" : "text-slate-900"
              }`}
            >
              Welcome back, <span className="text-[#FF9F43]">{userName}</span>! 👋
            </h1>

            {/* Subtitle */}
            <p
              className={`text-sm sm:text-base font-normal max-w-md mx-auto transition-colors ${
                isDark ? "text-white/70" : "text-slate-600"
              }`}
            >
              What would you like to do today?
            </p>

            {/* Chef Hat Divider Symbol */}
            <div className="flex items-center justify-center gap-2 mt-3 opacity-60">
              <span className={`w-8 h-px ${isDark ? "bg-white/20" : "bg-black/15"}`} />
              <ChefHat className={`w-4 h-4 ${isDark ? "text-[#FF9F43]" : "text-[#D97706]"}`} />
              <span className={`w-8 h-px ${isDark ? "bg-white/20" : "bg-black/15"}`} />
            </div>
          </motion.div>

          {/* ── 8-Feature Cards Grid (4 columns x 2 rows on desktop) ── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 mb-10"
          >
            {cardsData.map((card) => (
              <DashboardCard
                key={card.id}
                id={card.id}
                title={card.title}
                description={card.description}
                illustration={card.illustration}
                route={card.route}
                features={card.features}
                themeConfig={card.themeConfig}
                isComingSoon={card.isComingSoon}
              />
            ))}
          </motion.div>

          {/* ── Brand Statement Pill Footer ── */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.35 }}
            className="flex items-center justify-center mt-2 mb-4"
          >
            <div
              className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-full border shadow-sm transition-all duration-300 ${
                isDark
                  ? "bg-[#181C26]/85 border-white/10 text-white/80 hover:border-white/20"
                  : "bg-white/85 border-[#E6DECF] text-slate-700 hover:border-[#D6CAB4]"
              }`}
            >
              <Leaf className="w-4 h-4 text-emerald-500 shrink-0" />
              <span className="text-xs sm:text-sm font-medium tracking-wide">
                Good food is a good mood.
              </span>
            </div>
          </motion.div>
        </main>

        {/* ── CookVerse Original Footer ── */}
        <Footer />
      </div>
    </div>
  );
}
