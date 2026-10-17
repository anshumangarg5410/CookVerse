import React, { useState } from "react";
import {
  Heart,
  Clock,
  Utensils,
  Leaf,
  ChefHat,
  Search,
  SlidersHorizontal,
  ChevronDown,
  LayoutGrid,
  List,
  Check,
  X,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

const DIETARY_OPTIONS = [
  "Vegetarian",
  "Vegan",
  "Gluten-Free",
  "High-Protein",
  "Dairy-Free",
  "Low-Carb",
  "Keto",
];

export default function SavedRecipesFilterTabs({
  activeTab,
  onSelectTab,
  counts = { all: 0, quick: 0, protein: 0, veg: 0, creations: 0 },
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  selectedDietary = [],
  onToggleDietary,
  onClearFilters,
}) {
  const { isDark } = useTheme();
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);

  const tabs = [
    { id: "all", label: `All Saved (${counts.all})`, icon: Heart },
    { id: "quick", label: `Quick (< 25 min) (${counts.quick})`, icon: Clock },
    { id: "protein", label: `High Protein (${counts.protein})`, icon: Utensils },
    { id: "veg", label: `Vegetarian (${counts.veg})`, icon: Leaf },
    { id: "creations", label: `My Creations (${counts.creations})`, icon: ChefHat },
  ];

  const sortOptions = [
    { id: "newest", label: "Newest Saved" },
    { id: "oldest", label: "Oldest Saved" },
    { id: "az", label: "Title: A to Z" },
    { id: "za", label: "Title: Z to A" },
    { id: "time", label: "Fastest Cook Time" },
    { id: "protein", label: "Highest Protein" },
    { id: "calories", label: "Lowest Calories" },
  ];

  const activeSortLabel =
    sortOptions.find((o) => o.id === sortBy)?.label || "Sort";

  return (
    <div className="relative w-full space-y-4">
      {/* ── Upper Row: Tabs & Search + Controls ── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Collection Tabs (Scrollable) */}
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
                      : tab.id === "all"
                      ? "text-rose-500 fill-rose-500"
                      : "text-stone-400"
                  }`}
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Controls: Search, Dietary Filters, Sort, Grid/List */}
        <div className="flex items-center flex-wrap gap-2.5 sm:gap-3 shrink-0 self-start lg:self-auto">
          {/* Live Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search saved..."
              className={`w-36 sm:w-48 pl-9 pr-7 py-1.5 rounded-2xl text-xs font-medium border outline-none transition-all ${
                isDark
                  ? "bg-[#18130E] border-white/10 text-white placeholder-stone-500 focus:border-[#FF922E]"
                  : "bg-white border-stone-200 text-stone-900 placeholder-stone-400 focus:border-[#FF922E]"
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Secondary Filters Button */}
          <button
            type="button"
            onClick={() => setIsFilterModalOpen(true)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-xs font-semibold transition-all duration-200 cursor-pointer border ${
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
          <div className="relative">
            <button
              type="button"
              onClick={() => setSortDropdownOpen(!sortDropdownOpen)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-xs font-semibold transition-all duration-200 cursor-pointer border ${
                isDark
                  ? "bg-[#18130E] hover:bg-[#221B13] text-stone-300 hover:text-white border-white/10"
                  : "bg-white hover:bg-stone-50 text-stone-700 hover:text-stone-900 border-stone-200 shadow-2xs"
              }`}
            >
              <span className="hidden sm:inline text-stone-400">Sort:</span>
              <span className="font-bold">{activeSortLabel}</span>
              <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
            </button>

            {sortDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setSortDropdownOpen(false)}
                />
                <div
                  className={`absolute right-0 mt-2 w-48 rounded-2xl border shadow-xl z-50 p-1.5 overflow-hidden animate-in fade-in zoom-in-95 duration-150 ${
                    isDark
                      ? "bg-[#1C1611] border-white/10 text-stone-200"
                      : "bg-white border-stone-200 text-stone-800"
                  }`}
                >
                  {sortOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        onSortChange(opt.id);
                        setSortDropdownOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                        sortBy === opt.id
                          ? "bg-[#FF922E]/15 text-[#FF922E] font-bold"
                          : isDark
                          ? "hover:bg-white/5"
                          : "hover:bg-stone-50"
                      }`}
                    >
                      <span>{opt.label}</span>
                      {sortBy === opt.id && <Check className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Grid / List Switcher */}
          <div
            className={`flex items-center p-0.5 rounded-2xl border ${
              isDark ? "bg-[#18130E] border-white/10" : "bg-white border-stone-200"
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
                  : "text-stone-600 hover:text-stone-900"
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange("list")}
              className={`p-1.5 rounded-xl transition-all cursor-pointer ${
                viewMode === "list"
                  ? "bg-[#FF922E] text-white shadow-2xs"
                  : isDark
                  ? "text-stone-400 hover:text-white"
                  : "text-stone-600 hover:text-stone-900"
              }`}
              title="List View"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Active Filters Chips Row (if any filter active) ── */}
      {(selectedDietary.length > 0 || searchQuery) && (
        <div className="flex items-center flex-wrap gap-2 pt-1 text-xs">
          <span className="text-stone-400">Active filters:</span>
          {searchQuery && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FF922E]/15 text-[#FF922E] font-medium border border-[#FF922E]/25">
              <span>"{searchQuery}"</span>
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="hover:text-stone-200 ml-1"
              >
                ✕
              </button>
            </span>
          )}
          {selectedDietary.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 font-medium border border-emerald-500/25"
            >
              <span>{tag}</span>
              <button
                type="button"
                onClick={() => onToggleDietary(tag)}
                className="hover:text-stone-200 ml-1"
              >
                ✕
              </button>
            </span>
          ))}
          <button
            type="button"
            onClick={onClearFilters}
            className="text-stone-400 hover:text-[#FF922E] font-medium underline ml-1 cursor-pointer"
          >
            Clear all
          </button>
        </div>
      )}

      {/* ── Dietary Preferences Filter Modal ── */}
      {isFilterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className={`relative w-full max-w-md rounded-3xl p-6 border shadow-2xl ${
              isDark
                ? "bg-[#1C1611] border-white/10 text-stone-200"
                : "bg-white border-stone-200 text-stone-800"
            }`}
          >
            <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-5">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-[#FF922E]" />
                <h3 className="text-lg font-bold text-stone-900 dark:text-white">
                  Filter by Dietary Tags
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsFilterModalOpen(false)}
                className="p-1 rounded-full hover:bg-white/10 text-stone-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-stone-400 mb-4">
              Select one or multiple dietary preferences to narrow down your saved favorites:
            </p>

            <div className="flex flex-wrap gap-2.5 mb-6">
              {DIETARY_OPTIONS.map((tag) => {
                const isSelected = selectedDietary.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => onToggleDietary(tag)}
                    className={`px-3.5 py-2 rounded-2xl text-xs font-semibold transition-all cursor-pointer border flex items-center gap-1.5 ${
                      isSelected
                        ? "bg-[#FF922E] text-white border-[#FF922E] shadow-sm"
                        : isDark
                        ? "bg-[#251E18] text-stone-300 border-white/10 hover:border-[#FF922E]/40"
                        : "bg-stone-50 text-stone-700 border-stone-200 hover:border-orange-300"
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5" />}
                    <span>{tag}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  onClearFilters();
                  setIsFilterModalOpen(false);
                }}
                className="text-xs text-stone-400 hover:text-rose-400 font-semibold cursor-pointer"
              >
                Reset Filters
              </button>

              <button
                type="button"
                onClick={() => setIsFilterModalOpen(false)}
                className="px-5 py-2 rounded-2xl bg-[#FF922E] hover:bg-[#E67E22] text-white font-bold text-xs cursor-pointer shadow-sm transition-all"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
