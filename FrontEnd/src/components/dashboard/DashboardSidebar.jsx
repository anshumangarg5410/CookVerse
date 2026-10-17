import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ChefHat,
  Home,
  Sparkles,
  CookingPot,
  Calendar,
  ScanLine,
  Leaf,
  BarChart2,
  Heart,
  ShoppingCart,
  Settings,
  X,
  ChevronRight,
  Crown,
  ArrowRight,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { getUserAvatar } from "../../utils/avatar";
import ProfileMenu from "./ProfileMenu";

export default function DashboardSidebar({ mobileOpen = false, onCloseMobile }) {
  const location = useLocation();
  const { user } = useAuth();
  const { isDark } = useTheme();

  const [isHovered, setIsHovered] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [activeTooltip, setActiveTooltip] = useState(null);


  // Section A: Main Menu
  const mainMenu = [
    { id: "dashboard", name: "Dashboard", path: "/dashboard", icon: Home },
    { id: "ai-recipes", name: "AI Recipes", path: "/recipes", icon: Sparkles },
    { id: "my-recipes", name: "My Recipes", path: "/cookbook", icon: CookingPot },
    { id: "meal-planner", name: "Meal Planner", path: "/meal-planner", icon: Calendar },
    { id: "ingredient-scanner", name: "Ingredient Scanner", path: "/ingredient-scanner", icon: ScanLine },
    { id: "nutrition", name: "Nutrition Insights", path: "/nutrition", icon: Leaf },
    { id: "diet-planner", name: "AI Diet Planner", path: "/diet-planner", icon: BarChart2 },
  ];

  // Section B: My Collection
  const myCollection = [
    { id: "saved-recipes", name: "Saved Recipes", path: "/saved-recipes", icon: Heart },
    { id: "shopping-list", name: "Shopping List", path: "/shopping-list", icon: ShoppingCart },
  ];

  // Section C: Account
  const accountMenu = [
    { id: "settings", name: "Settings", path: "/settings", icon: Settings },
  ];

  const avatarSrc = getUserAvatar(user?.avatarUrl || user?.avatar, isDark);
  const userName = user?.name || "Chef Anshuman";
  const userPlan = user?.plan || "Free Plan";

  // Check if a nav item is currently active
  const isItemActive = (path) => {
    if (path === "/dashboard") {
      return location.pathname === "/dashboard";
    }
    return location.pathname === path;
  };

  // Nav Button Renderer
  const renderNavButton = (item, isExpanded) => {
    const Icon = item.icon;
    const active = isItemActive(item.path);

    return (
      <div
        key={item.id}
        className="relative w-full my-1"
        onMouseEnter={() => {
          if (!isExpanded) setActiveTooltip(item.name);
        }}
        onMouseLeave={() => {
          if (!isExpanded) setActiveTooltip(null);
        }}
      >
        <Link
          to={item.path}
          onClick={onCloseMobile}
          aria-label={item.name}
          className={`relative group w-full h-11 rounded-2xl flex items-center transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-[#FF922E] ${
            isExpanded ? "px-3.5 justify-start gap-3.5" : "justify-center"
          } ${
            active
              ? isDark
                ? "bg-[#FF922E]/18 text-[#FF922E] border border-[#FF922E]/40 shadow-[0_0_18px_rgba(255,146,46,0.22)]"
                : "bg-[#FEE8D8] text-[#E65100] border border-[#FCD2B6] shadow-xs font-bold"
              : isDark
              ? "text-stone-400 hover:text-[#FFF8EF] hover:bg-white/[0.06] border border-transparent"
              : "text-stone-600 hover:text-stone-900 hover:bg-black/[0.04] border border-transparent"
          }`}
        >
          {/* Active side indicator pip (left edge) */}
          {active && (
            <span
              className={`absolute top-1/2 -translate-y-1/2 w-1.5 h-6 bg-[#FF922E] rounded-r-full shadow-[0_0_8px_#FF922E] transition-all ${
                isExpanded ? "left-0" : "-left-1"
              }`}
            />
          )}

          {/* Nav Icon */}
          <Icon
            className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
              active
                ? "scale-105"
                : "group-hover:scale-110 text-stone-400 dark:text-stone-400 group-hover:text-stone-900 dark:group-hover:text-white"
            }`}
          />

          {/* Nav Label (Visible when expanded) */}
          {isExpanded && (
            <span
              className={`text-xs sm:text-[13px] font-semibold tracking-wide truncate transition-all duration-200 ${
                active
                  ? isDark
                    ? "text-[#FF922E] font-bold"
                    : "text-[#E65100] font-bold"
                  : isDark
                  ? "text-stone-300 group-hover:text-white"
                  : "text-stone-700 group-hover:text-stone-900"
              }`}
            >
              {item.name}
            </span>
          )}
        </Link>

        {/* Hover Tooltip (Shown only in collapsed desktop state) */}
        {!isExpanded && activeTooltip === item.name && (
          <div className="hidden md:block absolute left-full ml-3 px-3 py-1.5 rounded-xl bg-[#211811] text-[#FFF8EF] border border-white/10 text-xs font-semibold whitespace-nowrap shadow-xl z-50 pointer-events-none animate-in fade-in-0 duration-150">
            {item.name}
            <span className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-[#211811]" />
          </div>
        )}
      </div>
    );
  };

  // Shared Inner Sidebar Content
  const renderSidebarBody = (isExpanded) => (
    <div className="flex flex-col h-full justify-between select-none py-4 px-3 relative">
      {/* ── 1. TOP HEADER (Logo + Wordmark) ── */}
      <div className="flex flex-col shrink-0 mb-3">
        {isExpanded ? (
          /* Expanded Header: Logo + Full Brand + Tagline */
          <div className="flex items-center justify-between px-1">
            <Link
              to="/"
              onClick={onCloseMobile}
              className="flex items-center gap-3 group cursor-pointer"
              title="CookVerse Home"
            >
              <div className="relative w-11 h-11 rounded-2xl bg-[#FF922E]/10 border border-[#FF922E]/30 flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 group-hover:border-[#FF9F43]/60 shadow-[0_0_18px_rgba(255,146,46,0.2)]">
                <ChefHat className="w-6 h-6 text-[#FF922E] transition-transform duration-300 group-hover:-rotate-6" />
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#32D583] rounded-full ring-2 ring-[#0D0907]" />
              </div>
              <div className="min-w-0">
                <h2
                  className={`text-lg font-black tracking-tight leading-none ${
                    isDark ? "text-white" : "text-stone-900"
                  }`}
                >
                  Cook<span className="text-[#FF922E]">Verse</span>
                </h2>
                <p className="text-[9px] font-bold tracking-[0.2em] text-stone-400 mt-1 uppercase">
                  AI THAT COOKS SMILES
                </p>
              </div>
            </Link>

            {/* Mobile Close Button */}
            {mobileOpen && (
              <button
                type="button"
                onClick={onCloseMobile}
                className="p-1.5 rounded-xl text-stone-400 hover:text-white hover:bg-white/10 transition-colors"
                aria-label="Close sidebar"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        ) : (
          /* Collapsed Header: Chef Hat Logo + Online Badge */
          <div className="flex flex-col items-center">
            <Link
              to="/"
              onClick={onCloseMobile}
              className="group relative w-11 h-11 rounded-2xl bg-[#FF922E]/10 border border-[#FF922E]/30 flex items-center justify-center transition-all duration-300 hover:scale-105 hover:border-[#FF9F43]/60 shadow-[0_0_18px_rgba(255,146,46,0.2)]"
              aria-label="CookVerse Home"
              title="Return to CookVerse Home"
            >
              <ChefHat className="w-6 h-6 text-[#FF922E] transition-transform duration-300 group-hover:-rotate-6" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#32D583] rounded-full ring-2 ring-[#0D0907]" />
            </Link>
            <div className="w-1.5 h-1.5 rounded-full bg-[#FF922E]/40 mt-2.5" />
          </div>
        )}
      </div>

      {/* ── 2. SCROLLABLE NAVIGATION LIST ── */}
      <nav
        className={`flex-1 min-h-0 pr-0.5 space-y-4 my-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden ${
          isExpanded ? "overflow-y-auto overflow-x-hidden" : "overflow-visible"
        }`}
        aria-label="Dashboard navigation menu"
      >
        {/* SECTION A: Main Menu */}
        <div>
          {isExpanded && (
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-stone-500 mb-1.5 px-3">
              Main Menu
            </p>
          )}
          <div className="flex flex-col items-center w-full">
            {mainMenu.map((item) => renderNavButton(item, isExpanded))}
          </div>
        </div>

        {/* SECTION B: My Collection */}
        <div>
          {isExpanded ? (
            <div className="pt-2">
              <div
                className={`h-px w-full mb-3 ${
                  isDark ? "bg-white/10" : "bg-stone-200"
                }`}
              />
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-stone-500 mb-1.5 px-3">
                My Collection
              </p>
            </div>
          ) : (
            <div
              className={`w-8 h-px mx-auto my-2 ${
                isDark ? "bg-white/10" : "bg-stone-200"
              }`}
            />
          )}
          <div className="flex flex-col items-center w-full">
            {myCollection.map((item) => renderNavButton(item, isExpanded))}
          </div>
        </div>

        {/* SECTION C: Account */}
        <div>
          {isExpanded ? (
            <div className="pt-2">
              <div
                className={`h-px w-full mb-3 ${
                  isDark ? "bg-white/10" : "bg-stone-200"
                }`}
              />
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-stone-500 mb-1.5 px-3">
                Account
              </p>
            </div>
          ) : (
            <div
              className={`w-8 h-px mx-auto my-2 ${
                isDark ? "bg-white/10" : "bg-stone-200"
              }`}
            />
          )}
          <div className="flex flex-col items-center w-full">
            {accountMenu.map((item) => renderNavButton(item, isExpanded))}
          </div>
        </div>
      </nav>

      {/* ── 3. BOTTOM CARDS & PROFILE ── */}
      <div className="shrink-0 pt-2 flex flex-col gap-2">
        {/* Promotional Upgrade Card (Visible ONLY when expanded) */}
        {isExpanded && (
          <div
            className={`rounded-2xl p-3.5 border relative overflow-hidden transition-all duration-300 ${
              isDark
                ? "bg-gradient-to-br from-[#241911] via-[#1B130E] to-[#120D09] border-[#FF9F43]/30 shadow-[0_10px_25px_rgba(0,0,0,0.5)]"
                : "bg-gradient-to-br from-[#FFF5EA] via-[#FDF0DE] to-[#F8E6CE] border-[#FCD2B6] shadow-sm"
            }`}
          >
            {/* Ambient orange glow in corner */}
            <div className="absolute -top-6 -right-6 w-20 h-20 bg-[#FF9F43]/20 rounded-full blur-xl pointer-events-none" />

            <div className="flex items-center gap-3 relative z-10">
              <img
                src="/clipart/navbar/chef_with_leaves.png"
                alt="CookVerse Robot Chef"
                className="w-12 h-12 object-contain select-none drop-shadow-md shrink-0"
              />
              <div className="min-w-0">
                <p
                  className={`text-xs font-extrabold flex items-center gap-1 leading-snug ${
                    isDark ? "text-[#FFB067]" : "text-[#D95D00]"
                  }`}
                >
                  <Sparkles className="w-3 h-3 text-[#FF9F43]" /> Cook Smarter
                </p>
                <p
                  className={`text-[11px] font-bold leading-tight ${
                    isDark ? "text-[#FFB067]/90" : "text-[#D95D00]/90"
                  }`}
                >
                  Everyday
                </p>
              </div>
            </div>

            <Link
              to="/pricing"
              onClick={onCloseMobile}
              className={`mt-3 w-full py-2 px-3 rounded-xl flex items-center justify-center gap-2 text-xs font-bold transition-all border cursor-pointer ${
                isDark
                  ? "border-[#FF9F43]/40 bg-[#FF9F43]/15 hover:bg-[#FF9F43]/25 text-[#FFB067] shadow-sm hover:scale-[1.01]"
                  : "border-[#FF7A00]/40 bg-[#FF7A00]/15 hover:bg-[#FF7A00]/25 text-[#D95D00] shadow-sm hover:scale-[1.01]"
              }`}
            >
              <Crown className="w-3.5 h-3.5 text-[#FF9F43]" />
              <span>Upgrade to Pro</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* User Profile Trigger with Online Badge */}
        <div className="relative w-full">
          {isExpanded ? (
            /* Expanded Profile Capsule */
            <button
              type="button"
              data-profile-trigger="true"
              onClick={() => setIsProfileOpen((prev) => !prev)}
              className={`w-full flex items-center justify-between p-2 rounded-2xl transition-all border cursor-pointer group ${
                isProfileOpen
                  ? isDark
                    ? "bg-white/[0.08] border-[#FF9F43]/40 text-white"
                    : "bg-stone-100 border-[#FF7A00]/40 text-stone-900"
                  : isDark
                  ? "hover:bg-white/[0.06] border-transparent hover:border-white/10 text-white"
                  : "hover:bg-stone-100 border-transparent hover:border-stone-200 text-stone-900"
              }`}
              aria-label={`Profile options for ${userName}`}
              aria-expanded={isProfileOpen}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative shrink-0">
                  <div className="w-10 h-10 rounded-full overflow-hidden ring-2 ring-[#FF922E]/40 group-hover:ring-[#FF922E] transition-all">
                    <img
                      src={avatarSrc}
                      alt={userName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-[#32D583] ring-2 ring-[#0D0907] rounded-full shadow-[0_0_6px_#32D583]" />
                </div>
                <div className="min-w-0 text-left">
                  <p className="text-xs sm:text-sm font-bold truncate leading-tight">
                    {userName}
                  </p>
                  <p className="text-[11px] text-stone-400 truncate mt-0.5">
                    {userPlan}
                  </p>
                </div>
              </div>

              <ChevronRight
                className={`w-4 h-4 text-stone-400 group-hover:text-white transition-transform duration-200 shrink-0 ${
                  isProfileOpen ? "rotate-90 text-[#FF922E]" : ""
                }`}
              />
            </button>
          ) : (
            /* Collapsed Profile Avatar */
            <div className="flex justify-center">
              <button
                type="button"
                data-profile-trigger="true"
                onClick={() => setIsProfileOpen((prev) => !prev)}
                className="relative group p-0.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#FF922E] transition-transform active:scale-95 cursor-pointer"
                aria-label={`Profile options for ${userName}`}
                aria-expanded={isProfileOpen}
              >
                <div className="w-10 h-10 rounded-full overflow-hidden ring-2 ring-[#FF922E]/40 group-hover:ring-[#FF922E] transition-all">
                  <img
                    src={avatarSrc}
                    alt={userName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-[#32D583] ring-2 ring-[#0D0907] rounded-full shadow-[0_0_6px_#32D583]" />
              </button>
            </div>
          )}

          {/* Profile Dropdown Menu */}
          <ProfileMenu
            isOpen={isProfileOpen}
            onClose={() => setIsProfileOpen(false)}
            placement={isExpanded ? "sidebar-expanded" : "sidebar-collapsed"}
          />
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* ── DESKTOP HOVER-EXPANDABLE VERTICAL SIDEBAR ── */}
      <aside
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`hidden md:flex fixed left-0 top-0 bottom-0 z-40 transition-all duration-300 ease-out select-none flex-col backdrop-blur-xl ${
          isHovered
            ? "w-[280px] shadow-[14px_0_45px_rgba(0,0,0,0.7)]"
            : "w-[84px] shadow-[4px_0_20px_rgba(0,0,0,0.3)]"
        } ${
          isDark
            ? "bg-[#0E0A07]/95 border-r border-[#FF9F43]/15"
            : "bg-[#FAF7F2]/95 border-r border-[#EADFCF]"
        }`}
        aria-label="Dashboard primary navigation"
      >
        {renderSidebarBody(isHovered)}
      </aside>

      {/* ── MOBILE DRAWER NAVIGATION (Responsive touch layout) ── */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/75 backdrop-blur-sm transition-opacity"
          onClick={onCloseMobile}
        >
          <div
            className={`w-[290px] max-w-[85vw] h-full shadow-2xl relative ${
              isDark
                ? "bg-[#0E0A07] border-r border-[#FF9F43]/20 text-white"
                : "bg-[#FAF7F2] border-r border-[#EADFCF] text-stone-900"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarBody(true)}
          </div>
        </div>
      )}
    </>
  );
}
