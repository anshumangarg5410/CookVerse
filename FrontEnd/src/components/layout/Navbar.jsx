import { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  Crown,
  Search,
  Menu,
  X,
  Bell,
  ChevronDown,
  Sparkles,
  Settings,
  Heart,
  Calendar,
  LogOut,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useAuthModal } from "../../context/AuthModalContext";
import { useAuth } from "../../context/AuthContext";
import ThemeToggle from "./ThemeToggle";
import { getUserAvatar } from "../../utils/avatar";

/**
 * Unified CookVerse Navbar
 * - Features the floating pill container with organic corner splashes, basil leaves, and tomato slice.
 * - Dynamically switches inner content based on user login status (isAuthenticated):
 *   - Logged In: Logo -> /dashboard, 6 feature nav links, search box, notifications bell,
 *     ThemeToggle, and user profile capsule with dropdown (Settings, Saved, Meal Plan, Sign Out).
 *   - Logged Out: Logo -> /, Home & Pricing links, Caveat slogan + peeking Robot Chef,
 *     search input, ThemeToggle, Login button, and Sign Up button.
 */
export default function Navbar() {
  const { isDark } = useTheme();
  const { isAuthenticated, user, logout } = useAuth();
  const { openLogin, openSignUp } = useAuthModal();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const profileRef = useRef(null);
  const notifRef = useRef(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotificationOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Reset open menus if route changes
  const [prevPathname, setPrevPathname] = useState(location.pathname);
  if (prevPathname !== location.pathname) {
    setPrevPathname(location.pathname);
    setMobileMenuOpen(false);
    setProfileDropdownOpen(false);
    setNotificationOpen(false);
  }

  const isHomeActive = location.pathname === "/";
  const isPricingActive = location.pathname === "/pricing";

  const authenticatedNavLinks = [
    { name: "Home", path: "/dashboard" },
    { name: "Recipes", path: "/recipes" },
    { name: "Meal Planner", path: "/meal-planner" },
    { name: "Ingredients", path: "/ingredient-scanner" },
    { name: "Nutrition", path: "/nutrition" },
    { name: "Pricing", path: "/pricing" },
  ];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      openLogin();
    } else if (searchQuery.trim()) {
      navigate(`/recipes?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setMobileMenuOpen(false);
    }
  };

  const handleLogout = async () => {
    setProfileDropdownOpen(false);
    setMobileMenuOpen(false);
    await logout();
    navigate("/");
  };

  const displayName = user?.name || "Anshuman";
  const displayAvatar = getUserAvatar(user?.avatarUrl, isDark);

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
          {/* Ambient Top Rim Highlight */}
          <div
            className={`absolute inset-x-12 -top-px h-px bg-gradient-to-r from-transparent via-[#FF9F43]/35 to-transparent pointer-events-none transition-opacity duration-500 ${
              isDark ? "opacity-100" : "opacity-40"
            }`}
          />

          {isAuthenticated ? (
            /* ════════════ AUTHENTICATED INNER MATERIAL ════════════ */
            <>
              {/* LEFT: CookVerse Logo linking to /dashboard */}
              <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                <Link
                  to="/dashboard"
                  className="relative h-[36px] sm:h-[44px] w-[130px] sm:w-[178px] flex items-center group cursor-pointer"
                >
                  <motion.img
                    src="/logo/logo_Dark.png"
                    alt="CookVerse"
                    initial={false}
                    animate={{ opacity: isDark ? 1 : 0 }}
                    transition={{ duration: 0.4, ease: "easeInOut" }}
                    className="absolute left-0 top-1/2 -translate-y-1/2 h-[34px] sm:h-[42px] w-auto max-w-full object-contain select-none group-hover:scale-105 transition-transform"
                  />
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

              {/* CENTER: Navigation Links (Desktop lg+) */}
              <nav className="hidden lg:flex items-center gap-1 xl:gap-2 shrink-0">
                {authenticatedNavLinks.map((item) => {
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.name}
                      to={item.path}
                      className={`px-3 py-1.5 xl:px-4 xl:py-2 rounded-full text-xs xl:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                        isActive
                          ? isDark
                            ? "bg-[#FF9F43]/20 text-[#FF9F43] border border-[#FF9F43]/35 shadow-[0_0_15px_rgba(255,159,67,0.2)]"
                            : "bg-[#FEE8D8] text-[#E65100] border border-[#FCD2B6] shadow-sm font-bold"
                          : isDark
                          ? "text-white/75 hover:text-white hover:bg-white/[0.06]"
                          : "text-[#5C534A] hover:text-[#111827] hover:bg-black/[0.03]"
                      }`}
                    >
                      {item.name}
                    </Link>
                  );
                })}
              </nav>

              {/* RIGHT: Search Box + Bell + ThemeToggle + Profile Capsule (Desktop / Tablet) */}
              <div className="hidden md:flex items-center gap-2 sm:gap-2.5 lg:gap-3 shrink-0">
                {/* Search Input Pill */}
                <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                  <motion.div
                    animate={{ width: searchFocused ? 175 : 140 }}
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

                {/* Notifications Bell */}
                <div className="relative" ref={notifRef}>
                  <button
                    type="button"
                    onClick={() => setNotificationOpen(!notificationOpen)}
                    className={`relative p-2 rounded-full transition-colors cursor-pointer border ${
                      isDark
                        ? "bg-white/[0.06] hover:bg-white/[0.12] text-white/80 border-white/10"
                        : "bg-white/85 hover:bg-white text-[#2B231D] border-[#E8DCCF] shadow-xs"
                    }`}
                    title="Notifications"
                  >
                    <Bell className="w-4 h-4" />
                    <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 ring-2 ring-[#FF9F43]" />
                  </button>

                  {/* Notifications Popover */}
                  <AnimatePresence>
                    {notificationOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.18 }}
                        className={`absolute right-0 top-full mt-3 w-80 rounded-2xl p-4 shadow-2xl z-50 border ${
                          isDark
                            ? "bg-[#181C26] border-white/15 text-white"
                            : "bg-white border-slate-200 text-slate-800"
                        }`}
                      >
                        <div className="flex items-center justify-between pb-2 border-b border-white/10 mb-2">
                          <span className="text-xs font-semibold uppercase tracking-wider text-[#FF9F43]">
                            Notifications
                          </span>
                          <span className="text-[11px] text-emerald-500 font-medium">1 new</span>
                        </div>
                        <div className="space-y-2.5">
                          <div className="flex items-start gap-2.5 p-2 rounded-xl bg-orange-500/10 border border-orange-500/20">
                            <Sparkles className="w-4 h-4 text-[#FF9F43] shrink-0 mt-0.5" />
                            <div>
                              <p className="text-xs font-medium">Welcome to your CookVerse Dashboard!</p>
                              <p className="text-[11px] opacity-70 mt-0.5">Explore 8 AI cooking modules tailor-made for you.</p>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Theme Toggle */}
                <ThemeToggle />

                {/* User Profile Capsule */}
                <div className="relative" ref={profileRef}>
                  <button
                    type="button"
                    onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                    className={`flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full transition-all cursor-pointer border ${
                      isDark
                        ? "bg-white/[0.08] hover:bg-white/[0.14] border-white/10 text-white"
                        : "bg-white/85 hover:bg-white border-[#E8DCCF] text-[#2B231D] shadow-xs"
                    }`}
                  >
                    <img
                      src={displayAvatar}
                      alt={displayName}
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover ring-1 ring-[#FF9F43]/40"
                    />
                    <span className="text-xs sm:text-sm font-semibold max-w-[85px] sm:max-w-[110px] truncate">
                      {displayName}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 opacity-60" />
                  </button>

                  {/* Profile Dropdown Menu */}
                  <AnimatePresence>
                    {profileDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.18 }}
                        className={`absolute right-0 top-full mt-3 w-64 rounded-2xl p-3 shadow-2xl z-50 border ${
                          isDark
                            ? "bg-[#141822] border-white/15 text-white"
                            : "bg-white border-slate-200 text-slate-800"
                        }`}
                      >
                        <div className="flex items-center gap-3 p-2 rounded-xl mb-2 bg-gradient-to-r from-orange-500/10 to-transparent">
                          <img
                            src={displayAvatar}
                            alt={displayName}
                            className="w-10 h-10 rounded-full object-cover ring-2 ring-[#FF9F43]"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-bold truncate">{displayName}</p>
                            <p className="text-xs opacity-65 truncate">{user?.email || "chef@cookverse.com"}</p>
                            <span className="inline-block mt-0.5 text-[10px] font-semibold text-[#FF9F43] bg-[#FF9F43]/15 px-2 py-0.5 rounded-full">
                              Pro Chef Member
                            </span>
                          </div>
                        </div>

                        <div className="space-y-0.5 text-xs font-medium">
                          <Link
                            to="/settings"
                            onClick={() => setProfileDropdownOpen(false)}
                            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl transition-colors ${
                              isDark ? "hover:bg-white/10" : "hover:bg-slate-100"
                            }`}
                          >
                            <Settings className="w-4 h-4 text-[#FF9F43]" />
                            Account & Preferences
                          </Link>

                          <Link
                            to="/saved-recipes"
                            onClick={() => setProfileDropdownOpen(false)}
                            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl transition-colors ${
                              isDark ? "hover:bg-white/10" : "hover:bg-slate-100"
                            }`}
                          >
                            <Heart className="w-4 h-4 text-rose-500" />
                            Saved Recipes
                          </Link>

                          <Link
                            to="/meal-planner"
                            onClick={() => setProfileDropdownOpen(false)}
                            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl transition-colors ${
                              isDark ? "hover:bg-white/10" : "hover:bg-slate-100"
                            }`}
                          >
                            <Calendar className="w-4 h-4 text-emerald-500" />
                            Weekly Meal Plan
                          </Link>
                        </div>

                        <div className="h-px bg-white/10 my-2" />

                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out of CookVerse
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* MOBILE ACTIONS (Authenticated) */}
              <div className="flex md:hidden items-center gap-1.5 shrink-0">
                {/* Bell */}
                <button
                  type="button"
                  onClick={() => setNotificationOpen(!notificationOpen)}
                  className={`p-1.5 rounded-full border transition-colors cursor-pointer relative ${
                    isDark
                      ? "bg-white/[0.08] border-white/10 text-white"
                      : "bg-white/85 border-[#E8DCCF] text-[#2B231D]"
                  }`}
                  aria-label="Notifications"
                >
                  <Bell size={17} />
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 ring-1 ring-white" />
                </button>

                {/* Theme Toggle */}
                <ThemeToggle />

                {/* Avatar link to settings */}
                <Link
                  to="/settings"
                  className="w-7 h-7 rounded-full overflow-hidden border border-[#FF9F43]/40 shrink-0"
                >
                  <img src={displayAvatar} alt={displayName} className="w-full h-full object-cover" />
                </Link>

                {/* Mobile Menu Toggle Button */}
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
            </>
          ) : (
            /* ════════════ UNAUTHENTICATED INNER MATERIAL ════════════ */
            <>
              {/* LEFT: CookVerse Logo & Tagline */}
              <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                <Link
                  to="/"
                  className="relative h-[36px] sm:h-[44px] w-[130px] sm:w-[178px] flex items-center group cursor-pointer"
                >
                  <motion.img
                    src="/logo/logo_Dark.png"
                    alt="CookVerse"
                    initial={false}
                    animate={{ opacity: isDark ? 1 : 0 }}
                    transition={{ duration: 0.4, ease: "easeInOut" }}
                    className="absolute left-0 top-1/2 -translate-y-1/2 h-[34px] sm:h-[42px] w-auto max-w-full object-contain select-none group-hover:scale-105 transition-transform"
                  />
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

              {/* CENTER-LEFT: Home & Pricing Navigation + Divider (Desktop / Tablet) */}
              <nav className="hidden md:flex items-center gap-1.5 lg:gap-2.5 shrink-0">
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

              {/* CENTER: Brand Script & Peeking Chef Robot */}
              <div className="hidden lg:flex items-center gap-2.5 xl:gap-3.5 shrink-0 select-none">
                <div className="flex flex-col text-right leading-none font-['Caveat',cursive] -rotate-2 shrink-0">
                  <span className={`text-[16px] xl:text-[18px] font-bold flex items-center justify-end gap-1 ${isDark ? "text-amber-100" : "text-[#534436]"}`}>
                    Good Food <span className="text-[#FF7A00] text-xs font-sans">♡</span>
                  </span>
                  <span className="text-[16px] xl:text-[18px] font-bold text-[#FF7A00] tracking-wide relative">
                    A Brighter You
                    <span className="absolute -bottom-0.5 left-0 right-0 h-[2px] bg-[#FF7A00]/40 rounded-full" />
                  </span>
                </div>

                <div className="relative w-[68px] xl:w-[78px] h-[52px] shrink-0 flex items-center justify-center">
                  <motion.img
                    src="/clipart/navbar/chef_with_leaves.png"
                    alt="CookVerse Robot Chef"
                    className="absolute -top-[18px] xl:-top-[22px] w-[72px] xl:w-[82px] max-w-none h-auto select-none drop-shadow-md pointer-events-none"
                    animate={{ y: [0, -3, 0] }}
                    transition={{
                      duration: 4,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                </div>
              </div>

              {/* RIGHT: Search Field + Login + Sign Up + ThemeToggle (Desktop / Tablet) */}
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

              {/* MOBILE ACTIONS: Direct Login + Sign Up + ThemeToggle + Hamburger */}
              <div className="flex md:hidden items-center gap-1.5 shrink-0">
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

                <ThemeToggle />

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
            </>
          )}
        </motion.div>
      </div>

      {/* ── MOBILE DROPDOWN MENU ── */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className={`pointer-events-auto w-full max-w-[1380px] mt-2.5 rounded-3xl p-4 sm:p-5 shadow-2xl border backdrop-blur-2xl ${
              isDark
                ? "bg-[#131722]/95 border-white/15 text-white shadow-[0_20px_50px_rgba(0,0,0,0.8)]"
                : "bg-[#FFF9F0]/95 border-[#ECDCC9] text-[#2B231D] shadow-[0_20px_50px_rgba(60,40,20,0.15)]"
            }`}
          >
            {isAuthenticated ? (
              /* Authenticated Mobile Menu */
              <div className="flex flex-col gap-2.5">
                {/* User Overview Banner */}
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-gradient-to-r from-orange-500/10 to-transparent border border-orange-500/20">
                  <img
                    src={displayAvatar}
                    alt={displayName}
                    className="w-10 h-10 rounded-full object-cover ring-2 ring-[#FF9F43]"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-bold truncate">{displayName}</p>
                    <p className="text-xs opacity-65 truncate">{user?.email || "chef@cookverse.com"}</p>
                    <span className="inline-block mt-0.5 text-[10px] font-semibold text-[#FF9F43] bg-[#FF9F43]/15 px-2 py-0.5 rounded-full">
                      Pro Chef Member
                    </span>
                  </div>
                </div>

                {/* Mobile Search Input */}
                <form onSubmit={handleSearchSubmit} className="relative flex items-center pt-1">
                  <div
                    className={`flex items-center gap-2 w-full px-3.5 py-2 rounded-full border transition-all ${
                      isDark ? "bg-white/[0.06] border-white/10" : "bg-[#F7F2E8] border-[#EADFCF]"
                    }`}
                  >
                    <Search className={`w-4 h-4 shrink-0 ${isDark ? "text-white/45" : "text-[#8C8074]"}`} />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search recipes..."
                      className={`w-full bg-transparent text-xs font-normal outline-none ${
                        isDark ? "text-white placeholder:text-white/40" : "text-[#2B231D] placeholder:text-[#8C8074]"
                      }`}
                    />
                  </div>
                </form>

                {/* Nav Links Grid */}
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  {authenticatedNavLinks.map((item) => (
                    <Link
                      key={item.name}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                        location.pathname === item.path
                          ? "bg-[#FF9F43] text-white"
                          : isDark
                          ? "bg-white/[0.04] text-white/80 hover:bg-white/[0.08]"
                          : "bg-black/[0.03] text-slate-700 hover:bg-black/[0.06]"
                      }`}
                    >
                      {item.name}
                    </Link>
                  ))}
                </div>

                <div className={`h-px transition-colors ${isDark ? "bg-white/10" : "bg-[#EAE0D2]"}`} />

                {/* Quick Shortcuts */}
                <div className="flex flex-col gap-1 text-xs font-medium">
                  <Link
                    to="/settings"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl transition-colors ${
                      isDark ? "hover:bg-white/10" : "hover:bg-black/[0.04]"
                    }`}
                  >
                    <Settings className="w-4 h-4 text-[#FF9F43]" />
                    Account & Preferences
                  </Link>
                  <Link
                    to="/saved-recipes"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl transition-colors ${
                      isDark ? "hover:bg-white/10" : "hover:bg-black/[0.04]"
                    }`}
                  >
                    <Heart className="w-4 h-4 text-rose-500" />
                    Saved Recipes
                  </Link>
                  <Link
                    to="/meal-planner"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl transition-colors ${
                      isDark ? "hover:bg-white/10" : "hover:bg-black/[0.04]"
                    }`}
                  >
                    <Calendar className="w-4 h-4 text-emerald-500" />
                    Weekly Meal Plan
                  </Link>
                </div>

                <div className={`h-px transition-colors ${isDark ? "bg-white/10" : "bg-[#EAE0D2]"}`} />

                {/* Sign Out Button */}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-full text-xs font-bold text-red-500 bg-red-500/10 hover:bg-red-500/15 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out of CookVerse
                </button>
              </div>
            ) : (
              /* Unauthenticated Mobile Menu */
              <div className="flex flex-col gap-3">
                {/* Mobile Navigation Links */}
                <div className="flex flex-col gap-1.5">
                  <Link
                    to="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                      isHomeActive
                        ? "bg-[#FF9F43] text-white"
                        : isDark
                        ? "hover:bg-white/10 text-white/85"
                        : "hover:bg-black/[0.05] text-[#2B231D]"
                    }`}
                  >
                    <Home className="w-4 h-4" />
                    <span>Home</span>
                  </Link>
                  <Link
                    to="/pricing"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                      isPricingActive
                        ? "bg-[#FF9F43] text-white"
                        : isDark
                        ? "hover:bg-white/10 text-white/85"
                        : "hover:bg-black/[0.05] text-[#2B231D]"
                    }`}
                  >
                    <Crown className="w-4 h-4" />
                    <span>Pricing</span>
                  </Link>
                </div>

                {/* Mobile Search Field */}
                <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                  <div
                    className={`flex items-center gap-2 w-full px-3.5 py-2 rounded-full border transition-all ${
                      isDark ? "bg-white/[0.06] border-white/10" : "bg-[#F7F2E8] border-[#EADFCF]"
                    }`}
                  >
                    <Search className={`w-4 h-4 shrink-0 ${isDark ? "text-white/45" : "text-[#8C8074]"}`} />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search recipes..."
                      className={`w-full bg-transparent text-xs font-normal outline-none ${
                        isDark ? "text-white placeholder:text-white/40" : "text-[#2B231D] placeholder:text-[#8C8074]"
                      }`}
                    />
                  </div>
                </form>

                {/* Slogan with Robot Thumbnail inside mobile menu */}
                <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-orange-500/10 border border-orange-500/20">
                  <div className="font-['Caveat',cursive] leading-tight">
                    <span className={`text-base font-bold block ${isDark ? "text-amber-100" : "text-[#534436]"}`}>
                      Good Food ♡
                    </span>
                    <span className="text-base font-bold text-[#FF7A00]">
                      A Brighter You
                    </span>
                  </div>
                  <img
                    src="/clipart/navbar/chef_spoon.png"
                    alt="Robot Chef"
                    className="w-10 h-10 object-contain drop-shadow-sm select-none"
                  />
                </div>

                <div className={`h-px transition-colors ${isDark ? "bg-white/10" : "bg-[#EAE0D2]"}`} />

                {/* Auth Action Buttons */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openLogin();
                    }}
                    className={`w-full py-2.5 rounded-full text-xs font-bold transition-all border cursor-pointer ${
                      isDark
                        ? "bg-white/[0.08] hover:bg-white/[0.14] text-white border-white/20"
                        : "bg-white hover:bg-white/90 text-[#2B231D] border-[#E8DCCF] shadow-xs"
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
                    className="w-full py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#FF7A00] to-[#FF931E] shadow-sm cursor-pointer"
                  >
                    Sign Up
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
