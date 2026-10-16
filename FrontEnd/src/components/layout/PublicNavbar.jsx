import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Home, Crown, Search, Menu, X } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useAuthModal } from "../../context/AuthModalContext";
import { useAuth } from "../../context/AuthContext";
import ThemeToggle from "./ThemeToggle";

export default function PublicNavbar() {
  const { isDark } = useTheme();
  const { openLogin, openSignUp } = useAuthModal();
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const isHomeActive = location.pathname === "/";
  const isPricingActive = location.pathname === "/pricing";

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      openLogin();
    } else if (searchQuery.trim()) {
      navigate(`/recipes?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="fixed top-3.5 sm:top-7 left-0 right-0 z-50 flex flex-col items-center px-2.5 sm:px-6 pointer-events-none">
      {/* Outer relative container to hold navbar pill + overlapping decorative illustrations */}
      <div className="relative w-full max-w-[1380px] flex items-center justify-center">
        {/* ── 1. BACKGROUND ORGANIC SPLASHES ── */}
        {/* Left Splash Clipart */}
        <img
          src={isDark ? "/clipart/navbar/splash_dark_left.png" : "/clipart/navbar/splash_cream_left.png"}
          alt=""
          aria-hidden="true"
          className="absolute -left-2 sm:-left-5 -top-3 sm:-top-5 h-[64px] sm:h-[96px] w-auto max-w-[90px] sm:max-w-none pointer-events-none -z-10 object-contain select-none transition-opacity duration-500 opacity-95"
        />

        {/* Right Splash Clipart */}
        <img
          src={isDark ? "/clipart/navbar/splash_dark_right.png" : "/clipart/navbar/splash_yellow_right.png"}
          alt=""
          aria-hidden="true"
          className="absolute -right-2 sm:-right-5 -top-3 sm:-top-5 h-[64px] sm:h-[96px] w-auto max-w-[90px] sm:max-w-none pointer-events-none -z-10 object-contain select-none transition-opacity duration-500 opacity-95"
        />

        {/* ── 2. TOP OVERLAPPING DECORATIONS ── */}
        {/* Organic Basil Sprout on top-left of the navbar */}
        <img
          src="/clipart/navbar/basil_sprout.png"
          alt=""
          aria-hidden="true"
          className="absolute left-[135px] sm:left-[175px] lg:left-[200px] -top-2.5 sm:-top-4 w-5 sm:w-8 h-auto pointer-events-none z-20 select-none drop-shadow-sm transition-transform duration-300 hover:rotate-6"
        />

        {/* Peeking Chef Robot on Mobile (Centered peeking over top rim on mobile/tablet) */}
        <div className="lg:hidden absolute -top-5 sm:-top-6 left-1/2 -translate-x-1/2 pointer-events-none z-20">
          <motion.img
            src="/clipart/navbar/chef_spoon.png"
            alt="CookVerse Robot Chef"
            className="w-[52px] sm:w-[65px] h-auto drop-shadow-md select-none"
            animate={{ y: [0, -2.5, 0] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>

        {/* Seasoned Tomato Slice on top-right of the navbar */}
        <img
          src="/clipart/navbar/tomato_slice.png"
          alt=""
          aria-hidden="true"
          className="absolute -right-1 sm:-right-3 -top-2.5 sm:-top-4 w-9 sm:w-14 h-auto pointer-events-none z-20 select-none drop-shadow-md transition-transform duration-300 hover:scale-105"
        />

        {/* ── 3. FLOATING PILL NAVBAR SURFACE ── */}
        <motion.div
          initial={{ y: -25, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className={`pointer-events-auto relative w-full h-[64px] sm:h-[78px] rounded-full px-3 sm:px-6 lg:px-7 flex items-center justify-between transition-all duration-300 backdrop-blur-xl ${
            isDark
              ? "bg-[#131722]/90 border border-white/[0.12] shadow-[0_16px_50px_rgba(0,0,0,0.7),0_0_20px_rgba(255,159,67,0.06)] hover:border-white/[0.20]"
              : "bg-[#FFF9F0]/95 border border-[#F0E4D3] shadow-[0_12px_36px_rgba(60,40,20,0.08),0_2px_8px_rgba(60,40,20,0.04)] hover:border-[#E5D7C2]"
          }`}
        >
          {/* Subtle Ambient Top Rim Highlight */}
          <div
            className={`absolute inset-x-12 -top-px h-px bg-gradient-to-r from-transparent via-[#FF9F43]/35 to-transparent pointer-events-none transition-opacity duration-500 ${
              isDark ? "opacity-100" : "opacity-40"
            }`}
          />

          {/* ── LEFT: CookVerse Logo & Tagline ── */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link to="/" className="relative h-[36px] sm:h-[44px] w-[130px] sm:w-[178px] flex items-center group cursor-pointer">
              {/* Dark Logo */}
              <motion.img
                src="/logo/logo_Dark.png"
                alt="CookVerse"
                initial={false}
                animate={{ opacity: isDark ? 1 : 0 }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
                className="absolute left-0 top-1/2 -translate-y-1/2 h-[34px] sm:h-[42px] w-auto max-w-full object-contain select-none group-hover:scale-105 transition-transform"
              />
              {/* Light Logo */}
              <motion.img
                src="/logo/logo_Light.png"
                alt="CookVerse"
                initial={false}
                animate={{ opacity: isDark ? 0 : 1 }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
                className="absolute left-0 top-1/2 -translate-y-1/2 h-[34px] sm:h-[42px] w-auto max-w-full object-contain select-none group-hover:scale-105 transition-transform"
              />
            </Link>
          </div>

          {/* ── CENTER-LEFT: Home & Pricing Navigation + Divider (Desktop / Tablet) ── */}
          <nav className="hidden md:flex items-center gap-1.5 lg:gap-2.5 shrink-0">
            {/* Home Pill */}
            <Link
              to="/"
              className={`flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                isHomeActive
                  ? isDark
                    ? "bg-[#FF9F43]/20 text-[#FF9F43] border border-[#FF9F43]/35 shadow-[0_0_15px_rgba(255,159,67,0.2)]"
                    : "bg-[#FEE8D8] text-[#E65100] border border-[#FCD2B6] shadow-sm font-bold"
                  : isDark
                  ? "text-white/75 hover:text-white hover:bg-white/[0.06]"
                  : "text-[#5C534A] hover:text-[#111827] hover:bg-black/[0.03]"
              }`}
            >
              <Home className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${isHomeActive ? (isDark ? "text-[#FF9F43]" : "text-[#E65100]") : ""}`} />
              <span>Home</span>
            </Link>

            {/* Pricing Link */}
            <Link
              to="/pricing"
              className={`flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                isPricingActive
                  ? isDark
                    ? "bg-[#FF9F43]/20 text-[#FF9F43] border border-[#FF9F43]/35 shadow-[0_0_15px_rgba(255,159,67,0.2)]"
                    : "bg-[#FEE8D8] text-[#E65100] border border-[#FCD2B6] shadow-sm font-bold"
                  : isDark
                  ? "text-white/75 hover:text-white hover:bg-white/[0.06]"
                  : "text-[#5C534A] hover:text-[#111827] hover:bg-black/[0.03]"
              }`}
            >
              <Crown className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${isPricingActive ? (isDark ? "text-[#FF9F43]" : "text-[#E65100]") : ""}`} />
              <span>Pricing</span>
            </Link>

            {/* Subtle Vertical Divider */}
            <div className={`hidden lg:block h-6 w-px mx-1.5 transition-colors duration-300 ${isDark ? "bg-white/[0.15]" : "bg-[#EAE0D2]"}`} />
          </nav>

          {/* ── CENTER: Brand Script & Peeking Robot Chef (Desktop) ── */}
          <div className="hidden lg:flex items-center gap-3 shrink-0 relative px-1">
            {/* Handwritten script slogan */}
            <div className="flex flex-col text-right leading-none select-none font-['Caveat',cursive] -rotate-2">
              <span className={`text-[17px] font-bold flex items-center justify-end gap-1 ${isDark ? "text-amber-100" : "text-[#534436]"}`}>
                Good Food <span className="text-[#FF7A00] text-sm font-sans">♡</span>
              </span>
              <span className="text-[17px] font-bold text-[#FF7A00] tracking-wide relative">
                A Brighter You
                <span className="absolute -bottom-0.5 left-0 right-0 h-[2px] bg-[#FF7A00]/40 rounded-full" />
              </span>
            </div>

            {/* Peeking 3D Robot Chef with Spoon */}
            <div className="relative w-[78px] h-[52px]">
              <motion.img
                src="/clipart/navbar/chef_spoon.png"
                alt="CookVerse Robot Chef"
                className="absolute -top-7 left-1/2 -translate-x-1/2 w-[86px] max-w-none h-auto pointer-events-none select-none z-20 drop-shadow-md"
                animate={{ y: [0, -3.5, 0] }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            </div>
          </div>

          {/* ── RIGHT: Search Field + Login + Sign Up + ThemeToggle (Desktop / Tablet) ── */}
          <div className="hidden md:flex items-center gap-2.5 lg:gap-3 shrink-0">
            {/* Search Input Pill */}
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <motion.div
                animate={{ width: searchFocused ? 175 : 145 }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full border transition-all duration-200 shrink-0 ${
                  searchFocused
                    ? isDark
                      ? "border-[#FF9F43]/80 bg-black/50 shadow-[0_0_15px_rgba(255,159,67,0.25)]"
                      : "border-[#FF7A00]/80 bg-white shadow-[0_0_12px_rgba(255,122,0,0.18)]"
                    : isDark
                    ? "bg-white/[0.06] border-white/10 hover:border-white/20"
                    : "bg-[#F7F2E8]/90 border-[#EADFCF] hover:border-[#DECFC0]"
                }`}
              >
                <Search className={`w-3.5 h-3.5 shrink-0 ${isDark ? "text-white/45" : "text-[#8C8074]"}`} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setSearchFocused(false)}
                  placeholder="Search recipes..."
                  className={`w-full bg-transparent text-xs font-normal outline-none transition-colors ${
                    isDark ? "text-white placeholder:text-white/40" : "text-[#2B231D] placeholder:text-[#8C8074]"
                  }`}
                />
              </motion.div>
            </form>

            {/* Theme Toggle Button */}
            <ThemeToggle />

            {/* Login Button */}
            <button
              type="button"
              onClick={openLogin}
              className={`px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer border whitespace-nowrap shadow-sm hover:shadow ${
                isDark
                  ? "bg-white/[0.08] hover:bg-white/[0.14] text-white border-white/20 hover:border-white/30"
                  : "bg-white/85 hover:bg-white text-[#2B231D] border-[#E8DCCF] hover:border-[#D5C6B5]"
              }`}
            >
              Login
            </button>

            {/* Sign Up Button (CookVerse vibrant orange pill) */}
            <motion.button
              type="button"
              onClick={openSignUp}
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.97 }}
              className={`px-5 sm:px-6 py-2 rounded-full text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer whitespace-nowrap shadow-md hover:shadow-lg ${
                isDark
                  ? "text-black bg-gradient-to-r from-[#FF9F43] to-[#FF8C1A] hover:from-[#FFB060] hover:to-[#FFA033] shadow-[0_4px_22px_rgba(255,159,67,0.35)]"
                  : "text-white bg-gradient-to-r from-[#FF7A00] to-[#FF931E] hover:from-[#FF6A00] hover:to-[#FF850F] shadow-[0_4px_18px_rgba(255,122,0,0.32)] border-t border-white/25"
              }`}
            >
              Sign Up
            </motion.button>
          </div>

          {/* ── MOBILE ACTIONS: Direct Login + Sign Up + ThemeToggle + Hamburger ── */}
          <div className="flex md:hidden items-center gap-1.5 shrink-0">
            {/* Direct Login Access on Mobile */}
            <button
              type="button"
              onClick={openLogin}
              className={`px-2.5 py-1.5 rounded-full text-[11px] font-bold transition-all duration-200 cursor-pointer border whitespace-nowrap ${
                isDark
                  ? "bg-white/[0.08] text-white border-white/20 hover:bg-white/[0.14]"
                  : "bg-white/85 text-[#2B231D] border-[#E8DCCF] hover:bg-white shadow-xs"
              }`}
            >
              Login
            </button>

            {/* Direct Sign Up Access on Mobile */}
            <button
              type="button"
              onClick={openSignUp}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-all duration-200 cursor-pointer whitespace-nowrap shadow-sm ${
                isDark
                  ? "text-black bg-gradient-to-r from-[#FF9F43] to-[#FF8C1A]"
                  : "text-white bg-gradient-to-r from-[#FF7A00] to-[#FF931E]"
              }`}
            >
              Sign Up
            </button>

            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
              className={`p-1.5 rounded-full border transition-colors cursor-pointer ${
                isDark
                  ? "bg-white/[0.08] border-white/10 text-white hover:bg-white/[0.14]"
                  : "bg-[#F5EFE6] border-[#E8DCCF] text-[#2B231D] hover:bg-[#EDE5DA]"
              }`}
            >
              {mobileMenuOpen ? <X size={17} /> : <Menu size={17} />}
            </button>
          </div>
        </motion.div>
      </div>

      {/* ── MOBILE DROPDOWN MENU ── */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className={`pointer-events-auto mt-2 w-full max-w-[1380px] rounded-3xl p-4 sm:p-5 border shadow-2xl flex flex-col gap-3.5 ${
              isDark
                ? "bg-[#131722]/95 backdrop-blur-2xl border-white/15 text-white"
                : "bg-[#FFF9F0]/95 backdrop-blur-2xl border-[#EAE0D2] text-[#2B231D]"
            }`}
          >
            {/* Cute Brand Artwork Card in Mobile Menu */}
            <div
              className={`flex items-center justify-between px-4 py-2.5 rounded-2xl border ${
                isDark
                  ? "bg-white/[0.04] border-white/10"
                  : "bg-gradient-to-r from-[#FFF3E3] to-[#FFF9F2] border-[#F2E5D4]"
              }`}
            >
              <div className="flex flex-col font-['Caveat',cursive]">
                <span className={`text-[15px] font-bold flex items-center gap-1 ${isDark ? "text-amber-100" : "text-[#534436]"}`}>
                  Good Food <span className="text-[#FF7A00] text-xs font-sans">♡</span>
                </span>
                <span className="text-[15px] font-bold text-[#FF7A00]">
                  A Brighter You
                </span>
              </div>
              <img
                src="/clipart/navbar/chef_spoon.png"
                alt=""
                className="w-12 h-auto drop-shadow-sm pointer-events-none"
              />
            </div>

            {/* Search Input in Mobile Menu */}
            <form onSubmit={handleSearchSubmit} className="relative w-full">
              <div
                className={`flex items-center gap-2.5 px-3.5 py-2 rounded-2xl border transition-all ${
                  isDark ? "bg-white/[0.06] border-white/10 text-white" : "bg-white border-[#EAE0D2] text-[#2B231D]"
                }`}
              >
                <Search className={`w-4 h-4 shrink-0 ${isDark ? "text-white/45" : "text-[#8C8074]"}`} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search recipes..."
                  className="w-full bg-transparent text-xs sm:text-sm outline-none"
                />
              </div>
            </form>

            {/* Nav Links: Home & Pricing */}
            <div className="flex flex-col gap-1.5">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  isHomeActive
                    ? isDark
                      ? "bg-[#FF9F43]/20 text-[#FF9F43]"
                      : "bg-[#FEE8D8] text-[#E65100]"
                    : isDark
                    ? "text-white/80 hover:bg-white/[0.06]"
                    : "text-[#5C534A] hover:bg-black/[0.04]"
                }`}
              >
                <Home className="w-4 h-4 shrink-0" />
                <span>Home</span>
              </Link>

              <Link
                to="/pricing"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  isPricingActive
                    ? isDark
                      ? "bg-[#FF9F43]/20 text-[#FF9F43]"
                      : "bg-[#FEE8D8] text-[#E65100]"
                    : isDark
                    ? "text-white/80 hover:bg-white/[0.06]"
                    : "text-[#5C534A] hover:bg-black/[0.04]"
                }`}
              >
                <Crown className="w-4 h-4 shrink-0" />
                <span>Pricing</span>
              </Link>
            </div>

            {/* Divider */}
            <div className={`h-px w-full ${isDark ? "bg-white/10" : "bg-[#EAE0D2]"}`} />

            {/* Action Buttons: Full-width Login & Sign Up */}
            <div className="flex items-center justify-between gap-3 pt-0.5">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openLogin();
                }}
                className={`flex-1 py-2.5 rounded-full text-xs sm:text-sm font-bold text-center border cursor-pointer ${
                  isDark
                    ? "bg-white/[0.08] text-white border-white/20 hover:bg-white/[0.14]"
                    : "bg-white text-[#2B231D] border-[#E8DCCF] hover:bg-[#F5EFE6]"
                }`}
              >
                Login
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openSignUp();
                }}
                className={`flex-1 py-2.5 rounded-full text-xs sm:text-sm font-bold text-center cursor-pointer shadow-md ${
                  isDark
                    ? "text-black bg-gradient-to-r from-[#FF9F43] to-[#FF8C1A]"
                    : "text-white bg-gradient-to-r from-[#FF7A00] to-[#FF931E]"
                }`}
              >
                Sign Up
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
