import React from "react";
import { Sparkles, Check, Clock, Flame, PieChart, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "../../context/ThemeContext";
import { PLANS_LIBRARY_TEMPLATES } from "./defaultMealPlanData";

export default function PlansLibraryTab({ onApplyTemplate }) {
  const { isDark } = useTheme();

  const handleApply = (template) => {
    onApplyTemplate(template);
    toast.success(`"${template.title}" applied to your weekly planner! 🥗`, {
      description: "You can now customize each meal or export your plan.",
      duration: 3500,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2
            className={`text-lg sm:text-xl font-bold tracking-tight ${
              isDark ? "text-[#FFF8EF]" : "text-stone-900"
            }`}
          >
            Curated Meal Plan Templates
          </h2>
          <p className={`text-xs sm:text-sm mt-0.5 ${isDark ? "text-stone-400" : "text-stone-500"}`}>
            Apply verified nutrition frameworks to your weekly planner with one click.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {PLANS_LIBRARY_TEMPLATES.map((tmpl) => (
          <div
            key={tmpl.id}
            className={`rounded-3xl border overflow-hidden flex flex-col justify-between transition-all duration-300 group hover:shadow-xl ${
              isDark
                ? "bg-[#18130E] border-white/10 hover:border-[#FF922E]/40"
                : "bg-white border-[#EFE6D9] hover:border-[#FF922E]/50 shadow-xs"
            }`}
          >
            {/* Image Header with Badge */}
            <div className="relative h-40 w-full overflow-hidden bg-black/20">
              <img
                src={tmpl.image}
                alt={tmpl.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                onError={(e) => {
                  e.currentTarget.src = "/dashboard/mediterranean_grain_bowl.jpg";
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

              <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                {tmpl.tags.map((t, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-black/60 text-white backdrop-blur-md border border-white/15"
                  >
                    {t}
                  </span>
                ))}
              </div>

              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs font-semibold">
                <span className="flex items-center gap-1.5 bg-black/50 px-2.5 py-1 rounded-lg backdrop-blur-md">
                  <Flame className="w-3.5 h-3.5 text-[#FF922E]" />
                  <span>~{tmpl.avgCalories} kcal / day</span>
                </span>
                <span className="flex items-center gap-1.5 bg-black/50 px-2.5 py-1 rounded-lg backdrop-blur-md">
                  <Clock className="w-3.5 h-3.5 text-stone-300" />
                  <span>{tmpl.prepTime}</span>
                </span>
              </div>
            </div>

            {/* Body */}
            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <h3
                  className={`text-base font-bold tracking-tight ${
                    isDark ? "text-stone-100" : "text-stone-900"
                  }`}
                >
                  {tmpl.title}
                </h3>
                <p
                  className={`text-xs leading-relaxed ${
                    isDark ? "text-stone-400" : "text-stone-500"
                  }`}
                >
                  {tmpl.description}
                </p>
              </div>

              {/* Macro Split Pills */}
              <div
                className={`p-2.5 rounded-xl border flex items-center justify-around text-center text-xs ${
                  isDark ? "bg-[#201913] border-white/8" : "bg-stone-50 border-[#EFE6D9]"
                }`}
              >
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#10B981] block">
                    Protein
                  </span>
                  <span className="font-bold text-xs">{tmpl.macroSplit.protein}</span>
                </div>
                <div className="w-px h-5 bg-stone-300/40 dark:bg-white/10" />
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#F59E0B] block">
                    Carbs
                  </span>
                  <span className="font-bold text-xs">{tmpl.macroSplit.carbs}</span>
                </div>
                <div className="w-px h-5 bg-stone-300/40 dark:bg-white/10" />
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#EC4899] block">
                    Fats
                  </span>
                  <span className="font-bold text-xs">{tmpl.macroSplit.fat}</span>
                </div>
              </div>

              {/* Action Button */}
              <button
                type="button"
                onClick={() => handleApply(tmpl)}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#FF922E] hover:bg-[#E67E22] active:scale-[0.98] text-white font-bold text-xs shadow-md shadow-orange-500/20 transition-all cursor-pointer"
              >
                <span>Apply This Template</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
