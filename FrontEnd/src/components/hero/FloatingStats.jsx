import { motion } from "framer-motion";
import { Leaf, Zap, BarChart3 } from "lucide-react";

export default function FloatingStats() {
  return (
    <>
      {/* 🌿 Card 1: 25,000+ Recipes Generated (Framing upper noodles) */}
      <motion.div
        initial={{ opacity: 0, y: -20, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.9, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="absolute top-[16%] right-[30%] xl:right-[32%] z-20 hidden md:block"
      >
        <motion.div
          animate={{
            y: [-5, 5, -5],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#0F1420]/80 backdrop-blur-xl border border-white/[0.14] shadow-[0_15px_35px_rgba(0,0,0,0.6)] cursor-default hover:border-white/30 transition-all"
        >
          <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center shrink-0">
            <Leaf className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-left">
            <div className="text-sm font-extrabold text-white font-heading leading-tight">
              25,000+
            </div>
            <div className="text-[10px] text-neutral-400 font-medium whitespace-nowrap">
              Recipes Generated
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* ⚡ Card 2: 3 sec AI Response (Upper Right framing chalkboard & robot) */}
      <motion.div
        initial={{ opacity: 0, x: 20, scale: 0.9 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{ duration: 0.9, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="absolute top-[26%] right-[10%] xl:right-[12%] z-20 hidden lg:block"
      >
        <motion.div
          animate={{
            y: [5, -6, 5],
          }}
          transition={{
            duration: 5.5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.6,
          }}
          className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#0F1420]/80 backdrop-blur-xl border border-white/[0.14] shadow-[0_15px_35px_rgba(0,0,0,0.6)] cursor-default hover:border-white/30 transition-all"
        >
          <div className="w-8 h-8 rounded-xl bg-[#FF9F43]/20 border border-[#FF9F43]/30 flex items-center justify-center shrink-0">
            <Zap className="w-4 h-4 text-[#FF9F43]" />
          </div>
          <div className="text-left">
            <div className="text-sm font-extrabold text-white font-heading leading-tight">
              3 sec
            </div>
            <div className="text-[10px] text-neutral-400 font-medium whitespace-nowrap">
              AI Response
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* 📊 Card 3: Personalized Nutrition (Left flank beside robot face) */}
      <motion.div
        initial={{ opacity: 0, x: -20, scale: 0.9 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{ duration: 0.9, delay: 0.75, ease: [0.16, 1, 0.3, 1] }}
        className="absolute top-[39%] right-[35%] xl:right-[37%] z-20 hidden md:block"
      >
        <motion.div
          animate={{
            y: [-4, 6, -4],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1.0,
          }}
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl bg-[#0F1420]/80 backdrop-blur-xl border border-white/[0.14] shadow-[0_15px_35px_rgba(0,0,0,0.6)] cursor-default hover:border-white/30 transition-all"
        >
          <div className="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center shrink-0">
            <BarChart3 className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-left">
            <div className="text-xs font-bold text-white font-heading leading-tight">
              Personalized
            </div>
            <div className="text-[10px] text-neutral-400 font-medium">
              Nutrition
            </div>
          </div>
        </motion.div>
      </motion.div>
    </>
  );
}
