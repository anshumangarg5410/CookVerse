import { useMemo } from "react";
import { ChefHat, ScanLine, Calendar, Heart } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import Skeleton from "react-loading-skeleton";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { fetchSyncData } from "../../services/syncService";
import productService from "../../services/productService";

export default function DashboardStats() {
  const { isDark } = useTheme();
  const { user } = useAuth();

  const userKey = user?.id || user?.email || "anonymous";

  // TanStack Query for Sync and History Data (Deduplicated & Cached)
  const { data: syncData, isLoading: isSyncLoading } = useQuery({
    queryKey: ["dashboardSync", userKey],
    queryFn: async () => {
      const res = await fetchSyncData();
      return res?.success && res.data ? res.data : {};
    },
    staleTime: 1000 * 60 * 5,
  });

  const { data: scanHistoryData, isLoading: isScanLoading } = useQuery({
    queryKey: ["scanHistory", userKey],
    queryFn: async () => {
      const res = await productService.getScanHistory();
      return res?.success ? res : {};
    },
    staleTime: 1000 * 60 * 5,
  });

  const loading = isSyncLoading && isScanLoading;

  const stats = useMemo(() => {
    let savedCount = 0;
    let customCount = 0;
    let planCount = 0;
    let scanCount = 0;

    if (syncData) {
      if (Array.isArray(syncData.savedRecipes)) {
        savedCount = syncData.savedRecipes.length;
      }
      if (Array.isArray(syncData.customRecipes)) {
        customCount = syncData.customRecipes.length;
      }
      if (syncData.mealPlan && typeof syncData.mealPlan === "object") {
        planCount = Object.keys(syncData.mealPlan).length;
      }
    }

    if (scanHistoryData) {
      const total =
        scanHistoryData.total ??
        (Array.isArray(scanHistoryData.history) ? scanHistoryData.history.length : 0);
      scanCount = total;
    }

    return {
      recipesGenerated: customCount,
      itemsScanned: scanCount,
      mealPlansCreated: planCount,
      savedRecipes: savedCount,
    };
  }, [syncData, scanHistoryData]);

  const cards = [
    {
      id: "recipes",
      title: "Recipes Created",
      value: stats.recipesGenerated,
      change: stats.recipesGenerated > 0 ? `${stats.recipesGenerated} in cookbook` : "Ready to create",
      icon: ChefHat,
      iconBg: "bg-[#FF922E]/20 text-[#FF922E]",
      barColor: "bg-[#FF922E]",
      bars: stats.recipesGenerated > 0 ? [30, 50, 75, 100] : [15, 15, 15, 15],
    },
    {
      id: "scanned",
      title: "Food Items Scanned",
      value: stats.itemsScanned,
      change: stats.itemsScanned > 0 ? `${stats.itemsScanned} in history` : "Ready to scan",
      icon: ScanLine,
      iconBg: "bg-[#32D583]/20 text-[#32D583]",
      barColor: "bg-[#32D583]",
      bars: stats.itemsScanned > 0 ? [25, 45, 80, 100] : [15, 15, 15, 15],
    },
    {
      id: "plans",
      title: "Meal Plans Created",
      value: stats.mealPlansCreated,
      change: stats.mealPlansCreated > 0 ? `${stats.mealPlansCreated} active days` : "No plans set",
      icon: Calendar,
      iconBg: "bg-[#FF5A52]/20 text-[#FF5A52]",
      barColor: "bg-[#FF5A52]",
      bars: stats.mealPlansCreated > 0 ? [40, 60, 50, 90] : [15, 15, 15, 15],
    },
    {
      id: "saved",
      title: "Saved Recipes",
      value: stats.savedRecipes,
      change: stats.savedRecipes > 0 ? `${stats.savedRecipes} in favorites` : "Ready to save",
      icon: Heart,
      iconBg: "bg-[#A855F7]/20 text-[#A855F7]",
      barColor: "bg-[#A855F7]",
      bars: stats.savedRecipes > 0 ? [35, 55, 70, 95] : [15, 15, 15, 15],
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
                    <Skeleton width={38} height={24} borderRadius={6} className="my-0.5" />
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
