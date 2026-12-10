import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ArrowLeft,
  BarChart3,
  Flame,
  Sparkles,
  Send,
  TrendingUp,
  PieChart,
  LogIn,
} from "lucide-react-native";
import { useRouter } from "expo-router";

import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { Layout } from "../constants/Layout";
import { foodLogService, DailyFoodLog } from "../services/foodLogService";
import { productService } from "../services/productService";

interface TrendDay {
  date: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  targetCalories: number;
}

export default function NutritionScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { isLoggedIn, currentUser, openLogin } = useAuth();

  const [todayLog, setTodayLog] = useState<DailyFoodLog | null>(null);
  const [trends, setTrends] = useState<TrendDay[]>([]);
  const [dailyTarget, setDailyTarget] = useState(2000);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // AI Nutrition Q&A
  const [question, setQuestion] = useState("");
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [askingAi, setAskingAi] = useState(false);

  const loadInsights = useCallback(async (isRefresh = false) => {
    if (!isLoggedIn) {
      setLoading(false);
      setRefreshing(false);
      return;
    }
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const today = new Date().toISOString().slice(0, 10);
      const [logRes, trendsRes] = await Promise.all([
        foodLogService.getDailyLog(today),
        foodLogService.getTrends(7),
      ]);

      if (logRes.success && logRes.data) {
        setTodayLog(logRes.data);
      }
      if (trendsRes.success && trendsRes.data) {
        setTrends(trendsRes.data.trends || []);
        if (trendsRes.data.targets?.dailyCalories) {
          setDailyTarget(trendsRes.data.targets.dailyCalories);
        }
      }
    } catch (err) {
      console.warn("[NutritionInsights] Load failed:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isLoggedIn]);

  useEffect(() => {
    loadInsights();
  }, [loadInsights]);

  const weeklyStats = useMemo(() => {
    if (trends.length === 0) {
      return { avgCalories: 0, totalDaysLogged: 0, maxCal: dailyTarget || 2000 };
    }
    const loggedDays = trends.filter((d) => d.calories > 0);
    const sumCal = trends.reduce((acc, d) => acc + d.calories, 0);
    const maxCal = Math.max(dailyTarget || 2000, ...trends.map((d) => d.calories), 1);
    return {
      avgCalories: Math.round(sumCal / Math.max(loggedDays.length, 1)),
      totalDaysLogged: loggedDays.length,
      maxCal,
    };
  }, [trends, dailyTarget]);

  const macroBreakdown = useMemo(() => {
    const p = todayLog?.summary?.totalProtein || 0;
    const c = todayLog?.summary?.totalCarbs || 0;
    const f = todayLog?.summary?.totalFat || 0;
    const totalGrams = p + c + f;
    return {
      protein: p,
      carbs: c,
      fat: f,
      proteinPct: totalGrams > 0 ? Math.round((p / totalGrams) * 100) : 0,
      carbsPct: totalGrams > 0 ? Math.round((c / totalGrams) * 100) : 0,
      fatPct: totalGrams > 0 ? Math.round((f / totalGrams) * 100) : 0,
    };
  }, [todayLog]);

  const handleAskAI = async () => {
    const trimmed = question.trim();
    if (!trimmed) return;
    setAskingAi(true);
    try {
      const summary = todayLog?.summary;
      const contextSummary = summary
        ? `Today's intake: ${summary.totalCalories} kcal (target ${summary.calorieGoal} kcal), Protein ${summary.totalProtein}g, Carbs ${summary.totalCarbs}g, Fat ${summary.totalFat}g. Weekly avg: ${weeklyStats.avgCalories} kcal/day.`
        : "General daily nutrition overview.";

      const res = await productService.askProductNutrition({
        productName: "My Daily Nutrition & Diet",
        productSummary: { notes: contextSummary },
        userQuestion: trimmed,
        healthGoals: (currentUser as any)?.nutritionProfile?.healthGoals || (currentUser as any)?.healthGoals || [],
      });

      const answer =
        res?.data?.answer ||
        res?.data?.explanation ||
        res?.answer ||
        "Here is a balanced perspective based on your daily nutrition goals.";
      setAiAnswer(answer);
      setQuestion("");
    } catch (err: any) {
      setAiAnswer(err?.message || "Could not reach CookVerse AI right now.");
    } finally {
      setAskingAi(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={["top"]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.cardBorder }]}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}
        >
          <ArrowLeft size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerTextWrap}>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
            Nutrition Insights
          </Text>
          <Text style={[styles.headerSub, { color: colors.textSecondary }]}>
            Live Analytics & AI Coach
          </Text>
        </View>
      </View>

      {!isLoggedIn ? (
        <View style={styles.centerState}>
          <BarChart3 size={48} color={colors.primary} />
          <Text style={[styles.stateTitle, { color: colors.textPrimary }]}>
            Sign in to view your nutrition insights
          </Text>
          <Text style={[styles.stateDesc, { color: colors.textSecondary }]}>
            Track 7-day calorie trends, macro balance, and get personalized AI nutrition guidance.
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
              onRefresh={() => loadInsights(true)}
              tintColor={colors.primary}
            />
          }
        >
          {loading ? (
            <View style={styles.loadingWrap}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : (
            <>
              {/* Today's Energy Balance */}
              <View
                style={[
                  styles.card,
                  { backgroundColor: colors.card, borderColor: colors.cardBorder },
                ]}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.cardTitleRow}>
                    <Flame size={18} color={colors.primary} />
                    <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
                      Today's Energy Balance
                    </Text>
                  </View>
                  <Text style={[styles.badgeText, { color: colors.primary }]}>
                    {todayLog?.summary?.totalCalories || 0} /{" "}
                    {todayLog?.summary?.calorieGoal || dailyTarget} kcal
                  </Text>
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
                      {
                        width: `${Math.min(
                          100,
                          Math.round(
                            ((todayLog?.summary?.totalCalories || 0) /
                              (todayLog?.summary?.calorieGoal || dailyTarget || 2000)) *
                              100
                          )
                        )}%`,
                        backgroundColor: colors.primary,
                      },
                    ]}
                  />
                </View>

                <Text style={[styles.helperText, { color: colors.textSecondary }]}>
                  {todayLog?.summary?.remainingCalories ?? dailyTarget} kcal remaining for today's
                  target.
                </Text>
              </View>

              {/* 7-Day Caloric Consistency Chart */}
              <View
                style={[
                  styles.card,
                  { backgroundColor: colors.card, borderColor: colors.cardBorder },
                ]}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.cardTitleRow}>
                    <TrendingUp size={18} color={colors.accentGreen} />
                    <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
                      7-Day Calorie Trend
                    </Text>
                  </View>
                  <Text style={[styles.badgeText, { color: colors.accentGreen }]}>
                    Avg {weeklyStats.avgCalories} kcal
                  </Text>
                </View>

                <View style={styles.chartRow}>
                  {trends.map((day) => {
                    const heightPct = Math.max(
                      6,
                      Math.round((day.calories / weeklyStats.maxCal) * 100)
                    );
                    const dayLabel = new Date(`${day.date}T12:00:00`).toLocaleDateString("en-US", {
                      weekday: "short",
                    });
                    const isOver = day.calories > (day.targetCalories || dailyTarget);
                    return (
                      <View key={day.date} style={styles.barCol}>
                        <Text style={[styles.barVal, { color: colors.textMuted }]}>
                          {day.calories > 0 ? day.calories : "—"}
                        </Text>
                        <View
                          style={[
                            styles.barTrack,
                            {
                              backgroundColor: isDark
                                ? "rgba(255,255,255,0.06)"
                                : "rgba(0,0,0,0.05)",
                            },
                          ]}
                        >
                          <View
                            style={[
                              styles.barFill,
                              {
                                height: `${day.calories > 0 ? heightPct : 4}%`,
                                backgroundColor:
                                  day.calories === 0
                                    ? colors.cardBorder
                                    : isOver
                                    ? colors.accentAmber
                                    : colors.primary,
                              },
                            ]}
                          />
                        </View>
                        <Text style={[styles.barDay, { color: colors.textSecondary }]}>
                          {dayLabel}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </View>

              {/* Macro Distribution */}
              <View
                style={[
                  styles.card,
                  { backgroundColor: colors.card, borderColor: colors.cardBorder },
                ]}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.cardTitleRow}>
                    <PieChart size={18} color={colors.accentBlue} />
                    <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
                      Macronutrient Distribution
                    </Text>
                  </View>
                </View>

                <View style={styles.macroGrid}>
                  <View style={[styles.macroBox, { backgroundColor: colors.surface }]}>
                    <Text style={[styles.macroName, { color: colors.textSecondary }]}>Protein</Text>
                    <Text style={[styles.macroGrams, { color: colors.accentGreen }]}>
                      {macroBreakdown.protein}g
                    </Text>
                    <Text style={[styles.macroPct, { color: colors.textMuted }]}>
                      {macroBreakdown.proteinPct}%
                    </Text>
                  </View>

                  <View style={[styles.macroBox, { backgroundColor: colors.surface }]}>
                    <Text style={[styles.macroName, { color: colors.textSecondary }]}>Carbs</Text>
                    <Text style={[styles.macroGrams, { color: colors.accentAmber }]}>
                      {macroBreakdown.carbs}g
                    </Text>
                    <Text style={[styles.macroPct, { color: colors.textMuted }]}>
                      {macroBreakdown.carbsPct}%
                    </Text>
                  </View>

                  <View style={[styles.macroBox, { backgroundColor: colors.surface }]}>
                    <Text style={[styles.macroName, { color: colors.textSecondary }]}>Fats</Text>
                    <Text style={[styles.macroGrams, { color: colors.accentBlue }]}>
                      {macroBreakdown.fat}g
                    </Text>
                    <Text style={[styles.macroPct, { color: colors.textMuted }]}>
                      {macroBreakdown.fatPct}%
                    </Text>
                  </View>
                </View>
              </View>

              {/* Ask CookVerse AI */}
              <View
                style={[
                  styles.card,
                  { backgroundColor: colors.card, borderColor: colors.cardBorder },
                ]}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.cardTitleRow}>
                    <Sparkles size={18} color={colors.primary} />
                    <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
                      Ask CookVerse AI
                    </Text>
                  </View>
                </View>

                <Text style={[styles.helperText, { color: colors.textSecondary }]}>
                  Ask about your protein intake, meal timing, or how to hit your daily targets.
                </Text>

                <View style={styles.askRow}>
                  <TextInput
                    value={question}
                    onChangeText={setQuestion}
                    placeholder="e.g. How can I add 20g protein today?"
                    placeholderTextColor={colors.textMuted}
                    onSubmitEditing={handleAskAI}
                    style={[
                      styles.askInput,
                      {
                        color: colors.textPrimary,
                        backgroundColor: colors.surface,
                        borderColor: colors.cardBorder,
                      },
                    ]}
                  />
                  <TouchableOpacity
                    onPress={handleAskAI}
                    disabled={askingAi || !question.trim()}
                    style={[
                      styles.sendBtn,
                      { backgroundColor: question.trim() ? colors.primary : colors.cardBorder },
                    ]}
                  >
                    {askingAi ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <Send size={17} color="#FFFFFF" />
                    )}
                  </TouchableOpacity>
                </View>

                {aiAnswer && (
                  <View
                    style={[
                      styles.aiResponseBox,
                      { backgroundColor: colors.surface, borderColor: colors.cardBorder },
                    ]}
                  >
                    <Text style={[styles.aiResponseText, { color: colors.textPrimary }]}>
                      {aiAnswer}
                    </Text>
                  </View>
                )}
              </View>
            </>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Layout.spacing.md,
    paddingVertical: Layout.spacing.sm + 4,
    borderBottomWidth: 1,
    gap: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTextWrap: { flex: 1 },
  headerTitle: { fontSize: 19, fontWeight: "800" },
  headerSub: { fontSize: 12, marginTop: 2 },
  scrollContent: {
    padding: Layout.spacing.md,
    paddingBottom: 40,
    gap: 14,
  },
  loadingWrap: { paddingVertical: 60, alignItems: "center" },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 15,
    gap: 12,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardTitleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  cardTitle: { fontSize: 16, fontWeight: "800" },
  badgeText: { fontSize: 13, fontWeight: "800" },
  progressTrack: { height: 8, borderRadius: 999, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 999 },
  helperText: { fontSize: 13, lineHeight: 18 },
  chartRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    height: 150,
    paddingTop: 8,
  },
  barCol: { flex: 1, alignItems: "center", gap: 6 },
  barVal: { fontSize: 10, fontWeight: "700" },
  barTrack: {
    width: 22,
    height: 95,
    borderRadius: 8,
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  barFill: { width: "100%", borderRadius: 8 },
  barDay: { fontSize: 11, fontWeight: "700" },
  macroGrid: { flexDirection: "row", gap: 10 },
  macroBox: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    gap: 4,
  },
  macroName: { fontSize: 12, fontWeight: "600" },
  macroGrams: { fontSize: 18, fontWeight: "800" },
  macroPct: { fontSize: 11, fontWeight: "700" },
  askRow: { flexDirection: "row", gap: 8 },
  askInput: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 14,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  aiResponseBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
  },
  aiResponseText: { fontSize: 13, lineHeight: 20 },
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
});
