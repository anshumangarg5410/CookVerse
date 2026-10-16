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
  Search,
  X,
  FileText,
} from "lucide-react";
import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode";
import { useTheme } from "../../context/ThemeContext";

/**
 * Category shortcut items for "Try scanning these products"
 */
const CATEGORY_SHORTCUTS = [
  {
    id: "beverages",
    name: "Beverages",
    icon: "/clipart/foodscanner/category_beverages.png",
    sampleBarcode: "5449000000996", // Coca-Cola
  },
  {
    id: "dairy",
    name: "Dairy",
    icon: "/clipart/foodscanner/category_dairy.png",
    sampleBarcode: "8901262010010", // Amul Taaza Milk
  },
  {
    id: "snacks",
    name: "Snacks",
    icon: "/clipart/foodscanner/category_snacks.png",
    sampleBarcode: "8901234567897", // Sunfeast Marie Light
  },
  {
    id: "packaged",
    name: "Packaged Foods",
    icon: "/clipart/foodscanner/category_packaged.png",
    sampleBarcode: "3017624010701", // Nutella
  },
  {
    id: "breakfast",
    name: "Breakfast",
    icon: "/clipart/foodscanner/category_breakfast.png",
    sampleBarcode: "8901499008069", // Kellogg's Corn Flakes
  },
];

