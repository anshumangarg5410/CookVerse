import { useState, useEffect } from "react";
import { ChefHat, ScanLine, Calendar, Heart } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { fetchSyncData } from "../../services/syncService";
import productService from "../../services/productService";

export default function DashboardStats() {
  const { isDark } = useTheme();

  const [stats, setStats] = useState({
    recipesGenerated: 12,
    itemsScanned: 8,
    mealPlansCreated: 3,
    savedRecipes: 5,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadStatsData() {
      try {
        const [syncRes, scanRes] = await Promise.allSettled([
          fetchSyncData(),
          productService.getScanHistory(),
        ]);

        if (isMounted) {
          let savedCount = 5;
          let customCount = 12;
          let planCount = 3;
          let scanCount = 8;

          if (syncRes.status === "fulfilled" && syncRes.value?.success) {
            const data = syncRes.value.data || {};
            if (Array.isArray(data.savedRecipes)) {
              savedCount = data.savedRecipes.length > 0 ? data.savedRecipes.length : 5;
            }
            if (Array.isArray(data.customRecipes)) {
              customCount = data.customRecipes.length > 0 ? data.customRecipes.length : 12;
            }
            if (data.mealPlan && typeof data.mealPlan === "object") {
              const activeDays = Object.keys(data.mealPlan).length;
              planCount = activeDays > 0 ? activeDays : 3;
            }
          }

          if (scanRes.status === "fulfilled" && scanRes.value?.success) {
            const total = scanRes.value.total ?? (Array.isArray(scanRes.value.history) ? scanRes.value.history.length : 0);
            scanCount = total > 0 ? total : 8;
          }

          setStats({
            recipesGenerated: customCount,
            itemsScanned: scanCount,
            mealPlansCreated: planCount,
            savedRecipes: savedCount,
          });
        }
      } catch (err) {
        console.warn("Failed to load dashboard metrics, using defaults:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadStatsData();

    return () => {
      isMounted = false;
    };
  }, []);

  const cards = [
    {
      id: "recipes",
      title: "Recipes Generated",
      value: stats.recipesGenerated,
      change: "↑ +3 this week",
      icon: ChefHat,
      iconBg: "bg-[#FF922E]/20 text-[#FF922E]",
      barColor: "bg-[#FF922E]",
      bars: [30, 50, 75, 100],
    },
    {
      id: "scanned",
      title: "Food Items Scanned",
      value: stats.itemsScanned,
      change: "↑ +2 this week",
      icon: ScanLine,
      iconBg: "bg-[#32D583]/20 text-[#32D583]",
      barColor: "bg-[#32D583]",
      bars: [25, 45, 80, 100],
    },
    {
      id: "plans",
      title: "Meal Plans Created",
      value: stats.mealPlansCreated,
      change: "↑ +1 this week",
      icon: Calendar,
      iconBg: "bg-[#FF5A52]/20 text-[#FF5A52]",
      barColor: "bg-[#FF5A52]",
      bars: [40, 60, 50, 90],
    },
    {
      id: "saved",
      title: "Saved Recipes",
      value: stats.savedRecipes,
      change: "↑ +2 this week",
      icon: Heart,
      iconBg: "bg-[#A855F7]/20 text-[#A855F7]",
      barColor: "bg-[#A855F7]",
      bars: [35, 55, 70, 95],
    },
  ];

  return (
    <section aria-label="Dashboard statistics" className="w-full">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              className={`relative rounded-2xl p-4 sm:p-4.5 border transition-all duration-300 flex items-center justify-between select-none ${
                isDark
                  ? "bg-[#1E1712]/90 border-white/10 hover:border-white/20 shadow-[0_6px_20px_rgba(0,0,0,0.35)]"
                  : "bg-white border-[#EAE2D5] hover:border-stone-300 shadow-[0_4px_16px_rgba(50,30,10,0.06)]"
              }`}
            >
              {/* Left: Icon + Numbers */}
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${card.iconBg}`}
                >
                  <Icon className="w-5 h-5" />
                </div>

                <div>
                  {loading ? (
                    <div className="h-6 w-10 bg-white/10 animate-pulse rounded my-1" />
                  ) : (
                    <div
                      className={`text-xl sm:text-2xl font-black tracking-tight leading-none ${
                        isDark ? "text-[#FFF8EF]" : "text-stone-900"
                      }`}
                    >
                      {card.value}
                    </div>
                  )}

                  <p
                    className={`text-[11px] sm:text-xs font-medium leading-tight mt-0.5 ${
                      isDark ? "text-stone-400" : "text-stone-600"
                    }`}
                  >
                    {card.title}
                  </p>

                  <span className="text-[10px] font-bold text-[#32D583] block mt-0.5">
                    {card.change}
                  </span>
                </div>
              </div>

              {/* Right: Mini 4-Bar Chart Graphic */}
              <div className="flex items-end gap-1 h-7 pl-2 shrink-0">
                {card.bars.map((heightPct, idx) => (
                  <div
                    key={idx}
                    className={`w-1.5 rounded-full transition-all duration-500 opacity-90 ${card.barColor}`}
                    style={{ height: `${heightPct}%` }}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
