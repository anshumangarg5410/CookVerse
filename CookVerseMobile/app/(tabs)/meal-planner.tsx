import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  CalendarDays,
  Clock,
  Flame,
  Plus,
  ChevronRight,
  Sun,
  Sunset,
  Moon,
  Sparkles,
} from "lucide-react-native";
import { useRouter } from "expo-router";

import { AppHeader } from "../../components/AppHeader";
import { useTheme } from "../../context/ThemeContext";
import { recipeService } from "../../services/recipeService";
import { syncService } from "../../services/syncService";
import { DayPlan, MealSlotItem } from "../../types";
import { Layout } from "../../constants/Layout";

export default function MealPlannerScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const [weeklyPlan, setWeeklyPlan] = useState<DayPlan[]>([]);
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);

  useEffect(() => {
    loadMealPlan();
  }, []);

  const loadMealPlan = async () => {
    const plan = await recipeService.getWeeklyMealPlan();
    try {
      const syncRes = await syncService.fetchSyncData();
      if (syncRes.success && syncRes.data?.mealPlan) {
        const serverPlan = syncRes.data.mealPlan;
        const updated = plan.map((day) => {
          const customDay = serverPlan[day.dayName];
          if (!customDay) return day;
          return {
            ...day,
            meals: {
              breakfast: {
                ...day.meals.breakfast,
                recipeTitle: customDay.breakfast || day.meals.breakfast.recipeTitle,
              },
              lunch: {
                ...day.meals.lunch,
                recipeTitle: customDay.lunch || day.meals.lunch.recipeTitle,
              },
              dinner: {
                ...day.meals.dinner,
                recipeTitle: customDay.dinner || day.meals.dinner.recipeTitle,
              },
            },
          };
        });
        setWeeklyPlan(updated);
        return;
      }
    } catch {}
    setWeeklyPlan(plan);
  };

  const currentDay = weeklyPlan[selectedDayIndex] || weeklyPlan[0];

  const renderMealCard = (
    title: string,
    slotName: "Breakfast" | "Lunch" | "Dinner",
    mealItem?: MealSlotItem,
    icon?: React.ReactNode
  ) => {
    return (
      <View style={styles.mealSlotWrapper}>
        <View style={styles.slotHeaderRow}>
          <View style={styles.slotLabelGroup}>
            {icon}
            <Text style={[styles.slotLabel, { color: colors.textPrimary }]}>{slotName}</Text>
          </View>
          {mealItem ? (
            <Text style={[styles.slotCalories, { color: colors.textSecondary }]}>
              {mealItem.calories} kcal
            </Text>
          ) : null}
        </View>

        {mealItem ? (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() =>
              router.push({
                pathname: "/recipe/[id]",
                params: { id: mealItem.recipeId },
              } as any)
            }
            style={[
              styles.mealCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.cardBorder,
              },
            ]}
          >
            <Image source={{ uri: mealItem.imageUrl }} style={styles.mealImage} />
            <View style={styles.mealContent}>
              <Text style={[styles.mealTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                {mealItem.recipeTitle}
              </Text>
              <View style={styles.mealMetaRow}>
                <View style={styles.metaBadge}>
                  <Clock size={11} color={colors.primary} />
                  <Text style={[styles.metaBadgeText, { color: colors.textSecondary }]}>
                    {mealItem.cookTimeMinutes} min
                  </Text>
                </View>
                <View style={styles.metaBadge}>
                  <Flame size={11} color="#EF4444" />
                  <Text style={[styles.metaBadgeText, { color: colors.textSecondary }]}>
                    {mealItem.calories} kcal
                  </Text>
                </View>
              </View>
            </View>
            <ChevronRight size={16} color={colors.textMuted} style={styles.chevron} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            activeOpacity={0.7}
            style={[
              styles.emptySlotButton,
              {
                backgroundColor: colors.cardElevated,
                borderColor: colors.cardBorder,
              },
            ]}
            onPress={() => router.push("/recipes")}
          >
            <Plus size={16} color={colors.primary} />
            <Text style={[styles.emptySlotText, { color: colors.primary }]}>Plan a meal</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={["top"]}>
      <AppHeader title="Meal Planner" subtitle="Your balanced weekly diet plan" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Day of Week Selector Bar ── */}
        <View style={[styles.daySelectorWrapper, { backgroundColor: colors.background, borderBottomColor: colors.cardBorder }]}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.daySelectorScroll}
          >
            {weeklyPlan.map((day, index) => {
              const isSelected = selectedDayIndex === index;
              return (
                <TouchableOpacity
                  key={day.dayName}
                  activeOpacity={0.75}
                  onPress={() => setSelectedDayIndex(index)}
                  style={[
                    styles.dayChip,
                    {
                      backgroundColor: isSelected ? colors.primary : colors.card,
                      borderColor: isSelected ? colors.primary : colors.cardBorder,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.dayChipName,
                      { color: isSelected ? colors.textInverse : colors.textMuted },
                    ]}
                  >
                    {day.dayName}
                  </Text>
                  <Text
                    style={[
                      styles.dayChipDate,
                      { color: isSelected ? colors.textInverse : colors.textPrimary },
                    ]}
                  >
                    {day.dateFormatted.split(" ")[1]}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* ── Day Summary Card ── */}
        {currentDay ? (
          <View
            style={[
              styles.summaryCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.cardBorder,
              },
            ]}
          >
            <View style={styles.summaryTopRow}>
              <View>
                <Text style={[styles.summaryDayTitle, { color: colors.textPrimary }]}>
                  {currentDay.dayFull}
                </Text>
                <Text style={[styles.summaryDateText, { color: colors.textSecondary }]}>
                  {currentDay.dateFormatted}
                </Text>
              </View>

              <View style={[styles.caloriesBadge, { backgroundColor: colors.badgeBg }]}>
                <Flame size={14} color={colors.primary} />
                <Text style={[styles.caloriesNumber, { color: colors.primary }]}>
                  {currentDay.totalCalories}
                </Text>
                <Text style={[styles.caloriesUnit, { color: colors.primary }]}>kcal</Text>
              </View>
            </View>

            {/* AI Nutrition Insight Pill */}
            <View style={[styles.aiInsightRow, { backgroundColor: colors.cardElevated }]}>
              <Sparkles size={13} color={colors.primary} />
              <Text style={[styles.aiInsightText, { color: colors.textSecondary }]}>
                Diet Tip: High fiber and balanced protein distribution.
              </Text>
            </View>
          </View>
        ) : null}

        {/* ── Meals for the Selected Day ── */}
        <View style={styles.mealsContainer}>
          {currentDay ? (
            <>
              {renderMealCard(
                "Breakfast",
                "Breakfast",
                currentDay.meals.breakfast,
                <Sun size={15} color={colors.primary} />
              )}

              {renderMealCard(
                "Lunch",
                "Lunch",
                currentDay.meals.lunch,
                <Sunset size={15} color="#F59E0B" />
              )}

              {renderMealCard(
                "Dinner",
                "Dinner",
                currentDay.meals.dinner,
                <Moon size={15} color="#3B82F6" />
              )}
            </>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: Layout.spacing.xxl,
  },
  daySelectorWrapper: {
    borderBottomWidth: 1,
    paddingVertical: Layout.spacing.sm,
  },
  daySelectorScroll: {
    paddingHorizontal: Layout.spacing.base,
    gap: Layout.spacing.sm,
  },
  dayChip: {
    alignItems: "center",
    justifyContent: "center",
    width: 48,
    paddingVertical: Layout.spacing.sm,
    borderRadius: Layout.radius.lg,
    borderWidth: 1,
  },
  dayChipName: {
    fontSize: 11,
    fontWeight: "600",
  },
  dayChipDate: {
    fontSize: 14,
    fontWeight: "700",
    marginTop: 2,
  },
  summaryCard: {
    margin: Layout.spacing.base,
    padding: Layout.spacing.base,
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
  },
  summaryTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Layout.spacing.sm,
  },
  summaryDayTitle: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  summaryDateText: {
    fontSize: 12,
    marginTop: 2,
  },
  caloriesBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: Layout.spacing.sm,
    paddingVertical: 5,
    borderRadius: Layout.radius.md,
  },
  caloriesNumber: {
    fontSize: 14,
    fontWeight: "800",
  },
  caloriesUnit: {
    fontSize: 10,
    fontWeight: "700",
  },
  aiInsightRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: Layout.spacing.md,
    paddingVertical: Layout.spacing.sm,
    borderRadius: Layout.radius.lg,
  },
  aiInsightText: {
    fontSize: 12,
    fontWeight: "500",
    flex: 1,
  },
  mealsContainer: {
    paddingHorizontal: Layout.spacing.base,
  },
  mealSlotWrapper: {
    marginBottom: Layout.spacing.base,
  },
  slotHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Layout.spacing.xs,
  },
  slotLabelGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  slotLabel: {
    fontSize: 14,
    fontWeight: "700",
  },
  slotCalories: {
    fontSize: 12,
    fontWeight: "600",
  },
  mealCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
    overflow: "hidden",
    padding: Layout.spacing.sm,
  },
  mealImage: {
    width: 64,
    height: 64,
    borderRadius: Layout.radius.md,
    resizeMode: "cover",
  },
  mealContent: {
    flex: 1,
    paddingHorizontal: Layout.spacing.md,
    justifyContent: "center",
  },
  mealTitle: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 4,
  },
  mealMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Layout.spacing.md,
  },
  metaBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  metaBadgeText: {
    fontSize: 11,
    fontWeight: "600",
  },
  chevron: {
    marginRight: 4,
  },
  emptySlotButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: Layout.spacing.lg,
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
    borderStyle: "dashed",
  },
  emptySlotText: {
    fontSize: 13,
    fontWeight: "600",
  },
});
