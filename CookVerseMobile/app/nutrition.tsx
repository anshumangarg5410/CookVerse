import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  BarChart3,
  Flame,
  Award,
  CheckCircle,
  ArrowLeft,
  Sparkles,
  TrendingUp,
} from "lucide-react-native";
import { useRouter } from "expo-router";

import { useTheme } from "../context/ThemeContext";
import { Layout } from "../constants/Layout";

export default function NutritionScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  const macros = [
    { label: "Calories", current: 1640, goal: 2100, unit: "kcal", color: "#A855F7", pct: 78 },
    { label: "Protein", current: 98, goal: 125, unit: "g", color: "#3B82F6", pct: 78 },
    { label: "Carbs", current: 175, goal: 240, unit: "g", color: "#F59E0B", pct: 72 },
    { label: "Healthy Fats", current: 52, goal: 65, unit: "g", color: "#10B981", pct: 80 },
  ];

  const weeklyData = [
    { day: "Mon", val: 85, cals: 1950 },
    { day: "Tue", val: 92, cals: 2100 },
    { day: "Wed", val: 78, cals: 1820 },
    { day: "Thu", val: 95, cals: 2150 },
    { day: "Fri", val: 88, cals: 2010 },
    { day: "Sat", val: 100, cals: 2280 },
    { day: "Sun", val: 80, cals: 1870 },
  ];

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={["top"]}>
      {/* ── Top Bar ── */}
      <View style={[styles.topBar, { borderBottomColor: colors.cardBorder }]}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => router.back()}
          style={[styles.backButton, { backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}
        >
          <ArrowLeft size={18} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={[styles.pageTitle, { color: colors.textPrimary }]}>Nutrition Insights</Text>
          <Text style={[styles.pageSubtitle, { color: colors.textSecondary }]}>
            Daily Macros & Metabolic Balance
          </Text>
        </View>
        <View style={[styles.pillBadge, { backgroundColor: colors.badgeBg }]}>
          <BarChart3 size={16} color={colors.primary} />
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Macro Gauges Grid (2x2) ── */}
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Today's Macronutrient Targets
        </Text>

        <View style={styles.macrosGrid}>
          {macros.map((m) => (
            <View
              key={m.label}
              style={[
                styles.macroCard,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.cardBorder,
                },
              ]}
            >
              <View style={styles.macroHeader}>
                <Text style={[styles.macroLabel, { color: colors.textSecondary }]}>
                  {m.label}
                </Text>
                <Text style={[styles.macroPct, { color: m.color }]}>{m.pct}%</Text>
              </View>

              <View style={styles.macroValues}>
                <Text style={[styles.macroCurrent, { color: colors.textPrimary }]}>
                  {m.current}
                </Text>
                <Text style={[styles.macroGoal, { color: colors.textSecondary }]}>
                  / {m.goal} {m.unit}
                </Text>
              </View>

              {/* Progress Track */}
              <View style={[styles.progressTrack, { backgroundColor: colors.cardElevated }]}>
                <View
                  style={[
                    styles.progressBar,
                    {
                      width: `${m.pct}%`,
                      backgroundColor: m.color,
                    },
                  ]}
                />
              </View>
            </View>
          ))}
        </View>

        {/* ── Weekly Consistency Bar Chart ── */}
        <View
          style={[
            styles.chartCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.cardBorder,
            },
          ]}
        >
          <View style={styles.chartHeader}>
            <View>
              <Text style={[styles.chartTitle, { color: colors.textPrimary }]}>
                Weekly Caloric Consistency
              </Text>
              <Text style={[styles.chartSubtitle, { color: colors.textSecondary }]}>
                Target: 2,100 kcal / day
              </Text>
            </View>
            <View style={[styles.averageBadge, { backgroundColor: colors.badgeBg }]}>
              <Text style={[styles.averageText, { color: colors.primary }]}>Avg: 2,025 kcal</Text>
            </View>
          </View>

          {/* Bar Chart */}
          <View style={styles.barChartRow}>
            {weeklyData.map((d) => (
              <View key={d.day} style={styles.barCol}>
                <View style={[styles.barTrack, { backgroundColor: colors.cardElevated }]}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        height: `${d.val}%`,
                        backgroundColor: colors.primary,
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.barLabel, { color: colors.textSecondary }]}>{d.day}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ── Health Milestones ── */}
        <View
          style={[
            styles.milestoneCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.cardBorder,
            },
          ]}
        >
          <View style={styles.milestoneHeader}>
            <Award size={18} color="#10B981" />
            <Text style={[styles.milestoneTitle, { color: colors.textPrimary }]}>
              Nutritional Achievements
            </Text>
          </View>

          <View style={styles.milestoneList}>
            <View style={styles.milestoneItem}>
              <CheckCircle size={15} color="#10B981" />
              <Text style={[styles.milestoneText, { color: colors.textPrimary }]}>
                7-day optimal hydration streak (2.5L/day)
              </Text>
            </View>
            <View style={styles.milestoneItem}>
              <CheckCircle size={15} color="#10B981" />
              <Text style={[styles.milestoneText, { color: colors.textPrimary }]}>
                Target protein intake exceeded 5 of 7 days
              </Text>
            </View>
            <View style={styles.milestoneItem}>
              <CheckCircle size={15} color="#10B981" />
              <Text style={[styles.milestoneText, { color: colors.textPrimary }]}>
                Zero ultra-processed additives detected
              </Text>
            </View>
          </View>

          <View style={[styles.tipBox, { backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}>
            <View style={styles.tipTitleRow}>
              <Sparkles size={13} color={colors.primary} />
              <Text style={[styles.tipTitle, { color: colors.primary }]}>Chef AI Nutrition Tip</Text>
            </View>
            <Text style={[styles.tipBody, { color: colors.textSecondary }]}>
              Pair vitamin C-rich ingredients (lemon, bell peppers) with iron-dense greens (spinach, kale) to boost micronutrient absorption by 300%.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Layout.spacing.base,
    paddingVertical: Layout.spacing.md,
    borderBottomWidth: 1,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: Layout.radius.full,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitleWrap: {
    alignItems: "center",
  },
  pageTitle: {
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  pageSubtitle: {
    fontSize: 11,
    fontWeight: "500",
    marginTop: 1,
  },
  pillBadge: {
    width: 38,
    height: 38,
    borderRadius: Layout.radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: Layout.spacing.base,
    paddingBottom: Layout.spacing.xxl,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: Layout.spacing.md,
  },
  macrosGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Layout.spacing.sm,
    marginBottom: Layout.spacing.base,
  },
  macroCard: {
    width: "48%",
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
    padding: Layout.spacing.md,
  },
  macroHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Layout.spacing.xs,
  },
  macroLabel: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  macroPct: {
    fontSize: 11,
    fontWeight: "800",
  },
  macroValues: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
    marginBottom: Layout.spacing.sm,
  },
  macroCurrent: {
    fontSize: 20,
    fontWeight: "800",
  },
  macroGoal: {
    fontSize: 11,
    fontWeight: "500",
  },
  progressTrack: {
    height: 6,
    borderRadius: Layout.radius.full,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    borderRadius: Layout.radius.full,
  },
  chartCard: {
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
    padding: Layout.spacing.base,
    marginBottom: Layout.spacing.base,
  },
  chartHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Layout.spacing.lg,
  },
  chartTitle: {
    fontSize: 14,
    fontWeight: "700",
  },
  chartSubtitle: {
    fontSize: 11,
    marginTop: 2,
  },
  averageBadge: {
    paddingHorizontal: Layout.spacing.sm,
    paddingVertical: 4,
    borderRadius: Layout.radius.md,
  },
  averageText: {
    fontSize: 11,
    fontWeight: "700",
  },
  barChartRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    height: 140,
    paddingTop: Layout.spacing.md,
  },
  barCol: {
    flex: 1,
    alignItems: "center",
    height: "100%",
    justifyContent: "flex-end",
  },
  barTrack: {
    width: 22,
    height: 100,
    borderRadius: Layout.radius.md,
    overflow: "hidden",
    justifyContent: "flex-end",
  },
  barFill: {
    width: "100%",
    borderRadius: Layout.radius.md,
  },
  barLabel: {
    fontSize: 10,
    fontWeight: "700",
    marginTop: 8,
  },
  milestoneCard: {
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
    padding: Layout.spacing.base,
  },
  milestoneHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Layout.spacing.sm,
    marginBottom: Layout.spacing.md,
  },
  milestoneTitle: {
    fontSize: 14,
    fontWeight: "700",
  },
  milestoneList: {
    gap: Layout.spacing.sm,
    marginBottom: Layout.spacing.base,
  },
  milestoneItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Layout.spacing.sm,
  },
  milestoneText: {
    fontSize: 12,
    fontWeight: "500",
    flex: 1,
  },
  tipBox: {
    borderRadius: Layout.radius.lg,
    borderWidth: 1,
    padding: Layout.spacing.md,
  },
  tipTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 4,
  },
  tipTitle: {
    fontSize: 12,
    fontWeight: "700",
  },
  tipBody: {
    fontSize: 11,
    lineHeight: 16,
  },
});
