import { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Home,
  Crown,
  Menu,
  X,
  Bell,
  ChevronDown,
  Sparkles,
  Settings,
  Heart,
  Calendar,
  LogOut,
  LayoutDashboard,
  Layers,
  Info,
  Mail,
  Search,
  CheckCheck,
  Check,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useAuthModal } from "../../context/AuthModalContext";
import { useAuth } from "../../context/AuthContext";
import ThemeToggle from "./ThemeToggle";
import { getUserAvatar } from "../../utils/avatar";

/**
 * Unified CookVerse Navbar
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

  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem("cookverse_notifications_state");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((item) => ({
            ...item,
            icon: item.id === "1" ? Sparkles : Calendar,
          }));
        }
      }
    } catch {
      // Ignore storage read errors
    }
    return [
      {
        id: "1",
        title: "New AI Recipe Suggested",
        desc: "Creamy Tomato Basil Pasta matches your dietary preferences.",
        time: "10m ago",
        icon: Sparkles,
        color: "text-[#FF922E] bg-[#FF922E]/15",
        link: "/recipes",
        unread: true,
      },
      {
        id: "2",
        title: "Weekly Meal Plan Ready",
        desc: "Your healthy high-protein meal schedule has been organized.",
        time: "2h ago",
        icon: Calendar,
        color: "text-[#32D583] bg-[#32D583]/15",
        link: "/meal-planner",
        unread: true,
      },
    ];
  });

  const saveNotifications = (newList) => {
    setNotifications(newList);
    try {
      const serializable = newList.map(({ icon, ...rest }) => rest);
      localStorage.setItem("cookverse_notifications_state", JSON.stringify(serializable));
    } catch {
      // Ignore storage write errors
    }
  };

  const unreadCount = notifications.filter((n) => n.unread).length;

  const handleMarkAllRead = (e) => {
    e?.stopPropagation?.();
    const updated = notifications.map((n) => ({ ...n, unread: false }));
    saveNotifications(updated);
    toast.success("All notifications marked as read");
  };

  const handleNotificationClick = (n) => {
    if (n.unread) {
      const updated = notifications.map((item) =>
        item.id === n.id ? { ...item, unread: false } : item
      );
      saveNotifications(updated);
    }
    setNotificationOpen(false);
    if (n.link) {
      navigate(n.link);
    }
  };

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

  // Active Section Spy for Landing Page Scrollspy
  const [activeSection, setActiveSection] = useState(() => {
    if (typeof window !== "undefined" && window.location.hash) {
      const hashId = window.location.hash.replace("#", "");
      if (["features", "recipes", "how-it-works"].includes(hashId)) {
        return hashId;
      }
    }
    return "home";
  });

  useEffect(() => {
    if (location.pathname !== "/") {
      return;
    }

    const handleScroll = () => {
      // Prioritize top home section when near top
      if (window.scrollY < 200) {
        setActiveSection("home");
        return;
      }

      // Check sections from bottom to top
      const scrollPosition = window.scrollY + 220;
      const sections = ["recipes", "features", "how-it-works"];

      let current = "home";
      for (const sectionId of sections) {
        const element = document.getElementById(sectionId);
        if (element) {
          const top = element.getBoundingClientRect().top + window.scrollY;
          const bottom = top + element.offsetHeight;
          if (scrollPosition >= top && window.scrollY <= bottom) {
            current = sectionId;
            break;
          }
        }
      }
      setActiveSection(current);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [location.pathname]);

  // Active state indicators (Clean exclusivity - prevents multiple items highlighting at once)
  const isLanding = location.pathname === "/";
  const isHomeActive = isLanding && activeSection === "home";
  const isHowItWorksActive = isLanding && activeSection === "how-it-works";
  const isFeaturesActive =
    location.pathname === "/features" || (isLanding && activeSection === "features");
  const isRecipesActive =
    location.pathname === "/recipes" || (isLanding && activeSection === "recipes");
  const isPricingActive = location.pathname === "/pricing";
  const isAboutActive = location.pathname === "/about";
  const isContactActive = location.pathname === "/contact";
  const isDashboardActive = location.pathname === "/dashboard";

  const publicNavLinks = [
    { name: "Home", path: "/", isActive: isHomeActive, icon: Home },
    { name: "Features", path: "/#features", isActive: isFeaturesActive, icon: Layers },
    { name: "Recipes", path: "/#recipes", isActive: isRecipesActive, icon: Sparkles },
    { name: "How It Works", path: "/#how-it-works", isActive: isHowItWorksActive, icon: Heart },
    { name: "Pricing", path: "/pricing", isActive: isPricingActive, icon: Crown },
    { name: "About", path: "/about", isActive: isAboutActive, icon: Info },
    { name: "Contact", path: "/contact", isActive: isContactActive, icon: Mail },
  ];

  const handleNavClick = (e, item) => {
    // 1. Hash anchor links (e.g. "/#features", "/#recipes", "/#how-it-works")
    if (item.path.startsWith("/#")) {
      const targetId = item.path.replace("/#", "");
      if (location.pathname === "/") {
        e.preventDefault();
        const element = document.getElementById(targetId);
        if (element) {
          const navbarOffset = 96;
          const elementPosition = element.getBoundingClientRect().top + window.scrollY;
          window.scrollTo({
            top: Math.max(0, elementPosition - navbarOffset),
            behavior: "smooth",
          });
          window.history.pushState(null, "", item.path);
          setActiveSection(targetId);
        }
      } else {
        navigate(item.path);
      }
      setMobileMenuOpen(false);
      return;
    }

    // 2. Home link ("/")
    if (item.path === "/") {
      if (location.pathname === "/") {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
        if (window.location.hash) {
          window.history.pushState(null, "", "/");
        }
        setActiveSection("home");
      } else {
        navigate("/");
      }
      setMobileMenuOpen(false);
      return;
    }

    // 3. Normal page links (/pricing, /about, /contact)
    setMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    setProfileDropdownOpen(false);
    setMobileMenuOpen(false);
    await logout();
    toast.success("Signed out successfully.");
    navigate("/");
  };

  const displayName = user?.name || "Chef";
  const displayAvatar = getUserAvatar(user?.avatarUrl || user?.avatar, isDark);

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
          className="absolute left-[135px] sm:left-[175px] lg:left-[190px] -top-2.5 sm:-top-4 w-5 sm:w-8 h-auto pointer-events-none z-20 select-none drop-shadow-sm transition-transform duration-300 hover:rotate-6"
        />

        {/* Seasoned Tomato Slice on top-right of the navbar */}
        <img
          src="/clipart/navbar/tomato_slice.png"
          alt=""
          aria-hidden="true"
          className="absolute -right-1 sm:-right-3 -top-2.5 sm:-top-4 w-9 sm:w-14 h-auto pointer-events-none z-20 select-none drop-shadow-md transition-transform duration-300 hover:scale-105"
        />

        {/* ── 3. FLOATING PILL NAVBAR SURFACE ── */}
        <div
          className={`pointer-events-auto relative w-full h-[64px] sm:h-[78px] rounded-full px-3.5 sm:px-6 lg:px-7 flex items-center justify-between transition-all duration-300 backdrop-blur-xl ${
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

          {/* ════════════ LEFT: CookVerse Logo (ALWAYS navigates to "/") ════════════ */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              to="/"
              onClick={(e) => {
                if (location.pathname === "/") {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: "smooth" });
                  if (window.location.hash) {
                    window.history.pushState(null, "", "/");
                  }
                  setActiveSection("home");
                }
              }}
              className="relative h-[36px] sm:h-[44px] w-[130px] sm:w-[178px] flex items-center group cursor-pointer"
              title="CookVerse Home"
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

          {/* ════════════ CENTER: Public Navigation Links (Home, Features, Pricing, About, Contact) ════════════ */}
          <nav
            aria-label="Public navigation"
            className="hidden md:flex items-center gap-1 lg:gap-1.5 xl:gap-2 shrink-0"
          >
            {publicNavLinks.map((item) => (
              <Link
                key={item.name}
                to={item.path}
                onClick={(e) => handleNavClick(e, item)}
                className={`px-3 py-1.5 lg:px-3.5 lg:py-2 rounded-full text-xs lg:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  item.isActive
                    ? isDark
                      ? "bg-[#FF9F43]/20 text-[#FF9F43] border border-[#FF9F43]/35 shadow-[0_0_15px_rgba(255,159,67,0.2)]"
                      : "bg-[#FEE8D8] text-[#E65100] border border-[#FCD2B6] shadow-sm font-bold"
                    : isDark
                    ? "text-white/75 hover:text-white hover:bg-white/[0.06] border border-transparent"
                    : "text-[#5C534A] hover:text-[#111827] hover:bg-black/[0.03] border border-transparent"
                }`}
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {/* ════════════ RIGHT SECTION: Dynamically switched based on auth ════════════ */}
          {isAuthenticated ? (
            /* ── Logged In Right Controls: Dashboard + ThemeToggle + Notifications + Profile ── */
            <div className="flex items-center gap-2 sm:gap-2.5 lg:gap-3 shrink-0">
              {/* Dashboard Link (Desktop / Tablet) */}
              <Link
                to="/dashboard"
                className={`hidden md:inline-flex items-center gap-1.5 px-3.5 py-1.5 lg:px-4 lg:py-2 rounded-full text-xs lg:text-sm font-bold transition-all duration-200 cursor-pointer border ${
                  isDashboardActive
                    ? isDark
                      ? "bg-[#FF9F43]/25 text-[#FF9F43] border-[#FF9F43]/50 shadow-[0_0_18px_rgba(255,159,67,0.3)]"
                      : "bg-[#FEE8D8] text-[#E65100] border-[#FCD2B6] shadow-sm"
                    : isDark
                    ? "bg-white/[0.08] hover:bg-white/[0.14] text-white border-white/15 hover:border-[#FF9F43]/40"
                    : "bg-white/85 hover:bg-white text-[#2B231D] border-[#E8DCCF] shadow-xs hover:border-[#FF7A00]/40"
                }`}
                title="Go to Your CookVerse Dashboard"
              >
                <LayoutDashboard className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FF9F43]" />
                <span>Dashboard</span>
              </Link>

              {/* Theme Toggle */}
              <div className="hidden sm:block">
                <ThemeToggle />
              </div>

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
                  aria-label="View notifications"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#FF922E] text-[10px] font-bold text-black flex items-center justify-center ring-2 ring-[#100C08] animate-in zoom-in duration-150">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* Notifications Popover */}
                <AnimatePresence>
                  {notificationOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.18 }}
                      className={`absolute right-0 top-full mt-3 w-80 rounded-2xl p-3.5 shadow-2xl z-50 border ${
                        isDark
                          ? "bg-[#181C26] border-white/15 text-white shadow-[0_16px_40px_rgba(0,0,0,0.6)]"
                          : "bg-white border-slate-200 text-slate-800 shadow-[0_16px_40px_rgba(40,25,10,0.12)]"
                      }`}
                    >
                      <div className="flex items-center justify-between pb-2.5 border-b border-black/[0.06] dark:border-white/10 mb-2.5">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#FF9F43]">
                          Notifications ({unreadCount > 0 ? unreadCount : notifications.length})
                        </span>
                        {unreadCount > 0 ? (
                          <button
                            type="button"
                            onClick={handleMarkAllRead}
                            className="text-[11px] font-medium text-[#FF9F43] hover:underline cursor-pointer flex items-center gap-1"
                          >
                            <CheckCheck className="w-3.5 h-3.5" />
                            <span>Mark all read</span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-stone-400 flex items-center gap-1">
                            <Check className="w-3 h-3 text-emerald-500" />
                            <span>All read</span>
                          </span>
                        )}
                      </div>
                      <div className="space-y-2 max-h-80 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="py-6 text-center text-xs text-stone-400">
                            No notifications
                          </div>
                        ) : (
                          notifications.map((n) => {
                            const Icon = n.icon || Bell;
                            return (
                              <div
                                key={n.id}
                                onClick={() => handleNotificationClick(n)}
                                className={`flex items-start gap-2.5 p-2.5 rounded-xl cursor-pointer transition-colors border ${
                                  n.unread
                                    ? isDark
                                      ? "bg-white/[0.08] hover:bg-white/[0.12] border-white/10 text-white"
                                      : "bg-orange-50/70 hover:bg-orange-100/60 border-orange-200 text-stone-900"
                                    : isDark
                                    ? "bg-white/[0.02] hover:bg-white/[0.05] border-transparent text-stone-400"
                                    : "bg-white hover:bg-stone-50 border-stone-100 text-stone-500"
                                }`}
                              >
                                <div className={`p-2 rounded-lg shrink-0 ${n.color}`}>
                                  <Icon className="w-4 h-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between gap-1">
                                    <p className="text-xs font-semibold leading-tight truncate">
                                      {n.title}
                                    </p>
                                    {n.unread && (
                                      <span className="w-2 h-2 rounded-full bg-[#FF9F43] shrink-0" />
                                    )}
                                  </div>
                                  <p className="text-[11px] opacity-75 mt-0.5 line-clamp-2">
                                    {n.desc}
                                  </p>
                                  <span className="text-[10px] opacity-50 mt-1 block">
                                    {n.time}
                                  </span>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* User Profile Capsule with Dropdown */}
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className={`flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full transition-all cursor-pointer border ${
                    isDark
                      ? "bg-white/[0.08] hover:bg-white/[0.14] border-white/10 text-white"
                      : "bg-white/85 hover:bg-white border-[#E8DCCF] text-[#2B231D] shadow-xs"
                  }`}
                  aria-label="User profile menu"
                >
                  <img
                    src={displayAvatar}
                    alt={displayName}
                    className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover ring-1 ring-[#FF9F43]/40"
                  />
                  <span className="hidden sm:inline-block text-xs sm:text-sm font-semibold max-w-[85px] sm:max-w-[110px] truncate">
                    {displayName}
                  </span>
                  {user?.isGuest && (
                    <span className="hidden sm:inline-flex px-1.5 py-0.5 text-[9px] font-extrabold uppercase rounded-full bg-[#FF9F43]/20 text-[#FF9F43] border border-[#FF9F43]/30">
                      Guest
                    </span>
                  )}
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
                          <p className="text-xs opacity-65 truncate">
                            {user?.isGuest ? "Account: Guest Mode" : (user?.email || "chef@cookverse.com")}
                          </p>
                          <span
                            className={`inline-block mt-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              user?.isGuest
                                ? "text-[#FF9F43] bg-[#FF9F43]/20 border border-[#FF9F43]/30"
                                : "text-emerald-500 bg-emerald-500/15"
                            }`}
                          >
                            {user?.isGuest ? "Guest Mode" : "Active Chef"}
                          </span>
                        </div>
                      </div>

                      {user?.isGuest ? (
                        /* ── Guest Specific Menu Actions (Requirement 8) ── */
                        <div className="space-y-1 text-xs font-medium">
                          <Link
                            to="/dashboard"
                            onClick={() => setProfileDropdownOpen(false)}
                            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl transition-colors ${
                              isDark ? "hover:bg-white/10" : "hover:bg-slate-100"
                            }`}
                          >
                            <LayoutDashboard className="w-4 h-4 text-[#FF9F43]" />
                            <span>Explore Demo Features</span>
                          </Link>

                          <button
                            type="button"
                            onClick={() => {
                              setProfileDropdownOpen(false);
                              openSignUp();
                            }}
                            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl font-bold text-[#FF9F43] transition-colors cursor-pointer ${
                              isDark ? "hover:bg-[#FF9F43]/15" : "hover:bg-orange-50"
                            }`}
                          >
                            <Sparkles className="w-4 h-4" />
                            <span>Create an Account</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setProfileDropdownOpen(false);
                              openLogin();
                            }}
                            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition-colors cursor-pointer ${
                              isDark ? "hover:bg-white/10 text-white/90" : "hover:bg-slate-100 text-slate-700"
                            }`}
                          >
                            <Settings className="w-4 h-4 text-stone-400" />
                            <span>Sign In</span>
                          </button>

                          <div className="h-px bg-white/10 my-1.5" />

                          <button
                            type="button"
                            onClick={handleLogout}
                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                          >
                            <LogOut className="w-4 h-4" />
                            <span>Exit Guest Mode</span>
                          </button>
                        </div>
                      ) : (
                        /* ── Registered User Menu Actions ── */
                        <div className="space-y-0.5 text-xs font-medium">
                          <Link
                            to="/dashboard"
                            onClick={() => setProfileDropdownOpen(false)}
                            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl transition-colors ${
                              isDark ? "hover:bg-white/10" : "hover:bg-slate-100"
                            }`}
                          >
                            <LayoutDashboard className="w-4 h-4 text-[#FF9F43]" />
                            Dashboard
                          </Link>

                          <Link
                            to="/settings"
                            onClick={() => setProfileDropdownOpen(false)}
                            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl transition-colors ${
                              isDark ? "hover:bg-white/10" : "hover:bg-slate-100"
                            }`}
                          >
                            <Settings className="w-4 h-4 text-[#FF9F43]" />
                            Profile & Settings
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

                          <div className="h-px bg-white/10 my-2" />

                          <button
                            type="button"
                            onClick={handleLogout}
                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                          >
                            <LogOut className="w-4 h-4" />
                            Sign Out of CookVerse
                          </button>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Mobile Menu Toggle Button */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle navigation menu"
                className={`md:hidden p-2 rounded-full border transition-colors cursor-pointer ${
                  isDark
                    ? "bg-white/[0.08] border-white/10 text-white hover:bg-white/[0.14]"
                    : "bg-[#F5EFE6] border-[#E8DCCF] text-[#2B231D] hover:bg-[#EDE5DA]"
                }`}
              >
                {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          ) : (
            /* ── Logged Out Right Controls: ThemeToggle + Sign In + Get Started ── */
            <div className="flex items-center gap-2 sm:gap-2.5 lg:gap-3 shrink-0">
              {/* Theme Toggle Button */}
              <div className="hidden sm:block">
                <ThemeToggle />
              </div>

              {/* Quick Search Shortcut */}
              <Link
                to="/#recipes"
                onClick={(e) => handleNavClick(e, { path: "/#recipes" })}
                className={`p-2 rounded-full border transition-all cursor-pointer ${
                  isDark
                    ? "bg-white/[0.06] border-white/10 text-white/80 hover:text-white hover:bg-white/[0.12] hover:border-white/20"
                    : "bg-white/80 border-[#E8DCCF] text-stone-700 hover:text-black hover:bg-white"
                }`}
                title="Search Recipes"
              >
                <Search className="w-4 h-4" />
              </Link>

              {/* Sign In Button */}
              <button
                type="button"
                onClick={openLogin}
                className={`px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer border whitespace-nowrap shadow-sm hover:shadow ${
                  isDark
                    ? "bg-white/[0.08] hover:bg-white/[0.14] text-white border-white/20 hover:border-white/30"
                    : "bg-white/85 hover:bg-white text-[#2B231D] border-[#E8DCCF] hover:border-[#D5C6B5]"
                }`}
              >
                Sign In
              </button>

              {/* Get Started Button */}
              <motion.button
                type="button"
                onClick={openSignUp}
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.97 }}
                className={`px-4 sm:px-6 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer whitespace-nowrap shadow-md hover:shadow-lg ${
                  isDark
                    ? "text-black bg-gradient-to-r from-[#FF9F43] to-[#FF8C1A] hover:from-[#FFB060] hover:to-[#FFA033] shadow-[0_4px_22px_rgba(255,159,67,0.35)]"
                    : "text-white bg-gradient-to-r from-[#FF7A00] to-[#FF931E] hover:from-[#FF6A00] hover:to-[#FF850F] shadow-[0_4px_18px_rgba(255,122,0,0.32)] border-t border-white/25"
                }`}
              >
                Get Started
              </motion.button>

              {/* Mobile Menu Toggle Button */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle navigation menu"
                className={`md:hidden p-2 rounded-full border transition-colors cursor-pointer ${
                  isDark
                    ? "bg-white/[0.08] border-white/10 text-white hover:bg-white/[0.14]"
                    : "bg-[#F5EFE6] border-[#E8DCCF] text-[#2B231D] hover:bg-[#EDE5DA]"
                }`}
              >
                {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── RESPONSIVE MOBILE DROPDOWN MENU ── */}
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
              <div className="flex flex-col gap-3">
                {/* User Overview Banner */}
                <div className="flex items-center justify-between p-3 rounded-2xl bg-gradient-to-r from-orange-500/10 to-transparent border border-orange-500/20">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={displayAvatar}
                      alt={displayName}
                      className="w-10 h-10 rounded-full object-cover ring-2 ring-[#FF9F43]"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-bold truncate">{displayName}</p>
                        {user?.isGuest && (
                          <span className="px-1.5 py-0.2 text-[9px] font-extrabold uppercase rounded-full bg-[#FF9F43]/20 text-[#FF9F43]">
                            Guest
                          </span>
                        )}
                      </div>
                      <p className="text-xs opacity-65 truncate">
                        {user?.isGuest ? "Account: Guest Mode" : (user?.email || "chef@cookverse.com")}
                      </p>
                    </div>
                  </div>
                  <ThemeToggle />
                </div>

                {/* Dashboard Button */}
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-xs font-bold transition-all ${
                    isDashboardActive
                      ? "bg-[#FF9F43] text-black shadow-md"
                      : isDark
                      ? "bg-white/[0.08] hover:bg-white/[0.14] text-white"
                      : "bg-[#F5EFE6] text-[#2B231D] hover:bg-[#EDE5DA]"
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4 text-[#FF9F43]" />
                  <span>Go to Dashboard</span>
                </Link>

                <div className={`h-px transition-colors ${isDark ? "bg-white/10" : "bg-[#EAE0D2]"}`} />

                {/* Public Links in Mobile */}
                <div className="grid grid-cols-2 gap-1.5">
                  {publicNavLinks.map((item) => (
                    <Link
                      key={item.name}
                      to={item.path}
                      onClick={(e) => handleNavClick(e, item)}
                      className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                        item.isActive
                          ? "bg-[#FF9F43] text-black font-bold"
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
                    Profile & Settings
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
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-400">
                    Menu Navigation
                  </span>
                  <ThemeToggle />
                </div>

                {/* Mobile Public Navigation Links */}
                <div className="flex flex-col gap-1.5">
                  {publicNavLinks.map((item) => (
                    <Link
                      key={item.name}
                      to={item.path}
                      onClick={(e) => handleNavClick(e, item)}
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                        item.isActive
                          ? "bg-[#FF9F43] text-black font-bold"
                          : isDark
                          ? "hover:bg-white/10 text-white/85"
                          : "hover:bg-black/[0.05] text-[#2B231D]"
                      }`}
                    >
                      <span>{item.name}</span>
                      {item.isActive && (
                        <span className="w-2 h-2 rounded-full bg-black/60" />
                      )}
                    </Link>
                  ))}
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
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openSignUp();
                    }}
                    className="w-full py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#FF7A00] to-[#FF931E] shadow-sm cursor-pointer"
                  >
                    Get Started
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
