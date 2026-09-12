import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, ArrowRight } from "lucide-react";

export default function IngredientCard() {
  const [ingredients, setIngredients] = useState("");

  const handleGenerate = (e) => {
    e.preventDefault();
  };

  return (
    <motion.div
      initial={{ y: 25, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="w-full max-w-[460px] rounded-2xl p-4 sm:p-5 bg-white/[0.07] backdrop-blur-[24px] border border-white/[0.14] shadow-[0_20px_50px_rgba(0,0,0,0.55)] relative"
    >
      {/* Header with sparkle */}
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="w-4 h-4 text-[#FF9F43]" />
        <span className="text-xs sm:text-sm font-medium text-white tracking-wide">
          What ingredients do you have today?
        </span>
      </div>

      {/* Input Field & Generate Recipe Button Form */}
      <form
        onSubmit={handleGenerate}
        className="flex items-center justify-between gap-2 p-1 rounded-full bg-black/40 border border-white/[0.12] focus-within:border-[#FF9F43]/60 shadow-inner transition-all"
      >
        <input
          type="text"
          value={ingredients}
          onChange={(e) => setIngredients(e.target.value)}
          placeholder="e.g. tomatoes, pasta, cheese..."
          className="w-full bg-transparent pl-4 pr-2 py-1.5 text-xs sm:text-sm text-white placeholder:text-neutral-400 font-normal outline-none"
        />

        <motion.button
          type="submit"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full bg-[#FF9F43] hover:bg-[#FFB060] text-black font-bold text-xs sm:text-sm whitespace-nowrap shadow-md shadow-[#FF9F43]/30 transition-all cursor-pointer shrink-0"
        >
          <span>Generate Recipe</span>
          <ArrowRight className="w-4 h-4" />
        </motion.button>
      </form>
    </motion.div>
  );
}
