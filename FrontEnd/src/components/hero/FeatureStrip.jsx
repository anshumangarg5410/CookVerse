import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  UtensilsCrossed,
  Calendar,
  Camera,
  BarChart3,
  ShoppingCart,
  ArrowRight,
} from "lucide-react";

export default function FeatureStrip() {
  const features = [
    {
      iconImg: "/assets/cookverse/landing/features/icon_chef_hat.png",
      fallbackIcon: UtensilsCrossed,
      title: "AI Recipes",
      subtitle: "From your ingredients",
      link: "/#recipes",
    },
    {
      iconImg: "/assets/cookverse/landing/features/icon_calendar.png",
      fallbackIcon: Calendar,
      title: "Meal Planning",
      subtitle: "For your lifestyle",
      link: "/meal-planner",
    },
    {
      iconImg: "/assets/cookverse/landing/features/icon_barcode.png",
      fallbackIcon: Camera,
      title: "Scan Ingredients",
      subtitle: "Snap & cook",
      link: "/ingredient-scanner",
    },
    {
      iconImg: "/assets/cookverse/landing/features/icon_nutrition.png",
      fallbackIcon: BarChart3,
      title: "Nutrition Insights",
      subtitle: "Eat healthier",
      link: "/nutrition",
    },
    {
      iconImg: "/assets/cookverse/landing/features/icon_cart.png",
      fallbackIcon: ShoppingCart,
      title: "Shopping Lists",
      subtitle: "Never miss an item",
      link: "/shopping-list",
    },
  ];

  return (
    <div className="w-full bg-[#0B0F17] py-6 sm:py-8 px-4 sm:px-6 lg:px-12 select-none">
      <div className="max-w-[1380px] mx-auto">
        {/* Horizontal scroll container on mobile, 5-col grid on desktop */}
        <div className="flex sm:grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4 overflow-x-auto pb-2 sm:pb-0 scrollbar-none snap-x snap-mandatory">
          {features.map((item, idx) => {
            const FallbackIcon = item.fallbackIcon;
            const isAnchor = item.link.startsWith("/#");

            const cardContent = (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                whileHover={{ y: -4, scale: 1.02 }}
                className="min-w-[210px] sm:min-w-0 flex-1 rounded-2xl bg-[#151A23] border border-white/[0.08] p-3.5 sm:p-4 shadow-lg flex items-center gap-3.5 transition-all duration-300 hover:border-[#FF8A24]/40 hover:bg-[#1A202C] hover:shadow-[0_10px_25px_rgba(255,138,36,0.12)] group cursor-pointer snap-start"
              >
                {/* Feature Icon in dark pill with subtle orange border */}
                <div className="w-11 h-11 rounded-xl bg-[#0B0F17] border border-white/[0.1] flex items-center justify-center p-2 group-hover:border-[#FF8A24]/50 group-hover:scale-105 transition-all duration-300 shrink-0 shadow-inner">
                  {item.iconImg ? (
                    <img
                      src={item.iconImg}
                      alt={item.title}
                      className="w-full h-full object-contain filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                        if (e.currentTarget.nextSibling) {
                          e.currentTarget.nextSibling.style.display = "flex";
                        }
                      }}
                    />
                  ) : null}
                  <div className="hidden items-center justify-center text-[#FF8A24]">
                    <FallbackIcon className="w-5 h-5" />
                  </div>
                </div>

                {/* Title & Subtitle */}
                <div className="text-left overflow-hidden flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs sm:text-[13px] font-bold text-[#F8F7F4] font-heading tracking-tight group-hover:text-[#FF8A24] transition-colors whitespace-nowrap leading-tight">
                      {item.title}
                    </h4>
                    <ArrowRight className="w-3.5 h-3.5 text-white/20 group-hover:text-[#FF8A24] group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <p className="text-[10px] sm:text-[11px] text-[#A7A9B1] font-medium whitespace-nowrap leading-tight mt-1">
                    {item.subtitle}
                  </p>
                </div>
              </motion.div>
            );

            if (isAnchor) {
              return (
                <a key={item.title} href={item.link.replace("/", "")} className="block">
                  {cardContent}
                </a>
              );
            }

            return (
              <Link key={item.title} to={item.link} className="block">
                {cardContent}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
