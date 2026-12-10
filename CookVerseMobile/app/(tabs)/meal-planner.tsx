import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Calendar,
  Plus,
  Trash2,
  Flame,
  Sparkles,
  ShoppingCart,
  X,
  LogIn,
  Coffee,
  Sun,
  Cookie,
  Moon,
} from "lucide-react-native";

import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { Layout } from "../../constants/Layout";
import { syncService } from "../../services/syncService";
import { foodLogService } from "../../services/foodLogService";

type MealSlotKey = "breakfast" | "lunch" | "snacks" | "dinner";

interface PlannedMealItem {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servingSize?: string;
}

interface DayPlan {
  isPlanned: boolean;
  targetCalories: number;
  targetProtein: number;
  targetCarbs: number;
  targetFat: number;
  meals: Record<MealSlotKey, PlannedMealItem[]>;
}

type WeeklyPlan = Record<string, DayPlan>;

const DAYS = [
  { id: "mon", label: "Mon", full: "Monday" },
  { id: "tue", label: "Tue", full: "Tuesday" },
  { id: "wed", label: "Wed", full: "Wednesday" },
  { id: "thu", label: "Thu", full: "Thursday" },
  { id: "fri", label: "Fri", full: "Friday" },
  { id: "sat", label: "Sat", full: "Saturday" },
  { id: "sun", label: "Sun", full: "Sunday" },
];

const MEAL_SLOTS: { key: MealSlotKey; label: string; icon: any }[] = [
  { key: "breakfast", label: "Breakfast", icon: Coffee },
  { key: "lunch", label: "Lunch", icon: Sun },
  { key: "snacks", label: "Snacks", icon: Cookie },
  { key: "dinner", label: "Dinner", icon: Moon },
];

function createEmptyDayPlan(): DayPlan {
  return {
    isPlanned: false,
    targetCalories: 2000,
    targetProtein: 130,
    targetCarbs: 220,
    targetFat: 65,
    meals: {
      breakfast: [],
      lunch: [],
      snacks: [],
      dinner: [],
    },
  };
}

function createInitialWeeklyPlan(): WeeklyPlan {
  const plan: WeeklyPlan = {};
  DAYS.forEach((d) => {
    plan[d.id] = createEmptyDayPlan();
  });
  return plan;
}

