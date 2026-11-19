import React, { useState, useEffect } from "react";
import {
  X,
  Plus,
  Search,
  ScanBarcode,
  ChefHat,
  Bookmark,
  Sparkles,
  AlertTriangle,
  CheckCircle,
  HelpCircle,
  Loader2,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import productService from "../../services/productService";
import { fetchSyncData } from "../../services/syncService";
import foodLogService from "../../services/foodLogService";

export default function AddFoodModal({
  isOpen,
  initialMealType = "breakfast",
  selectedDate,
  onClose,
  onFoodLogged,
}) {
  const { isDark } = useTheme();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState("manual"); // "manual" | "barcode" | "recipes"
  const [mealType, setMealType] = useState(initialMealType);

  // ── Tab 1: Manual Entry State ──
  const [manualForm, setManualForm] = useState({
    name: "",
    brand: "",
    servingSize: "1 serving",
    quantity: 1,
    calories: "",
    protein: "",
    carbs: "",
    fat: "",
  });
  const [useAiEstimate, setUseAiEstimate] = useState(false); // Optional AI analysis toggle (tick / cross)
  const [estimatingAi, setEstimatingAi] = useState(false);
  const [aiEstimatedInfo, setAiEstimatedInfo] = useState(null);

  // ── Tab 2: Barcode Scanner State ──
  const [barcodeInput, setBarcodeInput] = useState("");
  const [scanning, setScanning] = useState(false);
  const [scannedProduct, setScannedProduct] = useState(null);
  const [barcodeQuantity, setBarcodeQuantity] = useState(1);
  const [scannedVerdict, setScannedVerdict] = useState(null); // { status: "healthy" | "caution" | "alert", notes: [] }

  // ── Tab 3: Recipes State ──
  const [recipes, setRecipes] = useState([]);
  const [loadingRecipes, setLoadingRecipes] = useState(false);
  const [recipeSearch, setRecipeSearch] = useState("");
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [recipeQuantity, setRecipeQuantity] = useState(1);

  // Sync initial mealType when modal opens
  useEffect(() => {
    if (initialMealType) setMealType(initialMealType);
  }, [initialMealType, isOpen]);

  // Load recipes for Tab 3
  useEffect(() => {
    if (activeTab === "recipes" && recipes.length === 0) {
      setLoadingRecipes(true);
      fetchSyncData()
        .then((res) => {
          if (res?.success && res.data) {
            const custom = Array.isArray(res.data.customRecipes) ? res.data.customRecipes : [];
            const saved = Array.isArray(res.data.savedRecipes) ? res.data.savedRecipes : [];
            const combined = [...custom, ...saved];
            setRecipes(combined);
          }
        })
        .catch((err) => console.warn("Failed to load recipes:", err))
        .finally(() => setLoadingRecipes(false));
    }
  }, [activeTab, recipes.length]);

  if (!isOpen) return null;

  // ── Barcode Lookup & Personalized Health Evaluation ──
  const handleBarcodeSearch = async (e) => {
    if (e) e.preventDefault();
    if (!barcodeInput.trim()) return;

    setScanning(true);
    setScannedProduct(null);
    setScannedVerdict(null);

    try {
      const res = await productService.getProductByBarcode(barcodeInput.trim());
      if (res?.success && res.data) {
        const prod = res.data.product || res.data;
        setScannedProduct(prod);

        // Run personalized health evaluation using user profile
        evaluatePersonalizedHealth(prod);
      } else {
        toast.error("Product not found. You can log it manually!");
      }
    } catch (err) {
      toast.error("Lookup failed. Check your network or enter manually.");
    } finally {
      setScanning(false);
    }
  };

  /**
   * Evaluate whether product is healthy/suitable for this specific user
   * based on configured thresholds and AI-expanded excluded ingredients
   */
  const evaluatePersonalizedHealth = (product) => {
    const profile = user?.nutritionProfile || {};
    const allergies = profile.allergies || [];
    const excludedRules = profile.excludedIngredients || [];
    const thresholds = profile.configuredThresholds || {};
    const sugarLimit = Number(thresholds.sugar?.value ?? thresholds.sugar) || 12.5;
    const satFatLimit = Number(thresholds.saturatedFat?.value ?? thresholds.saturatedFat) || 3.0;
    const sodiumLimit = Number(thresholds.sodium?.value ?? thresholds.sodium) || 0.3;

    const ingText = (product.ingredients || product.ingredientsText || "").toLowerCase();
    const notes = [];
    let status = "healthy";

    // 1. AI Excluded Ingredients Check (Override to Unhealthy)
    const matchedExclusions = [];
    for (const rule of excludedRules) {
      const rootName = (rule.name || "").toLowerCase().trim();
      const aliases = Array.isArray(rule.expandedAliases) ? rule.expandedAliases : [];
      const terms = Array.from(new Set([rootName, ...aliases])).filter((t) => t.length >= 3);

      for (const term of terms) {
        const regex = new RegExp(`\\b${term.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&")}\\b`, "i");
        if (regex.test(ingText) || ingText.includes(term)) {
          matchedExclusions.push({
            rule: rule.name,
            matched: term,
            isAi: term !== rootName,
          });
          break;
        }
      }
    }

    if (matchedExclusions.length > 0) {
      status = "alert";
      for (const m of matchedExclusions) {
        notes.push(
          m.isAi
            ? `Contains ${m.matched} (Matches your excluded '${m.rule}' via AI expansion)`
            : `Contains ${m.matched} (Matches your excluded ingredient rule '${m.rule}')`
        );
      }
    }

    // 2. Allergen Check (Critical Alert)
    const detectedAllergies = [];
    for (const allergy of allergies) {
      if (allergy && ingText.includes(allergy.toLowerCase())) {
        detectedAllergies.push(allergy);
      }
    }

    if (detectedAllergies.length > 0) {
      status = "alert";
      notes.push(`Contains ${detectedAllergies.join(", ")} (Matches your allergy profile!)`);
    }

    // 3. Sugar Limit Check
    const sugarVal =
      Number(product.nutritionPer100g?.sugar ?? product.nutriments?.sugars) || 0;
    if (sugarVal > sugarLimit) {
      if (status !== "alert") status = "caution";
      notes.push(`High Sugar: contains ${sugarVal}g (Your personal threshold is ${sugarLimit}g)`);
    }

    // 4. Saturated Fat Check
    const satFatVal =
      Number(product.nutritionPer100g?.saturatedFat ?? product.nutriments?.["saturated-fat"]) || 0;
    if (satFatVal > satFatLimit) {
      if (status !== "alert") status = "caution";
      notes.push(`High Saturated Fat: contains ${satFatVal}g (Your limit is ${satFatLimit}g)`);
    }

    // 5. Sodium Limit Check
    const sodiumVal =
      Number(product.nutritionPer100g?.sodium ?? product.nutriments?.sodium) || 0;
    if (sodiumVal > sodiumLimit) {
      if (status !== "alert") status = "caution";
      notes.push(`High Sodium: contains ${sodiumVal}g (Your personal limit is ${sodiumLimit}g)`);
    }

    if (notes.length === 0) {
      notes.push("Fits all your nutritional thresholds and free from excluded ingredients");
    }

    setScannedVerdict({ status, notes });
  };

  // ── AI Nutrition Estimator (Optional) ──
  const handleAiEstimate = async () => {
    if (!manualForm.name.trim()) {
      toast.error("Please enter a food or dish name first.");
      return;
    }

    setEstimatingAi(true);
    try {
      const res = await foodLogService.estimateNutrition({
        foodName: manualForm.name.trim(),
        servingSize: manualForm.servingSize.trim() || "1 serving",
        brand: manualForm.brand.trim() || "",
      });

      if (res?.success && res.data) {
        const est = res.data;
        setManualForm((prev) => ({
          ...prev,
          calories: est.calories !== undefined ? String(est.calories) : prev.calories,
          protein: est.protein !== undefined ? String(est.protein) : prev.protein,
          carbs: est.carbs !== undefined ? String(est.carbs) : prev.carbs,
          fat: est.fat !== undefined ? String(est.fat) : prev.fat,
        }));
        setAiEstimatedInfo(est);
        toast.success("✨ Nutrition estimated with AI! You can adjust values below.");
      } else {
        toast.error(res?.message || "Could not estimate nutrition. Please enter manually.");
      }
    } catch {
      toast.error("AI estimation error. You can enter values manually.");
    } finally {
      setEstimatingAi(false);
    }
  };

  // ── Submit Manual Entry ──
  const handleSubmitManual = async (e) => {
    e.preventDefault();
    if (!manualForm.name.trim()) {
      toast.error("Please enter a food name.");
      return;
    }
    if (!manualForm.calories || Number(manualForm.calories) < 0) {
      toast.error("Please enter valid calories.");
      return;
    }

    const qty = Number(manualForm.quantity) || 1;
    const itemData = {
      name: manualForm.name.trim(),
      brand: manualForm.brand.trim(),
      mealType,
      servingSize: manualForm.servingSize.trim() || "1 serving",
      quantity: qty,
      calories: Math.round(Number(manualForm.calories) * qty),
      protein: Math.round((Number(manualForm.protein) || 0) * qty * 10) / 10,
      carbs: Math.round((Number(manualForm.carbs) || 0) * qty * 10) / 10,
      fat: Math.round((Number(manualForm.fat) || 0) * qty * 10) / 10,
      source: useAiEstimate && aiEstimatedInfo ? "manual_ai" : "manual",
      healthVerdict: aiEstimatedInfo?.healthVerdict || "neutral",
      healthNotes: aiEstimatedInfo?.notes ? [aiEstimatedInfo.notes] : [],
    };

    await onFoodLogged(itemData);
    toast.success(`${itemData.name} logged to ${mealType}!`);
    onClose();
  };

  // ── Submit Barcode Product ──
  const handleLogBarcodeProduct = async () => {
    if (!scannedProduct) return;

    const baseCal =
      Number(scannedProduct.nutritionPer100g?.calories ?? scannedProduct.nutriments?.energy) || 120;
    const basePro =
      Number(scannedProduct.nutritionPer100g?.protein ?? scannedProduct.nutriments?.protein) || 0;
    const baseCarb =
      Number(scannedProduct.nutritionPer100g?.carbohydrates ?? scannedProduct.nutriments?.carbohydrates) || 0;
    const baseFat =
      Number(scannedProduct.nutritionPer100g?.totalFat ?? scannedProduct.nutriments?.fat) || 0;

    const qty = Number(barcodeQuantity) || 1;

    const itemData = {
      name: scannedProduct.name || scannedProduct.productName || "Scanned Food",
      brand: scannedProduct.brand || "",
      mealType,
      servingSize: scannedProduct.servingSize || scannedProduct.quantity || "1 serving",
      quantity: qty,
      calories: Math.round(baseCal * qty),
      protein: Math.round(basePro * qty * 10) / 10,
      carbs: Math.round(baseCarb * qty * 10) / 10,
      fat: Math.round(baseFat * qty * 10) / 10,
      source: "barcode",
      sourceId: scannedProduct.barcode,
      imageUrl: scannedProduct.imageUrl || scannedProduct.image || "",
      healthVerdict: scannedVerdict?.status || "neutral",
      healthNotes: scannedVerdict?.notes || [],
    };

    await onFoodLogged(itemData);
    toast.success(`${itemData.name} logged to ${mealType}!`);
    onClose();
  };

  // ── Submit Recipe to Diary ──
  const handleLogRecipe = async () => {
    if (!selectedRecipe) return;

    const totalRecipeServings = Number(selectedRecipe.servings) || 1;
    const recipeCals =
      Number(selectedRecipe.nutritionalInformation?.calories ?? selectedRecipe.calories) || 300;
    const recipePro =
      Number(selectedRecipe.nutritionalInformation?.protein ?? selectedRecipe.protein) || 10;
    const recipeCarb =
      Number(selectedRecipe.nutritionalInformation?.carbohydrates ?? selectedRecipe.carbs) || 30;
    const recipeFat =
      Number(selectedRecipe.nutritionalInformation?.fat ?? selectedRecipe.fat) || 10;

    // Per single serving
    const singleServingCal = recipeCals / totalRecipeServings;
    const singleServingPro = recipePro / totalRecipeServings;
    const singleServingCarb = recipeCarb / totalRecipeServings;
    const singleServingFat = recipeFat / totalRecipeServings;

    const qty = Number(recipeQuantity) || 1;

    const itemData = {
      name: selectedRecipe.title || selectedRecipe.name || "Recipe Dish",
      brand: "CookVerse Recipe",
      mealType,
      servingSize: `1 serving (of ${totalRecipeServings})`,
      quantity: qty,
      calories: Math.round(singleServingCal * qty),
      protein: Math.round(singleServingPro * qty * 10) / 10,
      carbs: Math.round(singleServingCarb * qty * 10) / 10,
      fat: Math.round(singleServingFat * qty * 10) / 10,
      source: selectedRecipe.isAI ? "ai_recipe" : "custom_recipe",
      sourceId: String(selectedRecipe.id || selectedRecipe.recipeId || ""),
      imageUrl: selectedRecipe.image || selectedRecipe.imageUrl || "",
      healthVerdict: "healthy",
      healthNotes: ["Nutritionally balanced home-cooked recipe"],
    };

    await onFoodLogged(itemData);
    toast.success(`${itemData.name} logged to ${mealType}!`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div
        className={`relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl border shadow-2xl transition-all ${
          isDark
            ? "bg-[#140F0A] border-white/10 text-white"
            : "bg-white border-stone-200 text-stone-900"
        }`}
      >
        {/* ── Modal Header ── */}
        <div className="sticky top-0 z-20 flex items-center justify-between p-5 pb-3 border-b border-white/10 backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#FF922E]/15 text-[#FF922E]">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold">Add Food to Diary</h3>
              <p className="text-xs text-stone-400">
                Log to <span className="capitalize text-[#FF922E] font-semibold">{mealType}</span> ({selectedDate})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-stone-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ── Meal Category Selector ── */}
        <div className="p-5 pt-3 border-b border-white/10">
          <label className="block text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">
            Target Meal Slot
          </label>
          <div className="grid grid-cols-4 gap-2">
            {["breakfast", "lunch", "snacks", "dinner"].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMealType(m)}
                className={`py-1.5 px-2 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer border ${
                  mealType === m
                    ? "bg-[#FF922E] text-black border-[#FF922E] shadow-md shadow-[#FF922E]/25"
                    : isDark
                    ? "bg-white/5 border-white/10 text-stone-300 hover:bg-white/10"
                    : "bg-stone-100 border-stone-200 text-stone-700 hover:bg-stone-200"
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          {/* ── 3 Input Mode Tabs ── */}
          <div className="flex items-center gap-2 mt-4 p-1 rounded-2xl bg-white/5 border border-white/10">
            <button
              type="button"
              onClick={() => setActiveTab("manual")}
              className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "manual"
                  ? "bg-[#FF922E]/20 text-[#FF922E] border border-[#FF922E]/40"
                  : "text-stone-400 hover:text-white"
              }`}
            >
              Manual Entry
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("barcode")}
              className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === "barcode"
                  ? "bg-[#FF922E]/20 text-[#FF922E] border border-[#FF922E]/40"
                  : "text-stone-400 hover:text-white"
              }`}
            >
              <ScanBarcode className="w-3.5 h-3.5" />
              <span>Barcode Check</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("recipes")}
              className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === "recipes"
                  ? "bg-[#FF922E]/20 text-[#FF922E] border border-[#FF922E]/40"
                  : "text-stone-400 hover:text-white"
              }`}
            >
              <ChefHat className="w-3.5 h-3.5" />
              <span>From Recipes</span>
            </button>
          </div>
        </div>

        {/* ── TAB 1: MANUAL FOOD ENTRY ── */}
        {activeTab === "manual" && (
          <form onSubmit={handleSubmitManual} className="p-5 space-y-4">
            <div>
              <label className="block text-xs font-bold text-stone-300 mb-1">
                Food or Dish Name *
              </label>
              <input
                type="text"
                required
                value={manualForm.name}
                onChange={(e) => setManualForm({ ...manualForm, name: e.target.value })}
                placeholder="e.g. Scrambled Eggs with Spinach"
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm border outline-none transition-all ${
                  isDark
                    ? "bg-[#1E1610] border-white/10 text-white focus:border-[#FF922E]"
                    : "bg-stone-50 border-stone-200 text-stone-900 focus:border-[#FF922E]"
                }`}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-stone-300 mb-1">
                  Brand (Optional)
                </label>
                <input
                  type="text"
                  value={manualForm.brand}
                  onChange={(e) => setManualForm({ ...manualForm, brand: e.target.value })}
                  placeholder="e.g. Amul, Homemade"
                  className={`w-full px-3 py-2 rounded-xl text-sm border outline-none ${
                    isDark
                      ? "bg-[#1E1610] border-white/10 text-white focus:border-[#FF922E]"
                      : "bg-stone-50 border-stone-200 text-stone-900 focus:border-[#FF922E]"
                  }`}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-300 mb-1">
                  Serving Size
                </label>
                <input
                  type="text"
                  value={manualForm.servingSize}
                  onChange={(e) => setManualForm({ ...manualForm, servingSize: e.target.value })}
                  placeholder="e.g. 1 plate, 150g"
                  className={`w-full px-3 py-2 rounded-xl text-sm border outline-none ${
                    isDark
                      ? "bg-[#1E1610] border-white/10 text-white focus:border-[#FF922E]"
                      : "bg-stone-50 border-stone-200 text-stone-900 focus:border-[#FF922E]"
                  }`}
                />
              </div>
            </div>

            {/* ── AI Nutrition Analysis Option (Tick or Cross) ── */}
            <div
              className={`p-3 rounded-2xl border transition-all ${
                useAiEstimate
                  ? "bg-[#FF922E]/10 border-[#FF922E]/30"
                  : isDark
                  ? "bg-white/[0.03] border-white/10"
                  : "bg-stone-50 border-stone-200"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`p-2 rounded-xl transition-colors ${
                      useAiEstimate
                        ? "bg-[#FF922E]/25 text-[#FF922E]"
                        : isDark
                        ? "bg-white/10 text-stone-400"
                        : "bg-stone-200 text-stone-600"
                    }`}
                  >
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold">
                        Auto-estimate with AI
                      </span>
                      <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-white/10 text-stone-300 font-semibold">
                        Optional
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-400 leading-tight mt-0.5">
                      {useAiEstimate
                        ? "AI calculates calories & macros from dish name"
                        : "Turn on to auto-calculate calories & macros"}
                    </p>
                  </div>
                </div>

                {/* Option with Tick / Cross indicator */}
                <button
                  type="button"
                  onClick={() => {
                    const next = !useAiEstimate;
                    setUseAiEstimate(next);
                    if (!next) {
                      setAiEstimatedInfo(null);
                    }
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                    useAiEstimate
                      ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40 shadow-sm shadow-emerald-500/20 hover:bg-emerald-500/30"
                      : isDark
                      ? "bg-white/5 text-stone-400 border-white/10 hover:text-white hover:bg-white/10"
                      : "bg-stone-100 text-stone-600 border-stone-200 hover:text-stone-900"
                  }`}
                >
                  {useAiEstimate ? (
                    <>
                      <Check className="w-3.5 h-3.5 stroke-[3] text-emerald-400" />
                      <span>AI On</span>
                    </>
                  ) : (
                    <>
                      <X className="w-3.5 h-3.5 stroke-[2.5] text-stone-400" />
                      <span>AI Off</span>
                    </>
                  )}
                </button>
              </div>

              {/* Action Bar when AI analysis is enabled */}
              {useAiEstimate && (
                <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 animate-fadeIn">
                  <div className="text-xs text-stone-300">
                    {aiEstimatedInfo ? (
                      <span className="text-emerald-400 flex items-center gap-1 font-medium">
                        <CheckCircle className="w-3.5 h-3.5" />
                        Values estimated (freely editable below)
                      </span>
                    ) : (
                      <span className="text-stone-400">
                        {manualForm.name.trim()
                          ? `Ready to calculate for "${manualForm.name.trim()}"`
                          : "Enter food name first"}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={estimatingAi || !manualForm.name.trim()}
                    onClick={handleAiEstimate}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#FF922E] text-black hover:bg-[#ff8412] disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer shadow-sm shadow-[#FF922E]/30"
                  >
                    {estimatingAi ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Estimating...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{aiEstimatedInfo ? "Recalculate AI" : "Fetch with AI"}</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-4 gap-2.5">
              <div>
                <label className="block text-xs font-bold text-[#FF922E] mb-1">
                  Calories *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={manualForm.calories}
                  onChange={(e) => setManualForm({ ...manualForm, calories: e.target.value })}
                  placeholder="kcal"
                  className={`w-full px-3 py-2 rounded-xl text-sm font-bold border outline-none ${
                    isDark
                      ? "bg-[#1E1610] border-white/10 text-white focus:border-[#FF922E]"
                      : "bg-stone-50 border-stone-200 text-stone-900 focus:border-[#FF922E]"
                  }`}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-emerald-400 mb-1">
                  Protein (g)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={manualForm.protein}
                  onChange={(e) => setManualForm({ ...manualForm, protein: e.target.value })}
                  placeholder="0g"
                  className={`w-full px-3 py-2 rounded-xl text-sm border outline-none ${
                    isDark
                      ? "bg-[#1E1610] border-white/10 text-white focus:border-emerald-500"
                      : "bg-stone-50 border-stone-200 text-stone-900 focus:border-emerald-500"
                  }`}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-amber-400 mb-1">
                  Carbs (g)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={manualForm.carbs}
                  onChange={(e) => setManualForm({ ...manualForm, carbs: e.target.value })}
                  placeholder="0g"
                  className={`w-full px-3 py-2 rounded-xl text-sm border outline-none ${
                    isDark
                      ? "bg-[#1E1610] border-white/10 text-white focus:border-amber-500"
                      : "bg-stone-50 border-stone-200 text-stone-900 focus:border-amber-500"
                  }`}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-rose-400 mb-1">
                  Fat (g)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={manualForm.fat}
                  onChange={(e) => setManualForm({ ...manualForm, fat: e.target.value })}
                  placeholder="0g"
                  className={`w-full px-3 py-2 rounded-xl text-sm border outline-none ${
                    isDark
                      ? "bg-[#1E1610] border-white/10 text-white focus:border-rose-500"
                      : "bg-stone-50 border-stone-200 text-stone-900 focus:border-rose-500"
                  }`}
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#FF7A1A] to-[#FF922E] text-black font-extrabold text-sm shadow-lg shadow-[#FF7A1A]/30 hover:opacity-95 transition-all cursor-pointer"
              >
                Log to {mealType.charAt(0).toUpperCase() + mealType.slice(1)}
              </button>
            </div>
          </form>
        )}

        {/* ── TAB 2: BARCODE SCANNER & PERSONALIZED HEALTH CHECK ── */}
        {activeTab === "barcode" && (
          <div className="p-5 space-y-4">
            <form onSubmit={handleBarcodeSearch} className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={barcodeInput}
                  onChange={(e) => setBarcodeInput(e.target.value)}
                  placeholder="Enter or paste barcode (e.g. 8901491101836)..."
                  className={`w-full px-3.5 py-2.5 rounded-xl text-sm border outline-none ${
                    isDark
                      ? "bg-[#1E1610] border-white/10 text-white focus:border-[#FF922E]"
                      : "bg-stone-50 border-stone-200 text-stone-900 focus:border-[#FF922E]"
                  }`}
                />
              </div>
              <button
                type="submit"
                disabled={scanning}
                className="px-4 py-2.5 rounded-xl bg-[#FF922E] text-black font-bold text-xs flex items-center gap-1.5 hover:opacity-90 transition-all cursor-pointer disabled:opacity-50"
              >
                {scanning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                <span>Check</span>
              </button>
            </form>

            {/* Quick Demo Barcode suggestions */}
            <div className="flex items-center gap-2 text-[11px] text-stone-400">
              <span>Try test barcodes:</span>
              <button
                type="button"
                onClick={() => {
                  setBarcodeInput("8901491101836");
                }}
                className="text-[#FF922E] underline cursor-pointer"
              >
                Kurkure (8901491101836)
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={() => {
                  setBarcodeInput("5449000000996");
                }}
                className="text-[#FF922E] underline cursor-pointer"
              >
                Coca-Cola
              </button>
            </div>

            {/* Scanned Result & Health Verdict */}
            {scannedProduct && (
              <div
                className={`p-4 rounded-2xl border transition-all ${
                  isDark ? "bg-white/[0.03] border-white/10" : "bg-stone-50 border-stone-200"
                }`}
              >
                <div className="flex items-start gap-3">
                  {scannedProduct.imageUrl && (
                    <img
                      src={scannedProduct.imageUrl}
                      alt={scannedProduct.name}
                      className="w-14 h-14 object-contain rounded-xl bg-white p-1 shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold truncate">
                      {scannedProduct.name || scannedProduct.productName}
                    </h4>
                    <p className="text-xs text-stone-400">{scannedProduct.brand || "Packaged Food"}</p>
                    <p className="text-xs font-semibold text-[#FF922E] mt-0.5">
                      {scannedProduct.nutritionPer100g?.calories ?? scannedProduct.nutriments?.energy ?? 120} kcal / serving
                    </p>
                  </div>
                </div>

                {/* ── Personalized Health Verdict Card ── */}
                {scannedVerdict && (
                  <div
                    className={`mt-3 p-3 rounded-xl border flex items-start gap-2.5 ${
                      scannedVerdict.status === "alert"
                        ? "bg-rose-500/10 border-rose-500/30 text-rose-300"
                        : scannedVerdict.status === "caution"
                        ? "bg-amber-500/10 border-amber-500/30 text-amber-300"
                        : "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                    }`}
                  >
                    {scannedVerdict.status === "alert" ? (
                      <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    ) : scannedVerdict.status === "caution" ? (
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    ) : (
                      <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <span className="text-xs font-bold block">
                        {scannedVerdict.status === "alert"
                          ? "🔴 Not Recommended For You (Allergen / Restriction Conflict)"
                          : scannedVerdict.status === "caution"
                          ? "🟡 Consume with Caution (Exceeds Personal Limits)"
                          : "🟢 Healthy & Compatible for Your Profile"}
                      </span>
                      <ul className="text-[11px] list-disc list-inside mt-1 space-y-0.5">
                        {scannedVerdict.notes.map((note, i) => (
                          <li key={i}>{note}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {/* Quantity adjuster */}
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/10">
                  <span className="text-xs font-medium text-stone-400">Servings to log:</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setBarcodeQuantity(Math.max(0.5, barcodeQuantity - 0.5))}
                      className="w-7 h-7 rounded-lg bg-white/10 font-bold text-xs"
                    >
                      -
                    </button>
                    <span className="text-xs font-bold w-8 text-center">{barcodeQuantity}</span>
                    <button
                      type="button"
                      onClick={() => setBarcodeQuantity(barcodeQuantity + 0.5)}
                      className="w-7 h-7 rounded-lg bg-white/10 font-bold text-xs"
                    >
                      +
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleLogBarcodeProduct}
                  className="w-full mt-3 py-2.5 rounded-xl bg-[#FF922E] text-black font-extrabold text-xs shadow-md hover:opacity-95 transition-all cursor-pointer"
                >
                  Log Scanned Food to {mealType.toUpperCase()}
                </button>
              </div>
            )}
          </div>
        )}

        {/* ── TAB 3: FROM SAVED / CUSTOM RECIPES ── */}
        {activeTab === "recipes" && (
          <div className="p-5 space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
              <input
                type="text"
                value={recipeSearch}
                onChange={(e) => setRecipeSearch(e.target.value)}
                placeholder="Search your saved or custom recipes..."
                className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl text-sm border outline-none ${
                  isDark
                    ? "bg-[#1E1610] border-white/10 text-white focus:border-[#FF922E]"
                    : "bg-stone-50 border-stone-200 text-stone-900 focus:border-[#FF922E]"
                }`}
              />
            </div>

            {loadingRecipes ? (
              <div className="py-8 text-center text-xs text-stone-400">Loading recipes...</div>
            ) : recipes.length === 0 ? (
              <div className="py-8 text-center text-xs text-stone-400">
                No recipes found. Create one in "My Recipes" or save from "AI Recipes"!
              </div>
            ) : (
              <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
                {recipes
                  .filter((r) =>
                    (r.title || r.name || "")
                      .toLowerCase()
                      .includes(recipeSearch.toLowerCase())
                  )
                  .map((r) => {
                    const isSel =
                      selectedRecipe &&
                      String(selectedRecipe.id || selectedRecipe.recipeId) ===
                        String(r.id || r.recipeId);

                    return (
                      <div
                        key={r.id || r.recipeId || r._id}
                        onClick={() => setSelectedRecipe(r)}
                        className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                          isSel
                            ? "bg-[#FF922E]/15 border-[#FF922E] text-white"
                            : isDark
                            ? "bg-white/[0.03] border-white/10 hover:border-white/20 text-stone-300"
                            : "bg-stone-50 border-stone-200 hover:border-stone-300 text-stone-800"
                        }`}
                      >
                        <div className="min-w-0 pr-2">
                          <h5 className="text-xs font-bold truncate">{r.title || r.name}</h5>
                          <span className="text-[10px] text-stone-400">
                            {r.servings || 1} servings • {r.calories || 350} kcal total
                          </span>
                        </div>
                        <span className="text-xs font-bold text-[#FF922E] shrink-0">
                          {Math.round((r.calories || 350) / (r.servings || 1))} kcal/serv
                        </span>
                      </div>
                    );
                  })}
              </div>
            )}

            {selectedRecipe && (
              <div className="pt-2 border-t border-white/10">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-stone-400">Servings consumed:</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setRecipeQuantity(Math.max(0.5, recipeQuantity - 0.5))}
                      className="w-7 h-7 rounded-lg bg-white/10 font-bold text-xs"
                    >
                      -
                    </button>
                    <span className="text-xs font-bold w-8 text-center">{recipeQuantity}</span>
                    <button
                      type="button"
                      onClick={() => setRecipeQuantity(recipeQuantity + 0.5)}
                      className="w-7 h-7 rounded-lg bg-white/10 font-bold text-xs"
                    >
                      +
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleLogRecipe}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#FF7A1A] to-[#FF922E] text-black font-extrabold text-xs shadow-md hover:opacity-95 transition-all cursor-pointer"
                >
                  Log Recipe ({recipeQuantity} serv) to {mealType.toUpperCase()}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
