import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Zap,
  Camera,
  BarChart3,
  ExternalLink,
  ArrowRight,
  Smartphone,
} from "lucide-react";
import { toast } from "sonner";

/**
 * Android App Download Destination Configuration
 * 
 * Replace with production Google Play Store URL when the app is published:
 * e.g., "https://play.google.com/store/apps/details?id=com.cookverse.app"
 * Can be overridden via VITE_ANDROID_APP_DOWNLOAD_URL in .env.
 */
export const ANDROID_APP_DOWNLOAD_URL =
  import.meta.env.VITE_ANDROID_APP_DOWNLOAD_URL || "";

const SESSION_STORAGE_KEY = "cookverse_scanner_mobile_popup_dismissed";

export default function ScannerMobilePromoModal() {
  const [isOpen, setIsOpen] = useState(false);

  // Check session storage on mount and display with smooth delay
  useEffect(() => {
    try {
      const isDismissed = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (!isDismissed) {
        const timer = setTimeout(() => {
          setIsOpen(true);
        }, 600);
        return () => clearTimeout(timer);
      }
    } catch {
      // Graceful fallback if sessionStorage is restricted
    }
  }, []);

  // Lock background scroll when modal is visible
  useEffect(() => {
    if (isOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isOpen]);

  // Handle closing & saving session dismissal state
  const handleDismiss = useCallback(() => {
    setIsOpen(false);
    try {
      sessionStorage.setItem(SESSION_STORAGE_KEY, "true");
    } catch {
      // Ignore sessionStorage errors
    }
  }, []);

  // Listen for Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        handleDismiss();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handleDismiss]);

  // Handle download button click
  const handleDownload = () => {
    if (ANDROID_APP_DOWNLOAD_URL && ANDROID_APP_DOWNLOAD_URL.startsWith("http")) {
      window.open(ANDROID_APP_DOWNLOAD_URL, "_blank", "noopener,noreferrer");
      handleDismiss();
    } else {
      toast.info(
        "CookVerse Android App is in active preview! Standalone APK & Play Store listing launching soon.",
        {
          duration: 4500,
        }
      );
      handleDismiss();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="promo-modal-heading"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
        >
          {/* ── Dark Translucent Backdrop with Blur ── */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={handleDismiss}
            className="fixed inset-0 bg-black/75 backdrop-blur-md cursor-pointer"
          />

          {/* ── Modal Card Container ── */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            style={{ width: "min(740px, calc(100vw - 32px))" }}
            className="relative z-10 my-auto rounded-3xl overflow-hidden bg-gradient-to-br from-[#16120E] via-[#1A1510] to-[#120E0A] border border-white/10 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] text-white flex flex-col md:flex-row max-h-[90vh] overflow-y-auto"
          >
            {/* Top Close Button (X) */}
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Close modal"
              className="absolute top-3 right-3 sm:top-3.5 sm:right-3.5 z-30 w-8 h-8 rounded-full bg-black/40 md:bg-white/10 hover:bg-white/20 text-stone-300 hover:text-white flex items-center justify-center transition-all cursor-pointer shadow-sm backdrop-blur-sm"
            >
              <X className="w-4 h-4" />
            </button>

            {/* ══════════════════════════════════════════════════════════
                LEFT COLUMN: Mobile Illustration Asset
                ══════════════════════════════════════════════════════════ */}
            <div className="w-full md:w-1/2 p-4 sm:p-6 md:p-7 flex items-center justify-center relative bg-gradient-to-br from-[#1E1711] to-[#130F0B] overflow-hidden border-b md:border-b-0 md:border-r border-white/5 shrink-0">
              {/* Subtle ambient orange backlight aura */}
              <div className="absolute w-52 h-52 bg-[#FF8A24]/15 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10 w-full flex items-center justify-center">
                <img
                  src="/mobilebestworkcp.png"
                  alt="CookVerse Mobile Barcode Scanner"
                  className="w-full max-h-[170px] sm:max-h-[220px] md:max-h-[300px] object-contain select-none pointer-events-none drop-shadow-[0_12px_28px_rgba(0,0,0,0.5)]"
                />
              </div>
            </div>

            {/* ══════════════════════════════════════════════════════════
                RIGHT COLUMN: Promotional Content & Actions
                ══════════════════════════════════════════════════════════ */}
            <div className="w-full md:w-1/2 p-5 sm:p-6 md:p-7 flex flex-col justify-between text-left">
              <div>
                {/* Badge: Better on Mobile */}
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-[#FF8A24]/15 border border-[#FF8A24]/30 text-[#FFAD45] text-[10px] sm:text-[11px] font-bold tracking-wider uppercase mb-2.5 sm:mb-3 shadow-2xs">
                  <Smartphone className="w-3.5 h-3.5 text-[#FF8A24]" />
                  <span>Better on Mobile</span>
                </div>

                {/* Heading */}
                <h2
                  id="promo-modal-heading"
                  className="text-lg sm:text-2xl font-black font-serif tracking-tight text-white leading-tight mb-3"
                >
                  This feature works best on our{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF7200] via-[#FF922E] to-[#FFB366]">
                    Android App!
                  </span>
                </h2>

                {/* 3 Benefits with Icons */}
                <div className="space-y-2 sm:space-y-2.5 mb-4 sm:mb-6">
                  <div className="flex items-center gap-2.5 text-xs sm:text-[13px] text-stone-300">
                    <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-lg bg-[#FF8A24]/15 text-[#FF8A24] flex items-center justify-center shrink-0">
                      <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    </div>
                    <span>Faster, smoother scanning</span>
                  </div>

                  <div className="flex items-center gap-2.5 text-xs sm:text-[13px] text-stone-300">
                    <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-lg bg-[#FF8A24]/15 text-[#FF8A24] flex items-center justify-center shrink-0">
                      <Camera className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    </div>
                    <span>More accurate barcode detection</span>
                  </div>

                  <div className="flex items-center gap-2.5 text-xs sm:text-[13px] text-stone-300">
                    <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-lg bg-[#FF8A24]/15 text-[#FF8A24] flex items-center justify-center shrink-0">
                      <BarChart3 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    </div>
                    <span>Easier ingredient & nutrition insights</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 border-t border-white/5">
                {/* Primary CTA: Download on Google Play */}
                <button
                  type="button"
                  onClick={handleDownload}
                  className="w-full py-2.5 sm:py-3 px-4 rounded-2xl bg-gradient-to-r from-[#FF8A24] via-[#FF922E] to-[#FFA742] hover:from-[#FFA033] hover:to-[#FFB75C] text-black font-bold text-sm shadow-lg shadow-[#FF8A24]/25 flex items-center justify-between transition-all hover:scale-[1.01] cursor-pointer group"
                >
                  <div className="flex items-center gap-2.5 sm:gap-3">
                    {/* Google Play Triangle Vector Logo */}
                    <svg className="w-5 h-5 fill-current shrink-0" viewBox="0 0 24 24">
                      <path d="M3.609 1.814L13.792 12 3.61 22.186c-.34-.3-.54-.74-.54-1.25V3.064c0-.51.2-.95.539-1.25zm11.597 11.598l2.368 2.368-12.016 6.942 9.648-9.31zm0-2.824L5.558 1.278l12.016 6.942-2.368 2.368zm1.414 1.414l3.197 1.846c.907.524.907 1.378 0 1.902l-3.197 1.846-2.122-2.122 2.122-2.072z" />
                    </svg>
                    <div className="text-left">
                      <span className="block text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider text-black/75 leading-none">
                        Download on
                      </span>
                      <span className="block text-xs sm:text-sm font-extrabold text-black leading-tight">
                        Google Play
                      </span>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-black/80 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </button>

                {/* Secondary Action: Continue on Web Instead */}
                <div className="mt-2.5 sm:mt-3.5 text-center">
                  <button
                    type="button"
                    onClick={handleDismiss}
                    className="text-xs text-stone-400 hover:text-white transition-colors cursor-pointer inline-flex items-center gap-1.5 font-medium group py-1"
                  >
                    <span>Continue on Web Instead</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
