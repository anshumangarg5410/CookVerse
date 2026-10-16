import { Link } from "react-router-dom";
import { ArrowRight, Leaf } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function QuickActions() {
  const { isDark } = useTheme();

  const cards = [
    {
      id: "ai-recipe-generator",
      title: "AI Recipe Generator",
      description: "Create amazing recipes with AI",
      route: "/recipes",
      illustration: "/dashboard/action_pasta_bowl.png",
      accent: "#FF922E",
      cardBg: isDark
        ? "bg-gradient-to-b from-[#251710] to-[#18110D] border-[#FF922E]/25 hover:border-[#FF922E]/60 shadow-[0_10px_30px_rgba(255,146,46,0.12)]"
        : "bg-gradient-to-b from-[#FFF5EC] to-[#FFEFE0] border-[#FCD5B5] hover:border-[#FF922E] shadow-[0_8px_25px_rgba(255,146,46,0.1)]",
      buttonBg: "bg-[#FF922E]",
      glowColor: "bg-[#FF922E]/20",
    },
    {
      id: "meal-planner",
      title: "Meal Planner",
      description: "Plan your meals for a healthier you",
      route: "/meal-planner",
      illustration: "/dashboard/action_calendar_planner.png",
      accent: "#32D583",
      cardBg: isDark
        ? "bg-gradient-to-b from-[#0F2418] to-[#0A1810] border-[#32D583]/25 hover:border-[#32D583]/60 shadow-[0_10px_30px_rgba(50,213,131,0.1)]"
        : "bg-gradient-to-b from-[#EEFBF3] to-[#E3F8EB] border-[#BAEED0] hover:border-[#32D583] shadow-[0_8px_25px_rgba(50,213,131,0.08)]",
      buttonBg: "bg-[#32D583]",
      glowColor: "bg-[#32D583]/20",
    },
    {
      id: "food-scanner",
      title: "Food Scanner",
      description: "Scan & analyze food items",
      route: "/ingredient-scanner",
      illustration: "/dashboard/action_scanner_mobile.png",
      accent: "#FFB347",
      cardBg: isDark
        ? "bg-gradient-to-b from-[#2A1F10] to-[#1B140A] border-[#FFB347]/25 hover:border-[#FFB347]/60 shadow-[0_10px_30px_rgba(255,179,71,0.1)]"
        : "bg-gradient-to-b from-[#FFF9EB] to-[#FFF4D6] border-[#FCE6A8] hover:border-[#FFB347] shadow-[0_8px_25px_rgba(255,179,71,0.08)]",
      buttonBg: "bg-[#FFB347]",
      glowColor: "bg-[#FFB347]/20",
    },
    {
      id: "nutrition-insights",
      title: "Nutrition Insights",
      description: "Track your health and nutrition",
      route: "/nutrition",
      illustration: "/dashboard/action_nutrition_bowl.png",
      accent: "#A855F7",
      cardBg: isDark
        ? "bg-gradient-to-b from-[#22132F] to-[#160B20] border-[#A855F7]/25 hover:border-[#A855F7]/60 shadow-[0_10px_30px_rgba(168,85,247,0.1)]"
        : "bg-gradient-to-b from-[#F9F0FF] to-[#F3E2FF] border-[#E5C7FF] hover:border-[#A855F7] shadow-[0_8px_25px_rgba(168,85,247,0.08)]",
      buttonBg: "bg-[#A855F7]",
      glowColor: "bg-[#A855F7]/20",
    },
    {
      id: "ai-diet-planner",
      title: "AI Diet Planner",
      description: "Get personalized meal plans",
      route: "/diet-planner",
      illustration: "/dashboard/action_diet_clipboard.png",
      accent: "#FF5A52",
      cardBg: isDark
        ? "bg-gradient-to-b from-[#2A1315] to-[#1B0A0C] border-[#FF5A52]/25 hover:border-[#FF5A52]/60 shadow-[0_10px_30px_rgba(255,90,82,0.1)]"
        : "bg-gradient-to-b from-[#FFF0F1] to-[#FFE3E5] border-[#FCC8CD] hover:border-[#FF5A52] shadow-[0_8px_25px_rgba(255,90,82,0.08)]",
      buttonBg: "bg-[#FF5A52]",
      glowColor: "bg-[#FF5A52]/20",
    },
  ];

  return (
    <section aria-labelledby="quick-actions-heading" className="w-full">
      {/* ── Section Title ── */}
      <div className="flex items-center gap-2 mb-3.5">
        <div className="p-1.5 rounded-lg bg-[#32D583]/15 text-[#32D583]">
          <Leaf className="w-4 h-4" />
        </div>
        <div>
          <h3
            id="quick-actions-heading"
            className={`text-base sm:text-lg font-bold leading-tight ${
              isDark ? "text-[#FFF8EF]" : "text-stone-900"
            }`}
          >
            Quick Actions
          </h3>
          <p
            className={`text-xs font-normal ${
              isDark ? "text-stone-400" : "text-stone-600"
            }`}
          >
            Jump into your favourite features
          </p>
        </div>
      </div>

      {/* ── 5 Cards Responsive Grid ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
        {cards.map((card) => (
          <Link
            key={card.id}
            to={card.route}
            className={`group relative rounded-[22px] p-4 flex flex-col justify-between transition-all duration-300 border cursor-pointer select-none overflow-hidden hover:-translate-y-1.5 ${card.cardBg}`}
          >
            {/* Ambient Background Corner Glow */}
            <div
              className={`absolute -top-10 -right-10 w-28 h-28 rounded-full blur-2xl pointer-events-none opacity-40 transition-opacity group-hover:opacity-75 ${card.glowColor}`}
            />

            {/* ── Illustration Showcase (Top) ── */}
            <div className="relative w-full h-[125px] sm:h-[135px] flex items-center justify-center mb-2.5">
              <img
                src={card.illustration}
                alt={card.title}
                className="h-full w-auto max-w-full object-contain filter drop-shadow-md transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
              />
            </div>

            {/* ── Content (Bottom) ── */}
            <div className="relative z-10 flex flex-col justify-between flex-1">
              <div className="pr-1">
                <h4
                  className={`text-[15px] sm:text-[16px] font-bold tracking-tight leading-snug ${
                    isDark ? "text-[#FFF8EF]" : "text-stone-900"
                  }`}
                >
                  {card.title}
                </h4>
                <p
                  className={`text-[11.5px] sm:text-[12px] mt-1 line-clamp-2 leading-relaxed ${
                    isDark ? "text-stone-400" : "text-stone-600"
                  }`}
                >
                  {card.description}
                </p>
              </div>

              {/* Action Circular Button */}
              <div className="flex items-center justify-end mt-3.5">
                <div
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-white shrink-0 shadow-md transition-all duration-300 group-hover:scale-110 ${card.buttonBg}`}
                >
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
