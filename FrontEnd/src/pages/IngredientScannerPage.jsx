import { useState, useEffect, useCallback } from "react";
import { Leaf } from "lucide-react";
import { toast } from "sonner";
import DashboardLayout from "../components/dashboard/DashboardLayout";
import RecentScansColumn from "../components/foodScanner/RecentScansColumn";
import ScannerWorkspaceColumn from "../components/foodScanner/ScannerWorkspaceColumn";
import ProductDetailsColumn from "../components/foodScanner/ProductDetailsColumn";
import ScannerMobilePromoModal from "../components/foodScanner/ScannerMobilePromoModal";
import productService from "../services/productService";

/**
 * CookVerse Ingredient Scanner Page
 * Integrates inside the authenticated DashboardLayout:
 * - Persistent hover-expandable Sidebar with Ingredient Scanner active
 * - Top Utility Bar with Breadcrumb: Dashboard | Ingredient Scanner
 * - Compact top header: "Ingredient Scanner" with leaf icon, subtitle, and compact info banner
 * - Responsive 2-Column Food Tech Dashboard:
 *   - Left (~28-30% on desktop): Scanner Workspace (Barcode, Label OCR, Manual) + Recent Scans
 *   - Right (~70-72% on desktop): Expansive Product Analysis Dashboard (Identity, 5 Nutrition Cards, Ingredients, Allergens, Detailed Table)
 */
