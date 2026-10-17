import { motion } from "framer-motion";
import { Leaf, ShieldAlert, BarChart2, Heart } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

/**
 * ScannerHero Component
 * Reference Design:
 * - Wide banner card with warm cream-to-peach gradient in light mode
 * - "🌱 INGREDIENT SCANNER" label
 * - "Scan. Know. Choose Better." heading
 * - Supporting text
 * - 4 horizontal compact feature indicators (Nutrition Facts, Allergen Detection, Health Insights, Smart Suggestions)
 * - Mascot robot scanning a product with barcode laser and checklist
 */
export default function ScannerHero() {
  const { isDark } = useTheme();

  const features = [
    {
      id: "nutrition",
      title: "Nutrition Facts",
      description: "Get detailed nutrition information",
      icon: Leaf,
      iconColor: "text-emerald-500",
      iconBg: "bg-emerald-500/15",
    },
    {
      id: "allergens",
      title: "Allergen Detection",
      description: "Identify potential allergens",
      icon: ShieldAlert,
      iconColor: "text-[#FF922E]",
      iconBg: "bg-[#FF922E]/15",
    },
    {
      id: "health",
      title: "Health Insights",
      description: "Understand health benefits",
      icon: BarChart2,
      iconColor: "text-purple-500",
      iconBg: "bg-purple-500/15",
    },
    {
      id: "suggestions",
      title: "Smart Suggestions",
      description: "Get recipe ideas with this ingredient",
      icon: Heart,
      iconColor: "text-rose-500",
      iconBg: "bg-rose-500/15",
    },
  ];

  return (
    <div
      className={`relative w-full rounded-3xl p-6 sm:p-8 md:p-9 border transition-all duration-300 overflow-hidden shadow-xs ${
        isDark
          ? "bg-gradient-to-r from-[#1C1611] via-[#16120D] to-[#120E0A] border-white/10"
          : "bg-gradient-to-r from-[#FFFBF5] via-[#FFF6ED] to-[#FFEBD6] border-[#F2E5D5]"
      }`}
    >
      {/* Subtle background ambient glow */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#FF922E]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-8">
        {/* Left Side: Eyebrow, Heading, Subtitle & 4 Indicators */}
        <div className="lg:col-span-7 xl:col-span-8 flex flex-col justify-center">
          {/* Eyebrow Pill */}
          <div className="flex items-center gap-2 mb-3">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold tracking-[0.2em] uppercase ${
                isDark
                  ? "bg-white/[0.08] text-amber-300 border border-white/10"
                  : "bg-white/80 text-emerald-800 border border-emerald-200/60 shadow-2xs"
              }`}
            >
              <Leaf className="w-3.5 h-3.5 text-emerald-500" />
              <span>INGREDIENT SCANNER</span>
            </span>
          </div>

          {/* Main Heading */}
          <h1
            className={`text-3xl sm:text-4xl md:text-5xl font-extrabold font-serif leading-[1.12] tracking-tight mb-3 transition-colors ${
              isDark ? "text-[#FFF8EF]" : "text-stone-900"
            }`}
          >
            Scan. Know.{" "}
            <span className="text-[#FF922E]">
              Choose Better.
            </span>
          </h1>

          {/* Supporting Text */}
          <p
            className={`text-sm sm:text-base max-w-2xl font-normal leading-relaxed mb-6 transition-colors ${
              isDark ? "text-stone-300" : "text-stone-600"
            }`}
          >
            Scan a product barcode or ingredient label to get instant information about ingredients,
            nutrition, allergens and more.
          </p>

          {/* 4 Compact Feature Indicators */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5 sm:gap-3">
            {features.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.id}
                  className={`flex items-center gap-2.5 p-2.5 sm:p-3 rounded-2xl border transition-all duration-200 ${
                    isDark
                      ? "bg-white/[0.04] border-white/10 hover:bg-white/[0.07]"
                      : "bg-white/90 border-[#F0E5D8] hover:bg-white hover:border-[#E8DACB] shadow-2xs"
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center ${feat.iconBg}`}
                  >
                    <Icon className={`w-4 h-4 ${feat.iconColor}`} />
                  </div>
                  <div className="min-w-0">
                    <h3
                      className={`text-xs font-bold leading-tight truncate ${
                        isDark ? "text-[#FFF8EF]" : "text-stone-900"
                      }`}
                    >
                      {feat.title}
                    </h3>
                    <p
                      className={`text-[10px] sm:text-[10.5px] leading-tight truncate mt-0.5 ${
                        isDark ? "text-stone-400" : "text-stone-500"
                      }`}
                    >
                      {feat.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Robot Mascot with Barcode Scanner & Checklist */}
        <div className="lg:col-span-5 xl:col-span-4 relative flex flex-col items-center justify-center">
          {/* Script Callout Tag: "Smarter Food Choices Everyday! 🧡" */}
          <div className="mb-2 text-center lg:text-right w-full pr-2 select-none pointer-events-none">
            <span
              className={`text-xs sm:text-sm font-semibold tracking-wide font-sans italic inline-flex items-center gap-1.5 px-3 py-1 rounded-full ${
                isDark
                  ? "bg-[#FF922E]/15 text-[#FFA654] border border-[#FF922E]/30"
                  : "bg-white/80 text-[#E65100] border border-[#FFD0A8] shadow-2xs"
              }`}
            >
              <span>Smarter Food Choices Everyday!</span>
              <span className="text-sm">🧡</span>
            </span>
          </div>

          {/* 3D Robot Mascot Graphic */}
          <motion.div
            animate={{ y: [0, -4, 0] }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="relative w-full max-w-[340px] sm:max-w-[380px] flex items-center justify-center"
          >
            <img
              src="/assets/ingredient-scanner/scanner_hero_composite.png"
              alt="CookVerse Robot Scanning Nutrition Label"
              className="w-full h-auto max-h-[220px] sm:max-h-[240px] object-contain drop-shadow-md select-none"
              onError={(e) => {
                // Fallback to chef gun if composite fails
                e.currentTarget.src = "/assets/ingredient-scanner/scanner_chef_gun.png";
              }}
            />
          </motion.div>
        </div>
      </div>
    </div>
  );
}
