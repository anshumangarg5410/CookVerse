import React, { useState } from "react";
import {
  Scan,
  Upload,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  BarChart3,
  RefreshCw,
  Search,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import FeatureLayout from "../components/layout/FeatureLayout";

export default function IngredientScannerPage() {
  const { isDark } = useTheme();
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState({
    name: "Artisan Organic Sourdough Crackers",
    brand: "Whole Earth Foods",
    barcode: "8901234567890",
    healthScore: "92 / 100",
    grade: "Grade A - Excellent",
    calories: "140 kcal per serving",
    nutrients: {
      carbs: "22g",
      protein: "4g",
      fat: "3g",
      fiber: "3g",
      sodium: "120mg",
    },
    positives: [
      "100% Organic Stoneground Wheat",
      "No Artificial Preservatives or Additives",
      "Good Source of Dietary Fiber",
    ],
    alerts: ["Contains Wheat & Gluten"],
  });

  const handleSimulateScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
    }, 1200);
  };

  return (
    <FeatureLayout
      title="Ingredient Scanner & Nutrition Vision"
      subtitle="Scan packaged foods or food labels to instantly inspect allergens, ultra-processed additives, and full nutritional breakdowns."
      badgeText="Computer Vision AI"
      badgeColor="text-[#3B82F6] bg-[#3B82F6]/15"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* ── Left: Scanner Camera Viewport Simulator ── */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div
            className={`relative w-full h-80 rounded-3xl overflow-hidden border flex flex-col items-center justify-center p-6 ${
              isDark
                ? "bg-[#121824] border-white/10 shadow-2xl"
                : "bg-slate-900 border-slate-700 shadow-xl"
            }`}
          >
            {/* Viewfinder crosshairs */}
            <div className="relative w-56 h-48 border-2 border-dashed border-[#3B82F6] rounded-2xl flex flex-col items-center justify-center p-4">
              {/* Animated laser line */}
              <div
                className={`absolute inset-x-2 h-0.5 bg-gradient-to-r from-transparent via-[#3B82F6] to-transparent shadow-[0_0_12px_#3B82F6] transition-all duration-1000 ${
                  isScanning ? "top-1/2 animate-bounce" : "top-1/2"
                }`}
              />

              <Scan className="w-12 h-12 text-[#3B82F6]/80 mb-2" />
              <p className="text-white text-xs font-semibold text-center">
                Align barcode or nutrition label inside frame
              </p>
            </div>

            {/* Bottom Status */}
            <div className="absolute bottom-4 inset-x-6 flex items-center justify-between">
              <span className="text-[11px] text-white/70 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Live Camera Ready
              </span>
              <button
                type="button"
                onClick={handleSimulateScan}
                disabled={isScanning}
                className="px-4 py-1.5 rounded-full text-xs font-bold bg-[#3B82F6] text-white hover:bg-blue-600 transition-colors cursor-pointer"
              >
                {isScanning ? "Scanning..." : "Simulate Scan"}
              </button>
            </div>
          </div>

          {/* Upload fallback button */}
          <button
            type="button"
            className={`w-full py-3 rounded-2xl border flex items-center justify-center gap-2 text-xs font-semibold cursor-pointer transition-colors ${
              isDark
                ? "bg-white/[0.06] hover:bg-white/[0.12] border-white/10 text-white"
                : "bg-white hover:bg-slate-50 border-slate-200 text-slate-800 shadow-sm"
            }`}
          >
            <Upload className="w-4 h-4 text-[#3B82F6]" />
            Upload Ingredient Photo from Gallery
          </button>
        </div>

        {/* ── Right: Scanned Analysis Result ── */}
        <div className="lg:col-span-7">
          <div
            className={`rounded-3xl p-6 sm:p-7 border ${
              isDark
                ? "bg-[#161A24]/90 border-white/10 shadow-[0_12px_35px_rgba(0,0,0,0.5)]"
                : "bg-white border-slate-200 shadow-md"
            }`}
          >
            <div className="flex items-start justify-between gap-4 mb-4 pb-4 border-b border-black/5 dark:border-white/5">
              <div>
                <span className="text-xs font-bold text-[#3B82F6] uppercase tracking-wider">
                  {scanResult.brand}
                </span>
                <h3 className="text-xl font-bold mt-0.5">{scanResult.name}</h3>
                <p className="text-xs opacity-60 mt-1">Barcode: {scanResult.barcode}</p>
              </div>

              <div className="text-right">
                <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-500">
                  {scanResult.grade}
                </span>
                <p className="text-xs opacity-75 mt-1 font-semibold">
                  Health Score: {scanResult.healthScore}
                </p>
              </div>
            </div>

            {/* Nutrients Grid */}
            <h4 className="text-xs font-bold uppercase tracking-wider mb-3 opacity-80">
              Nutritional Profile (per serving)
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mb-6">
              {Object.entries(scanResult.nutrients).map(([key, value]) => (
                <div
                  key={key}
                  className={`p-3 rounded-xl text-center border ${
                    isDark
                      ? "bg-white/[0.04] border-white/5"
                      : "bg-slate-50 border-slate-100"
                  }`}
                >
                  <p className="text-xs opacity-60 uppercase">{key}</p>
                  <p className="text-sm font-bold text-[#3B82F6] mt-0.5">{value}</p>
                </div>
              ))}
            </div>

            {/* Positives vs Alerts */}
            <div className="space-y-4">
              <div>
                <h5 className="text-xs font-bold text-emerald-500 mb-2 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Clean Ingredients & Positives
                </h5>
                <ul className="space-y-1.5">
                  {scanResult.positives.map((p, i) => (
                    <li key={i} className="text-xs opacity-80 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h5 className="text-xs font-bold text-amber-500 mb-2 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" /> Allergens & Advisories
                </h5>
                <ul className="space-y-1.5">
                  {scanResult.alerts.map((a, i) => (
                    <li key={i} className="text-xs opacity-80 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </FeatureLayout>
  );
}
