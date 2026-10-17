import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { useTheme } from "../context/ThemeContext";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import ScannerHero from "../components/foodScanner/ScannerHero";
import RecentScansColumn from "../components/foodScanner/RecentScansColumn";
import ScannerWorkspaceColumn from "../components/foodScanner/ScannerWorkspaceColumn";
import ProductDetailsColumn from "../components/foodScanner/ProductDetailsColumn";
import productService from "../services/productService";

/**
 * CookVerse Food Scanner Page
 * Fully implements the 3-column production food scanning experience matching design reference:
 * - Persistent floating pill Navbar with corner leaves & splashes
 * - Scanner Hero with 3D Robot Mascot & 4 benefit indicators
 * - Left: Recent Scans History (persisted in MongoDB backend)
 * - Center: Barcode Camera Scanner, Label OCR, Manual Entry, Category Shortcuts
 * - Right: Product Details, Nutrition Facts, Ingredients & Dietary Analysis
 */
export default function IngredientScannerPage() {
  const { isDark } = useTheme();

  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  const [currentProduct, setCurrentProduct] = useState(null);
  const initialBarcode = new URLSearchParams(window.location.search).get("barcode") || "8901262010010";
  const [selectedBarcode, setSelectedBarcode] = useState(initialBarcode);
  const [loadingProduct, setLoadingProduct] = useState(true);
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
  const loadProduct = useCallback(async (barcode, shouldRecordHistory = true) => {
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
  }, [loadHistory]);

  // Initial load: Fetch scan history & default Amul Taaza reference product
  useEffect(() => {
    document.title = "Food Scanner & Nutrition Facts | CookVerse";
    let isMounted = true;

    productService.getScanHistory().then((res) => {
      if (isMounted) {
        if (res.success && Array.isArray(res.history)) {
          setHistory(res.history);
        }
        setLoadingHistory(false);
      }
    });

    productService.getProductByBarcode(initialBarcode).then((res) => {
      if (isMounted) {
        if (res.success && res.data) {
          setCurrentProduct(res.data);
        }
        setLoadingProduct(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  /**
   * Handle barcode detection from camera, file upload, manual entry, or category shortcut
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
    }
  };

  /**
   * Toggle save/bookmark product
   */
  const handleToggleSave = async (product) => {
    const res = await productService.toggleProductFavorite(product);
    if (res.success) {
      setCurrentProduct((prev) => (prev ? { ...prev, isSaved: res.isSaved } : prev));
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
        // Construct synthesized product view from analyzed label
        const synthesizedProduct = {
          barcode: "LABEL-" + Math.floor(100000 + Math.random() * 900000),
          name: "Scanned Ingredient Label",
          brand: "Label Vision Analysis",
          imageUrl: imageBase64 || null,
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
      }
    } finally {
      setLoadingProduct(false);
    }
  };

  return (
    <div
      className={`min-h-screen w-full flex flex-col justify-between overflow-x-hidden selection:bg-[#FF7A00]/25 transition-colors duration-500 ${
        isDark ? "bg-[#0B0F17] text-white" : "bg-[#FAF7F2] text-[#241A12]"
      }`}
    >
      {/* ── Fixed Single Floating Navbar with Corner Leaves & Splashes ── */}
      <Navbar />

      {/* ── Main Food Scanner Container ── */}
      <main className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-32 pb-16 flex-1 flex flex-col">
        {/* 1. Hero Section */}
        <ScannerHero />

        {/* 2. Error Banner if lookup failed */}
        {lookupError && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-between text-xs sm:text-sm text-amber-600 dark:text-amber-400">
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

        {/* 3. Three-Column Scanner Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          {/* LEFT COLUMN: Recent Scans (~25% width on xl: 3/12, lg: 4/12) */}
          <div className="lg:col-span-4 xl:col-span-3 order-2 lg:order-1">
            <RecentScansColumn
              history={history}
              loading={loadingHistory}
              selectedBarcode={selectedBarcode}
              onSelectScan={handleSelectScan}
              onDeleteScan={handleDeleteScan}
            />
          </div>

          {/* CENTER COLUMN: Scanner Workspace (~34% width on xl: 4/12, lg: 4/12) */}
          <div className="lg:col-span-4 xl:col-span-4 order-1 lg:order-2">
            <ScannerWorkspaceColumn
              onBarcodeDetected={handleBarcodeDetected}
              onAnalyzeLabel={handleAnalyzeLabel}
              isScanning={loadingProduct}
            />
          </div>

          {/* RIGHT COLUMN: Product Details & Analysis (~41% width on xl: 5/12, lg: 4/12) */}
          <div className="lg:col-span-4 xl:col-span-5 order-3">
            <ProductDetailsColumn
              product={currentProduct}
              loading={loadingProduct}
              onToggleSave={handleToggleSave}
            />
          </div>
        </div>
      </main>

      {/* ── CookVerse Footer ── */}
      <Footer />
    </div>
  );
}
