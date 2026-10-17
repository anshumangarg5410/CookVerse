import React, { useState } from "react";
import {
  BookOpen,
  ChefHat,
  Download,
  Heart,
  Clock,
  SlidersHorizontal,
  ChevronDown,
  LayoutGrid,
  List,
  Check,
  X,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function MyRecipesFilterTabs({
  activeTab,
  onSelectTab,
  counts = { all: 0, creations: 0, imported: 0, favorites: 0 },
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  selectedDietary = [],
  onToggleDietary,
}) {
  const { isDark } = useTheme();
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  const tabs = [
    { id: "all", label: `All Recipes (${counts.all})`, icon: BookOpen },
    { id: "creations", label: `My Creations (${counts.creations})`, icon: ChefHat },
    { id: "imported", label: `Imported (${counts.imported})`, icon: Download },
    { id: "favorites", label: `Favorites (${counts.favorites})`, icon: Heart },
    { id: "recent", label: "Recently Added", icon: Clock },
  ];

  return (
    <div className="relative w-full">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* ── Left: Collection Tabs (Scrollable) ── */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none scroll-smooth">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer shrink-0 border ${
                  isActive
                    ? "bg-[#FF922E] text-white border-[#FF922E] shadow-[0_2px_10px_rgba(255,146,46,0.25)]"
                    : isDark
                    ? "bg-[#18130E] hover:bg-[#221B13] text-stone-300 hover:text-white border-white/10"
                    : "bg-white hover:bg-stone-50 text-stone-700 hover:text-stone-900 border-stone-200/90 shadow-2xs"
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 ${
                    isActive
                      ? "text-white"
                      : tab.id === "favorites"
                      ? "text-rose-500"
                      : "text-stone-400"
                  }`}
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ── Right Controls: Filter Button + Sort + Grid/List ── */}
        <div className="flex items-center gap-3 shrink-0 self-start lg:self-auto">
          {/* Secondary Filters Button */}
          <button
            type="button"
            onClick={() => setIsFilterModalOpen(true)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl text-xs font-semibold transition-all duration-200 cursor-pointer border ${
              selectedDietary.length > 0
                ? "bg-[#FF922E]/15 text-[#FF922E] border-[#FF922E]/40"
                : isDark
                ? "bg-[#18130E] hover:bg-[#221B13] text-stone-300 hover:text-white border-white/10"
                : "bg-white hover:bg-stone-50 text-stone-700 hover:text-stone-900 border-stone-200 shadow-2xs"
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#FF922E]" />
            <span>Filters</span>
            {selectedDietary.length > 0 && (
              <span className="w-4 h-4 rounded-full bg-[#FF922E] text-white text-[10px] flex items-center justify-center font-bold">
                {selectedDietary.length}
              </span>
            )}
          </button>

          {/* Sort Dropdown */}
          <div className="relative flex items-center">
            <span className="text-xs text-stone-400 mr-2 font-medium hidden sm:inline">
              Sort by:
            </span>
            <div
              className={`relative flex items-center rounded-2xl border px-3 py-1.5 text-xs font-semibold ${
                isDark
                  ? "bg-[#18130E] border-white/10 text-stone-200"
                  : "bg-white border-stone-200 text-stone-800 shadow-2xs"
              }`}
            >
              <select
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value)}
                className="bg-transparent border-none outline-none appearance-none pr-5 text-xs font-semibold cursor-pointer text-inherit"
                aria-label="Sort recipes"
              >
                <option value="newest" className={isDark ? "bg-[#18130E]" : "bg-white"}>
                  Newest
                </option>
                <option value="oldest" className={isDark ? "bg-[#18130E]" : "bg-white"}>
                  Oldest
                </option>
                <option value="az" className={isDark ? "bg-[#18130E]" : "bg-white"}>
                  Name A–Z
                </option>
                <option value="za" className={isDark ? "bg-[#18130E]" : "bg-white"}>
                  Name Z–A
                </option>
                <option value="time" className={isDark ? "bg-[#18130E]" : "bg-white"}>
                  Shortest Cooking Time
                </option>
                <option value="protein" className={isDark ? "bg-[#18130E]" : "bg-white"}>
                  Highest Protein
                </option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-stone-400 pointer-events-none absolute right-2.5" />
            </div>
          </div>

          {/* View Toggle */}
          <div
            className={`flex items-center p-1 rounded-2xl border ${
              isDark ? "bg-[#18130E] border-white/10" : "bg-white border-stone-200 shadow-2xs"
            }`}
          >
            <button
              type="button"
              onClick={() => onViewModeChange("grid")}
              className={`p-1.5 rounded-xl transition-all cursor-pointer ${
                viewMode === "grid"
                  ? "bg-[#FF922E] text-white shadow-2xs"
                  : isDark
                  ? "text-stone-400 hover:text-white"
                  : "text-stone-500 hover:text-stone-900"
              }`}
              title="Grid View"
              aria-label="Switch to grid view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onViewModeChange("list")}
              className={`p-1.5 rounded-xl transition-all cursor-pointer ${
                viewMode === "list"
                  ? "bg-[#FF922E] text-white shadow-2xs"
                  : isDark
                  ? "text-stone-400 hover:text-white"
                  : "text-stone-500 hover:text-stone-900"
              }`}
              title="List View"
              aria-label="Switch to list view"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Dietary Filters Modal ── */}
      {isFilterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div
            className={`w-full max-w-md rounded-3xl p-6 border shadow-2xl transition-all ${
              isDark ? "bg-[#1A140F] border-white/15 text-[#FFF8EF]" : "bg-white border-stone-200 text-stone-900"
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-stone-200/60 dark:border-white/10 mb-4">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#FF922E]" />
                <h3 className="font-bold text-base">Filter Cookbook Recipes</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsFilterModalOpen(false)}
                className="text-stone-400 hover:text-stone-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <p className="text-xs text-stone-400">
                Filter by dietary badges and properties:
              </p>

              <div className="grid grid-cols-2 gap-2">
                {[
                  "Vegetarian",
                  "Vegan",
                  "High Protein",
                  "Gluten Free",
                  "Dairy Free",
                  "Quick & Easy",
                ].map((tag) => {
                  const isChecked = selectedDietary.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => onToggleDietary(tag)}
                      className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                        isChecked
                          ? "bg-[#FF922E] text-white border-[#FF922E]"
                          : isDark
                          ? "bg-white/5 border-white/10 text-stone-300 hover:bg-white/10"
                          : "bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100"
                      }`}
                    >
                      <span>{tag}</span>
                      {isChecked && <Check className="w-3.5 h-3.5 ml-1" />}
                    </button>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-stone-200/60 dark:border-white/10 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    selectedDietary.forEach((t) => onToggleDietary(t));
                  }}
                  className="text-xs font-semibold text-stone-400 hover:text-stone-200"
                >
                  Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setIsFilterModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#FF922E] text-white font-bold text-xs"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
