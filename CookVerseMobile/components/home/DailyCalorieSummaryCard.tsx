import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import {
  Flame,
  Plus,
  Utensils,
  ChevronRight,
  Sparkles,
  TrendingUp,
} from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import { foodLogService, DailyFoodLog } from "../../services/foodLogService";
import AddFoodModalMobile from "./AddFoodModalMobile";

export default function DailyCalorieSummaryCard() {
  const { colors, isDark } = useTheme();
  const [log, setLog] = useState<DailyFoodLog | null>(null);
  const [loading, setLoading] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedMealSlot, setSelectedMealSlot] = useState<"breakfast" | "lunch" | "snacks" | "dinner">("breakfast");

  const today = new Date().toISOString().slice(0, 10);

  const fetchLog = useCallback(async () => {
    try {
      const res = await foodLogService.getDailyLog(today);
      if (res?.data) {
        setLog(res.data);
      }
    } catch (err) {
      console.warn("Failed to fetch daily food log:", err);
    }
  }, [today]);

  useEffect(() => {
    fetchLog();
  }, [fetchLog]);

  const summary = log?.summary || {
    calorieGoal: 2000,
    totalCalories: 0,
    remainingCalories: 2000,
    totalProtein: 0,
    totalCarbs: 0,
    totalFat: 0,
  };

  const calProgress = Math.min(100, Math.round((summary.totalCalories / (summary.calorieGoal || 2000)) * 100));

  const openAddFood = (slot: "breakfast" | "lunch" | "snacks" | "dinner") => {
    setSelectedMealSlot(slot);
    setIsAddModalOpen(true);
  };

  const breakfastCount = log?.meals?.breakfast?.length || 0;
  const lunchCount = log?.meals?.lunch?.length || 0;
  const snacksCount = log?.meals?.snacks?.length || 0;
  const dinnerCount = log?.meals?.dinner?.length || 0;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isDark ? "#1B1714" : "#FFFFFF",
          borderColor: isDark ? "rgba(255, 255, 255, 0.08)" : "#EFE6D9",
        },
      ]}
    >
      {/* Header */}
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <View style={[styles.flameIconWrap, { backgroundColor: colors.primary }]}>
            <Flame size={16} color="#FFFFFF" />
          </View>
          <View>
            <Text style={[styles.title, { color: colors.textPrimary }]}>
              Daily Calorie & Food Diary
            </Text>
            <Text style={[styles.dateSubtitle, { color: colors.textSecondary }]}>
              {new Date().toLocaleDateString(undefined, {
                weekday: "short",
                month: "short",
                day: "numeric",
              })}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => openAddFood("breakfast")}
          style={[styles.addFoodPill, { backgroundColor: colors.primary }]}
        >
          <Plus size={14} color="#FFFFFF" strokeWidth={2.5} />
          <Text style={styles.addFoodPillText}>Add Food</Text>
        </TouchableOpacity>
      </View>

      {/* Calorie Stats Card */}
      <View
        style={[
          styles.calorieStatsBox,
          {
            backgroundColor: isDark ? "#231F1C" : "#F8F4EE",
            borderColor: isDark ? "rgba(255, 255, 255, 0.06)" : "#EAE0D2",
          },
        ]}
      >
        <View style={styles.mainCalorieWrap}>
          <View style={styles.circleOuter}>
            <Text style={[styles.calorieBigNum, { color: colors.primary }]}>
              {summary.totalCalories}
            </Text>
            <Text style={[styles.calorieBudgetLabel, { color: colors.textSecondary }]}>
              / {summary.calorieGoal} kcal
            </Text>
          </View>

          <View style={styles.remainingWrap}>
            <Text style={[styles.remainingNum, { color: colors.textPrimary }]}>
              {summary.remainingCalories}
            </Text>
            <Text style={[styles.remainingLabel, { color: colors.textSecondary }]}>
              kcal remaining
            </Text>
            {/* Progress Bar */}
            <View
              style={[
                styles.progressBarBg,
                { backgroundColor: isDark ? "rgba(255, 255, 255, 0.08)" : "#E2D7C7" },
              ]}
            >
              <View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${calProgress}%`,
                    backgroundColor: colors.primary,
                  },
                ]}
              />
            </View>
          </View>
        </View>

        {/* 3 Macros Row */}
        <View style={styles.macrosRow}>
          <View style={styles.macroItem}>
            <Text style={[styles.macroName, { color: "#10B981" }]}>Protein</Text>
            <Text style={[styles.macroValue, { color: colors.textPrimary }]}>
              {summary.totalProtein}g
            </Text>
          </View>

          <View style={styles.macroDivider} />

          <View style={styles.macroItem}>
            <Text style={[styles.macroName, { color: "#F59E0B" }]}>Carbs</Text>
            <Text style={[styles.macroValue, { color: colors.textPrimary }]}>
              {summary.totalCarbs}g
            </Text>
          </View>

          <View style={styles.macroDivider} />

          <View style={styles.macroItem}>
            <Text style={[styles.macroName, { color: "#EC4899" }]}>Fat</Text>
            <Text style={[styles.macroValue, { color: colors.textPrimary }]}>
              {summary.totalFat}g
            </Text>
          </View>
        </View>
      </View>

      {/* 4 Meal Slots Quick Log Row */}
      <View style={styles.mealSlotsRow}>
        {(
          [
            { id: "breakfast", label: "Breakfast", count: breakfastCount },
            { id: "lunch", label: "Lunch", count: lunchCount },
            { id: "snacks", label: "Snacks", count: snacksCount },
            { id: "dinner", label: "Dinner", count: dinnerCount },
          ] as const
        ).map((m) => (
          <TouchableOpacity
            key={m.id}
            activeOpacity={0.78}
            onPress={() => openAddFood(m.id)}
            style={[
              styles.mealSlotBtn,
              {
                backgroundColor: isDark ? "#231F1C" : "#F4ECE1",
                borderColor: isDark ? "rgba(255, 255, 255, 0.06)" : "#E5DACB",
              },
            ]}
          >
            <Text style={[styles.mealSlotLabel, { color: colors.textPrimary }]}>
              {m.label}
            </Text>
            <View style={styles.mealSlotCountWrap}>
              <Text
                style={[
                  styles.mealSlotCount,
                  { color: m.count > 0 ? colors.primary : colors.textSecondary },
                ]}
              >
                {m.count > 0 ? `${m.count} logged` : "+ Add"}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Add Food Modal with AI Estimate */}
      <AddFoodModalMobile
        visible={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          fetchLog();
        }}
        initialMealType={selectedMealSlot}
        onFoodAdded={() => {
          fetchLog();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 20,
    marginTop: 14,
    marginBottom: 10,
    padding: 16,
    borderRadius: 22,
    borderWidth: 1,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  flameIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 15,
    fontWeight: "700",
  },
  dateSubtitle: {
    fontSize: 11.5,
    marginTop: 1,
  },
  addFoodPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  addFoodPillText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  calorieStatsBox: {
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
  mainCalorieWrap: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  circleOuter: {
    justifyContent: "center",
  },
  calorieBigNum: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  calorieBudgetLabel: {
    fontSize: 11.5,
    fontWeight: "600",
  },
  remainingWrap: {
    flex: 1,
    alignItems: "flex-end",
    marginLeft: 20,
  },
  remainingNum: {
    fontSize: 18,
    fontWeight: "800",
  },
  remainingLabel: {
    fontSize: 11.5,
    marginBottom: 6,
  },
  progressBarBg: {
    width: "100%",
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 3,
  },
  macrosRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.06)",
  },
  macroItem: {
    alignItems: "center",
  },
  macroName: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  macroValue: {
    fontSize: 13,
    fontWeight: "700",
    marginTop: 2,
  },
  macroDivider: {
    width: 1,
    height: 20,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
  mealSlotsRow: {
    flexDirection: "row",
    gap: 8,
  },
  mealSlotBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  mealSlotLabel: {
    fontSize: 11.5,
    fontWeight: "600",
  },
  mealSlotCountWrap: {
    marginTop: 2,
  },
  mealSlotCount: {
    fontSize: 10.5,
    fontWeight: "600",
  },
});
