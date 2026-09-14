import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, ArrowRight } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function IngredientCard() {
  const { isDark } = useTheme();
  const [ingredients, setIngredients] = useState("");

  const handleGenerate = (e) => {
    e.preventDefault();
  };

  return (
    <motion.div
      initial={{ y: 25, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.8, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className={`w-full max-w-[520px] rounded-[22px] p-4 sm:p-5 relative transition-all duration-500 backdrop-blur-xl ${
        isDark
          ? "bg-white/[0.08] border border-white/[0.15] shadow-[0_20px_50px_rgba(0,0,0,0.55)] hover:border-white/[0.24] hover:shadow-[0_25px_60px_rgba(255,159,67,0.12)]"
          : "bg-[rgba(252,250,246,0.84)] border border-white/70 shadow-[0_20px_60px_rgba(40,30,20,0.08)] ring-1 ring-black/[0.03] hover:shadow-[0_26px_70px_rgba(40,30,20,0.12)]"
      }`}
    >
      {/* Subtle Top Gradient Edge Glow */}
      <div
        className={`absolute inset-x-8 -top-px h-px pointer-events-none transition-colors duration-500 ${
          isDark
            ? "bg-gradient-to-r from-transparent via-white/40 to-transparent"
            : "bg-gradient-to-r from-transparent via-[#FFB44D]/40 to-transparent"
        }`}
      />

      {/* Header with sparkle */}
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className={`w-4 h-4 animate-pulse ${isDark ? "text-[#FF9F43]" : "text-[#F58B20]"}`} />
        <span
          className={`text-xs sm:text-sm font-semibold tracking-wide transition-colors duration-500 ${
            isDark ? "text-white" : "text-[#111827]"
          }`}
        >
          What ingredients do you have today?
        </span>
      </div>

      {/* Input Field & Generate Recipe Button Form */}
      <form
        onSubmit={handleGenerate}
        className={`flex items-center justify-between gap-2 p-1.5 rounded-full border transition-all duration-300 ${
          isDark
            ? "bg-black/45 border-white/[0.12] focus-within:border-[#FF9F43]/70 focus-within:ring-2 focus-within:ring-[#FF9F43]/20 shadow-inner"
            : "bg-[#FAF7F2]/90 border-[#E8E2D5] focus-within:bg-[#FFFDF9] focus-within:border-[#F58B20]/70 focus-within:ring-2 focus-within:ring-[#F58B20]/20 shadow-[0_2px_8px_rgba(40,30,20,0.04)]"
        }`}
      >
        <input
          type="text"
          value={ingredients}
          onChange={(e) => setIngredients(e.target.value)}
          placeholder="e.g. tomatoes, pasta, cheese..."
          className={`w-full bg-transparent pl-4 pr-2 py-2 text-xs sm:text-sm font-normal outline-none transition-colors ${
            isDark
              ? "text-white placeholder:text-neutral-400"
              : "text-[#111827] placeholder:text-[#6B7280]"
          }`}
        />

        <motion.button
          type="submit"
          whileHover={{ scale: 1.03, y: -1 }}
          whileTap={{ scale: 0.97 }}
          className={`flex items-center gap-2 px-5 sm:px-6 py-2.5 rounded-full font-bold text-xs sm:text-sm whitespace-nowrap transition-all cursor-pointer shrink-0 relative overflow-hidden ${
            isDark
              ? "bg-gradient-to-r from-[#FF9F43] to-[#FF8C1A] hover:from-[#FFB060] hover:to-[#FFA033] text-black shadow-md shadow-[#FF9F43]/30"
              : "bg-gradient-to-b from-[#FFB44D] to-[#F58B20] hover:from-[#FFBD63] hover:to-[#EA8015] text-white shadow-[0_4px_18px_rgba(245,139,32,0.35)] hover:shadow-[0_6px_25px_rgba(245,139,32,0.48)] border-t border-white/35"
          }`}
        >
          <span className="relative z-10">Generate Recipe</span>
          <ArrowRight className="w-4 h-4 relative z-10" />
        </motion.button>
      </form>
    </motion.div>
  );
}
