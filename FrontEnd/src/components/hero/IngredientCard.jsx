import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Sparkles, ArrowRight, Check } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

const PREFERENCE_CHIPS = [
  "Quick & Easy",
  "Healthy",
  "Vegetarian",
  "High Protein",
];

export default function IngredientCard() {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [ingredients, setIngredients] = useState("");
  const [selectedChips, setSelectedChips] = useState(["Healthy"]);

  const toggleChip = (chip) => {
    setSelectedChips((prev) =>
      prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip]
    );
  };

  const handleGenerate = (e) => {
    e.preventDefault();
    const query = ingredients.trim();
    const tagsParam = selectedChips.join(",");
    const targetUrl = query
      ? `/recipes?ingredients=${encodeURIComponent(query)}&diet=${encodeURIComponent(tagsParam)}`
      : `/recipes?diet=${encodeURIComponent(tagsParam)}`;
    navigate(targetUrl);
  };

  return (
    <motion.div
      initial={{ y: 25, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.8, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className={`w-full max-w-[540px] rounded-[24px] p-4 sm:p-5 relative transition-all duration-500 backdrop-blur-xl ${
        isDark
          ? "bg-[#151A23]/90 border border-white/[0.12] shadow-[0_20px_50px_rgba(0,0,0,0.65)] hover:border-[#FF8A24]/40 hover:shadow-[0_25px_60px_rgba(255,138,36,0.14)]"
          : "bg-white/90 border border-[#E8DCCF] shadow-[0_20px_60px_rgba(40,30,20,0.08)] hover:border-[#FF8A24]/40"
      }`}
    >
      {/* Subtle Top Gradient Edge Glow */}
      <div
        className="absolute inset-x-8 -top-px h-px pointer-events-none bg-gradient-to-r from-transparent via-[#FF8A24]/50 to-transparent"
      />

      {/* Header with sparkle */}
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="w-4 h-4 animate-pulse text-[#FF8A24]" />
        <span
          className={`text-xs sm:text-sm font-semibold tracking-wide transition-colors duration-500 ${
            isDark ? "text-[#F8F7F4]" : "text-[#111827]"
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
            ? "bg-[#0B0F17]/80 border-white/[0.12] focus-within:border-[#FF8A24] focus-within:ring-2 focus-within:ring-[#FF8A24]/20 shadow-inner"
            : "bg-[#FAF7F2]/90 border-[#E8E2D5] focus-within:bg-[#FFFDF9] focus-within:border-[#FF8A24] focus-within:ring-2 focus-within:ring-[#FF8A24]/20"
        }`}
      >
        <input
          type="text"
          value={ingredients}
          onChange={(e) => setIngredients(e.target.value)}
          placeholder="e.g. tomatoes, pasta, cheese..."
          className={`w-full bg-transparent pl-4 pr-2 py-2 text-xs sm:text-sm font-normal outline-none transition-colors ${
            isDark
              ? "text-white placeholder:text-[#A7A9B1]"
              : "text-[#111827] placeholder:text-[#6B7280]"
          }`}
        />

        <motion.button
          type="submit"
          whileHover={{ scale: 1.03, y: -1 }}
          whileTap={{ scale: 0.97 }}
          className="flex items-center gap-2 px-5 sm:px-6 py-2.5 rounded-full font-bold text-xs sm:text-sm whitespace-nowrap transition-all cursor-pointer shrink-0 bg-gradient-to-r from-[#FF8A24] to-[#FFAD45] hover:from-[#FFA033] hover:to-[#FFBD63] text-black shadow-md shadow-[#FF8A24]/30"
        >
          <span className="relative z-10 font-bold">Generate Recipe</span>
          <ArrowRight className="w-4 h-4 relative z-10 stroke-[2.5]" />
        </motion.button>
      </form>

      {/* Small Preference Chips */}
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-3 pt-1">
        <span className={`text-[11px] font-medium mr-1 hidden sm:inline ${
          isDark ? "text-[#A7A9B1]" : "text-stone-500"
        }`}>
          Preferences:
        </span>
        {PREFERENCE_CHIPS.map((chip) => {
          const isSelected = selectedChips.includes(chip);
          return (
            <button
              key={chip}
              type="button"
              onClick={() => toggleChip(chip)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-all duration-200 cursor-pointer flex items-center gap-1 ${
                isSelected
                  ? "bg-[#FF8A24]/20 text-[#FFAD45] border border-[#FF8A24]/50 shadow-[0_0_10px_rgba(255,138,36,0.2)]"
                  : isDark
                    ? "bg-white/[0.04] text-[#A7A9B1] border border-white/[0.08] hover:bg-white/[0.08] hover:text-white"
                    : "bg-stone-100 text-stone-600 border border-stone-200 hover:bg-stone-200 hover:text-stone-900"
              }`}
            >
              {isSelected && <Check size={10} className="stroke-[3]" />}
              <span>{chip}</span>
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}

