import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import DashboardLayout from "../components/dashboard/DashboardLayout";
import { fetchSyncData, syncMealPlan } from "../services/syncService";

// Meal Planner Sub-components
import MealPlannerHero from "../components/mealPlanner/MealPlannerHero";
import PlanSettingsPanel from "../components/mealPlanner/PlanSettingsPanel";
import PlannerTabs from "../components/mealPlanner/PlannerTabs";
import WeeklyCalendar from "../components/mealPlanner/WeeklyCalendar";
import DailyNutritionOverview from "../components/mealPlanner/DailyNutritionOverview";
import PlansLibraryTab from "../components/mealPlanner/PlansLibraryTab";
import SavedPlansTab from "../components/mealPlanner/SavedPlansTab";
import EmailHistoryTab from "../components/mealPlanner/EmailHistoryTab";
import MealQuickActions from "../components/mealPlanner/MealQuickActions";

// Interactive Modals
import AddMealFoodModal from "../components/mealPlanner/AddMealFoodModal";
import HowItWorksModal from "../components/mealPlanner/HowItWorksModal";
import GrocerySyncModal from "../components/mealPlanner/GrocerySyncModal";
import SmartRemindersModal from "../components/mealPlanner/SmartRemindersModal";
import ExportPlanModal from "../components/mealPlanner/ExportPlanModal";
import CustomizeTargetsModal from "../components/mealPlanner/CustomizeTargetsModal";

// Data Models
import {
  INITIAL_WEEKLY_DAYS,
  INITIAL_WEEKLY_PLAN,
  DEFAULT_EMAIL_SETTINGS,
  SAVED_PLANS_MOCK,
  EMAIL_HISTORY_MOCK,
} from "../components/mealPlanner/defaultMealPlanData";

const STORAGE_KEY = "cookverse_meal_plan_state_v2";

