import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import DashboardLayout from "../components/dashboard/DashboardLayout";
import ScannerHero from "../components/foodScanner/ScannerHero";
import RecentScansColumn from "../components/foodScanner/RecentScansColumn";
import ScannerWorkspaceColumn from "../components/foodScanner/ScannerWorkspaceColumn";
import ProductDetailsColumn from "../components/foodScanner/ProductDetailsColumn";
import productService from "../services/productService";

/**
 * CookVerse Ingredient Scanner Page
 * Integrates inside the authenticated DashboardLayout:
 * - Persistent hover-expandable Sidebar with Ingredient Scanner active
 * - Top Utility Bar with Breadcrumb: Dashboard | Ingredient Scanner
 * - Scanner Hero with warm cream gradient, 4 indicators, 3D mascot scanner
 * - 3-Column Responsive Layout:
 *   - Left (~25%): Recent Scans History (persisted in MongoDB backend)
 *   - Center (~33%): Barcode Camera Scanner, Label OCR, Manual Entry, 5 Reference Examples
 *   - Right (~42%): Product Details, 5 Tabs (Overview, Ingredients, Nutrition, Health Insights, Recipes)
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
          const errorMsg = res.message || `No product found for barcode ${cleanBarcode}`;
          setLookupError(errorMsg);
          toast.error(errorMsg);
        }
      } catch (err) {
        const errorMsg = err.message || "Product lookup failed";
        setLookupError(errorMsg);
        toast.error(errorMsg);
      } finally {
        setLoadingProduct(false);
      }
    },
    [loadHistory]
  );

  // Initial load: Fetch scan history & default Amul Taaza reference product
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
   * Handle ingredient label analysis
   */
  const handleAnalyzeLabel = async ({ text, imageBase64 }) => {
    setLoadingProduct(true);
    try {
      const res = await productService.analyzeIngredientLabel({ text, imageBase64 });
      if (res.success && res.data) {
        const synthesizedProduct = {
          barcode: "LABEL-" + Math.floor(100000 + Math.random() * 900000),
          name: "Scanned Ingredient Label",
          brand: "Label Vision Analysis",
          imageUrl: imageBase64 || "/assets/ingredient-scanner/product_milk.png",
          source: res.data.source || "CookVerse Food Label Intelligence",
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
      <div className="w-full max-w-[1640px] mx-auto py-2 space-y-6">
        {/* 1. Top Hero Section */}
        <ScannerHero />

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

        {/* 3. Three-Column Workspace Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          {/* LEFT COLUMN: Recent Scans (~25% on desktop: 3/12) */}
          <div className="lg:col-span-4 xl:col-span-3 order-2 lg:order-1">
            <RecentScansColumn
              history={history}
              loading={loadingHistory}
              selectedBarcode={selectedBarcode}
              onSelectScan={handleSelectScan}
              onDeleteScan={handleDeleteScan}
            />
          </div>

          {/* CENTER COLUMN: Scanner Workspace (~33% on desktop: 4/12) */}
          <div className="lg:col-span-4 xl:col-span-4 order-1 lg:order-2">
            <ScannerWorkspaceColumn
              onBarcodeDetected={handleBarcodeDetected}
              onAnalyzeLabel={handleAnalyzeLabel}
              onManualProductCreated={handleManualProductCreated}
              isScanning={loadingProduct}
            />
          </div>

          {/* RIGHT COLUMN: Product Details & Nutrition Analysis (~42% on desktop: 5/12) */}
          <div className="lg:col-span-4 xl:col-span-5 order-3">
            <ProductDetailsColumn
              product={currentProduct}
              loading={loadingProduct}
              onToggleSave={handleToggleSave}
            />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
