import { motion } from "framer-motion";
import { CheckCircle2, Leaf, ShieldAlert, Sparkles } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

/**
 * ScannerHero Component
 * Implements the CookVerse Food Scanner Hero section with:
 * - Headline & subheadline
 * - 3D Robot Mascot holding barcode-scanning smartphone
 * - Decorative culinary leaves
 * - 4 Key Benefit Indicators
 */
export default function ScannerHero() {
  const { isDark } = useTheme();

  const benefits = [
    {
      id: "ingredients",
      label: "Ingredients Analysis",
      icon: CheckCircle2,
      color: "text-emerald-500",
      bgLight: "bg-emerald-50 text-emerald-800 border-emerald-200/60",
      bgDark: "bg-emerald-950/40 text-emerald-300 border-emerald-800/40",
    },
    {
      id: "nutrition",
      label: "Nutrition Facts",
      icon: Leaf,
      color: "text-emerald-500",
      bgLight: "bg-emerald-50 text-emerald-800 border-emerald-200/60",
      bgDark: "bg-emerald-950/40 text-emerald-300 border-emerald-800/40",
    },
    {
      id: "allergens",
      label: "Allergen Information",
      icon: ShieldAlert,
      color: "text-amber-500",
      bgLight: "bg-amber-50 text-amber-900 border-amber-200/60",
      bgDark: "bg-amber-950/40 text-amber-300 border-amber-800/40",
    },
    {
      id: "health",
      label: "Health Insights",
      icon: Sparkles,
      color: "text-emerald-500",
      bgLight: "bg-emerald-50 text-emerald-800 border-emerald-200/60",
      bgDark: "bg-emerald-950/40 text-emerald-300 border-emerald-800/40",
    },
  ];

  return (
    <section className="relative w-full mb-8 lg:mb-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-8">
        {/* Left Column: Heading, Eyebrow & Value Proposition */}
        <div className="lg:col-span-7 xl:col-span-7 flex flex-col justify-center">
          {/* Eyebrow */}
          <div className="flex items-center gap-2 mb-2">
            <span
              className={`text-[11px] sm:text-xs font-bold tracking-[0.25em] uppercase font-mono ${
                isDark ? "text-[#FF9F43]" : "text-[#E65100]"
              }`}
            >
              FOOD SCANNER
            </span>
          </div>

          {/* Main Display Headline */}
          <h1
            className={`text-3xl sm:text-4xl md:text-5xl lg:text-[54px] font-extrabold font-serif leading-[1.12] tracking-tight mb-3 transition-colors ${
              isDark ? "text-white" : "text-[#241A12]"
            }`}
          >
            Scan. Know.{" "}
            <span className="text-[#FF7A00] underline decoration-[#FF7A00]/25 underline-offset-4">
              Choose Better.
            </span>
          </h1>

          {/* Supporting Text */}
          <p
            className={`text-sm sm:text-base md:text-lg max-w-xl font-normal leading-relaxed transition-colors ${
              isDark ? "text-white/70" : "text-[#5C5046]"
            }`}
          >
            Scan a product barcode or ingredient label to get instant information about ingredients,
            nutrition, allergens and more.
          </p>
        </div>

        {/* Right Column: Robot Mascot + Leaves + 4 Benefit Pills */}
        <div className="lg:col-span-5 xl:col-span-5 relative flex flex-col sm:flex-row items-center justify-center lg:justify-end gap-5">
          {/* Decorative Robot Mascot Artwork Container */}
          <div className="relative flex items-center justify-center shrink-0">
            {/* Handwritten Script Callout: "Smarter Food Choices Everyday" */}
            <div className="absolute -top-6 -left-12 sm:-left-16 z-20 font-['Caveat',cursive] -rotate-6 select-none pointer-events-none">
              <span
                className={`text-base sm:text-lg font-bold block leading-tight ${
                  isDark ? "text-amber-200" : "text-[#4A3B2C]"
                }`}
              >
                Smarter
              </span>
              <span className="text-base sm:text-lg font-bold text-[#FF7A00] block leading-tight">
                Food Choices
              </span>
              <span
                className={`text-sm sm:text-base font-bold block leading-tight ${
                  isDark ? "text-amber-200/80" : "text-[#4A3B2C]/80"
                }`}
              >
                Everyday
              </span>
            </div>

            {/* Decorative Basil Leaves Behind Robot */}
            <img
              src="/clipart/foodscanner/decorative_leaves_1.png"
              alt=""
              aria-hidden="true"
              className="absolute -left-6 bottom-4 w-12 sm:w-16 h-auto pointer-events-none select-none z-0 drop-shadow-sm opacity-90 -rotate-12"
            />
            <img
              src="/clipart/foodscanner/decorative_leaves_2.png"
              alt=""
              aria-hidden="true"
              className="absolute -right-4 top-2 w-10 sm:w-14 h-auto pointer-events-none select-none z-0 drop-shadow-sm opacity-90 rotate-12"
            />

            {/* 3D CookVerse Robot Chef holding Barcode Phone */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{
                duration: 4.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="relative z-10 w-[190px] sm:w-[220px] md:w-[240px] h-auto flex items-center justify-center"
            >
              <img
                src="/clipart/foodscanner/hero_robot_scanner.png"
                alt="CookVerse Robot Scanning Barcode"
                className="w-full h-auto object-contain drop-shadow-xl select-none"
              />
            </motion.div>
          </div>

          {/* 4 Benefit Indicators Column */}
          <div className="flex flex-col gap-2 w-full sm:w-auto shrink-0 z-10">
            {benefits.map((b) => {
              const Icon = b.icon;
              return (
                <div
                  key={b.id}
                  className={`flex items-center gap-2.5 px-3.5 py-2 rounded-full border text-xs sm:text-sm font-semibold transition-all duration-200 backdrop-blur-sm shadow-xs ${
                    isDark ? b.bgDark : b.bgLight
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${b.color}`} />
                  <span className="whitespace-nowrap">{b.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
