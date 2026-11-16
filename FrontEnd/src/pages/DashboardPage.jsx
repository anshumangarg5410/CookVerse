import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import DashboardLayout from "../components/dashboard/DashboardLayout";
import DateNavigator from "../components/foodTracker/DateNavigator";
import CalorieOverviewCard from "../components/foodTracker/CalorieOverviewCard";
import DailyFoodDiary from "../components/foodTracker/DailyFoodDiary";
import AddFoodModal from "../components/foodTracker/AddFoodModal";
import QuickActions from "../components/dashboard/QuickActions";
import RecentRecipes from "../components/dashboard/RecentRecipes";
import RecentScans from "../components/dashboard/RecentScans";
import foodLogService from "../services/foodLogService";

export default function DashboardPage() {
  const [selectedDate, setSelectedDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [foodLogData, setFoodLogData] = useState(null);
  const [loadingLog, setLoadingLog] = useState(true);

  // Add Food Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [activeMealType, setActiveMealType] = useState("breakfast");

  /**
   * Load daily food log for the selected calendar date
   */
  const loadDailyLog = useCallback(async (date) => {
    setLoadingLog(true);
    try {
      const res = await foodLogService.getDailyLog(date);
      if (res?.success && res.data) {
        setFoodLogData(res.data);
      }
    } catch (err) {
      console.warn("Failed to load daily log:", err);
    } finally {
      setLoadingLog(false);
    }
  }, []);

  useEffect(() => {
    loadDailyLog(selectedDate);
  }, [selectedDate, loadDailyLog]);

  const handleOpenAddModal = (mealType = "breakfast") => {
    setActiveMealType(mealType);
    setIsAddModalOpen(true);
  };

  const handleFoodLogged = async (itemData) => {
    try {
      const res = await foodLogService.addItem(selectedDate, itemData);
      if (res?.success && res.data) {
        setFoodLogData(res.data);
      } else {
        await loadDailyLog(selectedDate);
      }
    } catch (err) {
      toast.error("Failed to add food to diary.");
    }
  };

  const handleDeleteItem = async (itemId) => {
    try {
      const res = await foodLogService.deleteItem(selectedDate, itemId);
      if (res?.success && res.data) {
        setFoodLogData(res.data);
        toast.success("Food item removed.");
      }
    } catch (err) {
      toast.error("Failed to delete food item.");
    }
  };

  const summary = foodLogData?.summary || {
    totalCalories: 0,
    totalProtein: 0,
    totalCarbs: 0,
    totalFat: 0,
    meals: {},
  };
  const targets = foodLogData?.targets || {
    dailyCalories: 2000,
    proteinGrams: 120,
    carbsGrams: 220,
    fatGrams: 65,
  };
  const remainingCalories = foodLogData?.remainingCalories ?? 2000;
  const calorieProgressPercent = foodLogData?.calorieProgressPercent ?? 0;
  const entries = foodLogData?.entries || [];

  return (
    <DashboardLayout>
      {({ searchInputRef }) => (
        <>
          {/* ── 1. Date Navigator ── */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <DateNavigator
              selectedDate={selectedDate}
              onDateChange={setSelectedDate}
            />
          </motion.div>

          {/* ── 2. Primary Calorie & Macronutrient Overview Gauge ── */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <CalorieOverviewCard
              summary={summary}
              targets={targets}
              remainingCalories={remainingCalories}
              calorieProgressPercent={calorieProgressPercent}
            />
          </motion.div>

          {/* ── 3. 4-Tier Daily Food Diary (Breakfast, Lunch, Snacks, Dinner) ── */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <DailyFoodDiary
              entries={entries}
              mealSummaries={summary.meals || {}}
              onOpenAddModal={handleOpenAddModal}
              onDeleteItem={handleDeleteItem}
            />
          </motion.div>

          {/* ── 4. Quick Actions Feature Cards ── */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <QuickActions />
          </motion.div>

          {/* ── 5. Recently Generated Recipes & Recent Scans ── */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pb-6"
          >
            <div className="lg:col-span-8 w-full">
              <RecentRecipes />
            </div>
            <div className="lg:col-span-4 w-full">
              <RecentScans />
            </div>
          </motion.div>

          {/* ── 6. Centralized Add Food Modal ── */}
          <AddFoodModal
            isOpen={isAddModalOpen}
            initialMealType={activeMealType}
            selectedDate={selectedDate}
            onClose={() => setIsAddModalOpen(false)}
            onFoodLogged={handleFoodLogged}
          />
        </>
      )}
    </DashboardLayout>
  );
}
