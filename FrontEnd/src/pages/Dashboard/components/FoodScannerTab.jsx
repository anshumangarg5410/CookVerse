import React, { useState } from "react";

export default function FoodScannerTab() {
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState({
    name: "Fresh Avocado & Basil Organic Sample",
    purity: "99.9%",
    syntheticAdditives: "0.00%",
    biometrixRating: "OPTIMAL",
    calories: 160,
    fat: "14.7g (Healthy Monounsaturated)",
    fiber: "6.7g",
    potassium: "485mg",
  });

  const handleTriggerScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
    }, 2000);
  };

  return (
    <div className="p-6 md:p-12 space-y-8 max-w-[1600px] mx-auto animate-fadeIn">
      <div>
        <div className="hud-text text-cyan mb-2 font-black flex items-center space-x-2">
          <i className="fa-solid fa-fingerprint text-xs"></i>
          <span>ATOMIC SPECTRAL FOOD SCANNER</span>
        </div>
        <h2 className="text-3xl md:text-5xl font-black font-unbounded text-white tracking-tight">
          Food & Macro Scanner
        </h2>
        <p className="text-white/50 text-sm md:text-base font-light mt-2 max-w-2xl">
          Instantly analyze food items using our spectral optical scanner to measure purity, chemical additives, and exact macronutrients.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Scanner Viewfinder */}
        <div className="lg:col-span-6 glass-morphism p-8 rounded-[2.5rem] border border-white/10 flex flex-col justify-between relative overflow-hidden min-h-[450px]">
          <div className="scanline animate-scan !bg-cyan !opacity-60"></div>
          <div className="relative h-72 rounded-[2rem] overflow-hidden mb-6 border border-cyan/30 bg-charcoal/80 shadow-2xl flex flex-col items-center justify-center text-center p-6 space-y-3">
            <i className="fa-solid fa-expand text-cyan text-4xl opacity-50 animate-pulse"></i>
            <span className="hud-text text-cyan text-xs font-bold">OPTICAL SCANNER READY</span>
            {isScanning && (
              <div className="absolute inset-0 bg-cyan/20 backdrop-blur-sm flex items-center justify-center">
                <span className="hud-text text-cyan font-black text-sm tracking-widest animate-pulse">
                  SCANNING ATOMIC STRUCTURE...
                </span>
              </div>
            )}
          </div>

          <button
            onClick={handleTriggerScan}
            disabled={isScanning}
            className="w-full bg-cyan hover:brightness-125 text-charcoal py-4 rounded-2xl font-black hud-text text-xs transition-all shadow-xl shadow-cyan/20 cursor-pointer flex items-center justify-center space-x-2"
          >
            <i className="fa-solid fa-camera-retro"></i>
            <span>{isScanning ? "SCANNING..." : "TRIGGER SPECTRAL SCAN"}</span>
          </button>
        </div>

        {/* Scan Diagnostics */}
        <div className="lg:col-span-6 glass-morphism p-8 rounded-[2.5rem] border border-white/10 flex flex-col items-center justify-center text-center space-y-6 min-h-[450px]">
          <div className="w-20 h-20 rounded-full bg-cyan/10 border-2 border-cyan/30 flex items-center justify-center text-cyan text-3xl shadow-[0_0_25px_rgba(0,220,255,0.2)]">
            <i className="fa-solid fa-camera-retro"></i>
          </div>
          <div className="space-y-2 max-w-md">
            <span className="hud-text text-cyan text-xs font-black tracking-widest bg-cyan/10 px-4 py-1.5 rounded-full border border-cyan/20">
              SPECTRAL VISION AI
            </span>
            <h3 className="text-2xl md:text-3xl font-black font-unbounded text-white pt-2">
              Feature to be integrated soon
            </h3>
            <p className="text-white/50 text-xs md:text-sm leading-relaxed font-light">
              Our optical computer vision scanner will analyze raw food items and packaged goods to measure purity, chemical additives, and exact macronutrients in real time.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
