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
          <div className="relative h-72 rounded-[2rem] overflow-hidden mb-6 border border-cyan/30 shadow-2xl">
            <img
              className="w-full h-full object-cover"
              src="https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_bbdba86de5_c8234ed41e853155.png"
              alt="scanning laser beam on fruit"
            />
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
        <div className="lg:col-span-6 glass-morphism p-8 rounded-[2.5rem] border border-white/10 space-y-6 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center border-b border-white/10 pb-4 mb-6">
              <span className="hud-text text-cyan font-bold text-xs">DIAGNOSTIC REPORT</span>
              <span className="hud-text text-fresh font-bold text-xs bg-fresh/10 px-3 py-1 rounded-lg border border-fresh/20">
                STATUS: {scanResult.biometrixRating}
              </span>
            </div>

            <h3 className="text-2xl font-black font-unbounded text-white mb-6">
              {scanResult.name}
            </h3>

            <div className="space-y-4">
              <div className="flex justify-between items-center bg-white/5 p-4 rounded-2xl border border-white/10">
                <span className="hud-text text-xs text-white/50">PURITY INDEX</span>
                <span className="text-xl font-black font-mono text-fresh">{scanResult.purity}</span>
              </div>

              <div className="flex justify-between items-center bg-white/5 p-4 rounded-2xl border border-white/10">
                <span className="hud-text text-xs text-white/50">SYNTHETIC ADDITIVES</span>
                <span className="text-xl font-black font-mono text-cyan">{scanResult.syntheticAdditives}</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
                  <span className="hud-text text-[10px] text-white/40 block mb-1">HEALTHY FATS</span>
                  <span className="text-sm font-bold text-white">{scanResult.fat}</span>
                </div>
                <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
                  <span className="hud-text text-[10px] text-white/40 block mb-1">DIETARY FIBER</span>
                  <span className="text-sm font-bold text-white">{scanResult.fiber}</span>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={() => alert("Ingredient added to Smart Pantry!")}
            className="w-full bg-white/10 hover:bg-white/20 text-white py-4 rounded-2xl hud-text font-black text-xs transition-all border border-white/10 cursor-pointer"
          >
            ADD TO SMART PANTRY STOCK
          </button>
        </div>
      </div>
    </div>
  );
}
