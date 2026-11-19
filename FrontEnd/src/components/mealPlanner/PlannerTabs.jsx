import React from "react";
import { Calendar, Layers, Bookmark, Mail } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function PlannerTabs({ activeTab, onSelectTab }) {
  const { isDark } = useTheme();

  const TABS = [
    { id: "my-plan", label: "My Plan", icon: Calendar },
    { id: "plans-library", label: "Plans Library", icon: Layers },
    { id: "saved-plans", label: "Saved Plans", icon: Bookmark },
    { id: "email-history", label: "Email History", icon: Mail },
  ];

  return (
    <div
      role="tablist"
      aria-label="Meal Planner Sections"
      className="flex items-center gap-2 sm:gap-3 overflow-x-auto no-scrollbar py-1"
    >
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            type="button"
            onClick={() => onSelectTab(tab.id)}
            className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold tracking-tight transition-all duration-200 shrink-0 cursor-pointer ${
              isActive
                ? isDark
                  ? "bg-[#281A10] text-[#FF922E] border border-[#FF922E]/40 shadow-md shadow-orange-950/20"
                  : "bg-[#FFF4E8] text-[#E67E22] border border-[#FF922E]/40 shadow-xs"
                : isDark
                ? "bg-white/5 text-stone-400 hover:text-stone-200 border border-transparent hover:bg-white/10"
                : "bg-white/80 text-stone-600 hover:text-stone-900 border border-stone-200/80 hover:bg-white"
            }`}
          >
            <Icon className={`w-4 h-4 ${isActive ? "text-[#FF922E]" : "opacity-70"}`} />
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
