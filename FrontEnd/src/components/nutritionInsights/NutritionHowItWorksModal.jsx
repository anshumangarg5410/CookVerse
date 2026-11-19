import React from "react";
import { X, Sparkles, PieChart, Activity, Cpu, CheckCircle2 } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function NutritionHowItWorksModal({ isOpen, onClose }) {
  const { isDark } = useTheme();

  if (!isOpen) return null;

  const STEPS = [
    {
      step: "01",
      title: "Log or Scan Your Meals",
      desc: "Record foods using manual entry, barcode scans, or AI meal estimation. Every calorie and macronutrient is catalogued seamlessly in your food diary.",
      icon: Activity,
    },
    {
      step: "02",
      title: "Deep Automated Macro Analysis",
      desc: "Our engine breaks down protein quality, complex carbohydrates, dietary fats, and vital micronutrients against your customized personal nutrition targets.",
      icon: PieChart,
    },
    {
      step: "03",
      title: "Consult CookVerse AI Anytime",
      desc: "Chat directly with CookVerse AI to get actionable insights, suggest high-protein dinner ideas, fix fibre gaps, and maintain your weekly momentum.",
      icon: Cpu,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div
        className={`relative w-full max-w-xl rounded-3xl border shadow-2xl overflow-hidden transition-all p-6 sm:p-8 ${
          isDark
            ? "bg-[#18130E] border-white/10 text-stone-100 shadow-black/80"
            : "bg-white border-stone-200 text-stone-900 shadow-xl"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#FF922E]/20 text-[#FF922E] flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <h3 className="text-lg font-bold">How Nutrition Insights Works</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Steps */}
        <div className="py-6 space-y-4">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.step}
                className={`p-4 rounded-2xl border flex items-start gap-4 transition-all ${
                  isDark ? "bg-[#1F1812] border-white/10" : "bg-stone-50 border-stone-200"
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-[#FF922E] text-white font-bold flex items-center justify-center shrink-0 shadow-md shadow-orange-950/20">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#FF922E]">
                      Step {step.step}
                    </span>
                    <h4 className="text-sm font-bold">{step.title}</h4>
                  </div>
                  <p className="text-xs text-stone-400 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-[#FF922E] hover:bg-[#E67E22] text-white text-xs font-bold transition-all shadow-md cursor-pointer"
          >
            Got It!
          </button>
        </div>
      </div>
    </div>
  );
}
