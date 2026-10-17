import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import {
  Menu,
  Search,
  Bell,
  Sun,
  Moon,
  X,
  Sparkles,
  Flame,
  CheckCircle2,
  Calendar,
  ChefHat,
  Home,
  Settings,
  ChevronDown,
  Leaf,
  BarChart2,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { getUserAvatar } from "../../utils/avatar";
import ProfileMenu from "./ProfileMenu";

export default function DashboardUtilityBar({ onOpenMobileMenu, onFocusSearch }) {
  const { user } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [quickSearchOpen, setQuickSearchOpen] = useState(false);
  const [searchVal, setSearchVal] = useState("");

  const notifRef = useRef(null);
  const searchInputRef = useRef(null);

  // Close notifications on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
    }
    if (notificationsOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [notificationsOpen]);

  // Focus input when quick search opens
  useEffect(() => {
    if (quickSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [quickSearchOpen]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchVal.trim()) {
      navigate(`/recipes?q=${encodeURIComponent(searchVal.trim())}`);
      setQuickSearchOpen(false);
      setSearchVal("");
    }
  };

  const avatarSrc = getUserAvatar(user?.avatar, isDark);
  const userName = user?.name || "Chef";

  const notifications = [
    {
      id: "1",
      title: "New AI Recipe Suggested",
      desc: "Creamy Tomato Basil Pasta matches your dietary preferences.",
      time: "10m ago",
      icon: Sparkles,
      color: "text-[#FF922E] bg-[#FF922E]/15",
    },
    {
      id: "2",
      title: "Weekly Meal Plan Ready",
      desc: "Your healthy high-protein meal schedule has been organized.",
      time: "2h ago",
      icon: Calendar,
      color: "text-[#32D583] bg-[#32D583]/15",
    },
  ];

  return (
    <header
      className={`w-full h-12 md:h-14 px-4 sm:px-6 lg:px-8 flex items-center justify-between z-20 transition-colors select-none ${
        isDark ? "text-[#FFF8EF]" : "text-stone-800"
      }`}
      aria-label="Dashboard utility header"
    >
      {/* ── Left Area: Mobile Menu Trigger + Breadcrumb ── */}
      <div className="flex items-center gap-3">
        {/* Mobile Hamburger Menu (visible on mobile only) */}
        <button
          onClick={onOpenMobileMenu}
          className="md:hidden p-2 rounded-xl text-stone-400 hover:text-white hover:bg-white/5 transition-colors"
          aria-label="Open mobile navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Current Context / Breadcrumb */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {location.pathname === "/cookbook" || location.pathname === "/my-recipes" ? (
            <>
              <Link
                to="/dashboard"
                className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold tracking-wide text-stone-400 hover:text-[#FF922E] transition-colors"
              >
                <Home className="w-4 h-4 text-[#FF922E]" />
                <span>Dashboard</span>
              </Link>
              <span className="text-stone-600">|</span>
              <h1
                className={`text-sm sm:text-base font-bold ${
                  isDark ? "text-[#FFF8EF]" : "text-stone-900"
                }`}
              >
                My Recipes
              </h1>
            </>
          ) : location.pathname === "/ingredient-scanner" ? (
            <>
              <Link
                to="/dashboard"
                className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold tracking-wide text-stone-400 hover:text-[#FF922E] transition-colors"
              >
                <Home className="w-4 h-4 text-[#FF922E]" />
                <span>Dashboard</span>
              </Link>
              <span className="text-stone-600">|</span>
              <h1
                className={`text-sm sm:text-base font-bold ${
                  isDark ? "text-[#FFF8EF]" : "text-stone-900"
                }`}
              >
                Ingredient Scanner
              </h1>
            </>
          ) : location.pathname === "/meal-planner" ? (
            <>
              <Link
                to="/dashboard"
                className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold tracking-wide text-stone-400 hover:text-[#FF922E] transition-colors"
              >
                <Home className="w-4 h-4 text-[#FF922E]" />
                <span>Dashboard</span>
              </Link>
              <span className="text-stone-600">|</span>
              <h1
                className={`text-sm sm:text-base font-bold ${
                  isDark ? "text-[#FFF8EF]" : "text-stone-900"
                }`}
              >
                Meal Planner
              </h1>
            </>
          ) : location.pathname === "/recipes" ? (
            <>
              <Link
                to="/dashboard"
                className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold tracking-wide text-stone-400 hover:text-[#FF922E] transition-colors"
              >
                <Home className="w-4 h-4 text-[#FF922E]" />
                <span>Dashboard</span>
              </Link>
              <span className="text-stone-600">|</span>
              <h1
                className={`text-sm sm:text-base font-bold ${
                  isDark ? "text-[#FFF8EF]" : "text-stone-900"
                }`}
              >
                AI Recipes
              </h1>
            </>
          ) : location.pathname === "/settings" ? (
            <>
              <Link
                to="/dashboard"
                className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold tracking-wide text-stone-400 hover:text-[#FF922E] transition-colors"
              >
                <Settings className="w-4 h-4 text-[#FF922E]" />
                <span>Dashboard</span>
              </Link>
              <span className="text-stone-600">/</span>
              <h1
                className={`text-sm sm:text-base font-bold ${
                  isDark ? "text-[#FFF8EF]" : "text-stone-900"
                }`}
              >
                Settings
              </h1>
            </>
          ) : location.pathname === "/nutrition" ? (
            <>
              <Link
                to="/dashboard"
                className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold tracking-wide text-stone-400 hover:text-[#FF922E] transition-colors"
              >
                <Home className="w-4 h-4 text-[#FF922E]" />
                <span>Dashboard</span>
              </Link>
              <span className="text-stone-600">|</span>
              <h1
                className={`text-sm sm:text-base font-bold ${
                  isDark ? "text-[#FFF8EF]" : "text-stone-900"
                }`}
              >
                Nutrition Insights
              </h1>
            </>
          ) : location.pathname === "/diet-planner" ? (
            <>
              <Link
                to="/dashboard"
                className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold tracking-wide text-stone-400 hover:text-[#FF922E] transition-colors"
              >
                <Home className="w-4 h-4 text-[#FF922E]" />
                <span>Dashboard</span>
              </Link>
              <span className="text-stone-600">|</span>
              <h1
                className={`text-sm sm:text-base font-bold ${
                  isDark ? "text-[#FFF8EF]" : "text-stone-900"
                }`}
              >
                AI Diet Planner
              </h1>
            </>
          ) : (
            <>
              <span className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold tracking-wide text-stone-400">
                <Flame className="w-4 h-4 text-[#FF922E]" />
                <span>CookVerse</span>
                <span className="text-stone-600">/</span>
              </span>
              <h1
                className={`text-sm sm:text-base font-bold ${
                  isDark ? "text-[#FFF8EF]" : "text-stone-900"
                }`}
              >
                Dashboard
              </h1>
            </>
          )}

          <span className="text-stone-600 hidden sm:inline">|</span>

          {/* Subtle "Visit Home" link */}
          <Link
            to="/"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-all duration-200 border cursor-pointer ${
              isDark
                ? "bg-white/[0.04] hover:bg-white/[0.1] text-stone-300 hover:text-[#FF922E] border-white/10 hover:border-[#FF922E]/30"
                : "bg-white hover:bg-stone-50 text-stone-600 hover:text-[#E65100] border-stone-200 shadow-2xs hover:border-orange-300"
            }`}
            title="Return to CookVerse public homepage"
          >
            <Home className="w-3.5 h-3.5 text-[#FF922E]" />
            <span>Visit Home</span>
          </Link>
        </div>
      </div>

      {/* ── Right Area: Compact Controls ── */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Desktop Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className={`hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full border transition-all text-xs w-60 lg:w-72 ${
            isDark
              ? "bg-[#181410] border-white/10 text-[#FFF8EF] focus-within:border-[#FF922E]/50 focus-within:shadow-[0_0_15px_rgba(255,146,46,0.15)]"
              : "bg-white border-stone-200 text-stone-900 focus-within:border-[#C96A20]/50 shadow-2xs"
          }`}
        >
          <Search className="w-3.5 h-3.5 text-stone-400 shrink-0" />
          <input
            type="text"
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            placeholder="Search recipes, ingredients..."
            className="bg-transparent border-none outline-none text-xs w-full placeholder-stone-500 text-inherit"
          />
          <kbd className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-white/10 text-stone-400 shrink-0">
            ⌘ K
          </kbd>
        </form>

        {/* Mobile Search Button */}
        <div className="md:hidden relative">
          {quickSearchOpen ? (
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1C1611] border border-[#FF922E]/40 shadow-lg text-xs"
            >
              <Search className="w-3.5 h-3.5 text-[#FF922E]" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                placeholder="Search..."
                className="bg-transparent border-none outline-none text-[#FFF8EF] placeholder-stone-500 w-32 text-xs"
              />
              <button
                type="button"
                onClick={() => setQuickSearchOpen(false)}
                className="text-stone-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </form>
          ) : (
            <button
              onClick={() => setQuickSearchOpen(true)}
              className={`p-2 rounded-xl transition-all duration-200 border cursor-pointer ${
                isDark
                  ? "bg-[#1C1611]/80 hover:bg-[#251D16] border-white/10 text-stone-300 hover:text-white"
                  : "bg-white hover:bg-stone-50 border-stone-200 text-stone-700"
              }`}
              title="Search recipes"
              aria-label="Search recipes"
            >
              <Search className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Notifications Icon with Unread Badge */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className={`relative p-2 rounded-xl transition-all duration-200 border cursor-pointer ${
              isDark
                ? "bg-[#1C1611]/80 hover:bg-[#251D16] border-white/10 text-stone-300 hover:text-white"
                : "bg-white hover:bg-stone-50 border-stone-200 text-stone-700"
            }`}
            title="Notifications"
            aria-label="View notifications"
            aria-expanded={notificationsOpen}
          >
            <Bell className="w-4 h-4" />
            {/* Unread number badge */}
            <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#FF922E] text-[10px] font-bold text-black flex items-center justify-center ring-2 ring-[#100C08]">
              1
            </span>
          </button>

          {/* Notifications Dropdown Modal */}
          {notificationsOpen && (
            <div
              className={`absolute right-0 top-full mt-2 w-80 rounded-2xl border p-3 z-50 shadow-2xl animate-in fade-in-0 duration-150 ${
                isDark
                  ? "bg-[#1E1712] border-white/10 text-[#FFF8EF] shadow-[0_16px_40px_rgba(0,0,0,0.6)]"
                  : "bg-white border-stone-200 text-slate-800 shadow-[0_16px_40px_rgba(40,25,10,0.12)]"
              }`}
            >
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10">
                <span className="text-xs font-bold uppercase tracking-wider text-[#FF922E]">
                  Notifications (2)
                </span>
                <span className="text-[11px] text-stone-400">Mark all read</span>
              </div>

              <div className="space-y-2">
                {notifications.map((n) => {
                  const Icon = n.icon;
                  return (
                    <div
                      key={n.id}
                      className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 transition-colors cursor-pointer flex gap-3 items-start"
                    >
                      <div className={`p-2 rounded-lg shrink-0 ${n.color}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold leading-tight truncate">
                          {n.title}
                        </p>
                        <p className="text-[11px] text-stone-400 line-clamp-2 mt-0.5">
                          {n.desc}
                        </p>
                        <span className="text-[10px] text-stone-500 mt-1 block">
                          {n.time}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Theme Toggle Button */}
        <button
          id="dashboard-theme-toggle-btn"
          onClick={toggleTheme}
          className={`p-2 rounded-xl transition-all duration-200 border cursor-pointer ${
            isDark
              ? "bg-[#1C1611]/80 hover:bg-[#251D16] border-white/10 text-[#FFB347] hover:text-white"
              : "bg-white hover:bg-stone-50 border-stone-200 text-amber-600"
          }`}
          title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
          aria-label="Toggle visual theme"
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* User Profile Avatar with Dropdown */}
        <div className="relative">
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className={`flex items-center gap-2 p-1 pl-1.5 pr-2.5 rounded-full border transition-all cursor-pointer select-none ${
              isDark
                ? "border-white/10 bg-[#1C1611]/80 hover:bg-[#251D16]"
                : "border-stone-200 bg-white hover:bg-stone-50 shadow-sm"
            }`}
            aria-label="User menu"
            aria-expanded={profileOpen}
          >
            <div className="relative">
              <img
                src={avatarSrc}
                alt={userName}
                className="w-7 h-7 rounded-full object-cover ring-1 ring-[#FF922E]/50"
              />
              <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-[#32D583] ring-1 ring-[#100C08]" />
            </div>
            <span
              className={`hidden sm:inline text-xs font-bold max-w-[100px] truncate ${
                isDark ? "text-[#FFF8EF]" : "text-stone-900"
              }`}
            >
              {userName}
            </span>
          </button>

          <ProfileMenu
            isOpen={profileOpen}
            onClose={() => setProfileOpen(false)}
          />
        </div>
      </div>
    </header>
  );
}
