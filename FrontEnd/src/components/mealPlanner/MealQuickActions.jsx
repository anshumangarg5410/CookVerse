import React from "react";
import { ShoppingBasket, Bell, Download, ArrowRight } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function MealQuickActions({ onGrocerySync, onSmartReminders, onExportPlan }) {
  const { isDark } = useTheme();

  const ACTIONS = [
    {
      id: "grocery",
      title: "Auto Grocery Sync",
      desc: "Generate a shopping list from your meal plan.",
      icon: ShoppingBasket,
      color: "text-amber-500",
      bg: "bg-amber-500/15 border-amber-500/30",
      action: onGrocerySync,
    },
    {
      id: "reminders",
      title: "Smart Reminders",
      desc: "Get reminders for meal prep and key meals.",
      icon: Bell,
      color: "text-[#FF922E]",
      bg: "bg-[#FF922E]/15 border-[#FF922E]/30",
      action: onSmartReminders,
    },
    {
      id: "export",
      title: "Export Plan",
      desc: "Download your plan as PDF or add to calendar.",
      icon: Download,
      color: "text-emerald-500",
      bg: "bg-emerald-500/15 border-emerald-500/30",
      action: onExportPlan,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
      {ACTIONS.map((act) => {
        const Icon = act.icon;
        return (
          <div
            key={act.id}
            onClick={act.action}
            className={`p-4 sm:p-5 rounded-3xl border flex items-center justify-between gap-4 transition-all duration-300 group cursor-pointer hover:shadow-xl ${
              isDark
                ? "bg-[#18130E] border-white/10 hover:border-[#FF922E]/40"
                : "bg-white border-[#EFE6D9] shadow-xs hover:border-[#FF922E]/40"
            }`}
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className={`w-11 h-11 rounded-2xl ${act.bg} border flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105`}
              >
                <Icon className={`w-5 h-5 ${act.color}`} />
              </div>

              <div className="min-w-0">
                <h3
                  className={`text-sm font-bold tracking-tight ${
                    isDark ? "text-stone-100" : "text-stone-900"
                  }`}
                >
                  {act.title}
                </h3>
                <p
                  className={`text-[11px] mt-0.5 leading-snug line-clamp-1 ${
                    isDark ? "text-stone-400" : "text-stone-500"
                  }`}
                >
                  {act.desc}
                </p>
              </div>
            </div>

            <button
              type="button"
              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border transition-all duration-300 group-hover:translate-x-1 ${
                isDark
                  ? "bg-white/5 border-white/10 text-stone-300 group-hover:bg-[#FF922E] group-hover:text-white group-hover:border-[#FF922E]"
                  : "bg-stone-50 border-stone-200 text-stone-600 group-hover:bg-[#FF922E] group-hover:text-white group-hover:border-[#FF922E]"
              }`}
            >
              <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
