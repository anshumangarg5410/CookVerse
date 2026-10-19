import { useState, useRef, useEffect, useCallback } from "react";
import {
  Barcode,
  Camera,
  Edit3,
  Upload,
  Zap,
  ZapOff,
  AlertCircle,
  RefreshCw,
  X,
  FileText,
  PlusCircle,
} from "lucide-react";
import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode";
import { useTheme } from "../../context/ThemeContext";

/**
 * 5 Example Products matching reference design:
 * 1. Milk (Amul Taaza Milk)
 * 2. Soft Drink (Coca-Cola)
 * 3. Chips (Lay's Classic Chips)
 * 4. Noodles (Nestlé Maggi Noodles)
 * 5. Oil (Fortune Sunflower Oil)
 */
const EXAMPLE_PRODUCTS = [
  {
    id: "milk",
    name: "Milk",
    image: "/assets/ingredient-scanner/product_milk.png",
    barcode: "8901262010010",
  },
  {
    id: "soft-drink",
    name: "Soft Drink",
    image: "/assets/ingredient-scanner/product_coke.png",
    barcode: "5449000000996",
  },
  {
    id: "chips",
    name: "Chips",
    image: "/assets/ingredient-scanner/product_chips.png",
    barcode: "8901491101836",
  },
  {
    id: "noodles",
    name: "Noodles",
    image: "/assets/ingredient-scanner/product_noodles.png",
    barcode: "8901058852230",
  },
  {
    id: "oil",
    name: "Oil",
    image: "/assets/ingredient-scanner/product_oil.png",
    barcode: "8906007280014",
  },
];

