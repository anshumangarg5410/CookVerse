import { useState } from "react";
import { useNavigate } from "react-router-dom";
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
  Layers,
  Leaf,
  Sparkles,
  Barcode,
  Check,
  ChefHat,
  ArrowRight,
  Clock,
  ShieldAlert,
  Info,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";

/**
 * Curated real recipes using scanned products/ingredients
 */
function getSuggestedRecipes(productName = "", category = "") {
  const nameLower = (productName + " " + category).toLowerCase();

  if (nameLower.includes("milk") || nameLower.includes("dairy")) {
    return [
      {
        id: "rec-1",
        title: "Golden Turmeric Cardamom Latte",
        time: "10 mins",
        difficulty: "Easy",
        calories: "140 kcal",
        desc: "Warm spiced milk infused with fresh ground turmeric, cracked black pepper, and honey.",
      },
      {
        id: "rec-2",
        title: "Creamy Garlic Parmesan Sauce",
        time: "15 mins",
        difficulty: "Easy",
        calories: "210 kcal",
        desc: "Velvety homemade pasta sauce simmered with fresh milk, roasted garlic, and herbs.",
      },
      {
        id: "rec-3",
        title: "Mango Chia Pudding Bowl",
        time: "5 mins + chill",
        difficulty: "Quick",
        calories: "180 kcal",
        desc: "Nutrient-packed breakfast bowl with chia seeds hydrated in milk and fresh mango puree.",
      },
    ];
  }

  if (nameLower.includes("oil") || nameLower.includes("sunflower")) {
    return [
      {
        id: "rec-4",
        title: "Slow-Roasted Garlic & Herb Confit",
        time: "35 mins",
        difficulty: "Easy",
        calories: "120 kcal",
        desc: "Whole garlic cloves slowly poached in pure sunflower oil with rosemary and thyme.",
      },
      {
        id: "rec-5",
        title: "Crispy Sautéed Sesame Greens",
        time: "12 mins",
        difficulty: "Quick",
        calories: "95 kcal",
        desc: "Fresh Asian greens flash-seared at high heat in cooking oil with garlic and toasted sesame.",
      },
    ];
  }

  if (nameLower.includes("noodle") || nameLower.includes("maggi")) {
    return [
      {
        id: "rec-6",
        title: "Spicy Garlic Butter Stir-Fry Noodles",
        time: "12 mins",
        difficulty: "Easy",
        calories: "320 kcal",
        desc: "Wok-tossed noodles with bell peppers, spring onions, chili crunch, and aromatic garlic butter.",
      },
      {
        id: "rec-7",
        title: "Cheesy Masala Soupy Ramen",
        time: "10 mins",
        difficulty: "Quick",
        calories: "350 kcal",
        desc: "Rich spiced broth with melted mozzarella cheese, sweet corn, and soft-boiled egg.",
      },
    ];
  }

  if (nameLower.includes("coca") || nameLower.includes("coke") || nameLower.includes("soft drink") || nameLower.includes("beverage")) {
    return [
      {
        id: "rec-8",
        title: "Slow-Cooked BBQ Glazed Jackfruit",
        time: "45 mins",
        difficulty: "Medium",
        calories: "220 kcal",
        desc: "Tender pulled jackfruit simmered in a caramelized barbecue reduction using carbonated cola.",
      },
    ];
  }

  return [
    {
      id: "rec-gen-1",
      title: `Chef's Creation with ${productName || "Ingredient"}`,
      time: "20 mins",
      difficulty: "Easy",
      calories: "250 kcal",
      desc: `Delicious balanced meal crafted around ${productName || "this ingredient"} for your weekly plan.`,
    },
  ];
}

