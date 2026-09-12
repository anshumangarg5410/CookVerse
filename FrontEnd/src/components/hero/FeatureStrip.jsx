import { motion } from "framer-motion";
import {
  UtensilsCrossed,
  Calendar,
  Camera,
  BarChart3,
  ShoppingCart,
} from "lucide-react";

export default function FeatureStrip() {
  const features = [
    {
      icon: UtensilsCrossed,
      title: "AI Recipes",
      subtitle: "From your ingredients",
    },
    {
      icon: Calendar,
      title: "Meal Planning",
      subtitle: "For your lifestyle",
    },
    {
      icon: Camera,
      title: "Scan Ingredients",
      subtitle: "Snap & cook",
    },
    {
      icon: BarChart3,
      title: "Nutrition Insights",
      subtitle: "Eat healthier",
    },
    {
      icon: ShoppingCart,
      title: "Shopping Lists",
      subtitle: "Never miss an item",
    },
  ];

  return (
    <motion.div
      initial={{ y: 35, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="w-full z-30 px-4 sm:px-8 lg:px-12 pb-4 sm:pb-5 pt-1"
    >
      {/* 5 Distinct Evenly Spaced Glass Feature Capsules */}
      <div className="max-w-[1380px] mx-auto grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 lg:gap-4">
        {features.map((item, index) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.title}
              whileHover={{ y: -3, scale: 1.02 }}
              transition={{ duration: 0.2 }}
              className="rounded-2xl bg-[rgba(18,18,24,0.55)] backdrop-blur-xl border border-white/[0.10] p-3 sm:p-3.5 shadow-lg flex items-center gap-3 transition-all duration-300 hover:bg-white/[0.08] hover:border-[#FF9F43]/40 hover:shadow-[0_10px_25px_rgba(255,159,67,0.18)] group cursor-pointer"
            >
              {/* Feature Icon in rounded badge */}
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white/[0.06] border border-white/12 flex items-center justify-center text-white group-hover:border-[#FF9F43]/60 group-hover:text-[#FF9F43] group-hover:bg-[#FF9F43]/10 transition-all duration-300 shrink-0">
                <Icon className="w-4 h-4 sm:w-4.5 sm:h-4.5 transition-transform group-hover:scale-110" />
              </div>

              {/* Title & Subtitle */}
              <div className="text-left overflow-hidden">
                <h4 className="text-xs sm:text-[13px] font-bold text-white font-heading tracking-tight group-hover:text-[#FF9F43] transition-colors whitespace-nowrap leading-tight">
                  {item.title}
                </h4>
                <p className="text-[10px] sm:text-[11px] text-neutral-400 font-medium whitespace-nowrap leading-tight mt-0.5">
                  {item.subtitle}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
