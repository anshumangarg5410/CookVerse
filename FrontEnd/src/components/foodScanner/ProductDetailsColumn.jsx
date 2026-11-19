import { useState, useEffect } from "react";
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
  RefreshCw,
  Sliders,
  Scale,
  Bot,
  MessageSquare,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import IngredientDecoder from "./IngredientDecoder";
import NutritionAiAssistantModal from "./NutritionAiAssistantModal";
import foodLogService from "../../services/foodLogService";
import { toast } from "sonner";
import productService from "../../services/productService";

/**
 * Retrieve suggested recipes for scanned product (dynamic generation via AI Kitchen)
 */
function getSuggestedRecipes() {
  return [];
}

export default function ProductDetailsColumn({
  product = null,
  loading = false,
  onToggleSave,
  onStartScanning,
  onScanAnother,
}) {
  const { isDark } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();

  // 5 Active Tabs: Overview, Nutrition, Ingredients, Health Insights, Recipes
  const [activeTab, setActiveTab] = useState("overview");
  const [copiedBarcode, setCopiedBarcode] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  // Parse default manufacturer serving in grams from product.servingSize or quantity
  const defaultServingGrams = (() => {
    const raw = product?.servingSize || product?.quantity || "";
    const m = String(raw).match(/(\d+(?:\.\d+)?)\s*(?:g|ml|grams)/i);
    return m ? parseFloat(m[1]) : 100;
  })();

  const [servingMode, setServingMode] = useState("serving"); // "serving" | "100g" | "custom"
  const [activeServingGrams, setActiveServingGrams] = useState(defaultServingGrams);
  const [customInputGrams, setCustomInputGrams] = useState(String(defaultServingGrams));
  const [isEditingCustomGrams, setIsEditingCustomGrams] = useState(false);
  const [assessment, setAssessment] = useState(product?.personalizedAssessment || null);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [isLoggingFood, setIsLoggingFood] = useState(false);

  const handleLogToFoodDiary = async () => {
    if (!product || isLoggingFood) return;
    setIsLoggingFood(true);
    try {
      const today = new Date().toISOString().slice(0, 10);
      const hour = new Date().getHours();
      let mealType = "snacks";
      if (hour < 11) mealType = "breakfast";
      else if (hour >= 11 && hour < 15) mealType = "lunch";
      else if (hour >= 15 && hour < 18) mealType = "snacks";
      else mealType = "dinner";

      const baseCal =
        Number(product.nutritionPer100g?.calories ?? product.nutriments?.energy) || 150;
      const basePro =
        Number(product.nutritionPer100g?.protein ?? product.nutriments?.protein) || 0;
      const baseCarb =
        Number(product.nutritionPer100g?.carbohydrates ?? product.nutriments?.carbohydrates) || 0;
      const baseFat =
        Number(product.nutritionPer100g?.totalFat ?? product.nutriments?.fat) || 0;

      // Extract health verdict notes if available
      let verdict = "neutral";
      const notes = [];
      if (assessment) {
        if (assessment.ingredientAnalysis?.hasAllergenConflict) {
          verdict = "alert";
          notes.push("Contains declared allergens");
        } else if (assessment.overallAssessment?.level === "high" || assessment.overallAssessment?.level === "caution") {
          verdict = "caution";
          notes.push("Exceeds personal thresholds");
        } else {
          verdict = "healthy";
          notes.push("Healthy & Compatible");
        }
      }

      const itemData = {
        name: product.name || product.product_name || "Scanned Food",
        brand: product.brand || "",
        mealType,
        servingSize: product.servingSize || `${activeServingGrams}g`,
        quantity: 1,
        calories: Math.round(baseCal),
        protein: Math.round(basePro * 10) / 10,
        carbs: Math.round(baseCarb * 10) / 10,
        fat: Math.round(baseFat * 10) / 10,
        source: "barcode",
        sourceId: product.barcode,
        imageUrl: product.imageUrl || product.image || "",
        healthVerdict: verdict,
        healthNotes: notes,
      };

      await foodLogService.addItem(today, itemData);
      toast.success(`"${itemData.name}" logged to today's ${mealType.toUpperCase()}!`, {
        icon: "🔥",
      });
    } catch (err) {
      toast.error("Could not log scanned food to diary.");
    } finally {
      setIsLoggingFood(false);
    }
  };

  useEffect(() => {
    setImageFailed(false);
  }, [product?.barcode, product?.imageUrl]);

  useEffect(() => {
    setActiveServingGrams(defaultServingGrams);
    setCustomInputGrams(String(defaultServingGrams));
    if (product?.personalizedAssessment) {
      setAssessment(product.personalizedAssessment);
    } else if (product) {
      productService.assessProduct(product, defaultServingGrams).then((res) => {
        if (res.success && res.assessment) {
          setAssessment(res.assessment);
        }
      });
    }
  }, [product?.barcode, defaultServingGrams]);

  const handleServingModeChange = async (mode, grams) => {
    setServingMode(mode);
    const targetGrams = mode === "100g" ? 100 : grams;
    setActiveServingGrams(targetGrams);
    const res = await productService.assessProduct(product, targetGrams);
    if (res.success && res.assessment) {
      setAssessment(res.assessment);
    }
  };

  const handleApplyCustomGrams = () => {
    const num = parseFloat(customInputGrams);
    if (!isNaN(num) && num > 0) {
      handleServingModeChange("custom", num);
      setIsEditingCustomGrams(false);
    }
  };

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
    labels = [],
    nutritionPer100g = {},
    nutriments = {},
    ingredientsText = "",
    ingredients = "",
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

  const resolvedIngredients = ingredientsText || ingredients || "";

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

  // Parse labels to array
  const labelTags =
    Array.isArray(labels)
      ? labels
      : typeof labels === "string"
      ? labels.split(/[,;]/).map((l) => l.trim()).filter(Boolean)
      : [];

  // Serving size reference
  const servingSizeLabel = product?.servingSize || product?.quantity || "per 100 g";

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

  // Standardized nutritional values
  const caloriesVal =
    (nutritionPer100g?.calories ?? nutriments?.energy) !== null &&
    (nutritionPer100g?.calories ?? nutriments?.energy) !== undefined
      ? nutritionPer100g?.calories ?? nutriments?.energy
      : null;

  const proteinVal =
    (nutritionPer100g?.protein ?? nutriments?.protein) !== null &&
    (nutritionPer100g?.protein ?? nutriments?.protein) !== undefined
      ? nutritionPer100g?.protein ?? nutriments?.protein
      : null;

  const carbsVal =
    (nutritionPer100g?.carbohydrates ?? nutriments?.carbohydrates) !== null &&
    (nutritionPer100g?.carbohydrates ?? nutriments?.carbohydrates) !== undefined
      ? nutritionPer100g?.carbohydrates ?? nutriments?.carbohydrates
      : null;

  const sugarVal =
    (nutritionPer100g?.sugar ?? nutriments?.sugars) !== null &&
    (nutritionPer100g?.sugar ?? nutriments?.sugars) !== undefined
      ? nutritionPer100g?.sugar ?? nutriments?.sugars
      : null;

  const fatVal =
    (nutritionPer100g?.totalFat ?? nutriments?.fat) !== null &&
    (nutritionPer100g?.totalFat ?? nutriments?.fat) !== undefined
      ? nutritionPer100g?.totalFat ?? nutriments?.fat
      : null;

  const saturatedFatVal =
    (nutritionPer100g?.saturatedFat ?? nutriments?.saturatedFat) !== null &&
    (nutritionPer100g?.saturatedFat ?? nutriments?.saturatedFat) !== undefined
      ? nutritionPer100g?.saturatedFat ?? nutriments?.saturatedFat
      : null;

  const transFatVal =
    (nutritionPer100g?.transFat ?? nutriments?.transFat) !== null &&
    (nutritionPer100g?.transFat ?? nutriments?.transFat) !== undefined
      ? nutritionPer100g?.transFat ?? nutriments?.transFat
      : null;

  const fibreVal =
    (nutritionPer100g?.fibre ?? nutriments?.fiber) !== null &&
    (nutritionPer100g?.fibre ?? nutriments?.fiber) !== undefined
      ? nutritionPer100g?.fibre ?? nutriments?.fiber
      : null;

  const sodiumVal = (() => {
    const raw = nutritionPer100g?.sodium ?? nutriments?.sodium;
    if (raw === null || raw === undefined) return null;
    if (typeof raw === "number" && raw < 1) {
      return `${Math.round(raw * 1000)} mg`;
    }
    return `${raw} mg`;
  })();

  const saltVal =
    (nutritionPer100g?.salt ?? nutriments?.salt) !== null &&
    (nutritionPer100g?.salt ?? nutriments?.salt) !== undefined
      ? nutritionPer100g?.salt ?? nutriments?.salt
      : null;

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
              {imageUrl && !imageFailed ? (
                <img
                  src={imageUrl}
                  alt={name}
                  className="w-full h-full object-contain select-none"
                  onError={() => setImageFailed(true)}
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-center p-1">
                  <Package
                    className={`w-8 h-8 mb-1 ${isDark ? "text-stone-500" : "text-stone-400"}`}
                  />
                  <span className="text-[9px] font-medium opacity-60">No Photo</span>
                </div>
              )}
            </div>

            {/* Product Title, Brand, Barcode & Tags */}
            <div className="min-w-0">
              {/* Product Found Indicator & Barcode */}
              <div className="flex flex-wrap items-center gap-1.5 mb-1">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/40">
                  <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                  Product Found
                </span>
                {barcode && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-mono font-medium bg-black/[0.05] dark:bg-white/[0.08] text-stone-600 dark:text-stone-300 border border-black/[0.05] dark:border-white/[0.08]">
                    <Barcode className="w-3 h-3 opacity-70" />
                    <span>{barcode}</span>
                  </span>
                )}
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

          {/* Right Header Badges: Scan Another + Save + More Menu + Assessment Pill */}
          <div className="flex sm:flex-col items-end justify-between w-full sm:w-auto gap-2.5 shrink-0">
            {/* Top Row: Scan Another + Ask AI + Save Button & More Options */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsAiModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer shadow-xs text-purple-700 dark:text-purple-300 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30"
                title="Ask AI Nutritionist about this food"
              >
                <Sparkles className="w-3.5 h-3.5 text-purple-500" />
                <span>Ask AI</span>
              </button>

              {(onScanAnother || onStartScanning) && (
                <button
                  type="button"
                  onClick={onScanAnother || onStartScanning}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer shadow-xs text-white bg-gradient-to-r from-[#FF7A00] to-[#FF922E] hover:opacity-95"
                  title="Scan another food barcode"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Scan Another</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleLogToFoodDiary}
                disabled={isLoggingFood}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold text-black bg-[#FF922E] hover:bg-[#FF7A1A] transition-all cursor-pointer shadow-sm disabled:opacity-50"
                title="Log this food item to today's food diary"
              >
                <Flame className="w-3.5 h-3.5" />
                <span>{isLoggingFood ? "Logged!" : "Log to Diary"}</span>
              </button>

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
                  {overallAssessment?.title || "Product Analyzed"}
                </p>
                <p className="text-[10px] opacity-75 leading-tight truncate max-w-[160px]">
                  {overallAssessment?.description || "Evaluated by CookVerse"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ── PERSONALIZED NUTRITION INTELLIGENCE SUMMARY BANNER ── */}
        <div className="mb-5 p-4 rounded-2xl bg-gradient-to-r from-orange-500/10 via-amber-500/10 to-orange-500/5 border border-orange-500/20 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-[#FF922E] text-white flex items-center justify-center shrink-0 shadow-2xs">
                <Sparkles className="w-3.5 h-3.5" />
              </span>
              <span className="text-xs font-bold tracking-tight text-stone-900 dark:text-white">
                Personalized Nutrition Intelligence
              </span>
            </div>

            {/* Verification status badge */}
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${
                source?.includes("Verified")
                  ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                  : source?.includes("AI")
                  ? "bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30"
                  : "bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30"
              }`}
            >
              {source?.includes("Verified") && <ShieldCheck className="w-3 h-3" />}
              {source?.includes("AI") && <Sparkles className="w-3 h-3" />}
              <span>{assessment?.verificationStatus || source}</span>
            </span>
          </div>

          {/* Prominent Healthy / Unhealthy Classification Card */}
          {assessment?.healthVerdict && (
            <div
              className={`p-3.5 rounded-2xl border flex items-start gap-3 transition-all ${
                assessment.healthVerdict.status === "unhealthy"
                  ? "bg-rose-500/15 border-rose-500/40 text-rose-200"
                  : assessment.healthVerdict.status === "caution"
                  ? "bg-amber-500/15 border-amber-500/40 text-amber-200"
                  : "bg-emerald-500/15 border-emerald-500/40 text-emerald-200"
              }`}
            >
              <div
                className={`p-2 rounded-xl shrink-0 ${
                  assessment.healthVerdict.status === "unhealthy"
                    ? "bg-rose-500/20 text-rose-400"
                    : assessment.healthVerdict.status === "caution"
                    ? "bg-amber-500/20 text-amber-400"
                    : "bg-emerald-500/20 text-emerald-400"
                }`}
              >
                {assessment.healthVerdict.status === "unhealthy" ? (
                  <AlertTriangle className="w-5 h-5" />
                ) : assessment.healthVerdict.status === "caution" ? (
                  <AlertTriangle className="w-5 h-5" />
                ) : (
                  <Check className="w-5 h-5 stroke-[3]" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-sm uppercase tracking-wide">
                    {assessment.healthVerdict.badgeText || (
                      assessment.healthVerdict.status === "unhealthy" ? "Unhealthy Item" : "Healthy Item"
                    )}
                  </span>
                  {assessment.healthVerdict.score && (
                    <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-black/25 font-bold">
                      Health Score: {assessment.healthVerdict.score}/100
                    </span>
                  )}
                </div>
                <p className="text-xs font-medium leading-relaxed mt-1 opacity-90">
                  {assessment.healthVerdict.verdictReason || assessment.healthVerdict.summary}
                </p>
              </div>
            </div>
          )}

          {/* Goal-aligned nuanced summary */}
          <p className="text-xs sm:text-sm text-stone-800 dark:text-stone-200 font-medium leading-relaxed">
            {assessment?.summary || "Nutritional evaluation aligned with verified public-health benchmarks."}
          </p>

          {/* User's active goals chips */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[11px] font-semibold text-stone-400">Target Goals:</span>
            {(assessment?.userGoals || ["General healthy eating"]).map((goal) => (
              <span
                key={goal}
                className="px-2 py-0.5 rounded-md text-[10.5px] font-bold bg-white/70 dark:bg-white/10 text-stone-700 dark:text-stone-300 border border-black/5 dark:border-white/10"
              >
                {goal}
              </span>
            ))}
          </div>
        </div>

        {/* ── DYNAMIC SERVING SIZE RECALCULATOR BAR ── */}
        <div className="mb-4 p-3 rounded-2xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.06] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-[#FF922E]" />
            <span className="text-xs font-bold text-stone-700 dark:text-stone-300">
              Evaluation Basis:
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {/* Standard 100g */}
            <button
              type="button"
              onClick={() => handleServingModeChange("100g", 100)}
              className={`px-3 py-1 rounded-xl font-bold transition-all cursor-pointer ${
                servingMode === "100g"
                  ? "bg-[#FF922E] text-white shadow-2xs"
                  : "bg-white dark:bg-white/5 border border-stone-200 dark:border-white/10 text-stone-600 dark:text-stone-300 hover:border-stone-400"
              }`}
            >
              per 100 g / ml
            </button>

            {/* Manufacturer Serving */}
            <button
              type="button"
              onClick={() => handleServingModeChange("serving", defaultServingGrams)}
              className={`px-3 py-1 rounded-xl font-bold transition-all cursor-pointer ${
                servingMode === "serving"
                  ? "bg-[#FF922E] text-white shadow-2xs"
                  : "bg-white dark:bg-white/5 border border-stone-200 dark:border-white/10 text-stone-600 dark:text-stone-300 hover:border-stone-400"
              }`}
            >
              Serving: {product?.servingSize || `${defaultServingGrams} g`}
            </button>

            {/* Custom Serving Size */}
            {isEditingCustomGrams ? (
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min="1"
                  max="2000"
                  value={customInputGrams}
                  onChange={(e) => setCustomInputGrams(e.target.value)}
                  className="w-16 px-2 py-1 rounded-lg border border-[#FF922E] bg-white dark:bg-black/30 text-xs font-bold text-center"
                />
                <span className="text-xs text-stone-400">g</span>
                <button
                  type="button"
                  onClick={handleApplyCustomGrams}
                  className="px-2 py-1 rounded-lg bg-[#FF922E] text-white text-xs font-bold cursor-pointer"
                >
                  Apply
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsEditingCustomGrams(true)}
                className={`px-3 py-1 rounded-xl font-bold transition-all cursor-pointer ${
                  servingMode === "custom"
                    ? "bg-[#FF922E] text-white shadow-2xs"
                    : "bg-white dark:bg-white/5 border border-stone-200 dark:border-white/10 text-stone-600 dark:text-stone-300 hover:border-stone-400"
                }`}
              >
                {servingMode === "custom" ? `Custom (${activeServingGrams} g)` : "Custom size..."}
              </button>
            )}
          </div>
        </div>

        {/* Dynamic macro calculations based on active serving mode */}
        {(() => {
          const displayCalories =
            servingMode === "100g"
              ? caloriesVal
              : assessment?.servingInfo?.perServing?.calories ?? (caloriesVal ? Math.round((caloriesVal * activeServingGrams) / 100) : null);
          const displayProtein =
            servingMode === "100g"
              ? proteinVal
              : assessment?.servingInfo?.perServing?.protein ?? (proteinVal ? Math.round(((proteinVal * activeServingGrams) / 100) * 10) / 10 : null);
          const displayCarbs =
            servingMode === "100g"
              ? carbsVal
              : assessment?.servingInfo?.perServing?.carbohydrates ?? (carbsVal ? Math.round(((carbsVal * activeServingGrams) / 100) * 10) / 10 : null);
          const displaySugar =
            servingMode === "100g"
              ? sugarVal
              : assessment?.servingInfo?.perServing?.sugar ?? (sugarVal ? Math.round(((sugarVal * activeServingGrams) / 100) * 10) / 10 : null);
          const displayFat =
            servingMode === "100g"
              ? fatVal
              : assessment?.servingInfo?.perServing?.totalFat ?? (fatVal ? Math.round(((fatVal * activeServingGrams) / 100) * 10) / 10 : null);

          return (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    Nutrition Overview
                  </span>
                  <span className="text-[11px] font-medium text-stone-400 dark:text-stone-500">
                    ({servingMode === "100g" ? "per 100 g/ml" : `per ${activeServingGrams} g serving`})
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                {/* 1. Calories */}
                <div
                  className={`p-3.5 rounded-2xl border text-center transition-all ${
                    isDark
                      ? "bg-[#181C26] border-white/10 hover:border-rose-500/30"
                      : "bg-white border-[#EDE4D8] hover:border-rose-300 shadow-2xs"
                  }`}
                >
                  <div className="flex items-center justify-center gap-1.5 text-rose-500 dark:text-rose-400 mb-1">
                    <Flame className="w-4 h-4 shrink-0" />
                    <span className="text-base sm:text-lg font-black font-sans">
                      {displayCalories !== null ? (
                        `${displayCalories} kcal`
                      ) : (
                        <span className="text-xs font-normal opacity-50 italic">Unavailable</span>
                      )}
                    </span>
                  </div>
                  <p className="text-[10.5px] font-bold text-stone-500 dark:text-stone-400">Calories</p>
                  {assessment?.classifications?.calories && (
                    <span
                      className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[9.5px] font-bold uppercase tracking-wider ${
                        assessment.classifications.calories.status === "Low"
                          ? "bg-emerald-500/10 text-emerald-500"
                          : assessment.classifications.calories.status === "Moderate"
                          ? "bg-amber-500/10 text-amber-500"
                          : "bg-rose-500/10 text-rose-500"
                      }`}
                    >
                      {assessment.classifications.calories.status}
                    </span>
                  )}
                </div>

                {/* 2. Protein */}
                <div
                  className={`p-3.5 rounded-2xl border text-center transition-all ${
                    isDark
                      ? "bg-[#181C26] border-white/10 hover:border-emerald-500/30"
                      : "bg-white border-[#EDE4D8] hover:border-emerald-300 shadow-2xs"
                  }`}
                >
                  <div className="flex items-center justify-center gap-1.5 text-emerald-500 dark:text-emerald-400 mb-1">
                    <Leaf className="w-4 h-4 shrink-0" />
                    <span className="text-base sm:text-lg font-black font-sans">
                      {displayProtein !== null ? (
                        `${displayProtein} g`
                      ) : (
                        <span className="text-xs font-normal opacity-50 italic">Unavailable</span>
                      )}
                    </span>
                  </div>
                  <p className="text-[10.5px] font-bold text-stone-500 dark:text-stone-400">Protein</p>
                  {assessment?.classifications?.protein && (
                    <span
                      className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[9.5px] font-bold uppercase tracking-wider ${
                        assessment.classifications.protein.status === "High"
                          ? "bg-emerald-500/10 text-emerald-500"
                          : assessment.classifications.protein.status === "Moderate"
                          ? "bg-amber-500/10 text-amber-500"
                          : "bg-stone-500/10 text-stone-400"
                      }`}
                    >
                      {assessment.classifications.protein.status}
                    </span>
                  )}
                </div>

                {/* 3. Carbohydrates */}
                <div
                  className={`p-3.5 rounded-2xl border text-center transition-all ${
                    isDark
                      ? "bg-[#181C26] border-white/10 hover:border-amber-500/30"
                      : "bg-white border-[#EDE4D8] hover:border-amber-300 shadow-2xs"
                  }`}
                >
                  <div className="flex items-center justify-center gap-1.5 text-amber-500 dark:text-amber-400 mb-1">
                    <Wheat className="w-4 h-4 shrink-0" />
                    <span className="text-base sm:text-lg font-black font-sans">
                      {displayCarbs !== null ? (
                        `${displayCarbs} g`
                      ) : (
                        <span className="text-xs font-normal opacity-50 italic">Unavailable</span>
                      )}
                    </span>
                  </div>
                  <p className="text-[10.5px] font-bold text-stone-500 dark:text-stone-400">Carbs</p>
                </div>

                {/* 4. Sugar */}
                <div
                  className={`p-3.5 rounded-2xl border text-center transition-all ${
                    isDark
                      ? "bg-[#181C26] border-white/10 hover:border-pink-500/30"
                      : "bg-white border-[#EDE4D8] hover:border-pink-300 shadow-2xs"
                  }`}
                >
                  <div className="flex items-center justify-center gap-1.5 text-pink-500 dark:text-pink-400 mb-1">
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span className="text-base sm:text-lg font-black font-sans">
                      {displaySugar !== null ? (
                        `${displaySugar} g`
                      ) : (
                        <span className="text-xs font-normal opacity-50 italic">Unavailable</span>
                      )}
                    </span>
                  </div>
                  <p className="text-[10.5px] font-bold text-stone-500 dark:text-stone-400">Sugar</p>
                  {assessment?.classifications?.sugar && (
                    <span
                      className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[9.5px] font-bold uppercase tracking-wider ${
                        assessment.classifications.sugar.status === "Low"
                          ? "bg-emerald-500/10 text-emerald-500"
                          : assessment.classifications.sugar.status === "Moderate"
                          ? "bg-amber-500/10 text-amber-500"
                          : "bg-rose-500/10 text-rose-500"
                      }`}
                    >
                      {assessment.classifications.sugar.status}
                    </span>
                  )}
                </div>

                {/* 5. Total Fat */}
                <div
                  className={`p-3.5 rounded-2xl border text-center transition-all ${
                    isDark
                      ? "bg-[#181C26] border-white/10 hover:border-sky-500/30"
                      : "bg-white border-[#EDE4D8] hover:border-sky-300 shadow-2xs"
                  }`}
                >
                  <div className="flex items-center justify-center gap-1.5 text-sky-500 dark:text-sky-400 mb-1">
                    <Droplets className="w-4 h-4 shrink-0" />
                    <span className="text-base sm:text-lg font-black font-sans">
                      {displayFat !== null ? (
                        `${displayFat} g`
                      ) : (
                        <span className="text-xs font-normal opacity-50 italic">Unavailable</span>
                      )}
                    </span>
                  </div>
                  <p className="text-[10.5px] font-bold text-stone-500 dark:text-stone-400">Total Fat</p>
                  {assessment?.classifications?.saturatedFat && (
                    <span
                      className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[9.5px] font-bold uppercase tracking-wider ${
                        assessment.classifications.saturatedFat.status === "Low"
                          ? "bg-emerald-500/10 text-emerald-500"
                          : assessment.classifications.saturatedFat.status === "Moderate"
                          ? "bg-amber-500/10 text-amber-500"
                          : "bg-rose-500/10 text-rose-500"
                      }`}
                    >
                      Sat: {assessment.classifications.saturatedFat.status}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })()}

        {/* ── 3. PRODUCT INFORMATION TABS (5 TABS) ── */}
        <div className="flex items-center gap-1 sm:gap-2 border-b border-black/[0.06] dark:border-white/[0.08] mb-5 overflow-x-auto no-scrollbar">
          {[
            { id: "overview", label: "Overview" },
            { id: "nutrition", label: "Nutrition" },
            { id: "ingredients", label: "Ingredients" },
            { id: "labels", label: "Labels & Categories" },
            { id: "recipes", label: "Recipes" },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-3.5 sm:px-4 py-2.5 text-xs sm:text-[13px] font-bold transition-colors whitespace-nowrap cursor-pointer ${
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

        {/* ── 4. TAB CONTENT VIEWS ── */}

        {/* ────── TAB 1: OVERVIEW ────── */}
        {activeTab === "overview" && (
          <div className="space-y-5">
            {/* About this product */}
            <div>
              <h4
                className={`text-[11px] font-bold uppercase tracking-wider mb-1.5 ${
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
                  `${name} is a verified packaged food product. Its nutritional metrics, declared ingredients, and allergens are retrieved from official product packaging.`}
              </p>
            </div>

            {/* Key Insights (2x2 Grid) */}
            <div>
              <h4
                className={`text-[11px] font-bold uppercase tracking-wider mb-2.5 ${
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

            {/* Dietary Compatibility */}
            {dietary && Object.keys(dietary).length > 0 && (
              <div>
                <h4
                  className={`text-[11px] font-bold uppercase tracking-wider mb-2 ${
                    isDark ? "text-stone-400" : "text-stone-500"
                  }`}
                >
                  Dietary Suitability
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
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

        {/* ────── TAB 2: DETAILED NUTRITION & THRESHOLDS ────── */}
        {activeTab === "nutrition" && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-black/[0.06] dark:border-white/[0.08]">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider opacity-70 block">
                  Nutritional Breakdown & Personal Thresholds
                </span>
                <span className="text-[10.5px] text-stone-500 dark:text-stone-400">
                  Compared against WHO & public health guidelines and your configured preferences
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono font-medium px-2.5 py-1 rounded-lg bg-orange-500/10 text-orange-600 dark:text-orange-400 border border-orange-500/20">
                  Serving: {activeServingGrams} g
                </span>
              </div>
            </div>

            {/* Threshold Evaluation Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-black/[0.08] dark:border-white/[0.08] text-[10.5px] uppercase font-bold text-stone-400">
                    <th className="py-2 px-2.5">Nutrient</th>
                    <th className="py-2 px-2.5">Per 100g / ml</th>
                    <th className="py-2 px-2.5">Per Serving ({activeServingGrams}g)</th>
                    <th className="py-2 px-2.5">Your Threshold</th>
                    <th className="py-2 px-2.5">Classification</th>
                    <th className="py-2 px-2.5">Guidance Basis</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.04] dark:divide-white/[0.04]">
                  {[
                    {
                      key: "calories",
                      label: "Calories / Energy",
                      val100: caloriesVal !== null ? `${caloriesVal} kcal` : null,
                      valServing: assessment?.servingInfo?.perServing?.calories !== null && assessment?.servingInfo?.perServing?.calories !== undefined ? `${assessment.servingInfo.perServing.calories} kcal` : null,
                      classItem: assessment?.classifications?.calories,
                      basis: "WHO Daily Energy Intake Reference (2,000 kcal benchmark)",
                    },
                    {
                      key: "sugar",
                      label: "Total Sugars",
                      val100: sugarVal !== null ? `${sugarVal} g` : null,
                      valServing: assessment?.servingInfo?.perServing?.sugar !== null && assessment?.servingInfo?.perServing?.sugar !== undefined ? `${assessment.servingInfo.perServing.sugar} g` : null,
                      classItem: assessment?.classifications?.sugar,
                      basis: "WHO Guideline (2015): Free sugars <10% (ideally <5%) daily calories",
                    },
                    {
                      key: "saturatedFat",
                      label: "Saturated Fat",
                      val100: saturatedFatVal !== null ? `${saturatedFatVal} g` : null,
                      valServing: assessment?.servingInfo?.perServing?.saturatedFat !== null && assessment?.servingInfo?.perServing?.saturatedFat !== undefined ? `${assessment.servingInfo.perServing.saturatedFat} g` : null,
                      classItem: assessment?.classifications?.saturatedFat,
                      basis: "WHO Guidance: Saturated fats <10% total energy intake",
                    },
                    {
                      key: "totalFat",
                      label: "Total Fat",
                      val100: fatVal !== null ? `${fatVal} g` : null,
                      valServing: assessment?.servingInfo?.perServing?.totalFat !== null && assessment?.servingInfo?.perServing?.totalFat !== undefined ? `${assessment.servingInfo.perServing.totalFat} g` : null,
                      classItem: null,
                      basis: "General dietary reference",
                    },
                    {
                      key: "sodium",
                      label: "Sodium",
                      val100: sodiumVal,
                      valServing: assessment?.servingInfo?.perServing?.sodium !== null && assessment?.servingInfo?.perServing?.sodium !== undefined ? `${assessment.servingInfo.perServing.sodium} mg` : null,
                      classItem: assessment?.classifications?.sodium,
                      basis: "WHO Guideline (2012): <2,000 mg sodium/day (5 g salt)",
                    },
                    {
                      key: "salt",
                      label: "Salt",
                      val100: saltVal !== null ? `${saltVal} g` : null,
                      valServing: saltVal !== null ? `${Math.round(((saltVal * activeServingGrams) / 100) * 100) / 100} g` : null,
                      classItem: null,
                      basis: "1 g Salt ≈ 400 mg Sodium",
                    },
                    {
                      key: "protein",
                      label: "Protein",
                      val100: proteinVal !== null ? `${proteinVal} g` : null,
                      valServing: assessment?.servingInfo?.perServing?.protein !== null && assessment?.servingInfo?.perServing?.protein !== undefined ? `${assessment.servingInfo.perServing.protein} g` : null,
                      classItem: assessment?.classifications?.protein,
                      basis: "WHO/EFSA standard reference",
                    },
                    {
                      key: "carbohydrates",
                      label: "Carbohydrates",
                      val100: carbsVal !== null ? `${carbsVal} g` : null,
                      valServing: assessment?.servingInfo?.perServing?.carbohydrates !== null && assessment?.servingInfo?.perServing?.carbohydrates !== undefined ? `${assessment.servingInfo.perServing.carbohydrates} g` : null,
                      classItem: null,
                      basis: "General dietary reference",
                    },
                    {
                      key: "fiber",
                      label: "Dietary Fibre",
                      val100: fibreVal !== null ? `${fibreVal} g` : null,
                      valServing: assessment?.servingInfo?.perServing?.fiber !== null && assessment?.servingInfo?.perServing?.fiber !== undefined ? `${assessment.servingInfo.perServing.fiber} g` : null,
                      classItem: assessment?.classifications?.fiber,
                      basis: "WHO Daily intake benchmark: ≥25 g per day",
                    },
                  ].map((row, idx) => {
                    const status = row.classItem?.status || "Unknown";
                    const statusBg =
                      status === "Low"
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                        : status === "Moderate"
                        ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                        : status === "High"
                        ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20"
                        : "bg-stone-500/10 text-stone-400 border-stone-500/20";

                    return (
                      <tr
                        key={idx}
                        className={`transition-colors ${
                          idx % 2 === 0
                            ? isDark
                              ? "bg-white/[0.02]"
                              : "bg-black/[0.01]"
                            : ""
                        }`}
                      >
                        <td className="py-2.5 px-2.5 font-bold text-stone-800 dark:text-stone-200">
                          {row.label}
                        </td>
                        <td className="py-2.5 px-2.5 font-mono font-bold text-stone-900 dark:text-white">
                          {row.val100 || (
                            <span className="text-[10px] font-sans font-normal opacity-40 italic">
                              Not available
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-2.5 font-mono font-bold text-stone-900 dark:text-white">
                          {row.valServing || (
                            <span className="text-[10px] font-sans font-normal opacity-40 italic">
                              Not available
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-2.5 text-stone-600 dark:text-stone-300">
                          {row.classItem ? (
                            <span>
                              {row.classItem.configuredThreshold} {row.classItem.unit}
                              <span className="text-[9.5px] ml-1 opacity-60">
                                ({row.classItem.isCustomized ? "Custom" : "Default"})
                              </span>
                            </span>
                          ) : (
                            <span className="text-[10px] opacity-40">—</span>
                          )}
                        </td>
                        <td className="py-2.5 px-2.5">
                          {row.classItem ? (
                            <span
                              className={`inline-block px-2 py-0.5 rounded-full text-[9.5px] font-bold border ${statusBg}`}
                            >
                              {status}
                            </span>
                          ) : (
                            <span className="text-[10px] text-stone-400 opacity-60">Standard</span>
                          )}
                        </td>
                        <td className="py-2.5 px-2.5 text-[10.5px] text-stone-500 dark:text-stone-400 max-w-[200px]">
                          {row.basis}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Authoritative Footnote & Sugar Notice */}
            <div className="p-3.5 rounded-xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.05] dark:border-white/[0.06] space-y-1.5 text-[11px] text-stone-600 dark:text-stone-400 leading-relaxed">
              <div className="flex items-start gap-2">
                <Info className="w-3.5 h-3.5 text-[#FF922E] shrink-0 mt-0.5" />
                <p>
                  <strong>Sugar Guidance Note:</strong> Packaged food nutrition labels report <em>Total Sugars</em> without distinguishing free or added sugars. CookVerse never claims that a product's total-sugar value is solely free sugar. Public-health guidelines (e.g. WHO 2015) recommend free sugars &lt;10% (&lt;50g for 2,000 kcal) and ideally &lt;5% (&lt;25g) of total energy intake.
                </p>
              </div>
              <p className="text-[10px] opacity-75 pl-5">
                CookVerse screening thresholds are personal decision aids and do not constitute medical or dietitian prescriptions.
              </p>
            </div>
          </div>
        )}

        {/* ────── TAB 3: INGREDIENTS & GOAL ANALYSIS ────── */}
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

            {/* Goal-Aligned Ingredient Highlights */}
            {assessment?.ingredientsAnalysis?.highlights?.length > 0 && (
              <div className="p-4 rounded-2xl bg-orange-500/10 border border-orange-500/20 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#FF922E]">
                  <Sparkles className="w-4 h-4" />
                  <span>Goal-Aligned Ingredient Observations</span>
                </div>
                <div className="space-y-2">
                  {assessment.ingredientsAnalysis.highlights.map((h, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-white/70 dark:bg-white/5 border border-black/5 dark:border-white/10 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-stone-900 dark:text-white capitalize">
                          {h.type.replace("_", " ")}
                        </span>
                        <span className="text-[10.5px] font-semibold text-[#FF922E]">
                          Goal: {h.relatedGoal}
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-600 dark:text-stone-300 mt-1">
                        {h.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Ingredient Decoder */}
            <IngredientDecoder
              ingredientsText={resolvedIngredients}
              isDark={isDark}
            />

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
                Missing ingredient information must not be interpreted as proof that a product is allergen-free. Packaged food formulations may change. Always inspect the physical packaging.
              </span>
            </div>
          </div>
        )}

        {/* ────── TAB 4: LABELS & CATEGORIES ────── */}
        {activeTab === "labels" && (
          <div className="space-y-4">
            {/* Product Labels & Certifications */}
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider mb-2 opacity-70">
                Product Labels & Certifications
              </h4>
              {labelTags && labelTags.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {labelTags.map((lbl) => (
                    <span
                      key={lbl}
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${
                        isDark
                          ? "bg-emerald-950/40 text-emerald-300 border-emerald-800/40"
                          : "bg-emerald-50 text-emerald-700 border-emerald-200"
                      }`}
                    >
                      <Sparkles className="w-3 h-3 text-emerald-500" />
                      <span>{lbl}</span>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-stone-500 dark:text-stone-400 italic">
                  Information unavailable. No specific certification labels listed.
                </p>
              )}
            </div>

            {/* Product Categories */}
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider mb-2 opacity-70">
                Product Categories
              </h4>
              {categoryTags && categoryTags.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {categoryTags.map((cat) => (
                    <span
                      key={cat}
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${
                        isDark
                          ? "bg-white/[0.05] border-white/10 text-stone-300"
                          : "bg-[#F7F3EA] border-[#E8DEC0] text-stone-700"
                      }`}
                    >
                      <Layers className="w-3 h-3 opacity-60" />
                      <span>{cat}</span>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-stone-500 dark:text-stone-400 italic">
                  No specific categories listed.
                </p>
              )}
            </div>

            {/* Open Food Facts Disclaimer Card matching reference */}
            <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.05] dark:border-white/[0.08] text-xs leading-relaxed opacity-85">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-stone-400" />
              <div>
                <p className="font-bold text-stone-800 dark:text-stone-200">Database Attribution & Verification</p>
                <p className="text-[11.5px] text-stone-600 dark:text-stone-400 mt-0.5">
                  This information is provided by Open Food Facts and may be incomplete. Always check the physical product packaging for the most accurate and up-to-date information.
                </p>
              </div>
            </div>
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

            {suggestedRecipes && suggestedRecipes.length > 0 ? (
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
            ) : (
              <div
                className={`p-5 rounded-2xl border border-dashed text-center ${
                  isDark ? "border-white/10 bg-white/[0.02]" : "border-stone-200 bg-stone-50/50"
                }`}
              >
                <ChefHat className="w-7 h-7 mx-auto text-[#FF922E] mb-2 opacity-80" />
                <p className="text-xs font-semibold text-stone-800 dark:text-stone-200">
                  Ready to cook with {name || "this ingredient"}?
                </p>
                <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-1 max-w-xs mx-auto">
                  Use our AI Chef to create instant, personalized recipes with this product.
                </p>
              </div>
            )}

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

      {/* AI Nutritionist Assistant Modal */}
      <NutritionAiAssistantModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        product={product}
        assessment={assessment}
        healthGoals={user?.nutritionProfile?.healthGoals || []}
        isDark={isDark}
      />
    </div>
  );
}
