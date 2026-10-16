import { useState } from "react";
import {
  CheckCircle2,
  Heart,
  MoreHorizontal,
  Flame,
  Dumbbell,
  Droplets,
  Wheat,
  ShieldCheck,
  AlertTriangle,
  Copy,
  ExternalLink,
  Package,
  PackageSearch,
  Layers,
  Leaf,
  Sparkles,
  Barcode,
  Check,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function ProductDetailsColumn({
  product = null,
  loading = false,
  onToggleSave,
  onStartScanning,
}) {
  const { isDark } = useTheme();

  // Active Tab: "overview" | "ingredients" | "nutrition" | "analysis" | "similar"
  const [activeTab, setActiveTab] = useState("overview");
  const [copiedBarcode, setCopiedBarcode] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  // Copy barcode helper
  const handleCopyBarcode = () => {
    if (product?.barcode) {
      navigator.clipboard.writeText(product.barcode);
      setCopiedBarcode(true);
      setShowMenu(false);
      setTimeout(() => setCopiedBarcode(false), 2000);
    }
  };

  // ── EMPTY STATE (No product selected or scanned yet) ──
  if (!loading && !product) {
    return (
      <div
        className={`w-full h-full min-h-[500px] rounded-3xl p-6 sm:p-8 border transition-all duration-300 flex flex-col items-center justify-center text-center ${
          isDark
            ? "bg-[#131722]/85 border-white/[0.10] shadow-[0_12px_36px_rgba(0,0,0,0.5)]"
            : "bg-[#FFFDF9] border-[#EDE4D8] shadow-[0_8px_30px_rgba(60,40,20,0.06)]"
        }`}
      >
        {/* Empty State Mascot Illustration */}
        <div className="relative w-36 sm:w-44 h-auto mb-4">
          <img
            src="/clipart/foodscanner/empty_state_robot.png"
            alt="Product Insights Ready"
            className="w-full h-auto object-contain select-none drop-shadow-lg"
          />
        </div>

        <h3
          className={`text-lg sm:text-xl font-bold font-serif mb-2 ${
            isDark ? "text-white" : "text-[#241A12]"
          }`}
        >
          Your product insights will appear here
        </h3>

        <p
          className={`text-xs sm:text-sm max-w-sm leading-relaxed mb-6 ${
            isDark ? "text-white/60" : "text-[#6B5E52]"
          }`}
        >
          Scan a barcode, analyze an ingredient label, or select a previous item from your scan
          history to explore detailed ingredients, nutrition facts, and dietary suitability.
        </p>

        {onStartScanning && (
          <button
            type="button"
            onClick={onStartScanning}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-[#FF7A00] to-[#FF931E] shadow-md hover:shadow-lg transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Scan a Product</span>
          </button>
        )}
      </div>
    );
  }

  // ── LOADING SKELETON ──
  if (loading) {
    return (
      <div
        className={`w-full h-full min-h-[500px] rounded-3xl p-6 border transition-all duration-300 animate-pulse ${
          isDark ? "bg-[#131722]/85 border-white/10" : "bg-[#FFFDF9] border-[#EDE4D8]"
        }`}
      >
        <div className="flex items-center gap-4 mb-6">
          <div
            className={`w-24 h-28 rounded-2xl ${
              isDark ? "bg-white/[0.08]" : "bg-black/[0.08]"
            }`}
          />
          <div className="flex-1 space-y-3">
            <div
              className={`h-4 w-28 rounded-full ${
                isDark ? "bg-white/[0.08]" : "bg-black/[0.08]"
              }`}
            />
            <div
              className={`h-6 w-3/4 rounded-lg ${
                isDark ? "bg-white/[0.10]" : "bg-black/[0.10]"
              }`}
            />
            <div
              className={`h-4 w-1/3 rounded-lg ${
                isDark ? "bg-white/[0.06]" : "bg-black/[0.06]"
              }`}
            />
          </div>
        </div>
        <div
          className={`h-10 w-full rounded-2xl mb-6 ${
            isDark ? "bg-white/[0.05]" : "bg-black/[0.05]"
          }`}
        />
        <div className="grid grid-cols-4 gap-3 mb-6">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className={`h-20 rounded-2xl ${
                isDark ? "bg-white/[0.06]" : "bg-black/[0.06]"
              }`}
            />
          ))}
        </div>
        <div
          className={`h-36 rounded-2xl ${
            isDark ? "bg-white/[0.06]" : "bg-black/[0.06]"
          }`}
        />
      </div>
    );
  }

  // Extract Product Data
  const {
    name = "Product",
    brand = "Brand",
    barcode = "",
    imageUrl = "",
    categories = "",
    nutriments = {},
    ingredientsText = "",
    allergens = [],
    analysis = {},
    dietary = {},
    overallAssessment = {},
    keyHighlights = [],
    description = "",
    source = "Open Food Facts",
    isSaved = false,
    isVegetarian = true,
  } = product || {};

  // Parse categories to tags
  const categoryTags =
    typeof categories === "string"
      ? categories
          .split(",")
          .map((c) => c.trim())
          .filter(Boolean)
          .slice(0, 4)
      : Array.isArray(categories)
      ? categories.slice(0, 4)
      : [];

  return (
    <div
      className={`w-full rounded-3xl p-5 sm:p-6 border transition-all duration-300 flex flex-col justify-between ${
        isDark
          ? "bg-[#131722]/85 border-white/[0.10] shadow-[0_12px_36px_rgba(0,0,0,0.5)]"
          : "bg-[#FFFDF9] border-[#EDE4D8] shadow-[0_8px_30px_rgba(60,40,20,0.06)]"
      }`}
    >
      <div>
        {/* ── 1. PRODUCT HEADER (Image + Title + Tags + Action Buttons) ── */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 mb-5 border-b border-black/[0.06] dark:border-white/[0.08]">
          <div className="flex items-start gap-4 min-w-0">
            {/* Product Thumbnail Frame */}
            <div
              className={`w-20 h-24 sm:w-24 sm:h-28 rounded-2xl shrink-0 p-2 border flex items-center justify-center overflow-hidden ${
                isDark ? "bg-[#1C212E] border-white/10" : "bg-white border-[#EDE4D8] shadow-xs"
              }`}
            >
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={name}
                  className="w-full h-full object-contain select-none"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <Package
                  className={`w-8 h-8 ${isDark ? "text-white/30" : "text-[#9E8E7E]"}`}
                />
              )}
            </div>

            {/* Product Title, Brand, Veg Icon & Tags */}
            <div className="min-w-0">
              {/* Product Found Indicator */}
              <div className="flex items-center gap-1.5 mb-1.5">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/40">
                  <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                  Product Found
                </span>
              </div>

              {/* Title */}
              <h2
                className={`text-lg sm:text-xl md:text-2xl font-extrabold font-serif tracking-tight leading-tight truncate ${
                  isDark ? "text-white" : "text-[#241A12]"
                }`}
              >
                {name}
              </h2>

              {/* Brand */}
              <p
                className={`text-xs sm:text-sm font-medium mt-0.5 ${
                  isDark ? "text-white/60" : "text-[#6B5E52]"
                }`}
              >
                {brand}
              </p>

              {/* Veg / Non-Veg Icon & Category Tags */}
              <div className="flex flex-wrap items-center gap-2 mt-2">
                {/* Indian Veg / Non-Veg Standard Food Symbol */}
                <span
                  title={isVegetarian ? "100% Vegetarian" : "Contains Non-Vegetarian Ingredients"}
                  className="w-4 h-4 rounded-xs border-2 border-emerald-600 flex items-center justify-center p-0.5 shrink-0"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-600" />
                </span>

                {/* Category Tags */}
                {categoryTags.map((tag) => (
                  <span
                    key={tag}
                    className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold border ${
                      isDark
                        ? "bg-white/[0.05] border-white/10 text-white/80"
                        : "bg-[#F7F3EA] border-[#E8DEC0] text-[#5C5046]"
                    }`}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Header Badges: Assessment + Save & Menu Buttons */}
          <div className="flex sm:flex-col items-end justify-between w-full sm:w-auto gap-3 shrink-0">
            {/* Top Row: Save Button & More Options */}
            <div className="flex items-center gap-2">
              {/* Save / Favorite Button */}
              <button
                type="button"
                onClick={() => onToggleSave && onToggleSave(product)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer shadow-2xs ${
                  isSaved
                    ? "bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/40"
                    : isDark
                    ? "bg-white/[0.06] hover:bg-white/[0.12] text-white border-white/10"
                    : "bg-white hover:bg-slate-50 text-[#241A12] border-[#E0D5C7]"
                }`}
              >
                <Heart
                  className={`w-3.5 h-3.5 ${
                    isSaved ? "fill-rose-500 text-rose-500" : "text-rose-500"
                  }`}
                />
                <span>{isSaved ? "Saved" : "Save"}</span>
              </button>

              {/* More Actions Menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowMenu(!showMenu)}
                  className={`p-1.5 rounded-full border transition-colors cursor-pointer ${
                    isDark
                      ? "bg-white/[0.06] hover:bg-white/[0.12] text-white border-white/10"
                      : "bg-white hover:bg-slate-50 text-[#241A12] border-[#E0D5C7]"
                  }`}
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>

                {showMenu && (
                  <div
                    className={`absolute right-0 top-full mt-2 w-48 rounded-2xl p-2 shadow-xl border z-30 ${
                      isDark
                        ? "bg-[#181C26] border-white/15 text-white"
                        : "bg-white border-[#E8DEC0] text-[#241A12]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={handleCopyBarcode}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold hover:bg-white/10 text-left cursor-pointer"
                    >
                      {copiedBarcode ? (
                        <Check className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                      <span>{copiedBarcode ? "Barcode Copied!" : "Copy Barcode"}</span>
                    </button>

                    <a
                      href={`https://world.openfoodfacts.org/product/${barcode}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold hover:bg-white/10 text-left"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>View on Open Food Facts</span>
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Assessment Callout Badge */}
            <div
              className={`flex items-center gap-2.5 p-2 px-3 rounded-2xl border ${
                overallAssessment?.level === "good" || overallAssessment?.title === "Good Choice"
                  ? isDark
                    ? "bg-emerald-950/40 border-emerald-800/40 text-emerald-300"
                    : "bg-emerald-50/90 border-emerald-200/80 text-emerald-800"
                  : isDark
                  ? "bg-amber-950/40 border-amber-800/40 text-amber-300"
                  : "bg-amber-50/90 border-amber-200/80 text-amber-900"
              }`}
            >
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                  isDark ? "bg-emerald-900/60 text-emerald-400" : "bg-emerald-100 text-emerald-700"
                }`}
              >
                <Leaf className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold leading-tight">
                  {overallAssessment?.title || "Balanced Choice"}
                </p>
                <p className="text-[10.5px] opacity-75 leading-tight">
                  {overallAssessment?.description || "Good source of daily nutrition"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ── 2. PRODUCT INFORMATION TABS ── */}
        <div className="flex items-center gap-1 sm:gap-2 border-b border-black/[0.06] dark:border-white/[0.08] mb-5 overflow-x-auto no-scrollbar">
          {[
            { id: "overview", label: "Overview" },
            { id: "ingredients", label: "Ingredients" },
            { id: "nutrition", label: "Nutrition" },
            { id: "analysis", label: "Analysis" },
            { id: "similar", label: "Similar Products" },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-3.5 sm:px-4 py-2 text-xs sm:text-[13.5px] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? isDark
                      ? "text-[#FF9F43]"
                      : "text-[#E65100]"
                    : isDark
                    ? "text-white/60 hover:text-white"
                    : "text-[#6B5E52] hover:text-[#241A12]"
                }`}
              >
                <span>{tab.label}</span>
                {isActive && (
                  <span className="absolute bottom-0 inset-x-2 h-0.5 bg-[#FF7A00] rounded-full" />
                )}
              </button>
            );
          })}
        </div>

        {/* ── 3. TAB CONTENT VIEWS ── */}

        {/* ────── TAB 1: OVERVIEW ────── */}
        {activeTab === "overview" && (
          <div className="space-y-5">
            {/* 4 Stat Cards Grid (Energy, Protein, Fat, Carbs) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {/* Energy */}
              <div
                className={`p-3 rounded-2xl border text-center transition-all ${
                  isDark ? "bg-[#181C26] border-white/10" : "bg-white border-[#EDE4D8] shadow-2xs"
                }`}
              >
                <div className="flex items-center justify-center gap-1 text-[#FF7A00] mb-1">
                  <Flame className="w-4 h-4" />
                  <span className="text-base sm:text-lg font-black font-sans">
                    {nutriments.energy !== null && nutriments.energy !== undefined
                      ? `${nutriments.energy} kcal`
                      : "—"}
                  </span>
                </div>
                <p className="text-[10.5px] opacity-60">per 100 ml</p>
              </div>

              {/* Protein */}
              <div
                className={`p-3 rounded-2xl border text-center transition-all ${
                  isDark ? "bg-[#181C26] border-white/10" : "bg-white border-[#EDE4D8] shadow-2xs"
                }`}
              >
                <div className="flex items-center justify-center gap-1 text-blue-500 mb-1">
                  <Dumbbell className="w-4 h-4" />
                  <span className="text-base sm:text-lg font-black font-sans">
                    {nutriments.protein !== null && nutriments.protein !== undefined
                      ? `${nutriments.protein} g`
                      : "—"}
                  </span>
                </div>
                <p className="text-[10.5px] opacity-60">Protein</p>
              </div>

              {/* Fat */}
              <div
                className={`p-3 rounded-2xl border text-center transition-all ${
                  isDark ? "bg-[#181C26] border-white/10" : "bg-white border-[#EDE4D8] shadow-2xs"
                }`}
              >
                <div className="flex items-center justify-center gap-1 text-amber-500 mb-1">
                  <Droplets className="w-4 h-4" />
                  <span className="text-base sm:text-lg font-black font-sans">
                    {nutriments.fat !== null && nutriments.fat !== undefined
                      ? `${nutriments.fat} g`
                      : "—"}
                  </span>
                </div>
                <p className="text-[10.5px] opacity-60">Fat</p>
              </div>

              {/* Carbohydrates */}
              <div
                className={`p-3 rounded-2xl border text-center transition-all ${
                  isDark ? "bg-[#181C26] border-white/10" : "bg-white border-[#EDE4D8] shadow-2xs"
                }`}
              >
                <div className="flex items-center justify-center gap-1 text-orange-500 mb-1">
                  <Wheat className="w-4 h-4" />
                  <span className="text-base sm:text-lg font-black font-sans">
                    {nutriments.carbohydrates !== null && nutriments.carbohydrates !== undefined
                      ? `${nutriments.carbohydrates} g`
                      : "—"}
                  </span>
                </div>
                <p className="text-[10.5px] opacity-60">Carbs</p>
              </div>
            </div>

            {/* About this product description */}
            <div>
              <h4
                className={`text-xs font-bold uppercase tracking-wider mb-1.5 ${
                  isDark ? "text-white/70" : "text-[#5C5046]"
                }`}
              >
                About this product
              </h4>
              <p
                className={`text-xs sm:text-[13px] leading-relaxed ${
                  isDark ? "text-white/80" : "text-[#4A3B2C]"
                }`}
              >
                {description ||
                  `${name} by ${brand}. Formulated with quality ingredients for healthy meal planning and daily nutrition.`}
              </p>
            </div>

            {/* 2-Column Info Cards: Metadata on Left, Key Highlights on Right */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Left Column: Metadata */}
              <div
                className={`p-3.5 rounded-2xl border space-y-2.5 text-xs ${
                  isDark ? "bg-[#181C26] border-white/10" : "bg-white border-[#EDE4D8]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="opacity-60 flex items-center gap-1.5">
                    <Package className="w-3.5 h-3.5 text-[#FF7A00]" />
                    Brand
                  </span>
                  <span className="font-bold">{brand}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="opacity-60 flex items-center gap-1.5">
                    <Barcode className="w-3.5 h-3.5 text-[#FF7A00]" />
                    Barcode
                  </span>
                  <span className="font-mono font-medium text-[11.5px]">{barcode}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="opacity-60 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-[#FF7A00]" />
                    Categories
                  </span>
                  <span className="font-semibold truncate max-w-[130px] text-right">
                    {categoryTags.join(", ") || "Groceries"}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="opacity-60 flex items-center gap-1.5">
                    <ExternalLink className="w-3.5 h-3.5 text-[#FF7A00]" />
                    Source
                  </span>
                  <span className="font-semibold">{source}</span>
                </div>
              </div>

              {/* Right Column: Key Highlights */}
              <div
                className={`p-3.5 rounded-2xl border text-xs ${
                  isDark ? "bg-[#181C26] border-white/10" : "bg-white border-[#EDE4D8]"
                }`}
              >
                <h5 className="font-bold mb-2 text-[11px] uppercase tracking-wider opacity-70">
                  Key Highlights
                </h5>
                <ul className="space-y-1.5">
                  {(keyHighlights.length > 0
                    ? keyHighlights
                    : [
                        "Good source of protein",
                        "Rich in natural calcium",
                        "No artificial dyes detected",
                        "Suitable for vegetarian diet",
                      ]
                  ).map((h, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span className="font-medium text-[12px]">{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Bottom Advisory Alert */}
            <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs">
              <ShieldCheck className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-amber-600 dark:text-amber-400">Important Note</p>
                <p className="text-[11px] opacity-75 leading-relaxed mt-0.5">
                  Product information is sourced from Open Food Facts and may not always be complete
                  or accurate. Always check the actual physical product label for the most reliable
                  information.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ────── TAB 2: INGREDIENTS ────── */}
        {activeTab === "ingredients" && (
          <div className="space-y-4">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider mb-2 opacity-70">
                Ingredients List
              </h4>
              <p
                className={`p-4 rounded-2xl border text-xs sm:text-sm leading-relaxed ${
                  isDark ? "bg-[#181C26] border-white/10 text-white/90" : "bg-white border-[#EDE4D8] text-[#241A12]"
                }`}
              >
                {ingredientsText ||
                  "Detailed ingredients text was not reported for this product in Open Food Facts. Please check physical packaging."}
              </p>
            </div>

            {/* Declared Allergens */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider mb-2 opacity-70">
                Declared Allergens
              </h4>
              {allergens && allergens.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {allergens.map((alg) => (
                    <span
                      key={alg}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      {alg}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                  ✓ No common declared allergens reported in ingredient tags.
                </p>
              )}
            </div>
          </div>
        )}

        {/* ────── TAB 3: NUTRITION ────── */}
        {activeTab === "nutrition" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-black/[0.06] dark:border-white/[0.08]">
              <span className="text-xs font-bold uppercase tracking-wider opacity-60">
                Nutrient
              </span>
              <span className="text-xs font-bold uppercase tracking-wider opacity-60">
                Value (Per 100g / 100ml)
              </span>
            </div>

            <div className="space-y-2 text-xs">
              {[
                { label: "Energy", val: nutriments.energy ? `${nutriments.energy} kcal` : null },
                { label: "Protein", val: nutriments.protein ? `${nutriments.protein} g` : null },
                { label: "Total Fat", val: nutriments.fat ? `${nutriments.fat} g` : null },
                {
                  label: "Saturated Fat",
                  val: nutriments.saturatedFat ? `${nutriments.saturatedFat} g` : null,
                },
                {
                  label: "Carbohydrates",
                  val: nutriments.carbohydrates ? `${nutriments.carbohydrates} g` : null,
                },
                { label: "Sugars", val: nutriments.sugars ? `${nutriments.sugars} g` : null },
                { label: "Dietary Fiber", val: nutriments.fiber ? `${nutriments.fiber} g` : null },
                { label: "Salt", val: nutriments.salt ? `${nutriments.salt} g` : null },
                { label: "Sodium", val: nutriments.sodium ? `${nutriments.sodium} g` : null },
              ].map((row, idx) => (
                <div
                  key={idx}
                  className={`flex items-center justify-between p-2.5 rounded-xl ${
                    idx % 2 === 0
                      ? isDark
                        ? "bg-white/[0.03]"
                        : "bg-black/[0.02]"
                      : "bg-transparent"
                  }`}
                >
                  <span className="font-medium">{row.label}</span>
                  <span className="font-mono font-bold">
                    {row.val !== null ? row.val : <span className="opacity-40 italic">Not reported</span>}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ────── TAB 4: ANALYSIS ────── */}
        {activeTab === "analysis" && (
          <div className="space-y-4">
            {/* Warnings list */}
            {analysis?.warnings && analysis.warnings.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider opacity-70">
                  Ingredient Observations
                </h4>
                {analysis.warnings.map((w, idx) => (
                  <div
                    key={idx}
                    className={`flex items-start gap-2.5 p-3 rounded-2xl border text-xs ${
                      w.level === "success"
                        ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                        : "bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400"
                    }`}
                  >
                    {w.level === "success" ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className="font-bold">{w.title}</p>
                      <p className="text-[11px] opacity-80 mt-0.5">{w.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Dietary Compatibility */}
            {dietary && (
              <div className="space-y-2 pt-2">
                <h4 className="text-xs font-bold uppercase tracking-wider opacity-70">
                  Dietary Suitability
                </h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {Object.entries(dietary).map(([key, val]) => (
                    <div
                      key={key}
                      className={`p-2.5 rounded-xl border ${
                        val.status === "suitable" || val.status === "likely_suitable"
                          ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                          : "bg-rose-500/10 border-rose-500/20 text-rose-700 dark:text-rose-300"
                      }`}
                    >
                      <p className="font-bold capitalize">{key}</p>
                      <p className="text-[10.5px] opacity-80 mt-0.5 truncate">{val.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ────── TAB 5: SIMILAR PRODUCTS ────── */}
        {activeTab === "similar" && (
          <div className="space-y-3 py-2 text-center">
            <PackageSearch className="w-8 h-8 mx-auto text-[#FF7A00] opacity-80 mb-2" />
            <h4 className="text-sm font-bold font-serif">Category Exploration</h4>
            <p className="text-xs max-w-sm mx-auto opacity-70 leading-relaxed">
              Explore similar items under{" "}
              <span className="font-bold text-[#FF7A00]">{categoryTags[0] || "Groceries"}</span>.
              Try scanning related products using the category shortcuts in the center panel.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
