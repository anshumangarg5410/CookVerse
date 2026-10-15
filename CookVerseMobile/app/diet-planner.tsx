import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Sparkles,
  Salad,
  CheckCircle2,
  ArrowLeft,
  ChevronRight,
  Flame,
  Droplet,
  Dumbbell,
} from "lucide-react-native";
import { useRouter } from "expo-router";

import { useTheme } from "../context/ThemeContext";
import { Layout } from "../constants/Layout";

interface DietProtocol {
  name: string;
  tagline: string;
  description: string;
  calories: number;
  protein: number;
  hydration: string;
}

const DIET_PROTOCOLS: DietProtocol[] = [
  {
    name: "Mediterranean",
    tagline: "Heart-Healthy & Vibrant",
    description: "Abundant extra virgin olive oil, wild-caught seafood, ancient grains, and rainbow vegetables.",
    calories: 2100,
    protein: 120,
    hydration: "2.5 L",
  },
  {
    name: "High-Protein Clean",
    tagline: "Muscle Recovery & Satiety",
    description: "Lean poultry, legumes, farm eggs, and precise protein timing for athletic performance.",
    calories: 2400,
    protein: 165,
    hydration: "3.0 L",
  },
  {
    name: "Plant-Based Whole Food",
    tagline: "Nutrient-Dense & Fiber-Rich",
    description: "Unprocessed whole plants, leafy greens, hemp seeds, and slow-burning complex carbs.",
    calories: 1950,
    protein: 105,
    hydration: "2.8 L",
  },
  {
    name: "Low-Carb Metabolic",
    tagline: "Stable Glucose & Energy",
    description: "Optimal insulin sensitivity, healthy avocado fats, antioxidant berries, and leafy salads.",
    calories: 1850,
    protein: 130,
    hydration: "2.6 L",
  },
];