export default function MealPlannerPage() {
  const { isDark } = useTheme();
  const { user } = useAuth();

  // Active Tab: "my-plan" | "plans-library" | "saved-plans" | "email-history"
  const [activeTab, setActiveTab] = useState("my-plan");

  // Calendar & Day Selection (default "wed" matching reference design)
  const [selectedDayId, setSelectedDayId] = useState("wed");
  const [weekOffset, setWeekOffset] = useState(0);

  // Meal Plan State
  const [weeklyPlan, setWeeklyPlan] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.weeklyPlan) return parsed.weeklyPlan;
      }
    } catch {}
    return INITIAL_WEEKLY_PLAN;
  });

  // Email Settings State
  const [emailSettings, setEmailSettings] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.emailSettings) return parsed.emailSettings;
      }
    } catch {}
    return {
      ...DEFAULT_EMAIL_SETTINGS,
      sendToEmail: user?.email || DEFAULT_EMAIL_SETTINGS.sendToEmail,
    };
  });

  // Saved Plans & Email History
  const [savedPlans, setSavedPlans] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.savedPlans) return parsed.savedPlans;
      }
    } catch {}
    return SAVED_PLANS_MOCK;
  });

  const [emailHistory, setEmailHistory] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.emailHistory) return parsed.emailHistory;
      }
    } catch {}
    return EMAIL_HISTORY_MOCK;
  });

  const hasHydratedRemoteRef = useRef(false);
  const skipNextRemoteSyncRef = useRef(false);

  // Hydrate weeklyPlan from backend /api/user/sync when authenticated
  useEffect(() => {
    if (!user) return;
    let isMounted = true;
    fetchSyncData()
      .then((res) => {
        if (!isMounted) return;
        const remotePlan = res?.data?.mealPlan;
        if (remotePlan && typeof remotePlan === "object" && Object.keys(remotePlan).length > 0) {
          skipNextRemoteSyncRef.current = true;
          setWeeklyPlan((prev) => ({ ...prev, ...remotePlan }));
        }
        hasHydratedRemoteRef.current = true;
      })
      .catch(() => {
        hasHydratedRemoteRef.current = true;
      });
    return () => {
      isMounted = false;
    };
  }, [user]);

  // Save changes to localStorage and sync to backend
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          weeklyPlan,
          emailSettings,
          savedPlans,
          emailHistory,
        })
      );
    } catch (err) {
      console.warn("Failed to persist meal planner state:", err);
    }

    if (!user || !hasHydratedRemoteRef.current) return;
    if (skipNextRemoteSyncRef.current) {
      skipNextRemoteSyncRef.current = false;
      return;
    }

    const timer = setTimeout(() => {
      syncMealPlan(weeklyPlan).catch((err) => {
        console.warn("Failed to sync meal plan to backend:", err);
      });
    }, 600);

    return () => clearTimeout(timer);
  }, [weeklyPlan, emailSettings, savedPlans, emailHistory, user]);

  // Modal Controls
  const [isAddFoodModalOpen, setIsAddFoodModalOpen] = useState(false);
  const [targetMealSlotForAdd, setTargetMealSlotForAdd] = useState("breakfast");
  const [isHowItWorksOpen, setIsHowItWorksOpen] = useState(false);
  const [isGrocerySyncOpen, setIsGrocerySyncOpen] = useState(false);
  const [isRemindersOpen, setIsRemindersOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);

  // Active Day Data
  const currentDayData = weeklyPlan[selectedDayId] || INITIAL_WEEKLY_PLAN.wed;
  const currentDayMeta =
    INITIAL_WEEKLY_DAYS.find((d) => d.id === selectedDayId) || INITIAL_WEEKLY_DAYS[2];

  // Week range label
  const weekRangeLabel =
    weekOffset === 0
      ? "Nov 17 – Nov 23, 2026"
      : weekOffset > 0
      ? `Nov ${17 + weekOffset * 7} – Nov ${23 + weekOffset * 7}, 2026`
      : `Nov ${17 + weekOffset * 7} – Nov ${23 + weekOffset * 7}, 2026`;

  // Handlers for Meal Management
  const handleOpenAddFood = (mealSlot) => {
    setTargetMealSlotForAdd(mealSlot);
    setIsAddFoodModalOpen(true);
  };

  const handleAddFoodItem = (mealSlot, newItem) => {
    setWeeklyPlan((prev) => {
      const day = prev[selectedDayId] || { meals: {} };
      const currentList = day.meals?.[mealSlot] || [];
      return {
        ...prev,
        [selectedDayId]: {
          ...day,
          meals: {
            ...day.meals,
            [mealSlot]: [...currentList, newItem],
          },
        },
      };
    });
  };

  const handleRemoveFoodItem = (mealSlot, itemId) => {
    setWeeklyPlan((prev) => {
      const day = prev[selectedDayId];
      if (!day || !day.meals) return prev;
      const filtered = (day.meals[mealSlot] || []).filter((i) => i.id !== itemId);
      return {
        ...prev,
        [selectedDayId]: {
          ...day,
          meals: {
            ...day.meals,
            [mealSlot]: filtered,
          },
        },
      };
    });
    toast.info("Food item removed from plan.");
  };

  const handleViewRecipe = (item) => {
    toast.info(`Viewing details for "${item.name}"`, {
      description: `Nutritional breakdown: ${item.calories} kcal, P: ${item.protein}g, C: ${item.carbs}g, F: ${item.fat}g`,
      duration: 3500,
    });
  };

  // Create New Plan (Reset or Re-randomize plan)
  const handleCreateNewPlan = () => {
    setWeeklyPlan(INITIAL_WEEKLY_PLAN);
    setActiveTab("my-plan");
    setSelectedDayId("wed");
    toast.success("New personalized meal plan created! 🌟", {
      description: "Feel free to customize individual meals or apply a curated template.",
      duration: 3500,
    });
  };

  // Apply Template from Library
  const handleApplyTemplate = (template) => {
    setWeeklyPlan(INITIAL_WEEKLY_PLAN);
    setActiveTab("my-plan");
  };

  // Load Saved Plan
  const handleLoadSavedPlan = (plan) => {
    setWeeklyPlan(INITIAL_WEEKLY_PLAN);
    setActiveTab("my-plan");
  };

  const handleDeleteSavedPlan = (id) => {
    setSavedPlans((prev) => prev.filter((p) => p.id !== id));
  };

  // Save Settings from Settings Panel
  const handleSaveSettings = (newSettings) => {
    setEmailSettings(newSettings);
  };

  // Customize Targets Handler
  const handleSaveTargets = ({ targetCalories, targetProtein, targetCarbs, targetFat, applyToAllDays }) => {
    setWeeklyPlan((prev) => {
      const updated = { ...prev };
      if (applyToAllDays) {
        INITIAL_WEEKLY_DAYS.forEach((d) => {
          if (updated[d.id]) {
            updated[d.id] = {
              ...updated[d.id],
              targetCalories,
              targetProtein,
              targetCarbs,
              targetFat,
            };
          }
        });
      } else {
        if (updated[selectedDayId]) {
          updated[selectedDayId] = {
            ...updated[selectedDayId],
            targetCalories,
            targetProtein,
            targetCarbs,
            targetFat,
          };
        }
      }
      return updated;
    });
  };

  return (
    <DashboardLayout>
      <div className="relative w-full max-w-[1640px] mx-auto py-2 sm:py-4 space-y-6 sm:space-y-7">
        {/* ── Main Two-Column Layout ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-start">
          {/* ═══════════════════════════════════════════════════════
              LEFT / CENTRAL COLUMN: Hero, Tabs, Plan, Quick Actions (8 Cols)
             ═══════════════════════════════════════════════════════ */}
          <div className="lg:col-span-8 xl:col-span-8 flex flex-col space-y-6 sm:space-y-7 min-w-0">
            {/* ── 1. Hero Section ── */}
            <MealPlannerHero
              onCreateNewPlan={handleCreateNewPlan}
              onHowItWorks={() => setIsHowItWorksOpen(true)}
            />

            {/* ── 2. Navigation Tabs (My Plan, Plans Library, Saved Plans, Email History) ── */}
            <PlannerTabs activeTab={activeTab} onSelectTab={setActiveTab} />

            {/* ── 3. Tab Contents ── */}
            <AnimatePresence mode="wait">
              {activeTab === "my-plan" && (
                <motion.div
                  key="my-plan"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-6"
                >
                  {/* Weekly Calendar Card */}
                  <div
                    className={`rounded-3xl border p-5 sm:p-6 transition-all duration-300 shadow-xl ${
                      isDark
                        ? "bg-[#18130E] border-white/10 shadow-black/30"
                        : "bg-white border-[#EFE6D9] shadow-orange-950/5"
                    }`}
                  >
                    <WeeklyCalendar
                      days={INITIAL_WEEKLY_DAYS}
                      selectedDayId={selectedDayId}
                      onSelectDay={setSelectedDayId}
                      weekRangeLabel={weekRangeLabel}
                      onPrevWeek={() => setWeekOffset((prev) => prev - 1)}
                      onNextWeek={() => setWeekOffset((prev) => prev + 1)}
                      onCustomize={() => setIsCustomizeOpen(true)}
                    />
                  </div>

                  {/* Daily Nutrition & 4 Meal Slots Card */}
                  <DailyNutritionOverview
                    dayData={currentDayData}
                    dayTitle={currentDayMeta.fullDate}
                    onOpenAddFood={handleOpenAddFood}
                    onRemoveFood={handleRemoveFoodItem}
                    onViewRecipe={handleViewRecipe}
                  />

                  {/* Quick Actions (Auto Grocery Sync, Smart Reminders, Export Plan) */}
                  <MealQuickActions
                    onGrocerySync={() => setIsGrocerySyncOpen(true)}
                    onSmartReminders={() => setIsRemindersOpen(true)}
                    onExportPlan={() => setIsExportOpen(true)}
                  />
                </motion.div>
              )}

              {activeTab === "plans-library" && (
                <motion.div
                  key="plans-library"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                >
                  <PlansLibraryTab onApplyTemplate={handleApplyTemplate} />
                </motion.div>
              )}

              {activeTab === "saved-plans" && (
                <motion.div
                  key="saved-plans"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                >
                  <SavedPlansTab
                    savedPlans={savedPlans}
                    onLoadSavedPlan={handleLoadSavedPlan}
                    onDeleteSavedPlan={handleDeleteSavedPlan}
                  />
                </motion.div>
              )}

              {activeTab === "email-history" && (
                <motion.div
                  key="email-history"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                >
                  <EmailHistoryTab emailHistory={emailHistory} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ═══════════════════════════════════════════════════════
              RIGHT COLUMN: Dedicated Plan Settings Panel (4 Cols)
             ═══════════════════════════════════════════════════════ */}
          <div className="lg:col-span-4 xl:col-span-4 lg:sticky lg:top-6">
            <PlanSettingsPanel
              settings={emailSettings}
              onSaveSettings={handleSaveSettings}
            />
          </div>
        </div>

        {/* ── Interactive Modals ── */}
        <AddMealFoodModal
          isOpen={isAddFoodModalOpen}
          onClose={() => setIsAddFoodModalOpen(false)}
          targetMealType={targetMealSlotForAdd}
          onAddFood={handleAddFoodItem}
        />

        <HowItWorksModal
          isOpen={isHowItWorksOpen}
          onClose={() => setIsHowItWorksOpen(false)}
        />

        <GrocerySyncModal
          isOpen={isGrocerySyncOpen}
          onClose={() => setIsGrocerySyncOpen(false)}
        />

        <SmartRemindersModal
          isOpen={isRemindersOpen}
          onClose={() => setIsRemindersOpen(false)}
        />

        <ExportPlanModal
          isOpen={isExportOpen}
          onClose={() => setIsExportOpen(false)}
          dayData={currentDayData}
          weekLabel={weekRangeLabel}
        />

        <CustomizeTargetsModal
          isOpen={isCustomizeOpen}
          onClose={() => setIsCustomizeOpen(false)}
          initialTargets={{
            targetCalories: currentDayData.targetCalories,
            targetProtein: currentDayData.targetProtein,
            targetCarbs: currentDayData.targetCarbs,
            targetFat: currentDayData.targetFat,
          }}
          onSaveTargets={handleSaveTargets}
        />
      </div>
    </DashboardLayout>
  );
}
