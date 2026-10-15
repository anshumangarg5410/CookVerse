import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  User,
  Leaf,
  BarChart3,
  Settings as SettingsIcon,
  Bell,
  Link2,
  Shield,
  HelpCircle,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function SettingsSidebar({ activeSection, onSelectSection }) {
  const { isDark } = useTheme();

  const navItems = [
    { id: "account", label: "Account Settings", icon: User },
    { id: "dietary", label: "Dietary Preferences", icon: Leaf },
    { id: "nutrition", label: "Nutrition Goals", icon: BarChart3 },
    { id: "app", label: "App Preferences", icon: SettingsIcon },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "connected", label: "Connected Accounts", icon: Link2 },
    { id: "privacy", label: "Data & Privacy", icon: Shield },
    { id: "support", label: "Help & Support", icon: HelpCircle },
  ];

  return (
    <aside className="w-full lg:w-64 xl:w-72 shrink-0 flex flex-col justify-between">
      {/* ── Settings Nav Capsule ── */}
      <div
        className={`rounded-3xl p-3 sm:p-4 border transition-all duration-300 shadow-sm ${
          isDark
            ? "bg-[#1B1917]/95 border-white/[0.08] shadow-[0_10px_30px_rgba(0,0,0,0.5)]"
            : "bg-[#FFFCF6]/95 border-[#EFE6D9] shadow-[0_8px_25px_rgba(45,33,25,0.04)]"
        }`}
      >
        {/* Back to Home Button */}
        <Link
          to="/dashboard"
          className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold transition-colors mb-2 cursor-pointer ${
            isDark
              ? "text-white/70 hover:text-white hover:bg-white/[0.06]"
              : "text-[#7C6E65] hover:text-[#2D2119] hover:bg-black/[0.04]"
          }`}
        >
          <ArrowLeft className="w-4 h-4 text-[#FF9828]" />
          <span>Back to Home</span>
        </Link>

        {/* Sidebar Nav Items */}
        <nav className="flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0 scrollbar-none">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap text-left ${
                  isActive
                    ? isDark
                      ? "bg-[#FF9828]/15 text-[#FF9828] border border-[#FF9828]/30 shadow-[0_0_15px_rgba(255,152,40,0.15)]"
                      : "bg-[#FCECDA] text-[#C96A20] border border-[#F6D8BC] shadow-sm font-bold"
                    : isDark
                    ? "text-white/75 hover:text-white hover:bg-white/[0.05] border border-transparent"
                    : "text-[#5C4F45] hover:text-[#2D2119] hover:bg-black/[0.03] border border-transparent"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    isActive
                      ? isDark
                        ? "text-[#FF9828]"
                        : "text-[#C96A20]"
                      : isDark
                      ? "text-white/50"
                      : "text-[#8E7E73]"
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* ── Desktop Brand Callout Capsule ── */}
      <div
        className={`hidden lg:block mt-5 p-4 rounded-3xl border text-center transition-all ${
          isDark
            ? "bg-[#1B1917]/70 border-white/[0.06] text-[#A89E94]"
            : "bg-[#FFFCF6]/80 border-[#EFE6D9] text-[#7C6E65]"
        }`}
      >
        <p
          className={`font-serif italic text-xs font-semibold mb-1 transition-colors ${
            isDark ? "text-[#FF9828]" : "text-[#C96A20]"
          }`}
        >
          Better Ingredients • Happier You ♡
        </p>
        <p className="text-[11px] leading-relaxed opacity-80">
          Your dietary goals and preferences help CookVerse tailor smart AI recipes and meal plans.
        </p>
      </div>
    </aside>
  );
}