export default function DietPlannerScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  const [selectedProtocol, setSelectedProtocol] = useState<DietProtocol>(DIET_PROTOCOLS[0]);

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
          <Text style={[styles.pageTitle, { color: colors.textPrimary }]}>AI Diet Planner</Text>
          <Text style={[styles.pageSubtitle, { color: colors.textSecondary }]}>
            Precision Nutrition Protocol
          </Text>
        </View>
        <View style={[styles.pillBadge, { backgroundColor: colors.badgeBg }]}>
          <Sparkles size={16} color={colors.primary} />
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Active Framework Summary Card ── */}
        <View
          style={[
            styles.summaryCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.cardBorder,
            },
          ]}
        >
          <View style={styles.summaryBadgeRow}>
            <View style={[styles.activeTag, { backgroundColor: colors.badgeBg }]}>
              <Salad size={13} color={colors.primary} />
              <Text style={[styles.activeTagText, { color: colors.primary }]}>ACTIVE PROTOCOL</Text>
            </View>
          </View>

          <Text style={[styles.summaryTitle, { color: colors.textPrimary }]}>
            {selectedProtocol.name} Diet
          </Text>
          <Text style={[styles.summaryTagline, { color: colors.primary }]}>
            {selectedProtocol.tagline}
          </Text>
          <Text style={[styles.summaryDesc, { color: colors.textSecondary }]}>
            {selectedProtocol.description}
          </Text>

          {/* Daily Targets Row */}
          <View style={styles.targetsRow}>
            <View style={[styles.targetBox, { backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}>
              <Flame size={15} color="#EF4444" />
              <Text style={[styles.targetValue, { color: colors.textPrimary }]}>
                {selectedProtocol.calories}
              </Text>
              <Text style={[styles.targetLabel, { color: colors.textSecondary }]}>Calories</Text>
            </View>

            <View style={[styles.targetBox, { backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}>
              <Dumbbell size={15} color="#3B82F6" />
              <Text style={[styles.targetValue, { color: colors.textPrimary }]}>
                {selectedProtocol.protein}g
              </Text>
              <Text style={[styles.targetLabel, { color: colors.textSecondary }]}>Protein</Text>
            </View>

            <View style={[styles.targetBox, { backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}>
              <Droplet size={15} color="#10B981" />
              <Text style={[styles.targetValue, { color: colors.textPrimary }]}>
                {selectedProtocol.hydration}
              </Text>
              <Text style={[styles.targetLabel, { color: colors.textSecondary }]}>Water</Text>
            </View>
          </View>

          {/* Action to create weekly plan */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => router.push("/meal-planner")}
            style={[styles.generateScheduleBtn, { backgroundColor: colors.primary }]}
          >
            <Text style={[styles.generateBtnText, { color: colors.textInverse }]}>
              Generate Weekly Meal Plan
            </Text>
            <ChevronRight size={15} color={colors.textInverse} />
          </TouchableOpacity>
        </View>

        {/* ── Choose Dietary Approach ── */}
        <Text style={[styles.sectionHeading, { color: colors.textPrimary }]}>
          Choose Your Dietary Approach
        </Text>

        <View style={styles.protocolsList}>
          {DIET_PROTOCOLS.map((protocol) => {
            const isSelected = selectedProtocol.name === protocol.name;
            return (
              <TouchableOpacity
                key={protocol.name}
                activeOpacity={0.8}
                onPress={() => setSelectedProtocol(protocol)}
                style={[
                  styles.protocolCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: isSelected ? colors.primary : colors.cardBorder,
                    borderWidth: isSelected ? 1.5 : 1,
                  },
                ]}
              >
                <View style={styles.protocolHeader}>
                  <View style={styles.protocolTitleWrap}>
                    <Text style={[styles.protocolTitle, { color: colors.textPrimary }]}>
                      {protocol.name}
                    </Text>
                    <Text style={[styles.protocolSubtitle, { color: colors.primary }]}>
                      {protocol.tagline}
                    </Text>
                  </View>
                  {isSelected ? (
                    <CheckCircle2 size={18} color={colors.primary} />
                  ) : (
                    <View style={[styles.unselectedCircle, { borderColor: colors.cardBorder }]} />
                  )}
                </View>
                <Text style={[styles.protocolDesc, { color: colors.textSecondary }]}>
                  {protocol.description}
                </Text>
              </TouchableOpacity>
            );
          })}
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
  summaryCard: {
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
    padding: Layout.spacing.base,
    marginBottom: Layout.spacing.base,
  },
  summaryBadgeRow: {
    flexDirection: "row",
    marginBottom: Layout.spacing.xs,
  },
  activeTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: Layout.spacing.sm,
    paddingVertical: 3,
    borderRadius: Layout.radius.sm,
  },
  activeTagText: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  summaryTitle: {
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.4,
    marginTop: 2,
  },
  summaryTagline: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 6,
  },
  summaryDesc: {
    fontSize: 12,
    lineHeight: 18,
    marginBottom: Layout.spacing.base,
  },
  targetsRow: {
    flexDirection: "row",
    gap: Layout.spacing.sm,
    marginBottom: Layout.spacing.base,
  },
  targetBox: {
    flex: 1,
    borderRadius: Layout.radius.lg,
    borderWidth: 1,
    paddingVertical: Layout.spacing.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  targetValue: {
    fontSize: 15,
    fontWeight: "800",
    marginTop: 2,
  },
  targetLabel: {
    fontSize: 10,
    fontWeight: "600",
    marginTop: 1,
  },
  generateScheduleBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Layout.spacing.md,
    borderRadius: Layout.radius.lg,
    gap: 6,
  },
  generateBtnText: {
    fontSize: 13,
    fontWeight: "700",
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: Layout.spacing.md,
  },
  protocolsList: {
    gap: Layout.spacing.sm,
  },
  protocolCard: {
    borderRadius: Layout.radius.xl,
    padding: Layout.spacing.base,
  },
  protocolHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  protocolTitleWrap: {
    flex: 1,
  },
  protocolTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  protocolSubtitle: {
    fontSize: 11,
    fontWeight: "600",
    marginTop: 1,
  },
  unselectedCircle: {
    width: 18,
    height: 18,
    borderRadius: Layout.radius.full,
    borderWidth: 1.5,
  },
  protocolDesc: {
    fontSize: 12,
    lineHeight: 17,
  },
});
