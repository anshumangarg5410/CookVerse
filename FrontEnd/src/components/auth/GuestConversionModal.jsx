import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X, Heart, Cloud, ShieldCheck, ArrowRight, UserPlus, LogIn } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useAuthModal } from "../../context/AuthModalContext";
import { useGuestConversion } from "../../context/GuestConversionContext";

export default function GuestConversionModal() {
  const { isDark } = useTheme();
  const { openSignUp, openLogin } = useAuthModal();
  const { isOpen, featureName, customMessage, closeConversionModal } = useGuestConversion();

  if (!isOpen) return null;

  const handleCreateAccount = () => {
    closeConversionModal();
    openSignUp();
  };

  const handleSignIn = () => {
    closeConversionModal();
    openLogin();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeConversionModal}
          className="fixed inset-0 bg-black/70 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 15 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className={`relative w-full max-w-lg rounded-3xl p-6 sm:p-8 border shadow-2xl z-10 overflow-hidden ${
            isDark
              ? "bg-[#141822] border-[#FF9F43]/30 text-white shadow-[0_20px_60px_rgba(0,0,0,0.8)]"
              : "bg-[#FFFDF9] border-[#ECDCC9] text-stone-900 shadow-[0_20px_60px_rgba(60,40,20,0.18)]"
          }`}
        >
          {/* Subtle Ambient Glow */}
          <div className="absolute -top-24 -right-24 w-60 h-60 bg-[#FF9F43]/15 rounded-full blur-3xl pointer-events-none" />

          {/* Close Button */}
          <button
            type="button"
            onClick={closeConversionModal}
            className={`absolute top-4 right-4 p-2 rounded-full transition-colors cursor-pointer ${
              isDark
                ? "hover:bg-white/10 text-stone-400 hover:text-white"
                : "hover:bg-stone-100 text-stone-500 hover:text-stone-900"
            }`}
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Icon Badge */}
          <div className="flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center bg-gradient-to-tr from-[#FF9F43] to-[#FF8008] text-black shadow-md shadow-orange-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#FF9F43]/15 text-[#FF9F43] border border-[#FF9F43]/30">
              {featureName ? `Unlock Permanent ${featureName}` : "Save & Sync Features"}
            </span>
          </div>

          {/* Heading & Subheading */}
          <h2 className="text-2xl sm:text-3xl font-extrabold font-serif tracking-tight leading-tight mb-2">
            Enjoying CookVerse?
          </h2>
          <p className="text-xs sm:text-sm opacity-80 leading-relaxed mb-6">
            {customMessage ||
              "Create your free account to permanently save your recipes, personalize your nutrition dashboard, and keep your meal plans synchronized across all your devices."}
          </p>

          {/* Three Perks Pills */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-7">
            <div
              className={`p-3 rounded-2xl border text-center ${
                isDark ? "bg-white/[0.03] border-white/5" : "bg-orange-50/60 border-orange-100"
              }`}
            >
              <Heart className="w-4 h-4 text-rose-500 mx-auto mb-1.5" />
              <p className="text-[11px] font-bold">Cloud Vault</p>
              <p className="text-[10px] opacity-65">Keep recipes forever</p>
            </div>
            <div
              className={`p-3 rounded-2xl border text-center ${
                isDark ? "bg-white/[0.03] border-white/5" : "bg-orange-50/60 border-orange-100"
              }`}
            >
              <Cloud className="w-4 h-4 text-sky-500 mx-auto mb-1.5" />
              <p className="text-[11px] font-bold">Cross-Device Sync</p>
              <p className="text-[10px] opacity-65">Access anywhere</p>
            </div>
            <div
              className={`p-3 rounded-2xl border text-center ${
                isDark ? "bg-white/[0.03] border-white/5" : "bg-orange-50/60 border-orange-100"
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-emerald-500 mx-auto mb-1.5" />
              <p className="text-[11px] font-bold">100% Free Forever</p>
              <p className="text-[10px] opacity-65">Zero hidden fees</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2.5">
            {/* Primary: Create Free Account */}
            <button
              type="button"
              onClick={handleCreateAccount}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl text-sm font-bold text-black bg-gradient-to-r from-[#FF9F43] to-[#FF8008] hover:from-[#FFAE5C] hover:to-[#FF901F] shadow-lg shadow-orange-500/25 transition-all hover:scale-[1.01] cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Create Free Account</span>
              <ArrowRight className="w-4 h-4 ml-0.5" />
            </button>

            {/* Secondary Row: Sign In & Continue Exploring */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={handleSignIn}
                className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                  isDark
                    ? "bg-white/[0.06] hover:bg-white/[0.12] text-white border-white/10"
                    : "bg-white hover:bg-stone-50 text-stone-800 border-stone-200 shadow-2xs"
                }`}
              >
                <LogIn className="w-3.5 h-3.5 text-[#FF9F43]" />
                <span>Sign In</span>
              </button>

              <button
                type="button"
                onClick={closeConversionModal}
                className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                  isDark
                    ? "hover:bg-white/[0.05] text-stone-300 border-transparent hover:border-white/10"
                    : "hover:bg-black/[0.03] text-stone-600 border-transparent hover:border-stone-200"
                }`}
              >
                Continue as Guest
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
