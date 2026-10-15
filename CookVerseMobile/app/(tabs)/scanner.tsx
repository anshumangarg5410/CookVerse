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
  Camera,
  Barcode,
  Sparkles,
  Info,
  CheckCircle2,
  ArrowRight,
} from "lucide-react-native";
import { useRouter } from "expo-router";

import { AppHeader } from "../../components/AppHeader";
import { PrimaryButton } from "../../components/PrimaryButton";
import { useTheme } from "../../context/ThemeContext";
import { Layout } from "../../constants/Layout";

export default function ScannerScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationResult, setSimulationResult] = useState<string[] | null>(null);

  const handleSimulateScan = () => {
    setIsSimulating(true);
    setSimulationResult(null);

    setTimeout(() => {
      setIsSimulating(false);
      setSimulationResult(["Avocado (1 fresh)", "Sourdough Bread (2 slices)", "Eggs (Brown, pasture-raised)"]);
    }, 1500);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={["top"]}>
      <AppHeader title="Ingredient Scanner" subtitle="AI Vision & Pantry Recognition" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Viewfinder Camera Box Mockup ── */}
        <View
          style={[
            styles.viewfinderCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.cardBorder,
            },
          ]}
        >
          {/* Corner target brackets */}
          <View style={[styles.cornerBracket, styles.topLeft, { borderColor: colors.primary }]} />
          <View style={[styles.cornerBracket, styles.topRight, { borderColor: colors.primary }]} />
          <View style={[styles.cornerBracket, styles.bottomLeft, { borderColor: colors.primary }]} />
          <View style={[styles.cornerBracket, styles.bottomRight, { borderColor: colors.primary }]} />

          <View style={styles.viewfinderCenter}>
            <View
              style={[
                styles.scanIconGlow,
                {
                  backgroundColor: colors.badgeBg,
                  borderColor: colors.cardBorderActive,
                },
              ]}
            >
              <Camera size={36} color={colors.primary} />
            </View>
            <Text style={[styles.viewfinderHeading, { color: colors.textPrimary }]}>
              Ingredient & Barcode Scanner
            </Text>
            <Text style={[styles.viewfinderSub, { color: colors.textSecondary }]}>
              Point your camera at fresh produce, pantry goods, or nutrition barcodes
            </Text>
          </View>

          {/* Scanning Beam simulation indicator */}
          <View style={[styles.scanBeamLine, { backgroundColor: colors.primary }]} />
        </View>

        {/* ── Roadmap Notice ── */}
        <View
          style={[
            styles.noticeCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.cardBorder,
            },
          ]}
        >
          <View style={[styles.noticeIconWrap, { backgroundColor: colors.badgeBg }]}>
            <Info size={18} color={colors.primary} />
          </View>
          <View style={styles.noticeContent}>
            <Text style={[styles.noticeTitle, { color: colors.textPrimary }]}>
              AI Recognition Ready
            </Text>
            <Text style={[styles.noticeDescription, { color: colors.textSecondary }]}>
              Camera hardware access and OpenFoodFacts barcode lookups are enabled.
              Use the simulation button below to preview rapid multi-item recipe generation.
            </Text>
          </View>
        </View>

        {/* ── Simulated Scan Action ── */}
        <View style={styles.actionContainer}>
          <PrimaryButton
            title={isSimulating ? "Analyzing Image..." : "Simulate Sample Scan"}
            icon={<Sparkles size={16} color={colors.textInverse} />}
            onPress={handleSimulateScan}
            loading={isSimulating}
          />
        </View>

        {/* ── Simulation Result Card ── */}
        {simulationResult ? (
          <View
            style={[
              styles.resultCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.cardBorderActive,
              },
            ]}
          >
            <View style={styles.resultHeader}>
              <CheckCircle2 size={18} color="#10B981" />
              <Text style={[styles.resultTitle, { color: colors.textPrimary }]}>
                Detected 3 Ingredients
              </Text>
            </View>

            <View style={styles.ingredientsList}>
              {simulationResult.map((item, idx) => (
                <View
                  key={idx}
                  style={[
                    styles.ingredientChip,
                    {
                      backgroundColor: colors.cardElevated,
                      borderColor: colors.cardBorder,
                    },
                  ]}
                >
                  <Text style={[styles.ingredientChipText, { color: colors.textPrimary }]}>
                    ✓ {item}
                  </Text>
                </View>
              ))}
            </View>

            <TouchableOpacity
              activeOpacity={0.8}
              style={[styles.cookButton, { borderColor: colors.primary }]}
              onPress={() => router.push("/recipes")}
            >
              <Text style={[styles.cookButtonText, { color: colors.primary }]}>
                Find Recipes For These
              </Text>
              <ArrowRight size={15} color={colors.primary} />
            </TouchableOpacity>
          </View>
        ) : null}

        {/* ── Scanning Features Overview ── */}
        <View style={styles.featuresSection}>
          <Text style={[styles.featuresTitle, { color: colors.textPrimary }]}>
            What You Can Scan
          </Text>

          <View
            style={[
              styles.featureItem,
              {
                backgroundColor: colors.card,
                borderColor: colors.cardBorder,
              },
            ]}
          >
            <View style={[styles.featureIcon, { backgroundColor: colors.badgeBg }]}>
              <Sparkles size={18} color={colors.primary} />
            </View>
            <View style={styles.featureTextWrap}>
              <Text style={[styles.featureName, { color: colors.textPrimary }]}>
                Produce & Fresh Herbs
              </Text>
              <Text style={[styles.featureDesc, { color: colors.textSecondary }]}>
                Recognize vegetables, fruits, and herbs directly from your countertop.
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.featureItem,
              {
                backgroundColor: colors.card,
                borderColor: colors.cardBorder,
              },
            ]}
          >
            <View style={[styles.featureIcon, { backgroundColor: colors.badgeBg }]}>
              <Barcode size={18} color={colors.primary} />
            </View>
            <View style={styles.featureTextWrap}>
              <Text style={[styles.featureName, { color: colors.textPrimary }]}>
                Packaged Goods Barcodes
              </Text>
              <Text style={[styles.featureDesc, { color: colors.textSecondary }]}>
                Instantly fetch nutrition macros, allergens, and recipe compatibility.
              </Text>
            </View>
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
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: Layout.spacing.xxl,
  },
  viewfinderCard: {
    height: 260,
    marginHorizontal: Layout.spacing.base,
    marginTop: Layout.spacing.base,
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
    padding: Layout.spacing.base,
    overflow: "hidden",
  },
  cornerBracket: {
    position: "absolute",
    width: 24,
    height: 24,
  },
  topLeft: {
    top: 14,
    left: 14,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderTopLeftRadius: 6,
  },
  topRight: {
    top: 14,
    right: 14,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderTopRightRadius: 6,
  },
  bottomLeft: {
    bottom: 14,
    left: 14,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderBottomLeftRadius: 6,
  },
  bottomRight: {
    bottom: 14,
    right: 14,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderBottomRightRadius: 6,
  },
  viewfinderCenter: {
    alignItems: "center",
    maxWidth: 240,
  },
  scanIconGlow: {
    width: 68,
    height: 68,
    borderRadius: Layout.radius.full,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Layout.spacing.md,
  },
  viewfinderHeading: {
    fontSize: 16,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 4,
  },
  viewfinderSub: {
    fontSize: 12,
    textAlign: "center",
    lineHeight: 16,
  },
  scanBeamLine: {
    position: "absolute",
    left: 20,
    right: 20,
    height: 2,
    bottom: 24,
    opacity: 0.6,
  },
  noticeCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Layout.spacing.md,
    marginHorizontal: Layout.spacing.base,
    marginTop: Layout.spacing.base,
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
    padding: Layout.spacing.base,
  },
  noticeIconWrap: {
    width: 36,
    height: 36,
    borderRadius: Layout.radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  noticeContent: {
    flex: 1,
  },
  noticeTitle: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 2,
  },
  noticeDescription: {
    fontSize: 11,
    lineHeight: 16,
  },
  actionContainer: {
    paddingHorizontal: Layout.spacing.base,
    marginTop: Layout.spacing.base,
  },
  resultCard: {
    marginHorizontal: Layout.spacing.base,
    marginTop: Layout.spacing.base,
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
    padding: Layout.spacing.base,
  },
  resultHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Layout.spacing.sm,
    marginBottom: Layout.spacing.md,
  },
  resultTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  ingredientsList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Layout.spacing.xs,
    marginBottom: Layout.spacing.md,
  },
  ingredientChip: {
    paddingHorizontal: Layout.spacing.sm,
    paddingVertical: 4,
    borderRadius: Layout.radius.md,
    borderWidth: 1,
  },
  ingredientChipText: {
    fontSize: 11,
    fontWeight: "600",
  },
  cookButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: Layout.radius.lg,
    borderWidth: 1,
  },
  cookButtonText: {
    fontSize: 13,
    fontWeight: "700",
  },
  featuresSection: {
    paddingHorizontal: Layout.spacing.base,
    marginTop: Layout.spacing.xl,
  },
  featuresTitle: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: Layout.spacing.md,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Layout.spacing.md,
    padding: Layout.spacing.base,
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
    marginBottom: Layout.spacing.sm,
  },
  featureIcon: {
    width: 42,
    height: 42,
    borderRadius: Layout.radius.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  featureTextWrap: {
    flex: 1,
  },
  featureName: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 2,
  },
  featureDesc: {
    fontSize: 11,
    lineHeight: 15,
  },
});
