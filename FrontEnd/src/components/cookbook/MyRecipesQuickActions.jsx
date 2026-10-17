import React from "react";
import { Plus, Download, FolderPlus, ArrowRight } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function MyRecipesQuickActions({
  onAddNew,
  onImport,
  onOrganize,
}) {
  const { isDark } = useTheme();

  const actions = [
    {
      id: "add",
      title: "Add New Recipe",
      desc: "Create and save your own recipe",
      icon: Plus,
      onClick: onAddNew,
      iconBg: "bg-[#FF922E]/15 text-[#FF922E] border-[#FF922E]/30",
    },
    {
      id: "import",
      title: "Import Recipe",
      desc: "Save from a link or upload a recipe",
      icon: Download,
      onClick: onImport,
      iconBg: "bg-amber-500/15 text-amber-500 border-amber-500/30",
    },
    {
      id: "organize",
      title: "Organize Recipes",
      desc: "Create folders and collections",
      icon: FolderPlus,
      onClick: onOrganize,
      iconBg: "bg-orange-600/15 text-[#FF922E] border-[#FF922E]/30",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
      {actions.map((act) => {
        const Icon = act.icon;
        return (
          <button
            key={act.id}
            type="button"
            onClick={act.onClick}
            className={`w-full p-4 sm:p-5 rounded-3xl border text-left transition-all duration-200 group flex items-center justify-between cursor-pointer shadow-xs hover:shadow-md hover:-translate-y-0.5 ${
              isDark
                ? "bg-[#18130E] border-white/10 hover:border-[#FF922E]/50"
                : "bg-white border-stone-200/90 hover:border-orange-300"
            }`}
          >
            {/* Left: Icon + Text */}
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${act.iconBg}`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3
                  className={`text-sm sm:text-base font-bold truncate ${
                    isDark ? "text-[#FFF8EF]" : "text-stone-900"
                  }`}
                >
                  {act.title}
                </h3>
                <p
                  className={`text-xs mt-0.5 truncate ${
                    isDark ? "text-stone-400" : "text-stone-500"
                  }`}
                >
                  {act.desc}
                </p>
              </div>
            </div>

            {/* Right: Circular Arrow Action Indicator */}
            <div className="w-8 h-8 rounded-full bg-[#FF922E]/15 group-hover:bg-[#FF922E] text-[#FF922E] group-hover:text-white flex items-center justify-center shrink-0 transition-all ml-2">
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </div>
          </button>
        );
      })}
    </div>
  );
}