export default function ScannerWorkspaceColumn({
  onBarcodeDetected,
  onAnalyzeLabel,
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

  // Manual Barcode Entry State
  const [manualBarcode, setManualBarcode] = useState("");
  const [manualError, setManualError] = useState("");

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
        console.warn("[ScannerWorkspace] Camera stop warning:", err);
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
        fps: 10,
        qrbox: { width: 250, height: 160 },
        aspectRatio: 1.333,
      };

      await html5QrCode.start(
        { facingMode: "environment" },
        config,
        (decodedText) => {
          // Prevent repeated detections of the same barcode
          const clean = decodedText.trim();
          if (clean && clean !== lastScannedBarcodeRef.current) {
            lastScannedBarcodeRef.current = clean;
            stopCamera();
            onBarcodeDetected(clean);
          }
        },
        () => {
          // Frame callback without match - no action needed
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
        setCameraError("Camera permission denied. Please allow camera access in your browser or enter the barcode manually.");
      } else if (msg.includes("NotFoundError") || msg.includes("DevicesNotFoundError")) {
        setCameraError("No camera device was detected on your device. Please use image upload or manual barcode entry.");
      } else {
        setCameraError("Unable to initialize camera preview. Please check camera permissions or upload an image.");
      }
    }
  };

  /**
   * Toggle Torch
   */
  const toggleTorch = async () => {
    if (!html5QrCodeRef.current || !hasTorch) return;
    try {
      const nextTorch = !torchOn;
      await html5QrCodeRef.current.applyVideoConstraints({
        advanced: [{ torch: nextTorch }],
      });
      setTorchOn(nextTorch);
    } catch (err) {
      console.warn("Torch toggle failed:", err);
    }
  };

  /**
   * Handle barcode image file upload
   */
  const handleBarcodeFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate type and size (max 8MB)
    if (!file.type.startsWith("image/")) {
      setCameraError("Please upload a valid image file (PNG, JPG, WEBP).");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setCameraError("Image size exceeds 8MB. Please select a smaller photo.");
      return;
    }

    setCameraError(null);

    try {
      const html5QrCode = new Html5Qrcode("cookverse-camera-viewport", {
        formatsToSupport: [
          Html5QrcodeSupportedFormats.EAN_13,
          Html5QrcodeSupportedFormats.EAN_8,
          Html5QrcodeSupportedFormats.UPC_A,
          Html5QrcodeSupportedFormats.UPC_E,
          Html5QrcodeSupportedFormats.CODE_128,
        ],
        verbose: false,
      });

      const decodedText = await html5QrCode.scanFile(file, true);
      html5QrCode.clear();

      if (decodedText) {
        onBarcodeDetected(decodedText.trim());
      } else {
        setCameraError("No readable barcode detected in the uploaded image. Please ensure the barcode is clearly visible and well-lit.");
      }
    } catch {
      setCameraError("Could not detect a clear barcode in this photo. Try manual entry or a sharper image.");
    }

    // Reset input
    e.target.value = "";
  };

  /**
   * Handle manual barcode submission
   */
  const handleManualSubmit = (e) => {
    e.preventDefault();
    const clean = manualBarcode.trim();

    if (!clean) {
      setManualError("Please enter a numeric barcode");
      return;
    }

    if (!/^\d{6,14}$/.test(clean)) {
      setManualError("Barcodes typically contain 6 to 14 numeric digits (e.g. EAN-13, UPC-A)");
      return;
    }

    setManualError("");
    onBarcodeDetected(clean);
  };

  /**
   * Handle ingredient label file selection
   */
  const handleLabelFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setLabelError("Please select a valid image file");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setLabelError("Image size exceeds 8MB. Please select a smaller photo");
      return;
    }

    setLabelError("");
    setLabelImage(file);

    const reader = new FileReader();
    reader.onload = () => {
      setLabelImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  /**
   * Submit ingredient label for analysis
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

  return (
    <div
      className={`w-full rounded-3xl p-4 sm:p-5 border transition-all duration-300 flex flex-col justify-between ${
        isDark
          ? "bg-[#131722]/85 border-white/[0.10] shadow-[0_12px_36px_rgba(0,0,0,0.5)]"
          : "bg-[#FFFDF9] border-[#EDE4D8] shadow-[0_8px_30px_rgba(60,40,20,0.06)]"
      }`}
    >
      <div>
        {/* ── 1. SEGMENTED THREE-MODE SELECTOR ── */}
        <div
          className={`grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl border mb-5 ${
            isDark ? "bg-[#181C26] border-white/10" : "bg-[#F7F3EA] border-[#EAE1D3]"
          }`}
        >
          {/* Mode 1: Scan Barcode */}
          <button
            type="button"
            onClick={() => setActiveMode("barcode")}
            className={`flex flex-col items-center justify-center py-2.5 px-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeMode === "barcode"
                ? isDark
                  ? "bg-[#FF9F43]/20 text-[#FF9F43] border border-[#FF9F43]/40 shadow-xs"
                  : "bg-white text-[#E65100] border border-[#FFC299] shadow-sm"
                : isDark
                ? "text-white/70 hover:text-white"
                : "text-[#6B5E52] hover:text-[#241A12]"
            }`}
          >
            <Barcode className="w-5 h-5 mb-1" />
            <span className="truncate">Scan Barcode</span>
          </button>

          {/* Mode 2: Scan Ingredient Label */}
          <button
            type="button"
            onClick={() => setActiveMode("label")}
            className={`flex flex-col items-center justify-center py-2.5 px-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeMode === "label"
                ? isDark
                  ? "bg-[#FF9F43]/20 text-[#FF9F43] border border-[#FF9F43]/40 shadow-xs"
                  : "bg-white text-[#E65100] border border-[#FFC299] shadow-sm"
                : isDark
                ? "text-white/70 hover:text-white"
                : "text-[#6B5E52] hover:text-[#241A12]"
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
                  ? "bg-[#FF9F43]/20 text-[#FF9F43] border border-[#FF9F43]/40 shadow-xs"
                  : "bg-white text-[#E65100] border border-[#FFC299] shadow-sm"
                : isDark
                ? "text-white/70 hover:text-white"
                : "text-[#6B5E52] hover:text-[#241A12]"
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
              className={`relative w-full h-[240px] sm:h-[270px] rounded-2xl overflow-hidden border flex items-center justify-center transition-all ${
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
                  className="absolute inset-0 bg-cover bg-center opacity-75"
                  style={{
                    backgroundImage:
                      "url('https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=80')",
                  }}
                >
                  <div className="absolute inset-0 bg-black/45 backdrop-blur-[1px]" />
                </div>
              )}

              {/* Centered Barcode Scanning Frame with Orange Corner Markers */}
              <div className="relative z-10 w-[210px] sm:w-[240px] h-[120px] sm:h-[140px] flex items-center justify-center pointer-events-none">
                {/* Top-Left Corner */}
                <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-[#FF7A00] rounded-tl-lg" />
                {/* Top-Right Corner */}
                <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-[#FF7A00] rounded-tr-lg" />
                {/* Bottom-Left Corner */}
                <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-[#FF7A00] rounded-bl-lg" />
                {/* Bottom-Right Corner */}
                <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-[#FF7A00] rounded-br-lg" />

                {/* Animated Horizontal Laser Scan Line when Camera Active */}
                {cameraActive && (
                  <div className="absolute inset-x-2 h-[2px] bg-[#FF7A00] shadow-[0_0_12px_#FF7A00] animate-bounce" />
                )}

                {/* Barcode Graphic Inside Frame */}
                {!cameraActive && (
                  <div className="flex flex-col items-center justify-center opacity-90 p-3 bg-black/40 rounded-xl border border-white/10">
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
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold bg-black/60 backdrop-blur-md text-white border border-white/10 shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-[#FF7A00] animate-pulse" />
                  Position the barcode within the frame
                </span>
              </div>
            </div>

            {/* Error Message if Camera / Upload Fails */}
            {cameraError && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-600 dark:text-amber-400">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <p className="leading-tight">{cameraError}</p>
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
                    ? "bg-white text-black hover:bg-white/90"
                    : "bg-[#241A12] text-white hover:bg-[#382B20]"
                }`}
              >
                {cameraStarting ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Camera className="w-4 h-4" />
                )}
                <span>{cameraStarting ? "Starting..." : cameraActive ? "Stop Camera" : "Start Camera"}</span>
              </button>

              {/* Upload Image Button */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer shadow-xs ${
                  isDark
                    ? "bg-white/[0.08] hover:bg-white/[0.14] text-white border-white/20"
                    : "bg-white hover:bg-slate-50 text-[#241A12] border-[#E0D5C7]"
                }`}
              >
                <Upload className="w-4 h-4 text-[#FF7A00]" />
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

            {/* Supported Formats Legend */}
            <p
              className={`text-center text-[10.5px] font-medium transition-colors ${
                isDark ? "text-white/40" : "text-[#8A7B6E]"
              }`}
            >
              Supported formats: EAN-13, EAN-8, UPC-A, UPC-E
            </p>
          </div>
        )}

        {/* ────── MODE B: SCAN INGREDIENT LABEL ────── */}
        {activeMode === "label" && (
          <div className="space-y-3.5">
            {/* Image Upload / Capture Frame */}
            <div
              className={`relative w-full h-[190px] sm:h-[210px] rounded-2xl border-2 border-dashed flex flex-col items-center justify-center p-4 text-center transition-all ${
                isDark
                  ? "border-white/20 bg-white/[0.02] hover:border-[#FF9F43]/60"
                  : "border-[#DFD2C2] bg-[#FAF5ED] hover:border-[#FF7A00]/60"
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
                      isDark ? "bg-white/[0.08] text-[#FF9F43]" : "bg-orange-100 text-[#FF7A00]"
                    }`}
                  >
                    <Upload className="w-6 h-6" />
                  </div>
                  <p className="text-xs sm:text-sm font-bold mb-1">Upload Label Photo</p>
                  <p className="text-[11px] opacity-60 max-w-[200px]">
                    PNG, JPG or WebP up to 8MB. Take a clear, focused photo of the ingredients list.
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
                  isDark ? "text-white/70" : "text-[#5C5046]"
                }`}
              >
                Or Verify / Paste Ingredient Text
              </label>
              <textarea
                value={labelText}
                onChange={(e) => setLabelText(e.target.value)}
                rows={3}
                placeholder="e.g. Wheat flour, sugar, palm oil, salt, milk solids, soy lecithin..."
                className={`w-full p-2.5 rounded-xl border text-xs outline-none transition-colors ${
                  isDark
                    ? "bg-[#181C26] border-white/10 text-white placeholder:text-white/30 focus:border-[#FF9F43]"
                    : "bg-white border-[#E0D5C7] text-[#241A12] placeholder:text-[#9E8E7E] focus:border-[#FF7A00]"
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
              className={`w-full py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 text-white bg-gradient-to-r from-[#FF7A00] to-[#FF931E] shadow-sm hover:shadow transition-all cursor-pointer disabled:opacity-50`}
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
            <form onSubmit={handleManualSubmit} className="space-y-3">
              <div>
                <label
                  className={`block text-xs font-bold mb-1.5 ${
                    isDark ? "text-white/80" : "text-[#4A3B2C]"
                  }`}
                >
                  Enter Product Barcode
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={manualBarcode}
                    onChange={(e) => {
                      setManualBarcode(e.target.value);
                      setManualError("");
                    }}
                    placeholder="e.g. 8901262010010"
                    maxLength={14}
                    className={`w-full pl-3.5 pr-10 py-2.5 rounded-xl border text-sm font-mono tracking-wider outline-none transition-colors ${
                      manualError
                        ? "border-red-500 bg-red-500/5 text-red-500"
                        : isDark
                        ? "bg-[#181C26] border-white/10 text-white placeholder:text-white/30 focus:border-[#FF9F43]"
                        : "bg-white border-[#E0D5C7] text-[#241A12] placeholder:text-[#9E8E7E] focus:border-[#FF7A00]"
                    }`}
                  />
                  {manualBarcode && (
                    <button
                      type="button"
                      onClick={() => setManualBarcode("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-xs opacity-50 hover:opacity-100 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                {manualError && (
                  <p className="text-[11px] text-red-500 mt-1 font-medium">{manualError}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isScanning || !manualBarcode.trim()}
                className="w-full py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 text-white bg-gradient-to-r from-[#FF7A00] to-[#FF931E] shadow-sm hover:shadow transition-all cursor-pointer disabled:opacity-50"
              >
                {isScanning ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
                <span>{isScanning ? "Looking up product..." : "Look Up Product"}</span>
              </button>
            </form>

            {/* Quick Test Barcode Chips */}
            <div>
              <p
                className={`text-[11px] font-bold uppercase tracking-wider mb-2 ${
                  isDark ? "text-white/60" : "text-[#7A6C5F]"
                }`}
              >
                Quick Reference Barcodes
              </p>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { name: "Amul Milk", code: "8901262010010" },
                  { name: "Marie Biscuits", code: "8901234567897" },
                  { name: "Nutella", code: "3017624010701" },
                  { name: "Coca-Cola", code: "5449000000996" },
                ].map((chip) => (
                  <button
                    key={chip.code}
                    type="button"
                    onClick={() => {
                      setManualBarcode(chip.code);
                      setManualError("");
                      onBarcodeDetected(chip.code);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                      isDark
                        ? "bg-white/[0.05] border-white/10 hover:bg-white/[0.10] text-white/80"
                        : "bg-white border-[#E0D5C7] hover:bg-[#F5EFE6] text-[#4A3B2C]"
                    }`}
                  >
                    {chip.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── 3. TRY SCANNING THESE PRODUCTS (BOTTOM SECTION) ── */}
      <div className="pt-5 mt-5 border-t border-black/[0.06] dark:border-white/[0.08]">
        <h3
          className={`text-center text-xs sm:text-[13px] font-bold mb-3 font-serif ${
            isDark ? "text-white" : "text-[#241A12]"
          }`}
        >
          Try scanning these products
        </h3>

        {/* 5 Food Category Shortcuts */}
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
          {CATEGORY_SHORTCUTS.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onBarcodeDetected(cat.sampleBarcode)}
              className={`flex flex-col items-center justify-center p-2 rounded-2xl border transition-all duration-200 cursor-pointer group ${
                isDark
                  ? "bg-white/[0.03] hover:bg-white/[0.08] border-white/10 hover:border-[#FF9F43]/40"
                  : "bg-white hover:bg-orange-50/50 border-[#EDE4D8] hover:border-[#FFB266] shadow-2xs"
              }`}
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center mb-1 group-hover:scale-110 transition-transform">
                <img
                  src={cat.icon}
                  alt={cat.name}
                  className="w-full h-full object-contain select-none drop-shadow-xs"
                />
              </div>
              <span
                className={`text-[9.5px] sm:text-[10.5px] font-semibold text-center leading-tight truncate w-full ${
                  isDark ? "text-white/80" : "text-[#5C5046]"
                }`}
              >
                {cat.name}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
