import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Zap,
  Dumbbell,
  Leaf,
  Clock,
  Heart,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

export default function DashboardWelcomeHero({ searchInputRef }) {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState("");
  const localInputRef = useRef(null);
  const inputRef = searchInputRef || localInputRef;

  // Personalized user display name
  const userName = user?.name ? user.name.split(" ")[0] : "Chef";

  // Handle Cmd+K / Ctrl+K keyboard shortcut
  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [inputRef]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/recipes?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const filterChips = [
    { label: "Quick Meals", icon: Zap, query: "quick" },
    { label: "High Protein", icon: Dumbbell, query: "protein" },
    { label: "Vegetarian", icon: Leaf, query: "vegetarian" },
    { label: "Under 30 mins", icon: Clock, query: "30min" },
  ];

  const handleChipClick = (query) => {
    navigate(`/recipes?filter=${encodeURIComponent(query)}`);
  };

  return (
    <section
      className={`relative w-full rounded-[28px] overflow-hidden border transition-all duration-300 shadow-[0_16px_40px_rgba(0,0,0,0.4)] ${
        isDark
          ? "bg-gradient-to-r from-[#17110B] via-[#1E1610] to-[#251A12] border-white/10"
          : "bg-gradient-to-r from-[#FFFBF7] via-[#FFF5EB] to-[#FFEEDC] border-[#EDE2D4]"
      }`}
      aria-label="Welcome and recipe search"
    >
      {/* Warm Ambient Glow Behind Robot Chef */}
      <div className="absolute top-0 right-0 w-[480px] h-[360px] bg-[#FF922E]/15 rounded-full blur-3xl pointer-events-none" />

      {/* Grid Container */}
      <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between min-h-[300px] p-6 sm:p-8 lg:p-10 gap-6">
        {/* ── Left Content (Text + Search + Chips) ── */}
        <div className="w-full lg:max-w-[56%] flex flex-col justify-center">
          {/* Guest Mode Indicator Badge */}
          {user?.isGuest && (
            <div className="mb-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#FF922E]/15 text-[#FF922E] border border-[#FF922E]/30">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Guest Demo Mode — All features unlocked with sample data</span>
              </span>
            </div>
          )}

          {/* Welcome Heading */}
          <div className="mb-2">
            <h2
              className={`text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight ${
                isDark ? "text-[#FFF8EF]" : "text-stone-900"
              }`}
            >
              {user?.isGuest ? "Welcome, " : "Welcome back, "}
              <span className="text-[#FF922E] inline-block hover:scale-105 transition-transform origin-left">
                {user?.isGuest ? "Guest Explorer" : userName}!
              </span>{" "}
              <span className="inline-block animate-pulse">👋</span>
            </h2>
            <p
              className={`text-sm sm:text-base mt-1.5 font-normal ${
                isDark ? "text-stone-300" : "text-stone-600"
              }`}
            >
              {user?.isGuest
                ? "Explore CookVerse's AI recipe generator, grocery scanner, and meal board without an account."
                : "What would you like to cook today?"}
            </p>
          </div>

          {/* ── Search Input Bar with ⌘ K ── */}
          <form
            onSubmit={handleSearchSubmit}
            className="relative mt-4 w-full max-w-xl group"
          >
            <div
              className={`flex items-center gap-3 px-4 py-3 sm:py-3.5 rounded-2xl border transition-all duration-200 ${
                isDark
                  ? "bg-[#140F0A]/90 border-white/15 focus-within:border-[#FF922E] focus-within:ring-2 focus-within:ring-[#FF922E]/25 shadow-inner"
                  : "bg-white border-stone-300 focus-within:border-[#FF922E] focus-within:ring-2 focus-within:ring-[#FF922E]/20 shadow-sm"
              }`}
            >
              <Search className="w-5 h-5 text-[#FF922E] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for recipes, ingredients, or cuisines..."
                className={`w-full bg-transparent border-none outline-none text-xs sm:text-sm font-medium ${
                  isDark
                    ? "text-[#FFF8EF] placeholder-stone-400"
                    : "text-stone-900 placeholder-stone-500"
                }`}
              />
              {/* Keyboard Shortcut Indicator */}
              <div
                className={`hidden sm:flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-mono select-none shrink-0 ${
                  isDark
                    ? "bg-white/5 border-white/10 text-stone-400"
                    : "bg-stone-100 border-stone-200 text-stone-600"
                }`}
              >
                <span>⌘</span>
                <span>K</span>
              </div>
            </div>
          </form>

          {/* ── Quick Filter Chips ── */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 mt-4">
            {filterChips.map((chip) => {
              const Icon = chip.icon;
              return (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => handleChipClick(chip.query)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 border cursor-pointer ${
                    isDark
                      ? "bg-[#211811]/70 hover:bg-[#2C2016] border-white/10 text-stone-300 hover:text-[#FFF8EF] hover:border-[#FF922E]/40"
                      : "bg-white hover:bg-stone-50 border-stone-200 text-stone-700 hover:text-stone-900 shadow-sm"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 text-[#FF922E]" />
                  <span>{chip.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Right Content: Robot Chef & Culinary Slogan ── */}
        <div className="w-full lg:max-w-[44%] flex items-center justify-center lg:justify-end lg:pr-8 xl:pr-12 relative select-none">
          <div className="relative flex items-center justify-center lg:-translate-x-4 xl:-translate-x-6">
            {/* Slogan Text: 'Better Ingredients Happier You! 🧡' */}
            <div className="hidden sm:block absolute -left-12 sm:-left-20 top-6 text-center rotate-[-4deg] pointer-events-none z-20">
              <p
                className="font-handwriting text-lg sm:text-xl font-bold text-[#FFB347] drop-shadow-md leading-tight"
                style={{ fontFamily: "'Caveat', cursive, sans-serif" }}
              >
                Better
                <br />
                Ingredients
                <br />
                Happier
                <br />
                You! 🧡
              </p>
            </div>

            {/* Robot Chef Illustration (Preserving aspect ratio, contain) */}
            <img
              src="/dashboard/hero_robot_chef_clean.png"
              alt="CookVerse Robot Chef tossing fresh ingredients in pan"
              className="w-auto h-[230px] sm:h-[270px] lg:h-[290px] object-contain drop-shadow-[0_16px_28px_rgba(0,0,0,0.5)] transition-transform duration-500 hover:scale-105"
              loading="eager"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
