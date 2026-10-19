import { motion } from "framer-motion";
import { Sparkles, ArrowRight } from "lucide-react";
import { useAuthModal } from "../../context/AuthModalContext";
import { useTheme } from "../../context/ThemeContext";

export default function CTASection() {
  const { isDark } = useTheme();
  const { openSignUp } = useAuthModal();

  return (
    <section
      className={`relative w-full py-16 sm:py-20 px-4 sm:px-6 lg:px-12 overflow-hidden select-none transition-colors duration-500 ${
        isDark ? "bg-[#0B0F17]" : "bg-[#FAF7F2]"
      }`}
      aria-label="Cook Smarter CTA Banner"
    >
      {/* Ambient background lighting */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[360px] rounded-full blur-[140px] transition-colors duration-500 ${
            isDark ? "bg-[#FF8A24]/12" : "bg-[#FF8A24]/8"
          }`}
        />
      </div>

      <div className="relative z-10 max-w-[1380px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className={`relative w-full rounded-3xl border px-6 sm:px-10 lg:px-12 py-10 sm:py-14 overflow-hidden transition-all duration-300 ${
            isDark
              ? "bg-gradient-to-r from-[#151A23] via-[#1A202C] to-[#151A23] border-white/[0.08] shadow-[0_25px_60px_rgba(0,0,0,0.7)]"
              : "bg-gradient-to-r from-white via-[#FFF8EE] to-white border-[#E8DCCF] shadow-[0_25px_60px_rgba(40,30,20,0.08)]"
          }`}
        >
          {/* Subtle Top Glowing Golden Border */}
          <div className="absolute inset-x-16 top-0 h-px pointer-events-none bg-gradient-to-r from-transparent via-[#FF8A24]/50 to-transparent" />

          {/* 3-Column Layout: Left Dish, Center CTA, Right Food Accent */}
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-6 relative z-10">
            
            {/* ══════════════════════════════════════════════════════════
                LEFT: Gourmet Dish Plate + Handwritten Script
                ══════════════════════════════════════════════════════════ */}
            <div className="lg:col-span-4 relative flex items-center justify-center min-h-[180px] sm:min-h-[220px]">
              {/* Handwritten Note Top-Left */}
              <motion.div
                initial={{ opacity: 0, rotate: -6 }}
                whileInView={{ opacity: 1, rotate: -4 }}
                viewport={{ once: true }}
                className="absolute top-0 left-2 z-20 pointer-events-none"
              >
                <span className="font-['Caveat',cursive] text-lg sm:text-xl text-[#FFAD45] drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]">
                  Fresh Ingredients<br />Real Nutrition
                </span>
              </motion.div>

              <motion.img
                src="/assets/cookverse/landing/food/salmon_grilled_plate.png"
                alt="Gourmet healthy cooked dish"
                whileHover={{ scale: 1.05, rotate: 1 }}
                transition={{ duration: 0.3 }}
                className="w-[220px] sm:w-[260px] h-auto object-contain filter drop-shadow-[0_15px_30px_rgba(0,0,0,0.4)] z-10"
                loading="lazy"
              />
            </div>

            {/* ══════════════════════════════════════════════════════════
                CENTER: Compelling Main CTA & Button
                ══════════════════════════════════════════════════════════ */}
            <div className="lg:col-span-5 flex flex-col items-center text-center">
              
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF8A24]/10 border border-[#FF8A24]/30 mb-3 w-fit">
                <Sparkles className="w-3.5 h-3.5 text-[#FF8A24]" />
                <span className="text-[10px] sm:text-[11px] font-mono font-bold tracking-[0.2em] uppercase text-[#FFAD45]">
                  START COOKING SMARTER
                </span>
              </div>

              <h2
                className={`text-3xl sm:text-4xl lg:text-5xl font-black font-heading tracking-tight leading-tight transition-colors duration-500 ${
                  isDark ? "text-[#F8F7F4]" : "text-stone-900"
                }`}
              >
                Ready to <span className="text-[#FF8A24]">Cook Smarter?</span>
              </h2>

              <p
                className={`text-xs sm:text-sm mt-3 mb-6 max-w-md leading-relaxed transition-colors duration-500 ${
                  isDark ? "text-[#A7A9B1]" : "text-stone-600"
                }`}
              >
                Join thousands of home cooks who are creating delicious, healthy meals with the power of artificial intelligence.
              </p>

              <button
                type="button"
                onClick={openSignUp}
                className="flex items-center gap-3 px-8 py-3.5 rounded-full bg-gradient-to-r from-[#FF8A24] to-[#FFAD45] hover:from-[#FFA033] hover:to-[#FFBD63] text-black font-bold text-sm uppercase tracking-wider transition-all shadow-xl shadow-[#FF8A24]/35 hover:scale-105 cursor-pointer"
              >
                <span>Get Started Free</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>

            {/* ══════════════════════════════════════════════════════════
                RIGHT: Handwritten Note & Fresh Veggies Accent
                ══════════════════════════════════════════════════════════ */}
            <div className="lg:col-span-3 relative flex items-center justify-center min-h-[140px] sm:min-h-[180px]">
              <motion.div
                initial={{ opacity: 0, rotate: 6 }}
                whileInView={{ opacity: 1, rotate: 4 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <span className="font-['Caveat',cursive] text-2xl sm:text-3xl text-[#FFAD45] block drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)] leading-tight">
                  Good Food<br />A Brighter You ♡
                </span>
              </motion.div>
            </div>

          </div>
        </motion.div>
      </div>
    </section>
  );
}