export default function MealPlannerScreen() {
  const { colors, isDark } = useTheme();
  const { isLoggedIn, openLogin } = useAuth();

  const [selectedDay, setSelectedDay] = useState<string>(() => {
    const jsDay = new Date().getDay(); // 0=Sun, 1=Mon...
    const map = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
    return map[jsDay] || "mon";
  });

  const [weeklyPlan, setWeeklyPlan] = useState<WeeklyPlan>(createInitialWeeklyPlan);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [syncingGrocery, setSyncingGrocery] = useState(false);

  // Add Meal Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [activeSlot, setActiveSlot] = useState<MealSlotKey>("breakfast");
  const [mealName, setMealName] = useState("");
  const [servingSize, setServingSize] = useState("1 serving");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");
  const [estimating, setEstimating] = useState(false);

  const loadMealPlan = useCallback(async (isRefresh = false) => {
    if (!isLoggedIn) {
      setLoading(false);
      setRefreshing(false);
      return;
    }
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const res = await syncService.fetchSyncData();
      if (res.success && res.data?.mealPlan && typeof res.data.mealPlan === "object") {
        setWeeklyPlan((prev) => {
          const merged = { ...prev };
          DAYS.forEach((d) => {
            const remoteDay = res.data.mealPlan[d.id];
            if (remoteDay && typeof remoteDay === "object") {
              merged[d.id] = {
                ...createEmptyDayPlan(),
                ...remoteDay,
                meals: {
                  breakfast: Array.isArray(remoteDay.meals?.breakfast) ? remoteDay.meals.breakfast : [],
                  lunch: Array.isArray(remoteDay.meals?.lunch) ? remoteDay.meals.lunch : [],
                  snacks: Array.isArray(remoteDay.meals?.snacks) ? remoteDay.meals.snacks : [],
                  dinner: Array.isArray(remoteDay.meals?.dinner) ? remoteDay.meals.dinner : [],
                },
              };
            }
          });
          return merged;
        });
      }
    } catch (err) {
      console.warn("[MealPlanner] Load failed:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isLoggedIn]);

  useEffect(() => {
    loadMealPlan();
  }, [loadMealPlan]);

  const persistPlan = async (nextPlan: WeeklyPlan) => {
    setWeeklyPlan(nextPlan);
    const res = await syncService.syncMealPlan(nextPlan);
    if (!res.success) {
      Alert.alert("Sync Error", res.message || "Failed to save meal plan.");
    }
  };

  const currentDayPlan = useMemo(
    () => weeklyPlan[selectedDay] || createEmptyDayPlan(),
    [weeklyPlan, selectedDay]
  );

  const totals = useMemo(() => {
    let cal = 0;
    let pro = 0;
    let carb = 0;
    let f = 0;
    MEAL_SLOTS.forEach(({ key }) => {
      (currentDayPlan.meals[key] || []).forEach((item) => {
        cal += Number(item.calories) || 0;
        pro += Number(item.protein) || 0;
        carb += Number(item.carbs) || 0;
        f += Number(item.fat) || 0;
      });
    });
    return {
      calories: Math.round(cal),
      protein: Math.round(pro),
      carbs: Math.round(carb),
      fat: Math.round(f),
    };
  }, [currentDayPlan]);

  const openAddModal = (slot: MealSlotKey) => {
    setActiveSlot(slot);
    setMealName("");
    setServingSize("1 serving");
    setCalories("");
    setProtein("");
    setCarbs("");
    setFat("");
    setModalVisible(true);
  };

  const handleAIEstimate = async () => {
    const trimmed = mealName.trim();
    if (!trimmed) {
      Alert.alert("Enter a meal", "Type a dish name first so AI can estimate its nutrition.");
      return;
    }
    setEstimating(true);
    try {
      const res = await foodLogService.estimateNutrition({
        foodName: trimmed,
        servingSize: servingSize.trim() || "1 serving",
      });
      const est = res?.data || res;
      if (est) {
        if (est.calories != null) setCalories(String(Math.round(Number(est.calories))));
        if (est.protein != null) setProtein(String(Math.round(Number(est.protein))));
        if (est.carbs != null) setCarbs(String(Math.round(Number(est.carbs))));
        if (est.fat != null) setFat(String(Math.round(Number(est.fat))));
      }
    } catch (err: any) {
      Alert.alert("AI Estimate Failed", err?.message || "Could not estimate nutrition.");
    } finally {
      setEstimating(false);
    }
  };

  const handleAddMeal = async () => {
    const trimmed = mealName.trim();
    if (!trimmed) return;

    const newItem: PlannedMealItem = {
      id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: trimmed,
      servingSize: servingSize.trim() || "1 serving",
      calories: Number(calories) || 0,
      protein: Number(protein) || 0,
      carbs: Number(carbs) || 0,
      fat: Number(fat) || 0,
    };

    const nextDay: DayPlan = {
      ...currentDayPlan,
      isPlanned: true,
      meals: {
        ...currentDayPlan.meals,
        [activeSlot]: [...(currentDayPlan.meals[activeSlot] || []), newItem],
      },
    };

    setModalVisible(false);
    await persistPlan({ ...weeklyPlan, [selectedDay]: nextDay });
  };

  const handleRemoveMeal = async (slot: MealSlotKey, id: string) => {
    const updatedSlot = (currentDayPlan.meals[slot] || []).filter((m) => m.id !== id);
    const nextMeals = { ...currentDayPlan.meals, [slot]: updatedSlot };
    const hasAny = MEAL_SLOTS.some((s) => (nextMeals[s.key] || []).length > 0);
    const nextDay: DayPlan = {
      ...currentDayPlan,
      isPlanned: hasAny,
      meals: nextMeals,
    };
    await persistPlan({ ...weeklyPlan, [selectedDay]: nextDay });
  };

  const handleSyncToShoppingList = async () => {
    const allMeals = MEAL_SLOTS.flatMap((s) => currentDayPlan.meals[s.key] || []);
    if (allMeals.length === 0) {
      Alert.alert("No Meals Planned", "Add meals to this day before syncing to your shopping list.");
      return;
    }
    setSyncingGrocery(true);
    try {
      for (const meal of allMeals) {
        await syncService.addShoppingItem(meal.name, "Meal Plan");
      }
      Alert.alert("Synced!", `Added ${allMeals.length} planned meal(s) to your Shopping List.`);
    } catch {
      Alert.alert("Error", "Could not sync meals to shopping list.");
    } finally {
      setSyncingGrocery(false);
    }
  };

  const calPct = Math.min(
    100,
    Math.round((totals.calories / (currentDayPlan.targetCalories || 2000)) * 100)
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={["top"]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.cardBorder }]}>
        <View style={styles.headerLeft}>
          <View style={[styles.iconBadge, { backgroundColor: colors.badgeBg }]}>
            <Calendar size={20} color={colors.primary} />
          </View>
          <View>
            <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Meal Planner</Text>
            <Text style={[styles.headerSub, { color: colors.textSecondary }]}>
              7-Day Schedule • Synced with Web
            </Text>
          </View>
        </View>
        {isLoggedIn && (
          <TouchableOpacity
            onPress={handleSyncToShoppingList}
            disabled={syncingGrocery}
            style={[styles.groceryBtn, { backgroundColor: colors.badgeBg }]}
          >
            {syncingGrocery ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <>
                <ShoppingCart size={15} color={colors.primary} />
                <Text style={[styles.groceryBtnText, { color: colors.primary }]}>Grocery</Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </View>

      {!isLoggedIn ? (
        <View style={styles.centerState}>
          <Calendar size={48} color={colors.primary} />
          <Text style={[styles.stateTitle, { color: colors.textPrimary }]}>
            Sign in to plan your week
          </Text>
          <Text style={[styles.stateDesc, { color: colors.textSecondary }]}>
            Your 7-day meal plan syncs automatically between the CookVerse website and mobile app.
          </Text>
          <TouchableOpacity
            onPress={openLogin}
            style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
          >
            <LogIn size={18} color="#FFFFFF" />
            <Text style={styles.primaryBtnText}>Sign In</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadMealPlan(true)}
              tintColor={colors.primary}
            />
          }
        >
          {/* 7-Day Selector */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.dayStrip}
          >
            {DAYS.map((d) => {
              const active = selectedDay === d.id;
              const dayData = weeklyPlan[d.id];
              const hasMeals =
                dayData &&
                MEAL_SLOTS.some((s) => (dayData.meals?.[s.key] || []).length > 0);
              return (
                <TouchableOpacity
                  key={d.id}
                  onPress={() => setSelectedDay(d.id)}
                  style={[
                    styles.dayPill,
                    {
                      backgroundColor: active ? colors.primary : colors.card,
                      borderColor: active ? colors.primary : colors.cardBorder,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.dayText,
                      { color: active ? "#FFFFFF" : colors.textPrimary },
                    ]}
                  >
                    {d.label}
                  </Text>
                  <View
                    style={[
                      styles.dayDot,
                      {
                        backgroundColor: hasMeals
                          ? active
                            ? "#FFFFFF"
                            : colors.accentGreen
                          : "transparent",
                      },
                    ]}
                  />
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Daily Nutrition Summary */}
          <View
            style={[
              styles.summaryCard,
              { backgroundColor: colors.card, borderColor: colors.cardBorder },
            ]}
          >
            <View style={styles.summaryTop}>
              <View style={styles.calRow}>
                <Flame size={18} color={colors.primary} />
                <Text style={[styles.calValue, { color: colors.textPrimary }]}>
                  {totals.calories}
                </Text>
                <Text style={[styles.calTarget, { color: colors.textSecondary }]}>
                  / {currentDayPlan.targetCalories || 2000} kcal
                </Text>
              </View>
              <Text style={[styles.calPct, { color: colors.primary }]}>{calPct}%</Text>
            </View>

            <View
              style={[
                styles.progressTrack,
                { backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)" },
              ]}
            >
              <View
                style={[
                  styles.progressFill,
                  { width: `${calPct}%`, backgroundColor: colors.primary },
                ]}
              />
            </View>

            <View style={styles.macroRow}>
              <View style={styles.macroItem}>
                <Text style={[styles.macroLabel, { color: colors.textMuted }]}>Protein</Text>
                <Text style={[styles.macroVal, { color: colors.accentGreen }]}>
                  {totals.protein}g
                </Text>
              </View>
              <View style={styles.macroItem}>
                <Text style={[styles.macroLabel, { color: colors.textMuted }]}>Carbs</Text>
                <Text style={[styles.macroVal, { color: colors.accentAmber }]}>
                  {totals.carbs}g
                </Text>
              </View>
              <View style={styles.macroItem}>
                <Text style={[styles.macroLabel, { color: colors.textMuted }]}>Fat</Text>
                <Text style={[styles.macroVal, { color: colors.accentBlue }]}>
                  {totals.fat}g
                </Text>
              </View>
            </View>
          </View>

          {loading ? (
            <View style={styles.loadingWrap}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : (
            MEAL_SLOTS.map(({ key, label, icon: SlotIcon }) => {
              const slotItems = currentDayPlan.meals[key] || [];
              const slotCalories = slotItems.reduce(
                (acc, it) => acc + (Number(it.calories) || 0),
                0
              );

              return (
                <View
                  key={key}
                  style={[
                    styles.slotCard,
                    { backgroundColor: colors.card, borderColor: colors.cardBorder },
                  ]}
                >
                  <View style={styles.slotHeader}>
                    <View style={styles.slotTitleRow}>
                      <SlotIcon size={17} color={colors.primary} />
                      <Text style={[styles.slotTitle, { color: colors.textPrimary }]}>
                        {label}
                      </Text>
                      {slotCalories > 0 && (
                        <Text style={[styles.slotCal, { color: colors.textSecondary }]}>
                          • {slotCalories} kcal
                        </Text>
                      )}
                    </View>
                    <TouchableOpacity
                      onPress={() => openAddModal(key)}
                      style={[styles.slotAddBtn, { backgroundColor: colors.badgeBg }]}
                    >
                      <Plus size={16} color={colors.primary} />
                      <Text style={[styles.slotAddText, { color: colors.primary }]}>Add</Text>
                    </TouchableOpacity>
                  </View>

                  {slotItems.length === 0 ? (
                    <Text style={[styles.emptySlotText, { color: colors.textMuted }]}>
                      No meals planned for {label.toLowerCase()}.
                    </Text>
                  ) : (
                    <View style={styles.slotList}>
                      {slotItems.map((item) => (
                        <View
                          key={item.id}
                          style={[
                            styles.mealRow,
                            { backgroundColor: colors.surface, borderColor: colors.cardBorder },
                          ]}
                        >
                          <View style={styles.mealInfo}>
                            <Text style={[styles.mealName, { color: colors.textPrimary }]}>
                              {item.name}
                            </Text>
                            <Text style={[styles.mealMeta, { color: colors.textSecondary }]}>
                              {item.calories} kcal • P {item.protein}g • C {item.carbs}g • F{" "}
                              {item.fat}g
                            </Text>
                          </View>
                          <TouchableOpacity
                            onPress={() => handleRemoveMeal(key, item.id)}
                            style={styles.removeBtn}
                          >
                            <Trash2 size={16} color={colors.accentRed} />
                          </TouchableOpacity>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              );
            })
          )}
        </ScrollView>
      )}

      {/* Add Meal Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.card, borderColor: colors.cardBorder },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                Add to {activeSlot.charAt(0).toUpperCase() + activeSlot.slice(1)}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <X size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <TextInput
              value={mealName}
              onChangeText={setMealName}
              placeholder="Meal or dish name (e.g. Paneer Tikka Bowl)"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.modalInput,
                {
                  color: colors.textPrimary,
                  backgroundColor: colors.surface,
                  borderColor: colors.cardBorder,
                },
              ]}
            />

            <View style={styles.aiRow}>
              <TextInput
                value={servingSize}
                onChangeText={setServingSize}
                placeholder="Serving size"
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.modalInput,
                  styles.halfInput,
                  {
                    color: colors.textPrimary,
                    backgroundColor: colors.surface,
                    borderColor: colors.cardBorder,
                  },
                ]}
              />
              <TouchableOpacity
                onPress={handleAIEstimate}
                disabled={estimating}
                style={[styles.aiBtn, { backgroundColor: colors.badgeBg }]}
              >
                {estimating ? (
                  <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                  <>
                    <Sparkles size={15} color={colors.primary} />
                    <Text style={[styles.aiBtnText, { color: colors.primary }]}>AI Estimate</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>

            <View style={styles.macroInputGrid}>
              <TextInput
                value={calories}
                onChangeText={setCalories}
                keyboardType="numeric"
                placeholder="Calories"
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.modalInput,
                  styles.quarterInput,
                  {
                    color: colors.textPrimary,
                    backgroundColor: colors.surface,
                    borderColor: colors.cardBorder,
                  },
                ]}
              />
              <TextInput
                value={protein}
                onChangeText={setProtein}
                keyboardType="numeric"
                placeholder="Protein (g)"
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.modalInput,
                  styles.quarterInput,
                  {
                    color: colors.textPrimary,
                    backgroundColor: colors.surface,
                    borderColor: colors.cardBorder,
                  },
                ]}
              />
              <TextInput
                value={carbs}
                onChangeText={setCarbs}
                keyboardType="numeric"
                placeholder="Carbs (g)"
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.modalInput,
                  styles.quarterInput,
                  {
                    color: colors.textPrimary,
                    backgroundColor: colors.surface,
                    borderColor: colors.cardBorder,
                  },
                ]}
              />
              <TextInput
                value={fat}
                onChangeText={setFat}
                keyboardType="numeric"
                placeholder="Fat (g)"
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.modalInput,
                  styles.quarterInput,
                  {
                    color: colors.textPrimary,
                    backgroundColor: colors.surface,
                    borderColor: colors.cardBorder,
                  },
                ]}
              />
            </View>

            <TouchableOpacity
              onPress={handleAddMeal}
              disabled={!mealName.trim()}
              style={[
                styles.saveMealBtn,
                { backgroundColor: mealName.trim() ? colors.primary : colors.cardBorder },
              ]}
            >
              <Text style={styles.saveMealText}>Save to Meal Plan</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Layout.spacing.md,
    paddingVertical: Layout.spacing.sm + 4,
    borderBottomWidth: 1,
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { fontSize: 19, fontWeight: "800" },
  headerSub: { fontSize: 12, marginTop: 1 },
  groceryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  groceryBtnText: { fontSize: 12, fontWeight: "700" },
  scrollContent: {
    padding: Layout.spacing.md,
    paddingBottom: 100,
    gap: 14,
  },
  dayStrip: { gap: 8, paddingVertical: 2 },
  dayPill: {
    width: 52,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    gap: 5,
  },
  dayText: { fontSize: 13, fontWeight: "800" },
  dayDot: { width: 6, height: 6, borderRadius: 3 },
  summaryCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  summaryTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  calRow: { flexDirection: "row", alignItems: "baseline", gap: 6 },
  calValue: { fontSize: 22, fontWeight: "800" },
  calTarget: { fontSize: 13, fontWeight: "600" },
  calPct: { fontSize: 14, fontWeight: "800" },
  progressTrack: { height: 7, borderRadius: 999, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 999 },
  macroRow: { flexDirection: "row", justifyContent: "space-around", paddingTop: 4 },
  macroItem: { alignItems: "center", gap: 2 },
  macroLabel: { fontSize: 11, fontWeight: "600" },
  macroVal: { fontSize: 15, fontWeight: "800" },
  loadingWrap: { paddingVertical: 40, alignItems: "center" },
  slotCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  slotHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  slotTitleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  slotTitle: { fontSize: 16, fontWeight: "800" },
  slotCal: { fontSize: 12, fontWeight: "600" },
  slotAddBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  slotAddText: { fontSize: 12, fontWeight: "700" },
  emptySlotText: { fontSize: 13, fontStyle: "italic" },
  slotList: { gap: 8 },
  mealRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  mealInfo: { flex: 1, gap: 2 },
  mealName: { fontSize: 14, fontWeight: "700" },
  mealMeta: { fontSize: 12 },
  removeBtn: { padding: 6 },
  centerState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 12,
  },
  stateTitle: { fontSize: 18, fontWeight: "800", textAlign: "center" },
  stateDesc: { fontSize: 14, textAlign: "center", lineHeight: 20 },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 6,
  },
  primaryBtnText: { color: "#FFFFFF", fontSize: 15, fontWeight: "700" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },
  modalCard: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    padding: 20,
    gap: 12,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modalTitle: { fontSize: 18, fontWeight: "800" },
  modalInput: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 14,
  },
  aiRow: { flexDirection: "row", gap: 8 },
  halfInput: { flex: 1 },
  aiBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  aiBtnText: { fontSize: 13, fontWeight: "700" },
  macroInputGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  quarterInput: { width: "48%" },
  saveMealBtn: {
    height: 46,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  saveMealText: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },
});