export default function IngredientScannerPage() {
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  const [currentProduct, setCurrentProduct] = useState(null);
  const initialBarcode =
    new URLSearchParams(window.location.search).get("barcode") || "";
  const [selectedBarcode, setSelectedBarcode] = useState(initialBarcode);
  const [loadingProduct, setLoadingProduct] = useState(!!initialBarcode);
  const [lookupError, setLookupError] = useState("");

  /**
   * Load user's persisted scan history from backend
   */
  const loadHistory = useCallback(async () => {
    try {
      const res = await productService.getScanHistory();
      if (res.success && Array.isArray(res.history)) {
        setHistory(res.history);
      }
    } catch (err) {
      console.warn("Failed to load scan history:", err);
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  /**
   * Load product details by barcode
   */
  const loadProduct = useCallback(
    async (barcode, shouldRecordHistory = true) => {
      if (!barcode) return;
      const cleanBarcode = String(barcode).trim();
      setSelectedBarcode(cleanBarcode);

      // Validate barcode format before dispatching request
      if (!/^\d{6,14}$/.test(cleanBarcode)) {
        const errorMsg = "Invalid barcode. Barcode must contain 6 to 14 numeric digits.";
        setLookupError(errorMsg);
        toast.error(errorMsg);
        return;
      }

      setLoadingProduct(true);
      setLookupError("");

      try {
        const res = await productService.getProductByBarcode(cleanBarcode);

        if (res.success && res.data) {
          setCurrentProduct(res.data);
          toast.success(`Found: ${res.data.name || "Product"}`);

          // Record scan into user history if requested & authenticated
          if (shouldRecordHistory) {
            productService.saveProductToHistory(res.data).then(() => {
              loadHistory();
            });
          }
        } else {
          let errorMsg = res.message;
          if (res.statusCode === 404 || !errorMsg) {
            errorMsg = `Product not found for barcode ${cleanBarcode}. Check the number or try another product.`;
          } else if (res.statusCode === 502) {
            errorMsg = "External product database (Open Food Facts) is temporarily unavailable. Please try again in a few moments.";
          }
          setLookupError(errorMsg);
          toast.error(errorMsg);
        }
      } catch (err) {
        const errorMsg = err.message || "Product lookup failed. Please check your internet connection.";
        setLookupError(errorMsg);
        toast.error(errorMsg);
      } finally {
        setLoadingProduct(false);
      }
    },
    [loadHistory]
  );

  // Initial load: Fetch scan history & default product if barcode in query
  useEffect(() => {
    document.title = "Ingredient Scanner | CookVerse";
    let isMounted = true;

    productService.getScanHistory().then((res) => {
      if (isMounted) {
        if (res.success && Array.isArray(res.history)) {
          setHistory(res.history);
        }
        setLoadingHistory(false);
      }
    });

    if (initialBarcode) {
      productService.getProductByBarcode(initialBarcode).then((res) => {
        if (isMounted) {
          if (res.success && res.data) {
            setCurrentProduct(res.data);
          }
          setLoadingProduct(false);
        }
      });
    } else {
      setLoadingProduct(false);
    }

    return () => {
      isMounted = false;
    };
  }, [initialBarcode]);

  /**
   * Handle barcode detection from camera, file upload, or example shortcut
   */
  const handleBarcodeDetected = (barcode) => {
    loadProduct(barcode, true);
  };

  /**
   * Handle selecting an item from the Recent Scans list
   */
  const handleSelectScan = (barcode) => {
    loadProduct(barcode, false);
  };

  /**
   * Delete a scan from history
   */
  const handleDeleteScan = async (barcode) => {
    const res = await productService.deleteScanHistoryItem(barcode);
    if (res.success) {
      setHistory((prev) => prev.filter((item) => String(item.barcode) !== String(barcode)));
      toast.success("Removed from scan history");
    }
  };

  /**
   * Toggle save/bookmark product
   */
  const handleToggleSave = async (product) => {
    const res = await productService.toggleProductFavorite(product);
    if (res.success) {
      setCurrentProduct((prev) => (prev ? { ...prev, isSaved: res.isSaved } : prev));
      toast.success(res.isSaved ? "Saved to your products" : "Removed from saved products");
    }
  };

  /**
   * Handle ingredient label analysis (Gemini Vision packaging OCR or text analysis)
   */
  const handleAnalyzeLabel = async ({ text, imageBase64 }) => {
    setLoadingProduct(true);
    try {
      // If a readable packaging image is provided, try Gemini Vision Packaging Label Extraction
      if (imageBase64) {
        try {
          const visionRes = await productService.extractPackagingLabel({
            imageBase64,
            userNotes: text || "",
          });
          if (visionRes.success && visionRes.data?.product) {
            const extractedProd = {
              ...visionRes.data.product,
              imageUrl: imageBase64,
              personalizedAssessment: visionRes.data.assessment,
            };
            setCurrentProduct(extractedProd);
            toast.success("Packaging label extracted with Gemini Vision (Unverified)");
            return;
          }
        } catch (visionErr) {
          console.warn("Vision extraction fallback:", visionErr);
        }
      }

      // Fallback to text ingredient label analyzer
      const res = await productService.analyzeIngredientLabel({ text, imageBase64 });
      if (res.success && res.data) {
        const synthesizedProduct = {
          barcode: "LABEL-" + Math.floor(100000 + Math.random() * 900000),
          name: "Scanned Ingredient Label",
          brand: "Label Vision Analysis",
          imageUrl: imageBase64 || "/assets/ingredient-scanner/product_milk.png",
          source: res.data.source || "CookVerse Food Label Intelligence (Unverified)",
          ingredientsText: res.data.ingredientsText,
          allergens: res.data.allergens || [],
          analysis: res.data.analysis || {},
          dietary: res.data.dietary || {},
          overallAssessment: res.data.overallAssessment || {
            level: "suitable",
            title: "Analysis Complete",
            description: "Evaluated according to verified nutritional standards.",
          },
          nutriments: {
            energy: null,
            protein: null,
            fat: null,
            carbohydrates: null,
          },
          nutritionPer100g: {
            calories: null,
            protein: null,
            carbohydrates: null,
            sugar: null,
            totalFat: null,
          },
          categories: "Packaged Foods, Ingredient Analysis",
        };

        setCurrentProduct(synthesizedProduct);
        toast.success("Label analyzed successfully");
      }
    } catch (err) {
      toast.error(err.message || "Failed to analyze label");
    } finally {
      setLoadingProduct(false);
    }
  };

  /**
   * Handle user manual product entry
   */
  const handleManualProductCreated = (manualProduct) => {
    setCurrentProduct(manualProduct);
    setSelectedBarcode(manualProduct.barcode);
    toast.success(`Added: ${manualProduct.name}`);
  };

  return (
    <DashboardLayout>
      <div className="w-full max-w-[1640px] mx-auto py-2 space-y-5">
        {/* 1. Compact Header (Replacing oversized promotional hero) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-black/[0.06] dark:border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500 dark:text-emerald-400 shrink-0 shadow-2xs">
              <Leaf className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black font-serif tracking-tight text-stone-900 dark:text-white leading-tight">
                Ingredient Scanner
              </h1>
              <p className="text-xs sm:text-[13px] text-stone-600 dark:text-stone-400 mt-0.5">
                Scan a product to understand its ingredients, nutrition, allergens and more.
              </p>
            </div>
          </div>

          {/* Compact informational banner on the upper right */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-600 dark:text-amber-400 text-xs font-semibold self-start sm:self-auto shadow-2xs">
            <span>Smarter Food Choices Everyday!</span>
            <span>🧡</span>
          </div>
        </div>

        {/* 2. Error Alert Banner */}
        {lookupError && (
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-between text-xs sm:text-sm text-amber-600 dark:text-amber-400">
            <span>{lookupError}</span>
            <button
              type="button"
              onClick={() => setLookupError("")}
              className="px-3 py-1 rounded-lg text-xs font-bold border border-amber-500/40 hover:bg-amber-500/10 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* 3. Responsive Two-Column Workspace Layout */}
        <div className="flex flex-col lg:flex-row gap-5 lg:gap-6 items-start">
          {/* LEFT COLUMN: ~28-30% on desktop (Scanner controls + Recent Scans stacked) */}
          <div className="w-full lg:w-[30%] shrink-0 flex flex-col gap-5">
            <ScannerWorkspaceColumn
              onBarcodeDetected={handleBarcodeDetected}
              onAnalyzeLabel={handleAnalyzeLabel}
              onManualProductCreated={handleManualProductCreated}
              isScanning={loadingProduct}
            />

            <RecentScansColumn
              history={history}
              loading={loadingHistory}
              selectedBarcode={selectedBarcode}
              onSelectScan={handleSelectScan}
              onDeleteScan={handleDeleteScan}
            />
          </div>

          {/* RIGHT COLUMN: ~70-72% on desktop (Expansive Product Analysis Dashboard) */}
          <div className="w-full lg:w-[70%] min-w-0">
            <ProductDetailsColumn
              product={currentProduct}
              loading={loadingProduct}
              onToggleSave={handleToggleSave}
              onScanAnother={() => {
                setCurrentProduct(null);
                setSelectedBarcode("");
                setLookupError("");
              }}
              onStartScanning={() => {
                setCurrentProduct(null);
                setSelectedBarcode("");
                setLookupError("");
              }}
            />
          </div>
        </div>
      </div>

      {/* ── Android App Mobile Promotion Modal ── */}
      <ScannerMobilePromoModal />
    </DashboardLayout>
  );
}
