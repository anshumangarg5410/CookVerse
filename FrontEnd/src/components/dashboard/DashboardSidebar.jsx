import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ChefHat,
  Home,
  LayoutDashboard,
  Sparkles,
  Soup,
  Calendar,
  ScanLine,
  Leaf,
  BarChart2,
  Heart,
  ShoppingCart,
  Settings,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { getUserAvatar } from "../../utils/avatar";
import ProfileMenu from "./ProfileMenu";

export default function DashboardSidebar({ mobileOpen = false, onCloseMobile }) {
  const location = useLocation();
  const { user } = useAuth();
  const { isDark } = useTheme();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [activeTooltip, setActiveTooltip] = useState(null);

  const navItemsTop = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "AI Recipe Generator", path: "/recipes", icon: Sparkles },
    { name: "Explore Recipes", path: "/recipes", icon: Soup },
    { name: "Meal Planner", path: "/meal-planner", icon: Calendar },
    { name: "Food Scanner", path: "/ingredient-scanner", icon: ScanLine },
    { name: "AI Diet Planner", path: "/diet-planner", icon: Leaf },
    { name: "Nutrition Insights", path: "/nutrition", icon: BarChart2 },
  ];

  const navItemsMiddle = [
    { name: "Saved Recipes", path: "/saved-recipes", icon: Heart },
    { name: "Shopping List", path: "/shopping-list", icon: ShoppingCart },
  ];

  const navItemsBottom = [
    { name: "Settings", path: "/settings", icon: Settings },
  ];

  const avatarSrc = getUserAvatar(user?.avatar, isDark);
  const userName = user?.name || "Chef";

  const renderNavButton = (item) => {
    const Icon = item.icon;
    const isActive =
      location.pathname === item.path &&
      // Prevent highlighting both AI Recipe Generator & Explore if both point to /recipes
      !(item.name === "Explore Recipes" && location.pathname === "/recipes");

    return (
      <div
        key={item.name}
        className="relative flex items-center justify-center my-1"
        onMouseEnter={() => setActiveTooltip(item.name)}
        onMouseLeave={() => setActiveTooltip(null)}
      >
        <Link
          to={item.path}
          onClick={onCloseMobile}
          aria-label={item.name}
          className={`relative group w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-[#FF922E] ${
            isActive
              ? "bg-[#FF922E]/20 text-[#FF922E] border border-[#FF922E]/40 shadow-[0_0_18px_rgba(255,146,46,0.25)]"
              : "text-stone-400 hover:text-[#FFF8EF] hover:bg-white/5 border border-transparent"
          }`}
        >
          <Icon className="w-5 h-5 transition-transform duration-200 group-hover:scale-110" />

          {/* Active side indicator pip */}
          {isActive && (
            <span className="absolute -left-2 top-1/2 -translate-y-1/2 w-1 h-5 bg-[#FF922E] rounded-r-full shadow-[0_0_8px_#FF922E]" />
          )}
        </Link>

        {/* Hover Tooltip (Desktop only) */}
        {activeTooltip === item.name && (
          <div className="hidden md:block absolute left-full ml-3 px-3 py-1.5 rounded-xl bg-[#211811] text-[#FFF8EF] border border-white/10 text-xs font-semibold whitespace-nowrap shadow-xl z-50 pointer-events-none animate-in fade-in-0 duration-150">
            {item.name}
            {/* Tooltip arrow */}
            <span className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-[#211811]" />
          </div>
        )}
      </div>
    );
  };

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between items-center py-5 px-3">
      {/* ── Top Logo (Navigates to CookVerse public home) ── */}
      <div className="flex flex-col items-center">
        <Link
          to="/"
          onClick={onCloseMobile}
          className="group relative w-12 h-12 rounded-2xl bg-[#FF922E]/10 border border-[#FF922E]/30 flex items-center justify-center transition-all duration-300 hover:scale-105 hover:border-[#FF9F43]/60 shadow-[0_0_18px_rgba(255,146,46,0.2)]"
          aria-label="CookVerse Home"
          title="Return to CookVerse Home"
        >
          <ChefHat className="w-6 h-6 text-[#FF922E] transition-transform duration-300 group-hover:-rotate-6" />
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#32D583] rounded-full ring-2 ring-[#100C08]" />
        </Link>

        {/* Brand Accent Dot */}
        <div className="w-1.5 h-1.5 rounded-full bg-[#FF922E]/40 mt-3" />
      </div>

      {/* ── Middle Vertical Nav Icons ── */}
      <nav
        className="flex flex-col items-center my-auto py-2 w-full"
        aria-label="Dashboard navigation"
      >
        <div className="flex flex-col items-center w-full">
          {navItemsTop.map(renderNavButton)}
        </div>

        {/* Divider 1 */}
        <div className="w-8 h-px bg-white/10 my-2" />

        <div className="flex flex-col items-center w-full">
          {navItemsMiddle.map(renderNavButton)}
        </div>

        {/* Divider 2 */}
        <div className="w-8 h-px bg-white/10 my-2" />

        <div className="flex flex-col items-center w-full">
          {navItemsBottom.map(renderNavButton)}
        </div>
      </nav>

      {/* ── Bottom User Profile Avatar ── */}
      <div className="relative flex flex-col items-center pt-2">
        <button
          onClick={() => setIsProfileOpen(!isProfileOpen)}
          className="relative group p-0.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#FF922E] transition-transform active:scale-95"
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
          {/* Online green indicator badge */}
          <span className="absolute bottom-0 right-0 w-3 h-3 bg-[#32D583] ring-2 ring-[#100C08] rounded-full shadow-[0_0_6px_#32D583]" />
        </button>

        {/* Profile Dropdown */}
        <div className="relative">
          <ProfileMenu
            isOpen={isProfileOpen}
            onClose={() => setIsProfileOpen(false)}
          />
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Ultra-Slim Sidebar (84px) */}
      <aside
        className="hidden md:flex fixed left-0 top-0 bottom-0 w-[84px] z-40 bg-[#100C08] border-r border-white/10 select-none flex-col backdrop-blur-md"
        aria-label="Sidebar navigation"
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/70 backdrop-blur-sm transition-opacity"
          onClick={onCloseMobile}
        >
          <div
            className="w-[84px] h-full bg-[#100C08] border-r border-white/10 relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button on mobile */}
            <button
              onClick={onCloseMobile}
              className="absolute top-2 right-2 p-1 text-stone-400 hover:text-white"
              aria-label="Close navigation"
            >
              <X className="w-4 h-4" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
