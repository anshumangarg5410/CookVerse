import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChefHat, RotateCw, Heart, AlertCircle, X } from "lucide-react";
import { useBackendHealth } from "../../context/BackendHealthContext";
import { useTheme } from "../../context/ThemeContext";

export default function BackendOfflineModal() {
  const { isHealthy, isInitialCheckDone, isRetrying, retryError, retry } =
    useBackendHealth();
  const { isDark } = useTheme();

  // Non-dismissible decorative close button feedback tooltip
  const [showCloseNotice, setShowCloseNotice] = useState(false);

  // Modal is only shown when initial check is done AND backend is unhealthy
  const isVisible = isInitialCheckDone && isHealthy === false;

  const handleDecorativeClose = () => {
    setShowCloseNotice(true);
    setTimeout(() => setShowCloseNotice(false), 2500);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="backend-offline-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[999990] flex items-center justify-center p-3 sm:p-5 md:p-6 overflow-y-auto no-scrollbar bg-black/65 backdrop-blur-md"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="backend-offline-title"
          aria-describedby="backend-offline-desc"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Main Error Modal Card */}
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 15 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 10 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className={`relative w-full max-w-4xl overflow-hidden rounded-[28px] sm:rounded-[34px] border p-6 sm:p-8 md:p-10 shadow-2xl transition-colors duration-300 ${
              isDark
                ? "bg-gradient-to-br from-[#1E1916] via-[#1A1613] to-[#14110F] border-[#382F28] text-white shadow-[0_25px_80px_rgba(0,0,0,0.85)]"
                : "bg-gradient-to-br from-[#FFFDF9] via-[#FAF5EE] to-[#FFF9F2] border-[#EFE4D6] text-[#2B1810] shadow-[0_25px_70px_-15px_rgba(61,35,20,0.22)]"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Ambient Background Glows */}
            <div
              className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full opacity-30 blur-3xl"
              style={{
                background: isDark
                  ? "radial-gradient(circle, rgba(255,100,34,0.25) 0%, transparent 70%)"
                  : "radial-gradient(circle, rgba(255,150,80,0.35) 0%, transparent 70%)",
              }}
            />
            <div
              className="pointer-events-none absolute -bottom-24 -right-24 w-80 h-80 rounded-full opacity-25 blur-3xl"
              style={{
                background: isDark
                  ? "radial-gradient(circle, rgba(245,166,35,0.2) 0%, transparent 70%)"
                  : "radial-gradient(circle, rgba(255,180,100,0.3) 0%, transparent 70%)",
              }}
            />

            {/* Top Bar: Brand Logo & Decorative Close Button */}
            <div className="relative flex items-center justify-between mb-4 sm:mb-6">
              {/* CookVerse Brand Logo */}
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-[#FF6422] to-[#FF8540] flex items-center justify-center text-white shadow-md shadow-orange-500/20">
                  <ChefHat className="w-5 h-5" />
                </div>
                <span
                  className={`text-xl sm:text-2xl font-black font-heading tracking-tight ${
                    isDark ? "text-white" : "text-[#2B1810]"
                  }`}
                >
                  Cook<span className="text-[#FF6422]">Verse</span>
                </span>
              </div>

              {/* Decorative Close Button with Non-dismissible Feedback */}
              <div className="relative">
                <button
                  type="button"
                  onClick={handleDecorativeClose}
                  className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center border transition-all cursor-pointer ${
                    isDark
                      ? "bg-[#29211B] border-[#44362B] text-[#D8CCC1] hover:text-white hover:bg-[#382C23]"
                      : "bg-[#F5EFE6] border-[#E8DEC0]/80 text-[#786558] hover:text-[#2B1810] hover:bg-[#EFE5D8]"
                  }`}
                  aria-label="Kitchen offline"
                  title="Kitchen offline — please retry below"
                >
                  <X className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>

                {/* Subtle Tooltip Notice if user attempts to close */}
                <AnimatePresence>
                  {showCloseNotice && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -4, scale: 0.95 }}
                      className={`absolute right-0 top-12 z-10 w-52 p-2.5 rounded-xl text-center text-xs font-medium shadow-lg border pointer-events-none ${
                        isDark
                          ? "bg-[#241E19] text-[#F0E6DC] border-[#423429]"
                          : "bg-[#2B1810] text-white border-black/10"
                      }`}
                    >
                      Kitchen offline — please use the <strong>Try Again</strong> button below.
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Responsive Grid Layout: Left Robot Clipart, Right Message Content */}
            <div className="relative grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center">
              {/* Left Column: Disappointed CookVerse Robot Chef */}
              <div className="md:col-span-5 flex flex-col items-center justify-center">
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{
                    duration: 4.2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="relative w-full max-w-[240px] sm:max-w-[280px] md:max-w-none flex justify-center"
                >
                  <img
                    src={isDark ? "/errorRobotDark.png" : "/errorRobotLight.png"}
                    alt="CookVerse Kitchen Offline Robot"
                    className="w-full h-auto max-h-[300px] sm:max-h-[340px] md:max-h-[360px] object-contain drop-shadow-[0_15px_30px_rgba(0,0,0,0.18)] dark:drop-shadow-[0_15px_35px_rgba(0,0,0,0.6)]"
                  />
                </motion.div>
              </div>

              {/* Right Column: Error Content, Steps, and Retry Action */}
              <div className="md:col-span-7 flex flex-col text-left">
                {/* Oops! Pill Badge */}
                <div className="mb-2.5">
                  <span
                    className={`inline-flex items-center px-3.5 py-1 rounded-full text-xs font-bold tracking-wider uppercase border ${
                      isDark
                        ? "bg-[#FF6422]/20 text-[#FF8A4C] border-[#FF6422]/35"
                        : "bg-[#FFEADA] text-[#FF5B14] border-[#FFD9C2]"
                    }`}
                  >
                    Oops!
                  </span>
                </div>

                {/* Main Heading */}
                <h2
                  id="backend-offline-title"
                  className={`text-2xl sm:text-3xl md:text-[32px] font-black font-heading tracking-tight leading-tight mb-2.5 ${
                    isDark ? "text-white" : "text-[#2B1810]"
                  }`}
                >
                  Our Kitchen is Taking a Break
                </h2>

                {/* Description */}
                <p
                  id="backend-offline-desc"
                  className={`text-sm sm:text-base leading-relaxed mb-5 sm:mb-6 ${
                    isDark ? "text-[#E0D5CB]" : "text-[#6B574B]"
                  }`}
                >
                  Looks like our servers are temporarily unavailable. We're working
                  hard to get everything back and cooking soon! 🍲
                </p>

                {/* 3 Step Status Section */}
                <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-6">
                  {/* Step 1: Checking our servers */}
                  <div
                    className={`flex flex-col items-center text-center p-2.5 sm:p-3 rounded-2xl border transition-all ${
                      isDark
                        ? "bg-[#27201B] border-[#44372D] shadow-sm"
                        : "bg-[#F7F2E9] border-[#EDE4D5]/80"
                    }`}
                  >
                    <div
                      className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center mb-1.5 shadow-sm ${
                        isDark
                          ? "bg-[#FF6422]/20 text-[#FF8540]"
                          : "bg-[#FFEADA] text-[#FF6422]"
                      }`}
                    >
                      <ChefHat className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <span
                      className={`text-[11px] sm:text-xs font-semibold leading-tight ${
                        isDark ? "text-[#F5EDE4]" : "text-[#4A3528]"
                      }`}
                    >
                      Checking our servers
                    </span>
                  </div>

                  {/* Step 2: Restoring everything */}
                  <div
                    className={`flex flex-col items-center text-center p-2.5 sm:p-3 rounded-2xl border transition-all ${
                      isDark
                        ? "bg-[#27201B] border-[#44372D] shadow-sm"
                        : "bg-[#F7F2E9] border-[#EDE4D5]/80"
                    }`}
                  >
                    <div
                      className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center mb-1.5 shadow-sm ${
                        isDark
                          ? "bg-[#F59E0B]/20 text-[#FBBF24]"
                          : "bg-[#FEF3D6] text-[#D98A16]"
                      }`}
                    >
                      <RotateCw className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <span
                      className={`text-[11px] sm:text-xs font-semibold leading-tight ${
                        isDark ? "text-[#F5EDE4]" : "text-[#4A3528]"
                      }`}
                    >
                      Restoring everything
                    </span>
                  </div>

                  {/* Step 3: Back to delicious recipes soon */}
                  <div
                    className={`flex flex-col items-center text-center p-2.5 sm:p-3 rounded-2xl border transition-all ${
                      isDark
                        ? "bg-[#27201B] border-[#44372D] shadow-sm"
                        : "bg-[#F7F2E9] border-[#EDE4D5]/80"
                    }`}
                  >
                    <div
                      className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center mb-1.5 shadow-sm ${
                        isDark
                          ? "bg-[#10B981]/20 text-[#34D399]"
                          : "bg-[#EAF5E9] text-[#2E8B57]"
                      }`}
                    >
                      <Heart className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
                    </div>
                    <span
                      className={`text-[11px] sm:text-xs font-semibold leading-tight ${
                        isDark ? "text-[#F5EDE4]" : "text-[#4A3528]"
                      }`}
                    >
                      Back to delicious recipes soon
                    </span>
                  </div>
                </div>

                {/* Primary Action: Try Again Button */}
                <motion.button
                  type="button"
                  whileHover={!isRetrying ? { scale: 1.015 } : {}}
                  whileTap={!isRetrying ? { scale: 0.985 } : {}}
                  onClick={retry}
                  disabled={isRetrying}
                  className={`w-full py-3.5 sm:py-4 px-6 rounded-2xl font-bold text-base sm:text-lg text-white flex items-center justify-center gap-2.5 shadow-lg transition-all cursor-pointer ${
                    isRetrying
                      ? "bg-gradient-to-r from-[#FF7A38]/80 to-[#FF9359]/80 cursor-wait"
                      : "bg-gradient-to-r from-[#FF5E1A] via-[#FF6A28] to-[#FF7E3D] hover:from-[#F05310] hover:to-[#FF6F2B] shadow-orange-500/35 hover:shadow-orange-500/50"
                  }`}
                >
                  <RotateCw
                    className={`w-5 h-5 text-white ${
                      isRetrying ? "animate-spin" : "transition-transform group-hover:rotate-45"
                    }`}
                  />
                  <span>{isRetrying ? "Checking Kitchen..." : "Try Again"}</span>
                </motion.button>

                {/* Friendly Retry Error Message (if retry attempt fails) */}
                <AnimatePresence>
                  {retryError && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, height: 0 }}
                      animate={{ opacity: 1, y: 0, height: "auto" }}
                      exit={{ opacity: 0, y: -4, height: 0 }}
                      className="mt-3 flex items-center gap-2.5 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs sm:text-sm font-medium"
                    >
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>{retryError}</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
