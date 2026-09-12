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
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="w-full bg-[#0E131F]/80 backdrop-blur-2xl border-t border-white/[0.1] z-30 py-3 px-6 sm:px-10 lg:px-14 shadow-[0_-10px_30px_rgba(0,0,0,0.5)]"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-6 overflow-x-auto no-scrollbar">
        {features.map((item) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.title}
              whileHover={{ y: -2 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-3 py-1 px-2 rounded-xl transition-all cursor-pointer group shrink-0"
            >
              {/* Feature Icon in rounded badge */}
              <div className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/15 flex items-center justify-center text-white group-hover:border-[#FF9F43]/60 group-hover:text-[#FF9F43] group-hover:bg-[#FF9F43]/10 transition-all duration-200 shrink-0">
                <Icon className="w-4 h-4" />
              </div>

              {/* Title & Subtitle */}
              <div className="text-left">
                <h4 className="text-xs sm:text-[13px] font-bold text-white font-heading tracking-tight group-hover:text-[#FF9F43] transition-colors whitespace-nowrap">
                  {item.title}
                </h4>
                <p className="text-[10px] sm:text-[11px] text-neutral-400 font-medium whitespace-nowrap">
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
