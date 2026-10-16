import React, { useState } from "react";
import {
  Sparkles,
  Leaf,
  Heart,
  Drumstick,
  Globe,
  Sun,
  Moon,
  Cake,
  Clock,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Check,
  ShieldCheck,
  UtensilsCrossed,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export const DISH_TYPES = [
  { id: "All", label: "All Dishes", icon: Sparkles },
  { id: "Vegetarian", label: "Vegetarian", icon: Leaf },
  { id: "Vegan", label: "Vegan", icon: Heart },
  { id: "Non-Vegetarian", label: "Non-Vegetarian", icon: Drumstick },
];

export const CUISINE_TYPES = [
  { id: "All", label: "All Cuisines", flag: "🌍" },
  { id: "Indian", label: "Indian", flag: "🍛" },
  { id: "Italian", label: "Italian", flag: "🍝" },
  { id: "Mexican", label: "Mexican", flag: "🌮" },
  { id: "American", label: "American", flag: "🍔" },
  { id: "Chinese", label: "Chinese", flag: "🥢" },
  { id: "Japanese", label: "Japanese", flag: "🍣" },
  { id: "Mediterranean", label: "Mediterranean", flag: "🫒" },
  { id: "Thai", label: "Thai", flag: "🍲" },
  { id: "French", label: "French", flag: "🥐" },
];

export const MEAL_TYPES = [
  { id: "All", label: "All Meals", icon: UtensilsCrossed },
  { id: "Breakfast", label: "Breakfast", icon: Sun },
  { id: "Lunch", label: "Lunch", icon: Sun },
  { id: "Dinner", label: "Dinner", icon: Moon },
  { id: "Dessert", label: "Dessert", icon: Cake },
  { id: "Snacks", label: "Snacks", icon: Sparkles },
];

export const COOKING_TIMES = [
  { id: "All", label: "Any Time", icon: Clock },
  { id: "quick", label: "Quick (< 30 min)", icon: Clock },
  { id: "medium", label: "30-60 min", icon: Clock },
];

export default function RecipeFilterBar({
  filters,
  onChange,
  onResetToProfile,
  onClearAll,
  profileDefaults,
  isDark = true,
  userExclusions = [],
}) {
  const [isExpanded, setIsExpanded] = useState(false);

  // Count active filters (non-"All")
  const activeCount = [
    filters.dietType !== "All",
    filters.cuisine !== "All",
    filters.mealType !== "All",
    filters.cookingTime !== "All",
  ].filter(Boolean).length;

  // Check if current filters match the user's registration profile defaults
  const isMatchingProfile =
    filters.dietType === profileDefaults.dietType &&
    filters.cuisine === profileDefaults.cuisine &&
    filters.mealType === profileDefaults.mealType &&
    filters.cookingTime === profileDefaults.cookingTime;

  // Active pill styles
  const activeBtnClass =
    "bg-[#FF9828] text-white shadow-md shadow-orange-500/25 scale-[1.02] border-[#FF9828]";
  const inactiveBtnClass = isDark
    ? "bg-white/[0.06] hover:bg-white/[0.12] text-white/80 border-white/10"
    : "bg-white hover:bg-slate-100 text-slate-700 border-slate-200 shadow-sm";

  return (
    <div className="space-y-3 select-none">
      {/* ── Top Summary & Collapsed Filter Bar ── */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Quick Horizontal Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-none flex-1">
          {/* 1. Dish Type Quick Pill */}
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 border transition-all cursor-pointer ${
              filters.dietType !== "All" ? activeBtnClass : inactiveBtnClass
            }`}
            title="Click to change Dish Type"
          >
            {filters.dietType === "Vegetarian" && <Leaf className="w-3.5 h-3.5" />}
            {filters.dietType === "Vegan" && <Heart className="w-3.5 h-3.5" />}
            {filters.dietType === "Non-Vegetarian" && <Drumstick className="w-3.5 h-3.5" />}
            {filters.dietType === "All" && <Sparkles className="w-3.5 h-3.5 opacity-70" />}
            <span>
              {filters.dietType === "All" ? "Dish: All" : filters.dietType}
            </span>
            <ChevronDown className="w-3 h-3 opacity-60 ml-0.5" />
          </button>

          {/* 2. Cuisine Quick Pill */}
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 border transition-all cursor-pointer ${
              filters.cuisine !== "All" ? activeBtnClass : inactiveBtnClass
            }`}
            title="Click to change Cuisine"
          >
            <span className="text-xs">
              {CUISINE_TYPES.find((c) => c.id === filters.cuisine)?.flag || "🌍"}
            </span>
            <span>
              {filters.cuisine === "All" ? "Cuisine: All" : filters.cuisine}
            </span>
            <ChevronDown className="w-3 h-3 opacity-60 ml-0.5" />
          </button>

          {/* 3. Meal Type Quick Pill */}
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 border transition-all cursor-pointer ${
              filters.mealType !== "All" ? activeBtnClass : inactiveBtnClass
            }`}
            title="Click to change Meal Type"
          >
            {filters.mealType === "Breakfast" && <Sun className="w-3.5 h-3.5" />}
            {filters.mealType === "Lunch" && <Sun className="w-3.5 h-3.5" />}
            {filters.mealType === "Dinner" && <Moon className="w-3.5 h-3.5" />}
            {filters.mealType === "Dessert" && <Cake className="w-3.5 h-3.5" />}
            {filters.mealType === "Snacks" && <Sparkles className="w-3.5 h-3.5" />}
            {filters.mealType === "All" && <UtensilsCrossed className="w-3.5 h-3.5 opacity-70" />}
            <span>
              {filters.mealType === "All" ? "Meal: All" : filters.mealType}
            </span>
            <ChevronDown className="w-3 h-3 opacity-60 ml-0.5" />
          </button>

          {/* 4. Cooking Time Quick Pill */}
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 border transition-all cursor-pointer ${
              filters.cookingTime !== "All" ? activeBtnClass : inactiveBtnClass
            }`}
            title="Click to change Cooking Time"
          >
            <Clock className="w-3.5 h-3.5 opacity-70" />
            <span>
              {filters.cookingTime === "All"
                ? "Time: Any"
                : filters.cookingTime === "quick"
                ? "< 30 min"
                : "30-60 min"}
            </span>
            <ChevronDown className="w-3 h-3 opacity-60 ml-0.5" />
          </button>
        </div>

        {/* Expand / Collapse Toggle Button */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            className={`px-4 py-2 rounded-2xl text-xs font-bold flex items-center gap-2 border transition-all cursor-pointer ${
              isExpanded
                ? "bg-[#FF9828]/20 border-[#FF9828] text-[#FF9828]"
                : activeCount > 0
                ? isDark
                  ? "bg-orange-500/10 border-orange-500/30 text-[#FF9828] hover:bg-orange-500/20"
                  : "bg-orange-50 border-orange-200 text-[#FF9828] hover:bg-orange-100"
                : isDark
                ? "bg-white/5 border-white/10 hover:bg-white/10 text-white/90"
                : "bg-white border-slate-200 hover:bg-slate-100 text-slate-700 shadow-sm"
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{isExpanded ? "Collapse Filters" : "All Filters"}</span>
            {activeCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-[#FF9828] text-white text-[10px] font-black flex items-center justify-center">
                {activeCount}
              </span>
            )}
            {isExpanded ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>

          {/* Reset to Registration Defaults Button (if user modified filters) */}
          {!isMatchingProfile && (
            <button
              type="button"
              onClick={onResetToProfile}
              className="px-3 py-2 rounded-2xl text-xs font-semibold flex items-center gap-1.5 text-[#FF9828] hover:bg-orange-500/10 transition-colors cursor-pointer"
              title="Reset to the preferences you selected during registration"
            >
              <RotateCcw className="w-3 h-3" />
              <span className="hidden sm:inline">My Profile</span>
            </button>
          )}
        </div>
      </div>

      {/* ── Registration Preferences Status Indicator ── */}
      {isMatchingProfile && (profileDefaults.dietType !== "All" || profileDefaults.cuisine !== "All") && (
        <div className="flex items-center gap-2 text-[11px] text-[#FF9828] font-medium px-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>
            Defaulting to your registered preferences:{" "}
            <strong>{profileDefaults.dietType}</strong>
            {profileDefaults.cuisine !== "All" && (
              <>
                {" "}• <strong>{profileDefaults.cuisine} Cuisine</strong>
              </>
            )}
          </span>
        </div>
      )}

      {/* ── Expandable Filter Dashboard (Collapsible Panel) ── */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div
              className={`p-5 rounded-3xl border space-y-5 transition-all shadow-xl ${
                isDark
                  ? "bg-[#181D2A] border-white/10 text-white"
                  : "bg-white border-slate-200 text-slate-800 shadow-md"
              }`}
            >
              {/* 1. Dish / Dietary Type */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-wider uppercase opacity-60">
                    1. Dish / Dietary Type
                  </span>
                  {filters.dietType !== "All" && (
                    <span className="text-[11px] font-semibold text-[#FF9828]">
                      Selected: {filters.dietType}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {DISH_TYPES.map((dt) => {
                    const Icon = dt.icon;
                    const isActive = filters.dietType === dt.id;
                    return (
                      <button
                        key={dt.id}
                        type="button"
                        onClick={() => onChange({ dietType: dt.id })}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 border transition-all cursor-pointer ${
                          isActive ? activeBtnClass : inactiveBtnClass
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{dt.label}</span>
                        {isActive && <Check className="w-3 h-3 ml-0.5" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Cuisine Type */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-wider uppercase opacity-60">
                    2. Cuisine Type
                  </span>
                  {filters.cuisine !== "All" && (
                    <span className="text-[11px] font-semibold text-[#FF9828]">
                      Selected: {filters.cuisine}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {CUISINE_TYPES.map((c) => {
                    const isActive = filters.cuisine === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => onChange({ cuisine: c.id })}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 border transition-all cursor-pointer ${
                          isActive ? activeBtnClass : inactiveBtnClass
                        }`}
                      >
                        <span>{c.flag}</span>
                        <span>{c.label}</span>
                        {isActive && <Check className="w-3 h-3 ml-0.5" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Meal Type */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-wider uppercase opacity-60">
                    3. Meal Type
                  </span>
                  {filters.mealType !== "All" && (
                    <span className="text-[11px] font-semibold text-[#FF9828]">
                      Selected: {filters.mealType}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {MEAL_TYPES.map((mt) => {
                    const Icon = mt.icon;
                    const isActive = filters.mealType === mt.id;
                    return (
                      <button
                        key={mt.id}
                        type="button"
                        onClick={() => onChange({ mealType: mt.id })}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 border transition-all cursor-pointer ${
                          isActive ? activeBtnClass : inactiveBtnClass
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{mt.label}</span>
                        {isActive && <Check className="w-3 h-3 ml-0.5" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Cooking Time */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-wider uppercase opacity-60">
                    4. Estimated Cooking Time
                  </span>
                  {filters.cookingTime !== "All" && (
                    <span className="text-[11px] font-semibold text-[#FF9828]">
                      Selected: {filters.cookingTime === "quick" ? "< 30 min" : "30-60 min"}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {COOKING_TIMES.map((ct) => {
                    const Icon = ct.icon;
                    const isActive = filters.cookingTime === ct.id;
                    return (
                      <button
                        key={ct.id}
                        type="button"
                        onClick={() => onChange({ cookingTime: ct.id })}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 border transition-all cursor-pointer ${
                          isActive ? activeBtnClass : inactiveBtnClass
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{ct.label}</span>
                        {isActive && <Check className="w-3 h-3 ml-0.5" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Allergies / Exclusions Guard */}
              {userExclusions.length > 0 && (
                <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>
                    Auto-enforcing your profile exclusions:{" "}
                    <strong>{userExclusions.join(", ")}</strong>
                  </span>
                </div>
              )}

              {/* Dashboard Footer Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10 text-xs">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={onResetToProfile}
                    className="px-3.5 py-1.5 rounded-xl font-bold text-[#FF9828] bg-[#FF9828]/10 hover:bg-[#FF9828]/20 transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset to My Registration Preferences</span>
                  </button>

                  <button
                    type="button"
                    onClick={onClearAll}
                    className="opacity-60 hover:opacity-100 transition-opacity underline cursor-pointer"
                  >
                    Clear All
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setIsExpanded(false)}
                  className="px-4 py-1.5 rounded-xl font-bold bg-[#FF9828] hover:bg-[#ff8c12] text-white transition-all shadow-md shadow-orange-500/20 flex items-center gap-1.5 cursor-pointer"
                >
                  <ChevronUp className="w-3.5 h-3.5" />
                  <span>Collapse Filters</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
