import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ArrowRight, Menu, X } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useAuthModal } from "../../context/AuthModalContext";
import { useAuth } from "../../context/AuthContext";
import ThemeToggle from "./ThemeToggle";
import { getUserAvatar } from "../../utils/avatar";

export default function Navbar() {
  const { isDark } = useTheme();
  const { openLogin, openSignUp } = useAuthModal();
  const { isAuthenticated, user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("Home");
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const navItems = [
    "Home",
    "Recipes",
    "Meal Planner",
    "Ingredients",
    "Pricing",
    "About",
  ];

  return (
    <header className="fixed top-7 sm:top-8 left-0 right-0 z-50 flex flex-col items-center px-4 sm:px-8 pointer-events-none">
      {/* Floating Pill Glassmorphic Container (78px Height) */}
      <motion.div
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className={`pointer-events-auto relative w-full max-w-[1380px] h-[74px] sm:h-[78px] rounded-full px-5 sm:px-8 flex items-center justify-between transition-all duration-500 backdrop-blur-xl ${
          isDark
            ? "bg-[rgba(18,18,22,0.52)] border border-white/[0.12] shadow-[0_20px_50px_rgba(0,0,0,0.6)] hover:border-white/[0.20]"
            : "bg-[rgba(252,250,246,0.78)] border border-[#EAE4D8]/80 shadow-[0_12px_40px_rgba(40,30,20,0.06)] hover:border-[#DED5C5]"
        }`}
      >
        {/* Subtle Edge Ambient Highlights */}
        <div className={`absolute inset-x-12 -top-px h-px bg-gradient-to-r from-transparent via-[#FF9F43]/40 to-transparent pointer-events-none transition-opacity duration-500 ${isDark ? "opacity-100" : "opacity-40"}`} />
        <div className={`absolute inset-x-24 -bottom-px h-px bg-gradient-to-r from-transparent via-[#FF9F43]/20 to-transparent pointer-events-none transition-opacity duration-500 ${isDark ? "opacity-100" : "opacity-30"}`} />

        {/* --- LEFT: Official CookVerse Logo with Smooth Crossfade (+15-20% Size) + Divider --- */}
        <div className="flex items-center gap-4 lg:gap-5 shrink-0">
          <div className="relative h-[42px] sm:h-[46px] w-[165px] sm:w-[180px] flex items-center cursor-pointer group">
            {/* Dark Logo */}
            <motion.img
              src="/logo/logo_Dark.png"
              alt="CookVerse"
              initial={false}
              animate={{ opacity: isDark ? 1 : 0 }}
              transition={{ duration: 0.45, ease: "easeInOut" }}
              className="absolute left-0 top-1/2 -translate-y-1/2 h-[40px] sm:h-[44px] w-auto max-w-full object-contain select-none group-hover:scale-105 transition-transform"
            />
            {/* Light Logo */}
            <motion.img
              src="/logo/logo_Light.png"
              alt="CookVerse"
              initial={false}
              animate={{ opacity: isDark ? 0 : 1 }}
              transition={{ duration: 0.45, ease: "easeInOut" }}
              className="absolute left-0 top-1/2 -translate-y-1/2 h-[40px] sm:h-[44px] w-auto max-w-full object-contain select-none group-hover:scale-105 transition-transform"
            />
          </div>

          {/* Vertical Divider */}
          <div
            className={`hidden lg:block h-6 w-px transition-colors duration-500 ${
              isDark ? "bg-white/[0.15]" : "bg-[#E2DAD0]"
            }`}
          />
        </div>

        {/* --- CENTER: Generous Nav Links with Active Glass Pill --- */}
        <nav className="hidden lg:flex items-center gap-2 xl:gap-5">
          {navItems.map((item) => {
            const isActive = activeNav === item;
            return (
              <button
                key={item}
                onClick={() => setActiveNav(item)}
                className={`relative px-4 xl:px-5 py-2 rounded-full text-[14px] xl:text-[15px] font-medium transition-all duration-300 cursor-pointer flex flex-col items-center justify-center ${
                  isActive
                    ? isDark ? "text-[#FF9F43] font-semibold" : "text-[#F59E42] font-bold"
                    : isDark
                    ? "text-white/80 hover:text-white hover:drop-shadow-[0_0_10px_rgba(255,159,67,0.35)]"
                    : "text-[#4B5563] hover:text-[#111827]"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="navbarActivePill"
                    className={`absolute inset-0 rounded-full backdrop-blur-md ${
                      isDark
                        ? "bg-white/[0.10] border border-white/[0.18] shadow-[0_0_25px_rgba(255,159,67,0.22)]"
                        : "bg-[#F59E42]/10 border border-[#F59E42]/25 shadow-[0_2px_12px_rgba(245,158,66,0.12)]"
                    }`}
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <span className="relative z-10 leading-none">{item}</span>

                {/* Small Orange Dot Indicator */}
                {isActive && (
                  <motion.span
                    layoutId="activeDot"
                    className={`relative z-10 w-1.5 h-1.5 rounded-full shadow-sm mt-1.5 ${
                      isDark
                        ? "bg-[#FF9F43] shadow-[0_0_8px_#FF9F43]"
                        : "bg-[#F59E42] shadow-[0_0_6px_#F59E42]"
                    }`}
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* --- RIGHT: Search + ThemeToggle + Divider + Log In + Primary CTA --- */}
        <div className="hidden md:flex items-center gap-2.5 lg:gap-3.5 shrink-0">
          {/* Search Bar Input */}
          <motion.div
            animate={{ width: searchFocused ? 175 : 145 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all duration-200 shrink-0 ${
              searchFocused
                ? isDark
                  ? "border-[#FF9F43]/70 shadow-[0_0_15px_rgba(255,159,67,0.3)] bg-black/50"
                  : "border-[#F59E42]/70 shadow-[0_0_12px_rgba(245,158,66,0.2)] bg-[#FCFBF8]"
                : isDark
                ? "bg-white/[0.06] border-white/10 hover:border-white/20"
                : "bg-[#F5F2EA]/80 border-[#E8E2D5] hover:border-[#D8D0C0]"
            }`}
          >
            <Search
              className={`w-3.5 h-3.5 shrink-0 transition-colors ${
                isDark ? "text-white/50" : "text-[#6B7280]"
              }`}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              placeholder="Search recipes..."
              className={`w-full bg-transparent text-xs font-normal outline-none transition-colors ${
                isDark
                  ? "text-white placeholder:text-white/40"
                  : "text-[#111827] placeholder:text-[#6B7280]"
              }`}
            />
          </motion.div>

          {/* Theme Toggle (Sun / Moon) */}
          <ThemeToggle />

          {/* Thin Divider */}
          <div
            className={`h-6 w-px shrink-0 transition-colors duration-500 ${
              isDark ? "bg-white/[0.15]" : "bg-black/[0.08]"
            }`}
          />

          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="px-5 py-2.5 rounded-full text-xs lg:text-sm font-bold flex items-center gap-2 bg-[#FF9F43] hover:bg-[#ff922b] text-white shadow-[0_4px_20px_rgba(255,159,67,0.4)] transition-all cursor-pointer whitespace-nowrap"
            >
              <img
                src={getUserAvatar(user?.avatarUrl, isDark)}
                alt=""
                className="w-5 h-5 rounded-full object-cover ring-1 ring-white/50"
              />
              <span>Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          ) : (
            <>
              {/* Log In text button */}
              <button
                type="button"
                onClick={openLogin}
                className={`text-xs lg:text-sm font-semibold transition-colors cursor-pointer px-1 py-1 whitespace-nowrap shrink-0 ${
                  isDark ? "text-white/80 hover:text-white" : "text-[#4B5563] hover:text-[#111827]"
                }`}
              >
                Log In
              </button>

              {/* Primary Orange CTA Button: Get Started → */}
              <motion.button
                type="button"
                onClick={openSignUp}
                whileHover={{ scale: 1.04, y: -1 }}
                whileTap={{ scale: 0.96 }}
                className={`px-5 lg:px-6 py-2.5 rounded-full text-xs lg:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 relative overflow-hidden ${
                  isDark
                    ? "text-black bg-gradient-to-r from-[#FF9F43] to-[#FF8C1A] hover:from-[#FFB060] hover:to-[#FFA033] shadow-[0_4px_25px_rgba(255,159,67,0.4)]"
                    : "text-white bg-gradient-to-b from-[#FFB44D] to-[#F58B20] hover:from-[#FFBD63] hover:to-[#EA8015] shadow-[0_6px_25px_rgba(245,139,32,0.40)] hover:shadow-[0_8px_32px_rgba(245,139,32,0.55)] border-t border-white/35"
                }`}
              >
                <span className="relative z-10">Get Started</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0 relative z-10" />
              </motion.button>
            </>
          )}
        </div>

        {/* Mobile: ThemeToggle + Hamburger Button */}
        <div className="flex md:hidden items-center gap-2 shrink-0">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`p-2 rounded-full border transition-colors ${
              isDark
                ? "bg-white/[0.08] border-white/10 text-white hover:bg-white/[0.14]"
                : "bg-black/[0.05] border-black/10 text-[#111827] hover:bg-black/[0.10]"
            }`}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </motion.div>

      {/* --- Mobile Dropdown Menu --- */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className={`pointer-events-auto mt-2 w-full max-w-[1380px] rounded-3xl p-5 border shadow-2xl flex flex-col gap-4 ${
              isDark
                ? "bg-[rgba(18,18,22,0.92)] backdrop-blur-2xl border-white/15"
                : "bg-[rgba(255,255,255,0.95)] backdrop-blur-2xl border-black/10 text-[#111827]"
            }`}
          >
            <div className="flex flex-col gap-1">
              {navItems.map((item) => (
                <button
                  key={item}
                  onClick={() => {
                    setActiveNav(item);
                    setMobileMenuOpen(false);
                  }}
                  className={`text-left px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    activeNav === item
                      ? "text-[#FF9F43] bg-[#FF9F43]/10"
                      : isDark
                      ? "text-white/80 hover:text-white hover:bg-white/[0.06]"
                      : "text-[#374151] hover:text-[#111827] hover:bg-black/[0.04]"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <div
              className={`h-px w-full ${
                isDark ? "bg-white/10" : "bg-black/10"
              }`}
            />

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openLogin();
                }}
                className={`text-sm font-semibold cursor-pointer ${
                  isDark ? "text-white/80 hover:text-white" : "text-[#374151] hover:text-[#111827]"
                }`}
              >
                Log In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openSignUp();
                }}
                className="px-5 py-2.5 rounded-full text-xs font-bold text-black bg-gradient-to-r from-[#FF9F43] to-[#FF8C1A] shadow-md cursor-pointer hover:opacity-95"
              >
                Get Started →
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
