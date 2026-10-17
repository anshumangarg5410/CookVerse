import { useState } from "react";
import { History, ChevronRight, Trash2, ArrowRight, PackageSearch, Sparkles } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

/**
 * Format relative date time (e.g. "Scanned 2 hours ago", "Scanned 1 day ago")
 */
function formatScanTime(dateString) {
  if (!dateString) return "Scanned recently";
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffSeconds = Math.floor((now - date) / 1000);

    if (diffSeconds < 60) return "Just now";
    const diffMinutes = Math.floor(diffSeconds / 60);
    if (diffMinutes < 60) return `Scanned ${diffMinutes}m ago`;
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `Scanned ${diffHours} ${diffHours === 1 ? "hour" : "hours"} ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `Scanned ${diffDays} ${diffDays === 1 ? "day" : "days"} ago`;
    const diffWeeks = Math.floor(diffDays / 7);
    return `Scanned ${diffWeeks} ${diffWeeks === 1 ? "week" : "weeks"} ago`;
  } catch {
    return "Scanned recently";
  }
}

/**
 * RecentScansColumn Component
 * Displays authenticated user's scan history with:
 * - Product thumbnail, title, brand, relative timestamp
 * - Active selected state indicator
 * - Delete single item & Clear all actions
 * - Loading skeleton & empty state
 */
export default function RecentScansColumn({
  history = [],
  loading = false,
  selectedBarcode = null,
  onSelectScan,
  onDeleteScan,
  onStartScanner,
}) {
  const { isDark } = useTheme();
  const [showAll, setShowAll] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  const displayedHistory = showAll ? history : history.slice(0, 6);

  return (
    <div
      className={`w-full rounded-3xl p-4 sm:p-5 border transition-all duration-300 flex flex-col justify-between ${
        isDark
          ? "bg-[#131722]/85 border-white/[0.10] shadow-[0_12px_36px_rgba(0,0,0,0.5)]"
          : "bg-[#FFFDF9] border-[#EDE4D8] shadow-[0_8px_30px_rgba(60,40,20,0.06)]"
      }`}
    >
      <div>
        {/* Header: Title + History Icon + View All */}
        <div className="flex items-center justify-between gap-2 pb-4 mb-3 border-b border-black/[0.06] dark:border-white/[0.08]">
          <div className="flex items-center gap-2">
            <History
              className={`w-4 h-4 ${isDark ? "text-[#FF9F43]" : "text-[#FF7A00]"}`}
            />
            <h2
              className={`text-base sm:text-lg font-bold font-serif tracking-tight ${
                isDark ? "text-white" : "text-[#241A12]"
              }`}
            >
              Recent Scans
            </h2>
          </div>

          {history.length > 0 && (
            <button
              type="button"
              onClick={() => setShowAll(!showAll)}
              className={`text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                isDark
                  ? "text-stone-400 hover:text-[#FFA654]"
                  : "text-stone-500 hover:text-[#FF922E]"
              }`}
            >
              <span>{showAll ? "Show Less" : "View All"}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Loading Skeletons */}
        {loading && (
          <div className="space-y-3 py-2">
            {[1, 2, 3, 4, 5].map((idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 p-2.5 rounded-2xl animate-pulse"
              >
                <div
                  className={`w-12 h-12 rounded-xl shrink-0 ${
                    isDark ? "bg-white/[0.06]" : "bg-black/[0.06]"
                  }`}
                />
                <div className="flex-1 space-y-2">
                  <div
                    className={`h-3.5 w-3/4 rounded ${
                      isDark ? "bg-white/[0.08]" : "bg-black/[0.08]"
                    }`}
                  />
                  <div
                    className={`h-2.5 w-1/2 rounded ${
                      isDark ? "bg-white/[0.05]" : "bg-black/[0.05]"
                    }`}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && history.length === 0 && (
          <div className="py-8 px-2 flex flex-col items-center text-center">
            <div
              className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-3 ${
                isDark ? "bg-white/[0.06] text-white/40" : "bg-amber-100/60 text-amber-800"
              }`}
            >
              <PackageSearch className="w-7 h-7" />
            </div>
            <h3
              className={`text-sm sm:text-base font-bold mb-1 ${
                isDark ? "text-white" : "text-[#241A12]"
              }`}
            >
              No scans yet
            </h3>
            <p
              className={`text-xs max-w-[220px] leading-relaxed mb-4 ${
                isDark ? "text-white/60" : "text-[#6B5E52]"
              }`}
            >
              Scan your first product to explore its ingredients and nutrition.
            </p>
            {onStartScanner && (
              <button
                type="button"
                onClick={onStartScanner}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#FF7A00] to-[#FF931E] shadow-sm hover:shadow transition-all cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Start Scanning</span>
              </button>
            )}
          </div>
        )}

        {/* History List */}
        {!loading && history.length > 0 && (
          <div className="space-y-2">
            {displayedHistory.map((item) => {
              const isSelected = String(selectedBarcode) === String(item.barcode);

              return (
                <div
                  key={`${item.barcode}-${item.scannedAt || ""}`}
                  onClick={() => onSelectScan(item.barcode)}
                  className={`group relative flex items-center justify-between p-2.5 sm:p-3 rounded-2xl transition-all duration-200 cursor-pointer border ${
                    isSelected
                      ? isDark
                        ? "bg-[#FF9F43]/15 border-[#FF9F43]/50 shadow-[0_0_15px_rgba(255,159,67,0.15)]"
                        : "bg-[#FFF3E5] border-[#FFB266] shadow-xs"
                      : isDark
                      ? "bg-white/[0.03] hover:bg-white/[0.07] border-transparent hover:border-white/10"
                      : "bg-white/80 hover:bg-white border-[#F2ECE1] hover:border-[#E8DFD0] shadow-2xs"
                  }`}
                >
                  {/* Thumbnail + Details */}
                  <div className="flex items-center gap-3 min-w-0 pr-2">
                    {/* Thumbnail */}
                    <div
                      className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl shrink-0 overflow-hidden flex items-center justify-center p-1 border ${
                        isDark ? "bg-[#1C212E] border-white/10" : "bg-white border-[#EDE4D8]"
                      }`}
                    >
                      {item.imageUrl ? (
                        <img
                          src={
                            item.imageUrl.startsWith("http") && (item.name || "").toLowerCase().includes("milk")
                              ? "/assets/ingredient-scanner/product_milk.png"
                              : item.imageUrl
                          }
                          alt={item.name}
                          className="w-full h-full object-contain select-none"
                          onError={(e) => {
                            const nameLower = (item.name || "").toLowerCase();
                            if (nameLower.includes("milk")) {
                              e.currentTarget.src = "/assets/ingredient-scanner/product_milk.png";
                            } else if (nameLower.includes("coca") || nameLower.includes("coke")) {
                              e.currentTarget.src = "/assets/ingredient-scanner/product_coke.png";
                            } else if (nameLower.includes("lays") || nameLower.includes("chips")) {
                              e.currentTarget.src = "/assets/ingredient-scanner/product_chips.png";
                            } else if (nameLower.includes("maggi") || nameLower.includes("noodle")) {
                              e.currentTarget.src = "/assets/ingredient-scanner/product_noodles.png";
                            } else if (nameLower.includes("oil") || nameLower.includes("fortune")) {
                              e.currentTarget.src = "/assets/ingredient-scanner/product_oil.png";
                            } else {
                              e.currentTarget.style.display = "none";
                            }
                          }}
                        />
                      ) : (
                        <PackageSearch
                          className={`w-5 h-5 ${isDark ? "text-white/30" : "text-[#9E8E7E]"}`}
                        />
                      )}
                    </div>

                    {/* Text Details */}
                    <div className="min-w-0">
                      <h4
                        className={`text-xs sm:text-[13.5px] font-bold truncate leading-tight transition-colors ${
                          isSelected
                            ? isDark
                              ? "text-[#FF9F43]"
                              : "text-[#E65100]"
                            : isDark
                            ? "text-white group-hover:text-white"
                            : "text-[#241A12] group-hover:text-black"
                        }`}
                      >
                        {item.name || "Product"}
                      </h4>
                      <p
                        className={`text-[11px] truncate mt-0.5 ${
                          isDark ? "text-white/60" : "text-[#7A6C5F]"
                        }`}
                      >
                        {item.brand || "Verified Brand"}
                      </p>
                      <p
                        className={`text-[10px] mt-0.5 ${
                          isDark ? "text-white/40" : "text-[#9E8E7E]"
                        }`}
                      >
                        {formatScanTime(item.scannedAt)}
                      </p>
                    </div>
                  </div>

                  {/* Actions & Chevron */}
                  <div className="flex items-center gap-1 shrink-0">
                    {onDeleteScan && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setItemToDelete(item.barcode);
                        }}
                        className={`p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/10 text-red-500 cursor-pointer`}
                        title="Remove from history"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <ChevronRight
                      className={`w-4 h-4 transition-transform duration-200 ${
                        isSelected
                          ? isDark
                            ? "text-[#FF9F43] translate-x-0.5"
                            : "text-[#E65100] translate-x-0.5"
                          : isDark
                          ? "text-white/30 group-hover:text-white/60"
                          : "text-[#BDB0A2] group-hover:text-[#5C5046]"
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {itemToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div
            className={`w-full max-w-sm rounded-3xl p-5 shadow-2xl border ${
              isDark ? "bg-[#181C26] border-white/15 text-white" : "bg-white border-slate-200 text-slate-800"
            }`}
          >
            <h4 className="text-base font-bold font-serif mb-2">Remove from history?</h4>
            <p className="text-xs text-opacity-70 opacity-70 mb-4 leading-relaxed">
              This will remove this product from your recent scans. You can always scan it again at any time.
            </p>
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setItemToDelete(null)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                  isDark ? "border-white/10 hover:bg-white/10" : "border-slate-200 hover:bg-slate-100"
                }`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteScan(itemToDelete);
                  setItemToDelete(null);
                }}
                className="px-4 py-1.5 rounded-full text-xs font-bold text-white bg-red-600 hover:bg-red-700 transition-colors cursor-pointer"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
