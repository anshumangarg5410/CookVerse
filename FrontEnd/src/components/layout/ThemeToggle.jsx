import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function ThemeToggle({ className = "" }) {
  const { theme, toggleTheme, isDark } = useTheme();

  return (
    <motion.button
      type="button"
      onClick={toggleTheme}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.94 }}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      className={`relative w-[60px] h-[32px] rounded-full p-1 flex items-center justify-between cursor-pointer transition-colors duration-300 select-none shrink-0 ${
        isDark
          ? "bg-[rgba(255,255,255,0.08)] border border-white/15 shadow-inner"
          : "bg-[rgba(0,0,0,0.06)] border border-black/10 shadow-inner"
      } ${className}`}
    >
      {/* Background Icon Indications */}
      <div className="w-full flex items-center justify-between px-1 pointer-events-none text-xs">
        <Sun
          className={`w-3.5 h-3.5 transition-opacity duration-300 ${
            isDark ? "text-white/30" : "text-[#FF9F43] opacity-0"
          }`}
        />
        <Moon
          className={`w-3.5 h-3.5 transition-opacity duration-300 ${
            isDark ? "text-[#5AA9FF] opacity-0" : "text-neutral-400"
          }`}
        />
      </div>

      {/* Animated Sliding Thumb */}
      <motion.div
        layout
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        className={`absolute top-1 bottom-1 w-[24px] h-[24px] rounded-full flex items-center justify-center shadow-md ${
          isDark
            ? "left-[32px] bg-[#1E2433] text-[#5AA9FF] border border-white/20 shadow-[0_0_12px_rgba(90,169,255,0.4)]"
            : "left-[4px] bg-white text-[#F59E42] border border-black/10 shadow-[0_2px_10px_rgba(245,158,66,0.30)]"
        }`}
      >
        <AnimatePresence mode="wait" initial={false}>
          {isDark ? (
            <motion.div
              key="moon"
              initial={{ rotate: -90, scale: 0, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              exit={{ rotate: 90, scale: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <Moon className="w-3.5 h-3.5" />
            </motion.div>
          ) : (
            <motion.div
              key="sun"
              initial={{ rotate: 90, scale: 0, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              exit={{ rotate: -90, scale: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <Sun className="w-3.5 h-3.5" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.button>
  );
}