export default function ScannerWorkspaceColumn({
  onBarcodeDetected,
  onAnalyzeLabel,
  onManualProductCreated,
  isScanning = false,
}) {
  const { isDark } = useTheme();

  // Mode: "barcode" | "label" | "manual"
  const [activeMode, setActiveMode] = useState("barcode");

  // Barcode Camera State
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [torchOn, setTorchOn] = useState(false);
  const [hasTorch, setHasTorch] = useState(false);

  // Manual Barcode Quick Lookup
  const [quickBarcode, setQuickBarcode] = useState("");
  const [quickBarcodeError, setQuickBarcodeError] = useState("");

  // Detailed Manual Product Entry Form
  const [manualForm, setManualForm] = useState({
    name: "",
    brand: "",
    barcode: "",
    servingSize: "100g",
    calories: "",
    protein: "",
    carbs: "",
    fat: "",
    sugar: "",
    sodium: "",
    ingredients: "",
    category: "General Groceries",
  });
  const [manualFormErrors, setManualFormErrors] = useState({});

  // Ingredient Label Upload / Text State
  const [labelImage, setLabelImage] = useState(null);
  const [labelImagePreview, setLabelImagePreview] = useState(null);
  const [labelText, setLabelText] = useState("");
  const [labelSubmitting, setLabelSubmitting] = useState(false);
  const [labelError, setLabelError] = useState("");

  const scannerRef = useRef(null);
  const html5QrCodeRef = useRef(null);
  const lastScannedBarcodeRef = useRef("");
  const fileInputRef = useRef(null);
  const labelFileInputRef = useRef(null);

  /**
   * Stop camera scanner instance safely
   */
  const stopCamera = useCallback(async () => {
    if (html5QrCodeRef.current) {
      try {
        if (html5QrCodeRef.current.isScanning) {
          await html5QrCodeRef.current.stop();
        }
        await html5QrCodeRef.current.clear();
      } catch (err) {
        console.warn("[ScannerWorkspace] Camera stop notice:", err);
      }
      html5QrCodeRef.current = null;
    }
    setCameraActive(false);
    setCameraStarting(false);
    setTorchOn(false);
  }, []);

  // Cleanup on unmount or mode switch
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera, activeMode]);

  /**
   * Start live camera barcode scanner
   */
  const startCamera = async () => {
    setCameraError(null);
    setCameraStarting(true);
    lastScannedBarcodeRef.current = "";

    try {
      const qrCodeId = "cookverse-camera-viewport";
      const html5QrCode = new Html5Qrcode(qrCodeId, {
        formatsToSupport: [
          Html5QrcodeSupportedFormats.EAN_13,
          Html5QrcodeSupportedFormats.EAN_8,
          Html5QrcodeSupportedFormats.UPC_A,
          Html5QrcodeSupportedFormats.UPC_E,
          Html5QrcodeSupportedFormats.CODE_128,
          Html5QrcodeSupportedFormats.QR_CODE,
        ],
        verbose: false,
      });

      html5QrCodeRef.current = html5QrCode;

      const config = {
        fps: 12,
        qrbox: { width: 250, height: 160 },
        aspectRatio: 1.333,
      };

      await html5QrCode.start(
        { facingMode: "environment" },
        config,
        (decodedText) => {
          const clean = decodedText.trim();
          if (clean && clean !== lastScannedBarcodeRef.current) {
            lastScannedBarcodeRef.current = clean;
            stopCamera();
            onBarcodeDetected(clean);
          }
        },
        () => {
          // Frame callback
        }
      );

      setCameraActive(true);
      setCameraStarting(false);

      // Check torch support
      try {
        const capabilities = html5QrCode.getRunningTrackCapabilities();
        if (capabilities && capabilities.torch) {
          setHasTorch(true);
        }
      } catch (err) {
        void err;
      }
    } catch (err) {
      setCameraStarting(false);
      setCameraActive(false);
      const msg = err?.message || String(err);
      if (msg.includes("NotAllowedError") || msg.includes("Permission")) {
        setCameraError(
          "Camera permission was denied. Please allow camera access in your browser settings or upload an image."
        );
      } else if (msg.includes("NotFoundError") || msg.includes("DevicesNotFoundError")) {
        setCameraError(
          "No camera detected on this device. Please use image upload or enter details manually."
        );
      } else {
        setCameraError("Camera unavailable. Please upload a photo of the barcode instead.");
      }
    }
  };

  /**
   * Toggle flashlight/torch
   */
  const toggleTorch = async () => {
    if (!html5QrCodeRef.current || !hasTorch) return;
    try {
      await html5QrCodeRef.current.applyVideoConstraints({
        advanced: [{ torch: !torchOn }],
      });
      setTorchOn(!torchOn);
    } catch (err) {
      console.warn("Could not toggle flashlight:", err);
    }
  };

  /**
   * Handle barcode file upload & scanning from image
   */
  const handleBarcodeFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setCameraError("Image size exceeds 10MB limit. Please upload a smaller photo.");
      return;
    }

    setCameraError(null);
    setCameraStarting(true);

    try {
      const html5QrCode = new Html5Qrcode("cookverse-camera-viewport");
      const decodedResult = await html5QrCode.scanFile(file, true);
      const cleanBarcode = decodedResult.trim();
      if (cleanBarcode) {
        onBarcodeDetected(cleanBarcode);
      } else {
        setCameraError("No readable barcode detected in this image. Please try a clearer picture.");
      }
    } catch (err) {
      setCameraError(
        "Could not detect a clear barcode in this photo. Ensure the barcode is sharp, well-lit, and unwrinkled."
      );
    } finally {
      setCameraStarting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  /**
   * Handle ingredient label image selection
   */
  const handleLabelFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setLabelError("Please select a valid image file (PNG, JPG, WebP).");
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setLabelError("Image size exceeds 8MB. Please use a compressed photo.");
      return;
    }

    setLabelImage(file);
    setLabelError("");

    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      setLabelImagePreview(uploadEvent.target.result);
    };
    reader.readAsDataURL(file);
  };

  /**
   * Handle label analysis submission
   */
  const handleLabelSubmit = async (e) => {
    e.preventDefault();
    if (!labelImage && !labelText.trim()) {
      setLabelError("Please provide an ingredient label image or enter the ingredient text");
      return;
    }

    setLabelSubmitting(true);
    setLabelError("");

    try {
      await onAnalyzeLabel({
        text: labelText.trim(),
        imageBase64: labelImagePreview,
      });
    } catch (err) {
      setLabelError(err.message || "Failed to analyze label");
    } finally {
      setLabelSubmitting(false);
    }
  };

  /**
   * Quick Barcode Lookup Submission
   */
  const handleQuickBarcodeSubmit = (e) => {
    e.preventDefault();
    const clean = quickBarcode.trim();
    if (!clean) {
      setQuickBarcodeError("Please enter a barcode number");
      return;
    }
    if (!/^\d{6,14}$/.test(clean)) {
      setQuickBarcodeError("Barcode must contain between 6 and 14 numeric digits");
      return;
    }
    setQuickBarcodeError("");
    onBarcodeDetected(clean);
  };

  /**
   * Full Manual Product Form Submission
   */
  const handleManualFormSubmit = (e) => {
    e.preventDefault();
    const errors = {};

    if (!manualForm.name.trim()) {
      errors.name = "Product name is required";
    }

    if (Object.keys(errors).length > 0) {
      setManualFormErrors(errors);
      return;
    }

    setManualFormErrors({});

    const parsedEnergy = manualForm.calories ? parseFloat(manualForm.calories) : null;
    const parsedProtein = manualForm.protein ? parseFloat(manualForm.protein) : null;
    const parsedCarbs = manualForm.carbs ? parseFloat(manualForm.carbs) : null;
    const parsedFat = manualForm.fat ? parseFloat(manualForm.fat) : null;
    const parsedSugar = manualForm.sugar ? parseFloat(manualForm.sugar) : null;
    const parsedSodium = manualForm.sodium ? parseFloat(manualForm.sodium) : null;

    // Detect allergens from ingredients text
    const textLower = (manualForm.ingredients || "").toLowerCase();
    const detectedAllergens = [];
    if (textLower.includes("milk") || textLower.includes("dairy") || textLower.includes("butter")) detectedAllergens.push("Dairy");
    if (textLower.includes("wheat") || textLower.includes("gluten") || textLower.includes("maida")) detectedAllergens.push("Gluten");
    if (textLower.includes("soy") || textLower.includes("soya")) detectedAllergens.push("Soy");
    if (textLower.includes("peanut") || textLower.includes("nut") || textLower.includes("almond")) detectedAllergens.push("Nuts");
    if (textLower.includes("egg")) detectedAllergens.push("Eggs");

    const manualProduct = {
      barcode: manualForm.barcode.trim() || `MANUAL-${Date.now().toString().slice(-6)}`,
      name: manualForm.name.trim(),
      brand: manualForm.brand.trim() || "User-Entered Product",
      quantity: manualForm.servingSize || "1 serving",
      imageUrl: "/assets/ingredient-scanner/product_milk.png",
      source: "User-Entered (Unverified Manual Record)",
      categories: manualForm.category || "Groceries",
      isVegetarian: !textLower.includes("chicken") && !textLower.includes("meat") && !textLower.includes("fish"),
      description: `${manualForm.name.trim()} entered manually by user. Nutritional values reflect user input and are not third-party lab verified.`,
      nutriments: {
        energy: parsedEnergy,
        protein: parsedProtein,
        carbohydrates: parsedCarbs,
        fat: parsedFat,
        sugars: parsedSugar,
        sodium: parsedSodium,
      },
      ingredientsText: manualForm.ingredients.trim() || "No detailed ingredients entered.",
      allergens: detectedAllergens,
      analysis: {
        addedSugar: parsedSugar !== null && parsedSugar > 10,
        warnings: detectedAllergens.map((alg) => ({
          id: alg.toLowerCase(),
          title: `Contains ${alg}`,
          description: `Identified from user-provided ingredient text.`,
          level: "warning",
        })),
      },
      dietary: {
        vegetarian: {
          status: "suitable",
          label: "Vegetarian",
          reason: "Self-reported",
        },
      },
      overallAssessment: {
        level: "moderate",
        title: "User-Submitted Entry",
        description: "Nutritional facts entered manually. Check packaging for confirmation.",
      },
      keyInsights: [
        {
          title: parsedProtein && parsedProtein >= 5 ? "Good Protein Source" : "Standard Protein",
          desc: parsedProtein ? `${parsedProtein}g protein per serving` : "Protein not specified",
          icon: "dumbbell",
          color: "blue",
        },
        {
          title: parsedSugar && parsedSugar <= 5 ? "Low Sugar" : "Check Sugar Content",
          desc: parsedSugar ? `${parsedSugar}g sugars` : "Sugar not specified",
          icon: "shield",
          color: "amber",
        },
      ],
    };

    if (onManualProductCreated) {
      onManualProductCreated(manualProduct);
    } else {
      onBarcodeDetected(manualProduct.barcode);
    }
  };

  return (
    <div
      className={`w-full rounded-3xl p-4 sm:p-5 border transition-all duration-300 flex flex-col justify-between ${
        isDark
          ? "bg-[#141822]/90 border-white/[0.10] shadow-[0_12px_36px_rgba(0,0,0,0.5)]"
          : "bg-[#FFFDF9] border-[#EDE4D8] shadow-[0_8px_30px_rgba(60,40,20,0.06)]"
      }`}
    >
      <div>
        {/* ── 1. SEGMENTED THREE-MODE SELECTOR ── */}
        <div
          className={`grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl border mb-5 ${
            isDark ? "bg-[#191E2B] border-white/10" : "bg-[#F7F3EA] border-[#EAE1D3]"
          }`}
        >
          {/* Mode 1: Scan Barcode */}
          <button
            type="button"
            onClick={() => setActiveMode("barcode")}
            className={`flex flex-col items-center justify-center py-2.5 px-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeMode === "barcode"
                ? isDark
                  ? "bg-[#FF922E]/20 text-[#FFA654] border border-[#FF922E]/40 shadow-xs"
                  : "bg-white text-[#E65100] border border-[#FFC299] shadow-sm"
                : isDark
                ? "text-stone-300 hover:text-white"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            <Barcode className="w-5 h-5 mb-1 text-[#FF922E]" />
            <span className="truncate">Scan Barcode</span>
          </button>

          {/* Mode 2: Scan Ingredient Label */}
          <button
            type="button"
            onClick={() => setActiveMode("label")}
            className={`flex flex-col items-center justify-center py-2.5 px-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeMode === "label"
                ? isDark
                  ? "bg-[#FF922E]/20 text-[#FFA654] border border-[#FF922E]/40 shadow-xs"
                  : "bg-white text-[#E65100] border border-[#FFC299] shadow-sm"
                : isDark
                ? "text-stone-300 hover:text-white"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            <Camera className="w-5 h-5 mb-1" />
            <span className="truncate">Scan Label</span>
          </button>

          {/* Mode 3: Enter Manually */}
          <button
            type="button"
            onClick={() => setActiveMode("manual")}
            className={`flex flex-col items-center justify-center py-2.5 px-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeMode === "manual"
                ? isDark
                  ? "bg-[#FF922E]/20 text-[#FFA654] border border-[#FF922E]/40 shadow-xs"
                  : "bg-white text-[#E65100] border border-[#FFC299] shadow-sm"
                : isDark
                ? "text-stone-300 hover:text-white"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            <Edit3 className="w-5 h-5 mb-1" />
            <span className="truncate">Enter Manually</span>
          </button>
        </div>

        {/* ── 2. WORKSPACE CONTENT BY MODE ── */}

        {/* ────── MODE A: SCAN BARCODE ────── */}
        {activeMode === "barcode" && (
          <div className="space-y-4">
            {/* Viewport Frame */}
            <div
              className={`relative w-full h-[230px] sm:h-[260px] rounded-2xl overflow-hidden border flex items-center justify-center transition-all ${
                isDark ? "bg-[#0E121A] border-white/10" : "bg-[#2A231D] border-[#3B3026]"
              }`}
            >
              {/* Actual Camera Render Container for html5-qrcode */}
              <div
                id="cookverse-camera-viewport"
                ref={scannerRef}
                className="absolute inset-0 w-full h-full object-cover"
              />

              {/* Inactive Camera Overlay Visual */}
              {!cameraActive && (
                <div
                  className="absolute inset-0 bg-cover bg-center opacity-85"
                  style={{
                    backgroundImage:
                      "url('https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=80')",
                  }}
                >
                  <div className="absolute inset-0 bg-black/45 backdrop-blur-[0.5px]" />
                </div>
              )}

              {/* Centered Barcode Scanning Frame with Orange Corner Markers */}
              <div className="relative z-10 w-[210px] sm:w-[240px] h-[120px] sm:h-[140px] flex items-center justify-center pointer-events-none">
                {/* Top-Left Corner */}
                <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-[#FF922E] rounded-tl-lg" />
                {/* Top-Right Corner */}
                <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-[#FF922E] rounded-tr-lg" />
                {/* Bottom-Left Corner */}
                <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-[#FF922E] rounded-bl-lg" />
                {/* Bottom-Right Corner */}
                <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-[#FF922E] rounded-br-lg" />

                {/* Animated Horizontal Laser Scan Line when Camera Active */}
                {cameraActive && (
                  <div className="absolute inset-x-2 h-[2px] bg-[#FF922E] shadow-[0_0_12px_#FF922E] animate-pulse" />
                )}

                {/* Barcode Graphic Inside Frame when camera inactive */}
                {!cameraActive && (
                  <div className="flex flex-col items-center justify-center opacity-90 p-3 bg-black/50 rounded-xl border border-white/10 backdrop-blur-xs">
                    <Barcode className="w-16 h-10 text-white" />
                  </div>
                )}
              </div>

              {/* Torch Toggle (Top Right of Viewport) */}
              {cameraActive && hasTorch && (
                <button
                  type="button"
                  onClick={toggleTorch}
                  className={`absolute top-3 right-3 z-20 p-2 rounded-full cursor-pointer transition-colors backdrop-blur-md ${
                    torchOn ? "bg-amber-500 text-black shadow-md" : "bg-black/50 text-white hover:bg-black/70"
                  }`}
                  title={torchOn ? "Turn off flashlight" : "Turn on flashlight"}
                >
                  {torchOn ? <Zap className="w-4 h-4" /> : <ZapOff className="w-4 h-4" />}
                </button>
              )}

              {/* Viewport Bottom Instruction Pill */}
              <div className="absolute bottom-3 inset-x-4 z-20 flex justify-center pointer-events-none">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold bg-black/65 backdrop-blur-md text-white border border-white/10 shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-[#FF922E] animate-pulse" />
                  Position the barcode within the frame
                </span>
              </div>
            </div>

            {/* Error Message if Camera / Upload Fails */}
            {cameraError && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-600 dark:text-amber-400 space-y-1.5">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <p className="leading-tight">{cameraError}</p>
                </div>
                <div className="pl-6">
                  <button
                    type="button"
                    onClick={() => setActiveMode("manual")}
                    className="font-bold underline hover:opacity-80 cursor-pointer"
                  >
                    Enter barcode manually instead →
                  </button>
                </div>
              </div>
            )}

            {/* Viewport Action Controls: Start Camera & Upload Image */}
            <div className="grid grid-cols-2 gap-2.5">
              {/* Start / Stop Camera Button */}
              <button
                type="button"
                onClick={cameraActive ? stopCamera : startCamera}
                disabled={cameraStarting}
                className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer shadow-sm ${
                  cameraActive
                    ? "bg-red-600 hover:bg-red-700 text-white"
                    : isDark
                    ? "bg-white text-stone-900 hover:bg-white/90"
                    : "bg-[#241A12] text-white hover:bg-[#382B20]"
                }`}
              >
                {cameraStarting ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Camera className="w-4 h-4" />
                )}
                <span>
                  {cameraStarting ? "Starting..." : cameraActive ? "Stop Camera" : "Start Camera"}
                </span>
              </button>

              {/* Upload Image Button */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer shadow-2xs ${
                  isDark
                    ? "bg-white/[0.08] hover:bg-white/[0.14] text-white border-white/20"
                    : "bg-white hover:bg-stone-50 text-stone-800 border-stone-200"
                }`}
              >
                <Upload className="w-4 h-4 text-[#FF922E]" />
                <span>Upload Image</span>
              </button>

              {/* Hidden file input for barcode image upload */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleBarcodeFileUpload}
                className="hidden"
              />
            </div>
          </div>
        )}

        {/* ────── MODE B: SCAN INGREDIENT LABEL ────── */}
        {activeMode === "label" && (
          <div className="space-y-3.5">
            {/* Image Upload / Capture Frame */}
            <div
              className={`relative w-full h-[180px] sm:h-[200px] rounded-2xl border-2 border-dashed flex flex-col items-center justify-center p-4 text-center transition-all ${
                isDark
                  ? "border-white/20 bg-white/[0.02] hover:border-[#FF922E]/60"
                  : "border-[#DFD2C2] bg-[#FAF5ED] hover:border-[#FF922E]/60"
              }`}
            >
              {labelImagePreview ? (
                <div className="relative w-full h-full flex items-center justify-center">
                  <img
                    src={labelImagePreview}
                    alt="Ingredient Label Preview"
                    className="max-h-full max-w-full object-contain rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setLabelImage(null);
                      setLabelImagePreview(null);
                    }}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 text-white hover:bg-black cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div
                  onClick={() => labelFileInputRef.current?.click()}
                  className="flex flex-col items-center justify-center cursor-pointer w-full h-full"
                >
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-2 ${
                      isDark ? "bg-white/[0.08] text-[#FF922E]" : "bg-orange-100 text-[#FF922E]"
                    }`}
                  >
                    <Upload className="w-6 h-6" />
                  </div>
                  <p className="text-xs sm:text-sm font-bold mb-1">Upload Label Photo</p>
                  <p className="text-[11px] opacity-60 max-w-[200px]">
                    PNG, JPG or WebP up to 8MB. Take a clear, focused photo of the product label.
                  </p>
                </div>
              )}

              <input
                ref={labelFileInputRef}
                type="file"
                accept="image/*"
                onChange={handleLabelFileChange}
                className="hidden"
              />
            </div>

            {/* Optional / Editable Ingredients Text Box */}
            <div>
              <label
                className={`block text-[11px] font-bold uppercase tracking-wider mb-1 ${
                  isDark ? "text-stone-300" : "text-stone-600"
                }`}
              >
                Or Paste / Verify Ingredient Text
              </label>
              <textarea
                value={labelText}
                onChange={(e) => setLabelText(e.target.value)}
                rows={3}
                placeholder="e.g. Standardised toned milk, vitamin A, vitamin D..."
                className={`w-full p-2.5 rounded-xl border text-xs outline-none transition-colors ${
                  isDark
                    ? "bg-[#181C26] border-white/10 text-white placeholder:text-stone-500 focus:border-[#FF922E]"
                    : "bg-white border-[#E0D5C7] text-stone-900 placeholder:text-stone-400 focus:border-[#FF922E]"
                }`}
              />
            </div>

            {labelError && (
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-500">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <p>{labelError}</p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="button"
              onClick={handleLabelSubmit}
              disabled={labelSubmitting || (!labelImage && !labelText.trim())}
              className="w-full py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 text-white bg-gradient-to-r from-[#FF7A00] to-[#FF922E] shadow-sm hover:shadow transition-all cursor-pointer disabled:opacity-50"
            >
              {labelSubmitting ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <FileText className="w-4 h-4" />
              )}
              <span>{labelSubmitting ? "Analyzing Ingredients..." : "Analyze Ingredients"}</span>
            </button>
          </div>
        )}

        {/* ────── MODE C: ENTER MANUALLY ────── */}
        {activeMode === "manual" && (
          <div className="space-y-4">
            {/* 1. Quick Barcode Entry */}
            <form onSubmit={handleQuickBarcodeSubmit} className="space-y-2">
              <label
                className={`block text-[11px] font-bold uppercase tracking-wider ${
                  isDark ? "text-stone-300" : "text-stone-700"
                }`}
              >
                Quick Barcode Lookup
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={quickBarcode}
                    onChange={(e) => {
                      setQuickBarcode(e.target.value);
                      setQuickBarcodeError("");
                    }}
                    placeholder="e.g. 8901262010010"
                    maxLength={14}
                    className={`w-full pl-3 pr-8 py-2 rounded-xl border text-xs font-mono tracking-wider outline-none transition-colors ${
                      quickBarcodeError
                        ? "border-red-500 bg-red-500/5 text-red-500"
                        : isDark
                        ? "bg-[#181C26] border-white/10 text-white focus:border-[#FF922E]"
                        : "bg-white border-[#E0D5C7] text-stone-900 focus:border-[#FF922E]"
                    }`}
                  />
                  {quickBarcode && (
                    <button
                      type="button"
                      onClick={() => setQuickBarcode("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={isScanning || !quickBarcode.trim()}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#FF7A00] to-[#FF922E] shadow-2xs hover:shadow transition-all cursor-pointer disabled:opacity-50 shrink-0"
                >
                  {isScanning ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : "Lookup"}
                </button>
              </div>
              {quickBarcodeError && (
                <p className="text-[10.5px] text-red-500">{quickBarcodeError}</p>
              )}
            </form>

            <div className="relative flex items-center justify-center my-2">
              <div className="border-t border-black/[0.08] dark:border-white/[0.08] w-full" />
              <span className="bg-[#FFFDF9] dark:bg-[#141822] px-3 text-[10px] uppercase font-bold text-stone-400">
                Or enter full product info
              </span>
            </div>

            {/* 2. Detailed Manual Product Form */}
            <form onSubmit={handleManualFormSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10.5px] font-bold text-stone-500 dark:text-stone-400 mb-0.5">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    value={manualForm.name}
                    onChange={(e) => setManualForm({ ...manualForm, name: e.target.value })}
                    placeholder="e.g. Greek Yogurt"
                    className={`w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none ${
                      manualFormErrors.name
                        ? "border-red-500 bg-red-500/5"
                        : isDark
                        ? "bg-[#181C26] border-white/10 text-white focus:border-[#FF922E]"
                        : "bg-white border-[#E0D5C7] text-stone-900 focus:border-[#FF922E]"
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-stone-500 dark:text-stone-400 mb-0.5">
                    Brand
                  </label>
                  <input
                    type="text"
                    value={manualForm.brand}
                    onChange={(e) => setManualForm({ ...manualForm, brand: e.target.value })}
                    placeholder="e.g. Epigamia"
                    className={`w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none ${
                      isDark
                        ? "bg-[#181C26] border-white/10 text-white focus:border-[#FF922E]"
                        : "bg-white border-[#E0D5C7] text-stone-900 focus:border-[#FF922E]"
                    }`}
                  />
                </div>
              </div>

              {/* Nutrition Inputs */}
              <div className="grid grid-cols-4 gap-1.5">
                <div>
                  <label className="block text-[10px] font-bold text-stone-500 dark:text-stone-400 mb-0.5 truncate">
                    Calories (kcal)
                  </label>
                  <input
                    type="number"
                    value={manualForm.calories}
                    onChange={(e) => setManualForm({ ...manualForm, calories: e.target.value })}
                    placeholder="120"
                    className={`w-full px-2 py-1.5 rounded-lg border text-xs outline-none ${
                      isDark ? "bg-[#181C26] border-white/10 text-white" : "bg-white border-[#E0D5C7]"
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-stone-500 dark:text-stone-400 mb-0.5 truncate">
                    Protein (g)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={manualForm.protein}
                    onChange={(e) => setManualForm({ ...manualForm, protein: e.target.value })}
                    placeholder="8.5"
                    className={`w-full px-2 py-1.5 rounded-lg border text-xs outline-none ${
                      isDark ? "bg-[#181C26] border-white/10 text-white" : "bg-white border-[#E0D5C7]"
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-stone-500 dark:text-stone-400 mb-0.5 truncate">
                    Carbs (g)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={manualForm.carbs}
                    onChange={(e) => setManualForm({ ...manualForm, carbs: e.target.value })}
                    placeholder="6.0"
                    className={`w-full px-2 py-1.5 rounded-lg border text-xs outline-none ${
                      isDark ? "bg-[#181C26] border-white/10 text-white" : "bg-white border-[#E0D5C7]"
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-stone-500 dark:text-stone-400 mb-0.5 truncate">
                    Fat (g)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={manualForm.fat}
                    onChange={(e) => setManualForm({ ...manualForm, fat: e.target.value })}
                    placeholder="3.2"
                    className={`w-full px-2 py-1.5 rounded-lg border text-xs outline-none ${
                      isDark ? "bg-[#181C26] border-white/10 text-white" : "bg-white border-[#E0D5C7]"
                    }`}
                  />
                </div>
              </div>

              {/* Ingredients Text */}
              <div>
                <label className="block text-[10.5px] font-bold text-stone-500 dark:text-stone-400 mb-0.5">
                  Ingredients
                </label>
                <textarea
                  value={manualForm.ingredients}
                  onChange={(e) => setManualForm({ ...manualForm, ingredients: e.target.value })}
                  rows={2}
                  placeholder="Paste or list ingredients separated by comma..."
                  className={`w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none ${
                    isDark ? "bg-[#181C26] border-white/10 text-white" : "bg-white border-[#E0D5C7]"
                  }`}
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#FF7A00] to-[#FF922E] shadow-2xs hover:shadow transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Save Manual Product</span>
              </button>
            </form>
          </div>
        )}
      </div>

      {/* ── 3. OR TRY AN EXAMPLE (REFERENCE DESIGN SHORTCUTS) ── */}
      <div className="pt-4 mt-5 border-t border-black/[0.06] dark:border-white/[0.08]">
        <p
          className={`text-center text-xs font-medium italic mb-3 transition-colors ${
            isDark ? "text-stone-400" : "text-stone-500"
          }`}
        >
          or try an example
        </p>

        {/* 5 Reference Example Cards */}
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
          {EXAMPLE_PRODUCTS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onBarcodeDetected(item.barcode)}
              className={`flex flex-col items-center justify-center p-2 rounded-2xl border transition-all duration-200 cursor-pointer group ${
                isDark
                  ? "bg-white/[0.03] hover:bg-white/[0.08] border-white/10 hover:border-[#FF922E]/40"
                  : "bg-white hover:bg-orange-50/50 border-[#EDE4D8] hover:border-[#FFB266] shadow-2xs"
              }`}
            >
              <div className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center mb-1 group-hover:scale-105 transition-transform">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-contain select-none drop-shadow-xs"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>
              <span
                className={`text-[9.5px] sm:text-[10.5px] font-semibold text-center leading-tight truncate w-full ${
                  isDark ? "text-stone-300" : "text-stone-600"
                }`}
              >
                {item.name}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
