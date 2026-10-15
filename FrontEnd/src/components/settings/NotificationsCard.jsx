import React, { useState, useEffect } from "react";
import {
  Bell,
  BookOpen,
  Calendar,
  BarChart3,
  Scan,
  Send,
  Edit2,
  Check,
  Loader2,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { updateUserPreferences } from "../../services/authService";

export default function NotificationsCard() {
  const { isDark } = useTheme();
  const { user, updateUser } = useAuth();

  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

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
    setErrorMessage("");

    try {
      const res = await updateUserPreferences({
        notifications: updated,
      });

      if (res.success) {
        updateUser(res.user || { notifications: updated });
        setSuccessMessage("Notification settings saved!");
        setTimeout(() => setSuccessMessage(""), 2500);
      } else {
        setErrorMessage(res.message || "Failed to update notification settings.");
      }
    } catch {
      setErrorMessage("Network error updating notification settings.");
    } finally {
      setLoading(false);
    }
  };

  const items = [
    {
      key: "recipeRecommendations",
      title: "Recipe Recommendations",
      desc: "New recipes based on your preferences",
      icon: BookOpen,
    },
    {
      key: "mealPlanReminders",
      title: "Meal Plan Reminders",
      desc: "Reminders for your planned meals",
      icon: Calendar,
    },
    {
      key: "nutritionInsights",
      title: "Nutrition Insights",
      desc: "Weekly nutrition summaries",
      icon: BarChart3,
    },
    {
      key: "productScanAlerts",
      title: "Product Scan Alerts",
      desc: "Alerts for unhealthy ingredients",
      icon: Scan,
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
      className={`w-full h-full rounded-3xl p-5 sm:p-7 border transition-all duration-300 shadow-sm flex flex-col justify-between ${
        isDark
          ? "bg-[#1B1917]/95 border-white/[0.08] text-[#F8EFE3]"
          : "bg-[#FFFCF6]/95 border-[#EFE6D9] text-[#2D2119]"
      }`}
    >
      {/* ── Header ── */}
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-black/[0.06] dark:border-white/[0.06]">
        <div className="flex items-center gap-3">
          <div
            className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${
              isDark ? "bg-[#FF9828]/15 text-[#FF9828]" : "bg-[#FCECDA] text-[#C96A20]"
            }`}
          >
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold">Notifications</h2>
            <p
              className={`text-xs ${
                isDark ? "text-[#A89E94]" : "text-[#7C6E65]"
              }`}
            >
              Choose what you want to be notified about.
            </p>
          </div>
        </div>

        {loading && <Loader2 className="w-4 h-4 animate-spin text-[#FF9828]" />}
      </div>

      {successMessage && (
        <div className="p-2 mb-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-medium">
          {successMessage}
        </div>
      )}
      {errorMessage && (
        <div className="p-2 mb-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-medium">
          {errorMessage}
        </div>
      )}

      {/* ── Toggles List ── */}
      <div className="space-y-3.5">
        {items.map((item) => {
          const Icon = item.icon;
          const isChecked = !!notifs[item.key];
          return (
            <div
              key={item.key}
              onClick={() => toggleNotification(item.key)}
              className={`flex items-center justify-between py-1.5 cursor-pointer select-none group`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                    isDark ? "bg-white/[0.06] text-white/70" : "bg-black/[0.04] text-[#7C6E65]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-bold tracking-tight">{item.title}</h3>
                  <p
                    className={`text-[11px] sm:text-xs ${
                      isDark ? "text-[#A89E94]" : "text-[#7C6E65]"
                    }`}
                  >
                    {item.desc}
                  </p>
                </div>
              </div>

              {/* Animated Switch Pill */}
              <div
                className={`w-11 h-6 rounded-full p-0.5 transition-colors duration-200 ease-in-out shrink-0 ${
                  isChecked
                    ? isDark
                      ? "bg-[#43C85A]"
                      : "bg-[#2F8A43]"
                    : isDark
                    ? "bg-[#332E2A]"
                    : "bg-[#D8CFC4]"
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform duration-200 ease-in-out ${
                    isChecked ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
