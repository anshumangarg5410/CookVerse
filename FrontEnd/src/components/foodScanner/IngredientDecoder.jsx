import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Info,
  ChevronDown,
  ChevronUp,
  Search,
  BookOpen,
  FileText,
  HelpCircle,
  ExternalLink,
  ShieldCheck,
  Check,
} from "lucide-react";
import { decodeAllIngredients } from "../../utils/ingredientDecoder.js";

/**
 * Ingredient Decoder Component
 * Decodes complex packaging ingredients into simple, 3-4 word everyday explanations
 * with expandable scientific context and references.
 */
export default function IngredientDecoder({
  ingredientsText = "",
  isDark = true,
}) {
  const [expandedIndex, setExpandedIndex] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("decoded"); // "decoded" | "raw"

  // Parse and decode all ingredients from text
  const decodedIngredients = useMemo(() => {
    return decodeAllIngredients(ingredientsText);
  }, [ingredientsText]);

  // Filter ingredients if user types into search
  const filteredIngredients = useMemo(() => {
    if (!searchQuery.trim()) return decodedIngredients;
    const query = searchQuery.toLowerCase().trim();
    return decodedIngredients.filter(
      (item) =>
        item.rawName.toLowerCase().includes(query) ||
        item.shortExplanation.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query)
    );
  }, [decodedIngredients, searchQuery]);

  // Count identified vs unidentified
  const matchedCount = useMemo(() => {
    return decodedIngredients.filter((i) => i.matched).length;
  }, [decodedIngredients]);

  // Toggle accordion card expansion
  const toggleExpand = (index) => {
    setExpandedIndex((prev) => (prev === index ? null : index));
  };

  if (!ingredientsText || decodedIngredients.length === 0) {
    return (
      <div
        className={`p-6 rounded-2xl border text-center ${
          isDark
            ? "bg-[#141824] border-white/10 text-stone-300"
            : "bg-stone-50 border-stone-200 text-stone-600"
        }`}
      >
        <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-50 text-[#FF8A24]" />
        <p className="text-sm font-semibold text-white">
          Ingredients not reported
        </p>
        <p className="text-xs text-stone-400 mt-1 max-w-sm mx-auto">
          Ingredient information was not declared for this product in the open database. Please check physical packaging.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      {/* ── Section Header & View Toggles ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-1 border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-[#FF8A24]/15 text-[#FF8A24] flex items-center justify-center shrink-0">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-bold tracking-tight text-white flex items-center gap-2">
              <span>INGREDIENTS DECODED</span>
              <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-[#FF8A24]/15 text-[#FFAD45] border border-[#FF8A24]/30">
                {matchedCount}/{decodedIngredients.length} Explained
              </span>
            </h4>
          </div>
        </div>

        {/* View Switcher: Decoded vs Raw Packaging Text */}
        <div className="flex items-center gap-1.5 self-start sm:self-auto bg-black/30 p-0.5 rounded-xl border border-white/10">
          <button
            type="button"
            onClick={() => setViewMode("decoded")}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              viewMode === "decoded"
                ? "bg-[#FF8A24] text-black shadow-xs"
                : "text-stone-400 hover:text-white"
            }`}
          >
            <BookOpen className="w-3 h-3" />
            <span>Decoded List</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("raw")}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              viewMode === "raw"
                ? "bg-[#FF8A24] text-black shadow-xs"
                : "text-stone-400 hover:text-white"
            }`}
          >
            <FileText className="w-3 h-3" />
            <span>Raw Label</span>
          </button>
        </div>
      </div>

      {/* ── RAW PACKAGING TEXT VIEW ── */}
      {viewMode === "raw" ? (
        <div
          className={`p-4 rounded-2xl border text-xs sm:text-[13px] leading-relaxed whitespace-normal break-words ${
            isDark
              ? "bg-[#141824] border-white/10 text-stone-200"
              : "bg-white border-[#EDE4D8] text-stone-800"
          }`}
        >
          <p className="font-mono text-[11px] text-stone-400 uppercase tracking-wider mb-2">
            Verbatim Packaging Declaration:
          </p>
          <p>{ingredientsText}</p>
        </div>
      ) : (
        /* ── DECODED LIST VIEW ── */
        <div className="space-y-2.5">
          {/* Quick Search if more than 5 ingredients */}
          {decodedIngredients.length > 5 && (
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search an ingredient..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full pl-9 pr-3 py-1.5 rounded-xl text-xs border transition-colors outline-none ${
                  isDark
                    ? "bg-[#121620] border-white/10 text-white placeholder-stone-500 focus:border-[#FF8A24]/60"
                    : "bg-white border-stone-200 text-stone-900 placeholder-stone-400 focus:border-[#FF8A24]"
                }`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-stone-400 hover:text-white"
                >
                  Clear
                </button>
              )}
            </div>
          )}

          {/* Ingredient Rows List */}
          <div className="space-y-2">
            {filteredIngredients.map((item, idx) => {
              const isExpanded = expandedIndex === idx;

              return (
                <div
                  key={`${item.rawName}-${idx}`}
                  className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                    isExpanded
                      ? isDark
                        ? "bg-[#1A1F2D] border-[#FF8A24]/40 shadow-lg shadow-black/40 ring-1 ring-[#FF8A24]/20"
                        : "bg-white border-[#FF8A24]/60 shadow-md ring-1 ring-[#FF8A24]/20"
                      : isDark
                      ? "bg-[#141824]/90 hover:bg-[#181D2A] border-white/5 hover:border-white/10"
                      : "bg-white hover:bg-stone-50 border-stone-200 hover:border-stone-300"
                  }`}
                >
                  {/* Row Header: Click to Toggle Expansion */}
                  <div
                    role="button"
                    tabIndex={0}
                    aria-expanded={isExpanded}
                    onClick={() => toggleExpand(idx)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        toggleExpand(idx);
                      }
                    }}
                    className="p-3 sm:p-3.5 flex items-start justify-between gap-3 cursor-pointer select-none group"
                  >
                    <div className="flex-1 min-w-0 pr-1">
                      {/* Original Ingredient Name */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-xs sm:text-[13px] text-white tracking-tight group-hover:text-[#FFAD45] transition-colors break-words">
                          {item.rawName}
                        </span>
                        {item.matched && item.category && (
                          <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-white/5 text-stone-400 border border-white/5 whitespace-nowrap">
                            {item.category}
                          </span>
                        )}
                      </div>

                      {/* 3-4 Word Short Explanation */}
                      <p
                        className={`text-xs mt-1 leading-snug transition-colors ${
                          item.matched
                            ? "text-[#FFB054] font-medium"
                            : "text-stone-400 italic text-[11px]"
                        }`}
                      >
                        {item.shortExplanation}
                      </p>
                    </div>

                    {/* Small Information Button (i) / Chevron */}
                    <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                      <button
                        type="button"
                        aria-label={`View details for ${item.rawName}`}
                        className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                          isExpanded
                            ? "bg-[#FF8A24] text-black shadow-xs rotate-180"
                            : item.matched
                            ? "bg-white/10 text-stone-300 group-hover:bg-[#FF8A24]/20 group-hover:text-[#FFAD45]"
                            : "bg-white/5 text-stone-400"
                        }`}
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <Info className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* ── EXPANDABLE DETAILS PANEL ── */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.22, ease: "easeOut" }}
                        className="border-t border-white/10 px-3.5 py-3 sm:px-4 sm:py-3.5 bg-black/20"
                      >
                        <div className="space-y-3 text-xs">
                          {/* Quick Explanation Highlight */}
                          <div className="flex items-start gap-2 p-2.5 rounded-xl bg-[#FF8A24]/10 border border-[#FF8A24]/20 text-[#FFAD45]">
                            <Sparkles className="w-4 h-4 shrink-0 mt-0.5 text-[#FF8A24]" />
                            <div>
                              <span className="font-bold text-[11px] block uppercase tracking-wider text-[#FF8A24]">
                                Quick Explanation
                              </span>
                              <span className="text-xs text-stone-200 font-medium">
                                {item.shortExplanation}
                              </span>
                            </div>
                          </div>

                          {/* What is it? */}
                          <div>
                            <h5 className="font-bold text-[11px] text-stone-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                              <HelpCircle className="w-3 h-3 text-[#FF8A24]" />
                              <span>What is it?</span>
                            </h5>
                            <p className="text-stone-300 leading-relaxed text-xs">
                              {item.whatItIs}
                            </p>
                          </div>

                          {/* Why is it used? */}
                          <div>
                            <h5 className="font-bold text-[11px] text-stone-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                              <BookOpen className="w-3 h-3 text-[#FF8A24]" />
                              <span>Why is it used?</span>
                            </h5>
                            <p className="text-stone-300 leading-relaxed text-xs">
                              {item.whyItIsUsed}
                            </p>
                          </div>

                          {/* What should you know? */}
                          <div>
                            <h5 className="font-bold text-[11px] text-stone-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                              <ShieldCheck className="w-3 h-3 text-[#FF8A24]" />
                              <span>What should you know?</span>
                            </h5>
                            <p className="text-stone-300 leading-relaxed text-xs">
                              {item.whatToKnow}
                            </p>
                          </div>

                          {/* Sources & References */}
                          {item.sources && item.sources.length > 0 && (
                            <div className="pt-2 border-t border-white/5 flex flex-wrap items-center gap-2 text-[10.5px] text-stone-400">
                              <span className="font-semibold text-stone-400">
                                Standards & References:
                              </span>
                              {item.sources.map((src, sIdx) => (
                                <span
                                  key={sIdx}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/5 border border-white/5 text-stone-300"
                                >
                                  <span>{src}</span>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}

            {filteredIngredients.length === 0 && (
              <div className="text-center py-6 text-stone-400 text-xs">
                No ingredients found matching "{searchQuery}".
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
