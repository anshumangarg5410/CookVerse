import React from "react";
import { X, Calendar, ChefHat, Mail, CheckCircle2, ShoppingBasket } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function HowItWorksModal({ isOpen, onClose }) {
  const { isDark } = useTheme();

  if (!isOpen) return null;

  const STEPS = [
    {
      step: "01",
      title: "Set Your Calorie & Macro Target",
      desc: "Customize daily calories, protein, carbs, and fats to match your athletic or weight goals.",
      icon: Calendar,
      color: "text-[#FF922E]",
      bg: "bg-[#FF922E]/15 border-[#FF922E]/30",
    },
    {
      step: "02",
      title: "Schedule Your Favorite Meals",
      desc: "Pick verified CookVerse recipes or add custom home-cooked meals across Breakfast, Lunch, Snacks, and Dinner.",
      icon: ChefHat,
      color: "text-[#10B981]",
      bg: "bg-[#10B981]/15 border-[#10B981]/30",
    },
    {
      step: "03",
      title: "Automate Grocery Lists & Email Delivery",
      desc: "Get an organized Sunday grocery list and weekly recipe guide delivered directly to your inbox.",
      icon: Mail,
      color: "text-[#3B82F6]",
      bg: "bg-[#3B82F6]/15 border-[#3B82F6]/30",
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div
        className={`w-full max-w-md rounded-3xl border p-6 shadow-2xl transition-all ${
          isDark
            ? "bg-[#18130E] border-white/15 text-[#FFF8EF]"
            : "bg-white border-stone-200 text-stone-900"
        }`}
      >
        <div className="flex items-center justify-between pb-3 border-b border-stone-200/60 dark:border-white/10 mb-4">
          <h3 className="font-bold text-base">How Meal Planning Works</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-full text-stone-400 hover:text-stone-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 my-2">
          {STEPS.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.step}
                className={`p-3.5 rounded-2xl border flex items-start gap-3.5 ${
                  isDark ? "bg-white/3 border-white/8" : "bg-stone-50 border-stone-200"
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl ${s.bg} border flex items-center justify-center shrink-0 mt-0.5`}
                >
                  <Icon className={`w-5 h-5 ${s.color}`} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#FF922E]">
                      Step {s.step}
                    </span>
                  </div>
                  <h4 className="text-xs sm:text-sm font-bold mt-0.5">{s.title}</h4>
                  <p className="text-xs text-stone-400 mt-1 leading-relaxed">{s.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-4 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#FF922E] hover:bg-[#E67E22] text-white text-xs font-bold shadow-md cursor-pointer"
          >
            Got It! Let's Plan
          </button>
        </div>
      </div>
    </div>
  );
}
