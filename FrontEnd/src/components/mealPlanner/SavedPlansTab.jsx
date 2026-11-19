import React from "react";
import { Bookmark, Calendar, Flame, ArrowRight, Trash2, Download } from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "../../context/ThemeContext";

export default function SavedPlansTab({ savedPlans, onLoadSavedPlan, onDeleteSavedPlan }) {
  const { isDark } = useTheme();

  const handleLoad = (plan) => {
    onLoadSavedPlan(plan);
    toast.success(`"${plan.title}" loaded into your weekly planner! 📅`, {
      duration: 3500,
    });
  };

  const handleDelete = (id, title) => {
    onDeleteSavedPlan(id);
    toast.info(`Deleted "${title}" from saved plans.`);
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
            Saved Meal Plans
          </h2>
          <p className={`text-xs sm:text-sm mt-0.5 ${isDark ? "text-stone-400" : "text-stone-500"}`}>
            Re-load your favorite past weekly schedules or seasonal meal plans.
          </p>
        </div>
      </div>

      {savedPlans.length === 0 ? (
        <div
          className={`p-10 rounded-3xl border text-center space-y-3 ${
            isDark ? "bg-[#18130E] border-white/10" : "bg-white border-[#EFE6D9]"
          }`}
        >
          <div className="w-12 h-12 rounded-2xl bg-[#FF922E]/15 border border-[#FF922E]/30 flex items-center justify-center text-[#FF922E] mx-auto">
            <Bookmark className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold">No saved plans yet</h3>
          <p className="text-xs text-stone-400 max-w-sm mx-auto">
            Save your customized weekly schedules from the planner to access them here anytime.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {savedPlans.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-3xl border p-5 flex flex-col justify-between transition-all duration-300 hover:shadow-xl ${
                isDark
                  ? "bg-[#18130E] border-white/10 hover:border-[#FF922E]/40"
                  : "bg-white border-[#EFE6D9] hover:border-[#FF922E]/50 shadow-xs"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-[#FF922E]/15 text-[#FF922E] border border-[#FF922E]/30">
                    {plan.badge || "Saved Schedule"}
                  </span>
                  <span className={`text-[11px] font-medium ${isDark ? "text-stone-400" : "text-stone-500"}`}>
                    Saved {plan.savedDate}
                  </span>
                </div>

                <h3
                  className={`text-base font-bold tracking-tight ${
                    isDark ? "text-stone-100" : "text-stone-900"
                  }`}
                >
                  {plan.title}
                </h3>

                <p
                  className={`text-xs leading-relaxed ${
                    isDark ? "text-stone-400" : "text-stone-500"
                  }`}
                >
                  {plan.highlights}
                </p>

                <div className="flex items-center gap-4 text-xs pt-1">
                  <span className="flex items-center gap-1 font-semibold text-[#FF922E]">
                    <Flame className="w-3.5 h-3.5" />
                    <span>~{plan.avgCalories} kcal/day</span>
                  </span>
                  <span className="flex items-center gap-1 text-stone-400">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{plan.daysCount} days</span>
                  </span>
                </div>
              </div>

              <div className="pt-5 border-t border-stone-200/60 dark:border-white/8 mt-4 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleDelete(plan.id, plan.title)}
                  className={`p-2 rounded-xl text-rose-400 hover:bg-rose-500/10 cursor-pointer`}
                  title="Delete saved plan"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => handleLoad(plan)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF922E] hover:bg-[#E67E22] text-white text-xs font-bold shadow-md shadow-orange-500/20 cursor-pointer"
                >
                  <span>Load into Planner</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
