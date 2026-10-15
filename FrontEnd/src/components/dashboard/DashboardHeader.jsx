import React, { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Bell,
  ChevronDown,
  User,
  Heart,
  Calendar,
  Settings,
  LogOut,
  Sparkles,
  CheckCircle2,
  Menu,
  X,
  ChefHat,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import ThemeToggle from "../layout/ThemeToggle";
import { getUserAvatar } from "../../utils/avatar";

export default function DashboardHeader() {
  const { isDark } = useTheme();
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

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

  const navLinks = [
    { name: "Home", path: "/dashboard" },
    { name: "Recipes", path: "/recipes" },
    { name: "Meal Planner", path: "/meal-planner" },
    { name: "Ingredients", path: "/ingredient-scanner" },
    { name: "Nutrition", path: "/nutrition" },
    { name: "Pricing", path: "/pricing" },
  ];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/recipes?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const displayName = user?.name || "Anshuman";
  const displayAvatar = getUserAvatar(user?.avatarUrl, isDark);

  return (
    <header className="sticky top-0 z-40 w-full flex justify-center px-4 sm:px-6 lg:px-8 pt-4 pb-3">
      {/* Floating Pill Glassmorphic Container */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className={`w-full max-w-[1400px] h-[72px] sm:h-[76px] rounded-full px-4 sm:px-7 flex items-center justify-between transition-all duration-300 backdrop-blur-xl ${
          isDark
            ? "bg-[#181C26]/85 border border-white/[0.12] shadow-[0_16px_45px_rgba(0,0,0,0.65)]"
            : "bg-white/85 border border-[#EAE4D8] shadow-[0_12px_40px_rgba(40,30,20,0.06)]"
        }`}
      >
        {/* --- LEFT: CookVerse Logo + Tagline --- */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <Link to="/dashboard" className="flex items-center gap-3 group">
            <div className="relative h-[38px] sm:h-[42px] w-[150px] sm:w-[170px] flex items-center">
              <img
                src="/logo/logo_Dark.png"
                alt="CookVerse"
                className={`absolute left-0 top-1/2 -translate-y-1/2 h-[36px] sm:h-[40px] w-auto max-w-full object-contain transition-opacity duration-300 ${
                  isDark ? "opacity-100" : "opacity-0"
                }`}
              />
              <img
                src="/logo/logo_Light.png"
                alt="CookVerse"
                className={`absolute left-0 top-1/2 -translate-y-1/2 h-[36px] sm:h-[40px] w-auto max-w-full object-contain transition-opacity duration-300 ${
                  isDark ? "opacity-0" : "opacity-100"
                }`}
              />
            </div>
          </Link>

          {/* Vertical Divider */}
          <div
            className={`hidden xl:block h-6 w-px ${
              isDark ? "bg-white/10" : "bg-black/10"
            }`}
          />
        </div>

        {/* --- CENTER: Nav Links --- */}
        <nav className="hidden lg:flex items-center gap-1.5 xl:gap-2">
          {navLinks.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`relative px-4 py-2 rounded-full text-[13.5px] xl:text-[14.5px] font-medium transition-all duration-200 flex items-center justify-center ${
                  isActive
                    ? isDark
                      ? "text-[#FF9F43] font-semibold bg-white/[0.08] shadow-[0_0_20px_rgba(255,159,67,0.15)]"
                      : "text-[#F59E42] font-bold bg-[#F59E42]/10"
                    : isDark
                    ? "text-white/75 hover:text-white hover:bg-white/[0.05]"
                    : "text-[#4B5563] hover:text-[#111827] hover:bg-black/[0.04]"
                }`}
              >
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* --- RIGHT: Search + Notification + ThemeToggle + Profile Capsule --- */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Search Box */}
          <form
            onSubmit={handleSearchSubmit}
            className={`hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full border transition-all duration-200 ${
              searchFocused
                ? isDark
                  ? "border-[#FF9F43]/70 shadow-[0_0_15px_rgba(255,159,67,0.25)] bg-black/50 w-[190px]"
                  : "border-[#F59E42]/70 shadow-[0_0_12px_rgba(245,158,66,0.15)] bg-white w-[190px]"
                : isDark
                ? "bg-white/[0.06] border-white/10 hover:border-white/20 w-[160px]"
                : "bg-[#F5F2EA]/90 border-[#E8E2D5] hover:border-[#D8D0C0] w-[160px]"
            }`}
          >
            <Search
              className={`w-3.5 h-3.5 shrink-0 ${
                isDark ? "text-white/40" : "text-[#6B7280]"
              }`}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              placeholder="Search recipes..."
              className={`w-full bg-transparent text-xs font-normal outline-none ${
                isDark
                  ? "text-white placeholder:text-white/40"
                  : "text-[#111827] placeholder:text-[#6B7280]"
              }`}
            />
          </form>

          {/* Notification Bell */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotificationOpen(!notificationOpen)}
              className={`relative p-2 rounded-full transition-colors cursor-pointer ${
                isDark
                  ? "bg-white/[0.06] hover:bg-white/[0.12] text-white/80"
                  : "bg-black/[0.05] hover:bg-black/[0.09] text-[#4B5563]"
              }`}
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {/* Notification Badge */}
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 ring-2 ring-[#181C26]" />
            </button>

            {/* Notification Dropdown */}
            <AnimatePresence>
              {notificationOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.18 }}
                  className={`absolute right-0 mt-3 w-80 rounded-2xl p-4 shadow-2xl z-50 border ${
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
                        <p className="text-xs font-medium">Welcome to your new CookVerse Dashboard!</p>
                        <p className="text-[11px] opacity-70 mt-0.5">Explore 8 AI cooking modules tailor-made for you.</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Theme Toggle Button */}
          <ThemeToggle />

          {/* User Profile Capsule Button */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              className={`flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full transition-all cursor-pointer border ${
                isDark
                  ? "bg-white/[0.08] hover:bg-white/[0.14] border-white/10 text-white"
                  : "bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-900"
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
                  className={`absolute right-0 mt-3 w-64 rounded-2xl p-3 shadow-2xl z-50 border ${
                    isDark
                      ? "bg-[#141822] border-white/15 text-white"
                      : "bg-white border-slate-200 text-slate-800"
                  }`}
                >
                  {/* User Profile Header */}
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

                  {/* Sign Out Button */}
                  <button
                    type="button"
                    onClick={() => {
                      setProfileDropdownOpen(false);
                      handleLogout();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out of CookVerse
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`lg:hidden p-2 rounded-full cursor-pointer ${
              isDark ? "bg-white/10 text-white" : "bg-slate-100 text-slate-800"
            }`}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </motion.div>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`lg:hidden fixed top-24 left-4 right-4 rounded-3xl p-5 shadow-2xl z-50 border ${
              isDark
                ? "bg-[#141822]/95 backdrop-blur-2xl border-white/15 text-white"
                : "bg-white/95 backdrop-blur-2xl border-slate-200 text-slate-800"
            }`}
          >
            <div className="flex flex-col gap-2">
              {navLinks.map((item) => (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    location.pathname === item.path
                      ? "bg-[#FF9F43] text-white"
                      : isDark
                      ? "hover:bg-white/10 text-white/80"
                      : "hover:bg-slate-100 text-slate-700"
                  }`}
                >
                  {item.name}
                </Link>
              ))}
              <div className="h-px bg-white/10 my-1" />
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-500/10"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
