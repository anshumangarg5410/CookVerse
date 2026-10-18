import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  Sparkles,
  Calendar,
  BarChart2,
  ScanLine,
  Send,
  Check,
  Loader2,
  X,
  ExternalLink,
  Sliders,
  BellOff,
  CheckCheck,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { updateUserPreferences } from "../../services/authService";
import { toast } from "sonner";

export default function NotificationSettingsModal({ isOpen, onClose }) {
  const { isDark } = useTheme();
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();

  const [savingKey, setSavingKey] = useState(null);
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

  if (!isOpen) return null;

  const toggleNotification = async (key) => {
    const updated = { ...notifs, [key]: !notifs[key] };
    setNotifs(updated);
    setSavingKey(key);

    try {
      const res = await updateUserPreferences({
        notifications: updated,
      });

      if (res.success) {
        updateUser(res.user || { notifications: updated });
        setSuccessMessage("Preference updated");
        setTimeout(() => setSuccessMessage(""), 1800);
      } else {
        toast.error(res.message || "Failed to update notification settings");
      }
    } catch (err) {
      console.warn("Notification setting update error:", err);
      toast.error("Network error updating preference");
    } finally {
      setSavingKey(null);
    }
  };

  const handleBulkToggle = async (enableAll) => {
    const updated = {
      recipeRecommendations: enableAll,
      mealPlanReminders: enableAll,
      nutritionInsights: enableAll,
      productScanAlerts: enableAll,
      marketingUpdates: enableAll,
    };
    setNotifs(updated);
    setSavingKey("all");

    try {
      const res = await updateUserPreferences({
        notifications: updated,
      });

      if (res.success) {
        updateUser(res.user || { notifications: updated });
        toast.success(enableAll ? "All notifications enabled" : "All notifications muted");
      }
    } catch (err) {
      toast.error("Failed to update preferences");
    } finally {
      setSavingKey(null);
    }
  };

  const handleGoToFullSettings = () => {
    onClose();
    navigate("/settings#notifications");
  };

  const items = [
    {
      key: "recipeRecommendations",
      title: "Recipe Recommendations",
      desc: "Get personalized AI recipe suggestions tailored to your taste and diet",
      icon: Sparkles,
      color: "text-amber-500 bg-amber-500/10",
    },
    {
      key: "mealPlanReminders",
      title: "Meal Plan Reminders",
      desc: "Daily alerts and prep reminders for your scheduled weekly meals",
      icon: Calendar,
      color: "text-emerald-500 bg-emerald-500/10",
    },
    {
      key: "nutritionInsights",
      title: "Nutrition & Macro Insights",
      desc: "Weekly nutritional summaries, calorie tracking and dietary milestones",
      icon: BarChart2,
      color: "text-blue-500 bg-blue-500/10",
    },
    {
      key: "productScanAlerts",
      title: "Product Scan & Expiry Alerts",
      desc: "Warnings for scanned pantry ingredients and food expiration dates",
      icon: ScanLine,
      color: "text-purple-500 bg-purple-500/10",
    },
    {
      key: "marketingUpdates",
      title: "Product Updates & Cooking Tips",
      desc: "CookVerse feature announcements, seasonal challenges and culinary guides",
      icon: Send,
      color: "text-rose-500 bg-rose-500/10",
    },
  ];

  const activeCount = Object.values(notifs).filter(Boolean).length;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          transition={{ duration: 0.2 }}
          className={`relative w-full max-w-lg rounded-3xl p-6 sm:p-7 shadow-2xl z-10 border max-h-[90vh] overflow-y-auto flex flex-col justify-between ${
            isDark
              ? "bg-[#181614] border-white/10 text-white"
              : "bg-white border-[#EFE6D9] text-[#2D2119]"
          }`}
        >
          {/* ── Header ── */}
          <div>
            <div className="flex items-start justify-between pb-4 mb-4 border-b border-black/[0.06] dark:border-white/[0.06]">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border ${
                    isDark
                      ? "bg-[#2E1815] text-[#FF5B49] border-[#FF5B49]/25"
                      : "bg-orange-50 text-[#FF922E] border-orange-200"
                  }`}
                >
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base sm:text-lg font-bold">Notification Settings</h3>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        isDark ? "bg-white/10 text-stone-300" : "bg-stone-100 text-stone-600"
                      }`}
                    >
                      {activeCount} active
                    </span>
                  </div>
                  <p
                    className={`text-xs mt-0.5 ${
                      isDark ? "text-stone-400" : "text-stone-500"
                    }`}
                  >
                    Control what notifications and alerts CookVerse sends you.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close settings"
                className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                  isDark ? "hover:bg-white/10 text-white/70" : "hover:bg-slate-100 text-slate-500"
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Bulk Actions & Save indicator */}
            <div className="flex items-center justify-between mb-4 text-xs">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleBulkToggle(true)}
                  disabled={savingKey !== null}
                  className="px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 font-semibold cursor-pointer transition-colors flex items-center gap-1"
                >
                  <CheckCheck className="w-3 h-3" />
                  <span>Enable all</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleBulkToggle(false)}
                  disabled={savingKey !== null}
                  className="px-2.5 py-1 rounded-lg bg-stone-500/10 hover:bg-stone-500/20 text-stone-400 hover:text-stone-200 font-semibold cursor-pointer transition-colors flex items-center gap-1"
                >
                  <BellOff className="w-3 h-3" />
                  <span>Mute all</span>
                </button>
              </div>

              {successMessage && (
                <motion.div
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-emerald-500 font-medium text-[11px] flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded-md"
                >
                  <Check className="w-3 h-3" />
                  <span>{successMessage}</span>
                </motion.div>
              )}
            </div>

            {/* ── Notification Items List ── */}
            <div className="space-y-2.5">
              {items.map((item) => {
                const Icon = item.icon;
                const isChecked = !!notifs[item.key];
                const isItemSaving = savingKey === item.key;

                return (
                  <div
                    key={item.key}
                    onClick={() => toggleNotification(item.key)}
                    className={`flex items-center justify-between p-3 rounded-2xl border transition-all cursor-pointer group ${
                      isChecked
                        ? isDark
                          ? "bg-white/[0.04] border-white/10 hover:border-white/20"
                          : "bg-stone-50/80 border-stone-200/90 hover:border-stone-300"
                        : isDark
                        ? "bg-black/20 border-white/5 opacity-60 hover:opacity-100"
                        : "bg-white border-stone-100 opacity-60 hover:opacity-100"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 pr-3">
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${item.color}`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs sm:text-sm font-bold tracking-tight truncate">
                          {item.title}
                        </h4>
                        <p
                          className={`text-[11px] leading-tight line-clamp-1 sm:line-clamp-2 mt-0.5 ${
                            isDark ? "text-stone-400" : "text-stone-500"
                          }`}
                        >
                          {item.desc}
                        </p>
                      </div>
                    </div>

                    {/* Animated Switch Toggle */}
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
                        className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform duration-200 ease-in-out flex items-center justify-center ${
                          isChecked ? "translate-x-5" : "translate-x-0"
                        }`}
                      >
                        {isItemSaving && (
                          <Loader2 className="w-3 h-3 text-emerald-600 animate-spin" />
                        )}
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── Modal Footer ── */}
          <div className="mt-6 pt-4 border-t border-black/[0.06] dark:border-white/[0.06] flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleGoToFullSettings}
              className="text-xs text-[#FF922E] hover:underline font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <span>Go to full Settings page</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-xl text-xs font-bold bg-[#FF922E] hover:bg-orange-600 text-white shadow-md cursor-pointer transition-all active:scale-95"
            >
              Done
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
