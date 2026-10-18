import React, { useState, useEffect } from "react";
import {
  Bell,
  Sparkles,
  Calendar,
  BarChart2,
  ScanLine,
  Send,
  Check,
  Loader2,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { updateUserPreferences } from "../../services/authService";

export default function NotificationsCard({ highlight = false }) {
  const { isDark } = useTheme();
  const { user, updateUser } = useAuth();

  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const [notifs, setNotifs] = useState({
    recipeRecommendations:
      user?.notifications?.recipeRecommendations !== undefined
        ? user.notifications.recipeRecommendations
        : true,
    mealPlanReminders:
      user?.notifications?.mealPlanReminders !== undefined
        ? user.notifications.mealPlanReminders
        : true,
    nutritionInsights:
      user?.notifications?.nutritionInsights !== undefined
        ? user.notifications.nutritionInsights
        : true,
    productScanAlerts:
      user?.notifications?.productScanAlerts !== undefined
        ? user.notifications.productScanAlerts
        : true,
    marketingUpdates:
      user?.notifications?.marketingUpdates !== undefined
        ? user.notifications.marketingUpdates
        : false,
  });

  useEffect(() => {
    if (user?.notifications) {
      setNotifs((prev) => ({ ...prev, ...user.notifications }));
    }
  }, [user]);

  const toggleNotification = async (key) => {
    const updated = { ...notifs, [key]: !notifs[key] };
    setNotifs(updated);
    setLoading(true);

    try {
      const res = await updateUserPreferences({
        notifications: updated,
      });

      if (res.success) {
        updateUser(res.user || { notifications: updated });
        setSuccessMessage("Preferences saved");
        setTimeout(() => setSuccessMessage(""), 2000);
      }
    } catch (err) {
      console.warn("Notification settings error:", err);
    } finally {
      setLoading(false);
    }
  };

  const items = [
    {
      key: "recipeRecommendations",
      title: "Recipe Recommendations",
      desc: "Get notified about new recipe ideas",
      icon: Sparkles,
    },
    {
      key: "mealPlanReminders",
      title: "Meal Plan Reminders",
      desc: "Reminders for your meal plans",
      icon: Calendar,
    },
    {
      key: "nutritionInsights",
      title: "Nutrition Insights",
      desc: "Weekly nutrition reports and tips",
      icon: BarChart2,
    },
    {
      key: "productScanAlerts",
      title: "Product Scan Alerts",
      desc: "Get alerts for scanned food items",
      icon: ScanLine,
    },
    {
      key: "marketingUpdates",
      title: "Marketing Updates",
      desc: "Tips, offers and new features",
      icon: Send,
    },
  ];

  return (
    <div
      id="notifications"
      className={`relative w-full rounded-[26px] p-6 sm:p-7 border transition-all duration-500 shadow-sm flex flex-col justify-between overflow-hidden ${
        highlight
          ? "ring-4 ring-[#FF922E] ring-offset-2 ring-offset-transparent shadow-xl shadow-orange-500/25 scale-[1.01]"
          : ""
      } ${
        isDark
          ? "bg-[#181512] border-white/[0.08] text-[#FFF8EF]"
          : "bg-white border-stone-200 text-stone-900 shadow-sm"
      }`}
    >
      <div>
        {/* ── Header with 3D Bell Sticker ── */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-black/[0.06] dark:border-white/[0.06] relative">
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border ${
                isDark
                  ? "bg-[#2E1815] text-[#FF5B49] border-[#FF5B49]/25"
                  : "bg-rose-50 text-rose-600 border-rose-200"
              }`}
            >
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold">Notifications</h2>
              <p
                className={`text-xs ${
                  isDark ? "text-stone-400" : "text-stone-500"
                }`}
              >
                Choose what you want to be notified about.
              </p>
            </div>
          </div>

          {/* Top-Right Decorative Golden Bell Illustration */}
          <div className="hidden sm:block absolute -top-1.5 right-0 pointer-events-none select-none">
            <img
              src="/assets/settings/golden_bell.png"
              alt="Golden Bell"
              className="w-14 h-14 object-contain drop-shadow-md"
              onError={(e) => {
                e.currentTarget.src = "/assets/settings/sticker_9.png";
              }}
            />
          </div>
        </div>

        {/* Status indicator */}
        {successMessage && (
          <div className="p-2 mb-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* ── 5 Notification Toggles ── */}
        <div className="space-y-3">
          {items.map((item) => {
            const Icon = item.icon;
            const isChecked = !!notifs[item.key];
            return (
              <div
                key={item.key}
                onClick={() => toggleNotification(item.key)}
                className="flex items-center justify-between py-1 cursor-pointer select-none group"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                      isDark
                        ? "bg-white/[0.04] text-stone-300 group-hover:text-white"
                        : "bg-stone-100 text-stone-600 group-hover:text-stone-900"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-bold tracking-tight">
                      {item.title}
                    </h3>
                    <p
                      className={`text-[11px] sm:text-xs ${
                        isDark ? "text-stone-400" : "text-stone-500"
                      }`}
                    >
                      {item.desc}
                    </p>
                  </div>
                </div>

                {/* Accessible Animated Toggle Switch */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={isChecked}
                  aria-label={`Toggle ${item.title}`}
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors duration-200 ease-in-out shrink-0 cursor-pointer ${
                    isChecked
                      ? "bg-[#32D583]"
                      : isDark
                      ? "bg-[#28221D]"
                      : "bg-stone-300"
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform duration-200 ease-in-out ${
                      isChecked ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