export default function ProductDetailsColumn({
  product = null,
  loading = false,
  onToggleSave,
  onStartScanning,
}) {
  const { isDark } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();

  // 5 Active Tabs matching specifications: Overview, Ingredients, Nutrition, Health Insights, Recipes
  const [activeTab, setActiveTab] = useState("overview");
  const [copiedBarcode, setCopiedBarcode] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  // User profile saved allergens
  const userAllergies = Array.isArray(user?.preferences?.allergies)
    ? user.preferences.allergies
    : Array.isArray(user?.allergies)
    ? user.allergies
    : [];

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
            ? "bg-[#141822]/90 border-white/[0.10] shadow-[0_12px_36px_rgba(0,0,0,0.5)]"
            : "bg-[#FFFDF9] border-[#EDE4D8] shadow-[0_8px_30px_rgba(60,40,20,0.06)]"
        }`}
      >
        <div className="relative w-32 sm:w-36 h-auto mb-4">
          <img
            src="/assets/ingredient-scanner/scanner_chef_milk.png"
            alt="Product Insights Ready"
            className="w-full h-auto object-contain select-none drop-shadow-md"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        </div>

        <h3
          className={`text-lg sm:text-xl font-bold font-serif mb-2 ${
            isDark ? "text-white" : "text-stone-900"
          }`}
        >
          Your product insights will appear here.
        </h3>

        <p
          className={`text-xs sm:text-sm max-w-sm leading-relaxed mb-6 ${
            isDark ? "text-stone-400" : "text-stone-600"
          }`}
        >
          Scan a barcode, upload a label, or enter product details to get started.
        </p>

        {onStartScanning && (
          <button
            type="button"
            onClick={onStartScanning}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-[#FF7A00] to-[#FF922E] shadow-md hover:shadow-lg transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Start Scanning</span>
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
          isDark ? "bg-[#141822]/90 border-white/10" : "bg-[#FFFDF9] border-[#EDE4D8]"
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
    keyInsights = [],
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

  // Serving size reference
  const servingSizeLabel = product?.quantity || "per 100 ml";

  // Check matching user allergens
  const matchingAllergens = allergens.filter((alg) =>
    userAllergies.some((userAlg) => userAlg.toLowerCase() === alg.toLowerCase())
  );

  // Suggested recipes for this product
  const suggestedRecipes = getSuggestedRecipes(name, categories);

  // Fallback key insights if not explicitly in product object
  const displayInsights =
    Array.isArray(keyInsights) && keyInsights.length > 0
      ? keyInsights
      : [
          {
            title: "Rich in Calcium",
            desc: "Supports bone health",
            icon: "leaf",
            color: "emerald",
          },
          {
            title: "Good Source of Protein",
            desc: "Helps in muscle building",
            icon: "dumbbell",
            color: "blue",
          },
          {
            title: "Low Sugar",
            desc: "Naturally low in sugar",
            icon: "shield",
            color: "amber",
          },
          {
            title: "Contains Essential Nutrients",
            desc: "Vitamins and minerals",
            icon: "sparkles",
            color: "purple",
          },
        ];

  return (
    <div
      className={`w-full rounded-3xl p-5 sm:p-6 border transition-all duration-300 flex flex-col justify-between ${
        isDark
          ? "bg-[#141822]/90 border-white/[0.10] shadow-[0_12px_36px_rgba(0,0,0,0.5)]"
          : "bg-[#FFFDF9] border-[#EDE4D8] shadow-[0_8px_30px_rgba(60,40,20,0.06)]"
      }`}
    >
      <div>
        {/* ── 1. PRODUCT HEADER (Image + Title + Tags + Action Buttons) ── */}
        <div className="flex flex-col sm:flex-row items-start justify-between gap-4 pb-4 mb-4 border-b border-black/[0.06] dark:border-white/[0.08]">
          <div className="flex items-start gap-4 min-w-0">
            {/* Product Thumbnail Frame */}
            <div
              className={`w-20 h-24 sm:w-22 sm:h-26 rounded-2xl shrink-0 p-2 border flex items-center justify-center overflow-hidden ${
                isDark ? "bg-[#1C212E] border-white/10" : "bg-white border-[#EDE4D8] shadow-2xs"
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
                  className={`w-8 h-8 ${isDark ? "text-stone-500" : "text-stone-400"}`}
                />
              )}
            </div>

            {/* Product Title, Brand, Veg Icon & Tags */}
            <div className="min-w-0">
              {/* Product Found Indicator */}
              <div className="flex items-center gap-1.5 mb-1">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/40">
                  <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                  Product Found
                </span>
              </div>

              {/* Title */}
              <h2
                className={`text-lg sm:text-xl font-extrabold font-serif tracking-tight leading-tight truncate ${
                  isDark ? "text-white" : "text-stone-900"
                }`}
              >
                {name}
              </h2>

              {/* Brand */}
              <p
                className={`text-xs sm:text-[13px] font-medium mt-0.5 ${
                  isDark ? "text-stone-400" : "text-stone-500"
                }`}
              >
                {brand}
              </p>

              {/* Category Tags */}
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                {categoryTags.map((tag) => (
                  <span
                    key={tag}
                    className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold border ${
                      isDark
                        ? "bg-white/[0.05] border-white/10 text-stone-300"
                        : "bg-[#F7F3EA] border-[#E8DEC0] text-stone-700"
                    }`}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Header Badges: Save + More Menu + Assessment Pill */}
          <div className="flex sm:flex-col items-end justify-between w-full sm:w-auto gap-2.5 shrink-0">
            {/* Top Row: Save Button & More Options */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleSave && onToggleSave(product)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer shadow-2xs ${
                  isSaved
                    ? "bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/40"
                    : isDark
                    ? "bg-white/[0.06] hover:bg-white/[0.12] text-white border-white/10"
                    : "bg-white hover:bg-stone-50 text-stone-800 border-stone-200"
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
                      : "bg-white hover:bg-stone-50 text-stone-800 border-stone-200"
                  }`}
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>

                {showMenu && (
                  <div
                    className={`absolute right-0 top-full mt-2 w-48 rounded-2xl p-2 shadow-xl border z-30 ${
                      isDark
                        ? "bg-[#181C26] border-white/15 text-white"
                        : "bg-white border-[#E8DEC0] text-stone-900"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={handleCopyBarcode}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/10 text-left cursor-pointer"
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
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/10 text-left"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Open Food Facts</span>
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Assessment Callout Badge ("Good Choice") */}
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-2xl border ${
                overallAssessment?.level === "good" || overallAssessment?.title === "Good Choice"
                  ? isDark
                    ? "bg-emerald-950/40 border-emerald-800/40 text-emerald-300"
                    : "bg-emerald-50/90 border-emerald-200/80 text-emerald-800"
                  : isDark
                  ? "bg-amber-950/40 border-amber-800/40 text-amber-300"
                  : "bg-amber-50/90 border-amber-200/80 text-amber-900"
              }`}
            >
              <Leaf className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <div>
                <p className="text-[11px] font-bold leading-tight">
                  {overallAssessment?.title || "Good Choice"}
                </p>
                <p className="text-[10px] opacity-75 leading-tight truncate max-w-[160px]">
                  {overallAssessment?.description || "Good source of protein and calcium"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ── 2. PRODUCT INFORMATION TABS (5 TABS) ── */}
        <div className="flex items-center gap-1 sm:gap-2 border-b border-black/[0.06] dark:border-white/[0.08] mb-5 overflow-x-auto no-scrollbar">
          {[
            { id: "overview", label: "Overview" },
            { id: "ingredients", label: "Ingredients" },
            { id: "nutrition", label: "Nutrition" },
            { id: "health", label: "Health Insights" },
            { id: "recipes", label: "Recipes" },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-3.5 sm:px-4 py-2 text-xs sm:text-[13px] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? isDark
                      ? "text-[#FFA654]"
                      : "text-[#E65100]"
                    : isDark
                    ? "text-stone-400 hover:text-white"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                <span>{tab.label}</span>
                {isActive && (
                  <span className="absolute bottom-0 inset-x-2 h-0.5 bg-[#FF922E] rounded-full" />
                )}
              </button>
            );
          })}
        </div>

        {/* ── 3. TAB CONTENT VIEWS ── */}

        {/* ────── TAB 1: OVERVIEW ────── */}
        {activeTab === "overview" && (
          <div className="space-y-4">
            {/* 4 Stat Cards (Calories, Protein, Fat, Carbs) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {/* Calories */}
              <div
                className={`p-3 rounded-2xl border text-center transition-all ${
                  isDark ? "bg-[#181C26] border-white/10" : "bg-white border-[#EDE4D8] shadow-2xs"
                }`}
              >
                <div className="flex items-center justify-center gap-1 text-[#FF922E] mb-1">
                  <Flame className="w-4 h-4" />
                  <span className="text-base sm:text-lg font-black font-sans">
                    {nutriments.energy !== null && nutriments.energy !== undefined
                      ? `${nutriments.energy} kcal`
                      : "Not available"}
                  </span>
                </div>
                <p className="text-[10px] text-stone-500 dark:text-stone-400">
                  {servingSizeLabel.includes("ml") ? "per 100 ml" : "per 100 g"}
                </p>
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
                      : "Not available"}
                  </span>
                </div>
                <p className="text-[10px] text-stone-500 dark:text-stone-400">Protein</p>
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
                      : "Not available"}
                  </span>
                </div>
                <p className="text-[10px] text-stone-500 dark:text-stone-400">Fat</p>
              </div>

              {/* Carbs */}
              <div
                className={`p-3 rounded-2xl border text-center transition-all ${
                  isDark ? "bg-[#181C26] border-white/10" : "bg-white border-[#EDE4D8] shadow-2xs"
                }`}
              >
                <div className="flex items-center justify-center gap-1 text-purple-500 mb-1">
                  <Wheat className="w-4 h-4" />
                  <span className="text-base sm:text-lg font-black font-sans">
                    {nutriments.carbohydrates !== null && nutriments.carbohydrates !== undefined
                      ? `${nutriments.carbohydrates} g`
                      : "Not available"}
                  </span>
                </div>
                <p className="text-[10px] text-stone-500 dark:text-stone-400">Carbs</p>
              </div>
            </div>

            {/* About this product */}
            <div>
              <h4
                className={`text-[11px] font-bold uppercase tracking-wider mb-1 ${
                  isDark ? "text-stone-400" : "text-stone-500"
                }`}
              >
                ABOUT THIS PRODUCT
              </h4>
              <p
                className={`text-xs sm:text-[13px] leading-relaxed ${
                  isDark ? "text-stone-300" : "text-stone-700"
                }`}
              >
                {description ||
                  `${name} is a standard product with consistent quality and nutritional value. It is a popular choice for daily nutrition.`}
              </p>
            </div>

            {/* Key Insights (2x2 Grid matching reference design) */}
            <div>
              <h4
                className={`text-[11px] font-bold uppercase tracking-wider mb-2 ${
                  isDark ? "text-stone-400" : "text-stone-500"
                }`}
              >
                Key Insights
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {displayInsights.map((insight, idx) => (
                  <div
                    key={idx}
                    className={`flex items-start gap-2.5 p-3 rounded-2xl border transition-all ${
                      isDark
                        ? "bg-[#181C26] border-white/10 hover:border-white/20"
                        : "bg-white border-[#EDE4D8] shadow-2xs hover:border-[#E0D5C7]"
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                        insight.color === "emerald"
                          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                          : insight.color === "blue"
                          ? "bg-blue-500/15 text-blue-600 dark:text-blue-400"
                          : insight.color === "amber"
                          ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                          : "bg-purple-500/15 text-purple-600 dark:text-purple-400"
                      }`}
                    >
                      {insight.icon === "leaf" ? (
                        <Leaf className="w-3.5 h-3.5" />
                      ) : insight.icon === "dumbbell" ? (
                        <Dumbbell className="w-3.5 h-3.5" />
                      ) : insight.icon === "shield" ? (
                        <ShieldCheck className="w-3.5 h-3.5" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h5
                        className={`text-xs font-bold leading-tight ${
                          isDark ? "text-stone-200" : "text-stone-900"
                        }`}
                      >
                        {insight.title}
                      </h5>
                      <p
                        className={`text-[10.5px] leading-tight mt-0.5 ${
                          isDark ? "text-stone-400" : "text-stone-500"
                        }`}
                      >
                        {insight.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ────── TAB 2: INGREDIENTS ────── */}
        {activeTab === "ingredients" && (
          <div className="space-y-4">
            {/* Allergen Warning Banner if matching user allergies */}
            {matchingAllergens.length > 0 && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-600 dark:text-red-400 text-xs">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Declared Allergen Warning</p>
                  <p className="text-[11px] leading-tight mt-0.5">
                    This product contains <strong>{matchingAllergens.join(", ")}</strong>, which matches
                    your saved allergy preferences.
                  </p>
                </div>
              </div>
            )}

            {/* Ingredients text */}
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider mb-2 opacity-70">
                Ingredients List
              </h4>
              <p
                className={`p-3.5 rounded-2xl border text-xs sm:text-[13px] leading-relaxed ${
                  isDark
                    ? "bg-[#181C26] border-white/10 text-stone-200"
                    : "bg-white border-[#EDE4D8] text-stone-800"
                }`}
              >
                {ingredientsText || "Ingredients not reported for this product in database. Please check physical packaging."}
              </p>
            </div>

            {/* Declared Allergens List */}
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider mb-2 opacity-70">
                Declared Allergens
              </h4>
              {allergens && allergens.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {allergens.map((alg) => {
                    const isUserAllergy = userAllergies.some(
                      (u) => u.toLowerCase() === alg.toLowerCase()
                    );
                    return (
                      <span
                        key={alg}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                          isUserAllergy
                            ? "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30"
                            : "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30"
                        }`}
                      >
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>{alg}</span>
                        {isUserAllergy && <span className="text-[10px] font-normal">(In your profile)</span>}
                      </span>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                  ✓ No common declared allergens reported in available data.
                </p>
              )}
            </div>

            {/* Disclaimer */}
            <div className="flex items-start gap-2 p-2.5 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] text-[10.5px] opacity-75">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-stone-400" />
              <span>
                Missing ingredient information must not be interpreted as proof that a product is allergen-free. Packaged food formulations may change.
              </span>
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
                Value ({servingSizeLabel})
              </span>
            </div>

            <div className="space-y-2 text-xs">
              {[
                { label: "Calories", val: nutriments.energy ? `${nutriments.energy} kcal` : null },
                { label: "Protein", val: nutriments.protein !== null && nutriments.protein !== undefined ? `${nutriments.protein} g` : null },
                { label: "Total Fat", val: nutriments.fat !== null && nutriments.fat !== undefined ? `${nutriments.fat} g` : null },
                {
                  label: "Saturated Fat",
                  val: nutriments.saturatedFat !== null && nutriments.saturatedFat !== undefined ? `${nutriments.saturatedFat} g` : null,
                },
                {
                  label: "Carbohydrates",
                  val: nutriments.carbohydrates !== null && nutriments.carbohydrates !== undefined ? `${nutriments.carbohydrates} g` : null,
                },
                { label: "Total Sugars", val: nutriments.sugars !== null && nutriments.sugars !== undefined ? `${nutriments.sugars} g` : null },
                { label: "Dietary Fiber", val: nutriments.fiber !== null && nutriments.fiber !== undefined ? `${nutriments.fiber} g` : null },
                { label: "Salt", val: nutriments.salt !== null && nutriments.salt !== undefined ? `${nutriments.salt} g` : null },
                { label: "Sodium", val: nutriments.sodium !== null && nutriments.sodium !== undefined ? `${nutriments.sodium} g` : null },
              ].map((row, idx) => (
                <div
                  key={idx}
                  className={`flex items-center justify-between p-2 rounded-xl ${
                    idx % 2 === 0
                      ? isDark
                        ? "bg-white/[0.03]"
                        : "bg-black/[0.02]"
                      : "bg-transparent"
                  }`}
                >
                  <span className="font-medium text-stone-700 dark:text-stone-300">{row.label}</span>
                  <span className="font-mono font-bold">
                    {row.val !== null ? row.val : <span className="opacity-40 italic">Not available</span>}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ────── TAB 4: HEALTH INSIGHTS ────── */}
        {activeTab === "health" && (
          <div className="space-y-4">
            {/* Qualified Evidence-based Observations */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider opacity-70">
                Nutritional Observations
              </h4>
              <div className="space-y-2">
                {nutriments.protein !== null && nutriments.protein >= 3 && (
                  <div className="p-3 rounded-2xl border text-xs bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-300 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Higher in Protein</p>
                      <p className="text-[11px] opacity-80 mt-0.5">
                        Contains {nutriments.protein}g protein per {servingSizeLabel}. Supports everyday muscle and body maintenance.
                      </p>
                    </div>
                  </div>
                )}

                {nutriments.sugars !== null && nutriments.sugars > 10 ? (
                  <div className="p-3 rounded-2xl border text-xs bg-amber-500/10 border-amber-500/25 text-amber-700 dark:text-amber-300 flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Contains Added Sugar</p>
                      <p className="text-[11px] opacity-80 mt-0.5">
                        Contains {nutriments.sugars}g sugar per {servingSizeLabel}. Moderate intake recommended if monitoring daily sugar intake.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded-2xl border text-xs bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-300 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Moderate or Low Sugar</p>
                      <p className="text-[11px] opacity-80 mt-0.5">
                        Contains {nutriments.sugars !== null ? `${nutriments.sugars}g` : "minimal"} sugars per {servingSizeLabel}.
                      </p>
                    </div>
                  </div>
                )}

                {allergens.length > 0 && (
                  <div className="p-3 rounded-2xl border text-xs bg-amber-500/10 border-amber-500/25 text-amber-700 dark:text-amber-300 flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Declared Allergen Present</p>
                      <p className="text-[11px] opacity-80 mt-0.5">
                        Contains: {allergens.join(", ")}. Review ingredient breakdown if sensitive.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Dietary Suitability Breakdown */}
            {dietary && Object.keys(dietary).length > 0 && (
              <div className="space-y-2 pt-1">
                <h4 className="text-xs font-bold uppercase tracking-wider opacity-70">
                  Dietary Compatibility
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

        {/* ────── TAB 5: RECIPES ────── */}
        {activeTab === "recipes" && (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider opacity-70">
                  Suggested Recipes
                </h4>
                <p className="text-[11px] text-stone-500 dark:text-stone-400">
                  Creative meal ideas using {name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate(`/recipes?q=${encodeURIComponent(name)}`)}
                className="text-xs font-bold text-[#FF922E] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>AI Kitchen</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2.5">
              {suggestedRecipes.map((rec) => (
                <div
                  key={rec.id}
                  onClick={() => navigate(`/recipes?q=${encodeURIComponent(rec.title)}`)}
                  className={`p-3 rounded-2xl border transition-all duration-200 cursor-pointer group ${
                    isDark
                      ? "bg-[#181C26] border-white/10 hover:border-[#FF922E]/40"
                      : "bg-white border-[#EDE4D8] hover:border-[#FF922E]/50 shadow-2xs"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <ChefHat className="w-4 h-4 text-[#FF922E] shrink-0" />
                      <h5 className="text-xs sm:text-[13px] font-bold group-hover:text-[#FF922E] transition-colors">
                        {rec.title}
                      </h5>
                    </div>
                    <div className="flex items-center gap-1 text-[10.5px] font-medium text-stone-500 shrink-0">
                      <Clock className="w-3 h-3" />
                      <span>{rec.time}</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-stone-600 dark:text-stone-400 mt-1 leading-snug">
                    {rec.desc}
                  </p>
                </div>
              ))}
            </div>

            {/* AI Generator CTA button */}
            <button
              type="button"
              onClick={() => navigate(`/recipes?q=${encodeURIComponent(name)}`)}
              className="w-full py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 text-white bg-gradient-to-r from-[#FF7A00] to-[#FF922E] shadow-sm hover:shadow transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Generate AI Recipe with this Ingredient</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
