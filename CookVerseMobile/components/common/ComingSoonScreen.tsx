import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ImageSourcePropType,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  Sparkles,
  Clock,
  ArrowLeft,
  UtensilsCrossed,
  ArrowRight,
  ChefHat,
  CheckCircle2,
} from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import { Layout } from "../../constants/Layout";

export interface ComingSoonHighlight {
  icon?: any;
  title: string;
  desc: string;
}

interface ComingSoonScreenProps {
  featureName: string;
  heading?: string;
  subtitle?: string;
  description: string;
  illustration: ImageSourcePropType;
  highlights?: ComingSoonHighlight[];
  onBackPress?: () => void;
  onExplorePress?: () => void;
}

export const ComingSoonScreen: React.FC<ComingSoonScreenProps> = ({
  featureName,
  heading = "Something Delicious Is Cooking!",
  subtitle = "We're currently perfecting this experience.",
  description,
  illustration,
  highlights = [],
  onBackPress,
  onExplorePress,
}) => {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  const handleBack = () => {
    if (onBackPress) {
      onBackPress();
    } else if (router.canGoBack()) {
      router.back();
    } else {
      router.push("/");
    }
  };

  const handleExplore = () => {
    if (onExplorePress) {
      onExplorePress();
    } else {
      router.push("/recipes");
    }
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      {/* ── Top Floating Header Bar ── */}
      <View style={styles.topBar}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleBack}
          style={[
            styles.backButton,
            {
              backgroundColor: isDark ? "#211D19" : "#FFF7EB",
              borderColor: isDark ? "#2D2822" : "#F3E7D5",
            },
          ]}
        >
          <ArrowLeft size={18} color={colors.textPrimary} />
          <Text style={[styles.backButtonText, { color: colors.textPrimary }]}>
            Back
          </Text>
        </TouchableOpacity>

        {/* Status Pill Badge */}
        <View
          style={[
            styles.statusPill,
            {
              backgroundColor: isDark ? "rgba(255, 122, 0, 0.15)" : "#FFF0E2",
              borderColor: isDark ? "rgba(255, 122, 0, 0.3)" : "#F8DEC6",
            },
          ]}
        >
          <Sparkles size={13} color={colors.primary} />
          <Text style={[styles.statusPillText, { color: colors.primary }]}>
            Coming Soon
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ── Illustration Showcase Card ── */}
        <View style={styles.illustrationWrapper}>
          <View
            style={[
              styles.illustrationCard,
              {
                backgroundColor: isDark ? "#1C1917" : "#FFFFFF",
                borderColor: isDark ? "#28231E" : "#EFE6D9",
              },
            ]}
          >
            <Image
              source={illustration}
              style={styles.illustrationImage}
              resizeMode="contain"
            />
          </View>
        </View>

        {/* ── Main Typography Section ── */}
        <View style={styles.textSection}>
          <Text style={[styles.featureTag, { color: colors.primary }]}>
            {featureName.toUpperCase()}
          </Text>

          <Text style={[styles.headingText, { color: colors.textPrimary }]}>
            {heading}
          </Text>

          <Text style={[styles.subtitleText, { color: isDark ? "#E2D9D0" : "#2E241B" }]}>
            {subtitle}
          </Text>

          <Text style={[styles.descriptionText, { color: colors.textSecondary }]}>
            {description}
          </Text>
        </View>

        {/* ── In Active Development Banner ── */}
        <View
          style={[
            styles.developmentBanner,
            {
              backgroundColor: isDark ? "#1A251E" : "#ECFDF5",
              borderColor: isDark ? "#233D2D" : "#A7F3D0",
            },
          ]}
        >
          <Clock size={16} color="#10B981" />
          <Text style={[styles.developmentBannerText, { color: "#10B981" }]}>
            Active Development • Handcrafted for CookVerse
          </Text>
        </View>

        {/* ── Preview Highlights (What to expect) ── */}
        {highlights && highlights.length > 0 && (
          <View style={styles.highlightsSection}>
            <View style={styles.highlightsHeaderRow}>
              <ChefHat size={16} color={colors.primary} />
              <Text
                style={[
                  styles.highlightsSectionTitle,
                  { color: colors.textPrimary },
                ]}
              >
                What to Expect
              </Text>
            </View>

            {highlights.map((item, idx) => {
              const IconComp = item.icon || CheckCircle2;
              return (
                <View
                  key={idx}
                  style={[
                    styles.highlightCard,
                    {
                      backgroundColor: isDark ? "#1C1917" : "#FFFFFF",
                      borderColor: isDark ? "#28231E" : "#EFE6D9",
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.highlightIconWrap,
                      {
                        backgroundColor: isDark
                          ? "rgba(255, 122, 0, 0.15)"
                          : "#FFF0E2",
                      },
                    ]}
                  >
                    <IconComp size={16} color={colors.primary} />
                  </View>
                  <View style={styles.highlightTextWrap}>
                    <Text
                      style={[
                        styles.highlightTitle,
                        { color: colors.textPrimary },
                      ]}
                    >
                      {item.title}
                    </Text>
                    <Text
                      style={[
                        styles.highlightDesc,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {item.desc}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* ── Navigation Actions ── */}
        <View style={styles.actionsSection}>
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={handleExplore}
            style={[styles.primaryActionBtn, { backgroundColor: colors.primary }]}
          >
            <UtensilsCrossed size={18} color="#FFFFFF" />
            <Text style={styles.primaryActionBtnText}>
              Explore Live Recipes & Cookbook
            </Text>
            <ArrowRight size={16} color="#FFFFFF" />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleBack}
            style={[
              styles.secondaryActionBtn,
              {
                backgroundColor: isDark ? "#211D19" : "#F4ECE1",
                borderColor: isDark ? "#2D2822" : "#E8DC Flora",
              },
            ]}
          >
            <Text
              style={[
                styles.secondaryActionBtnText,
                { color: colors.textPrimary },
              ]}
            >
              Return to Previous Screen
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Layout.spacing.base,
    paddingVertical: Layout.spacing.sm,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Layout.radius.full,
    borderWidth: 1,
  },
  backButtonText: {
    fontSize: 12.5,
    fontWeight: "700",
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Layout.radius.full,
    borderWidth: 1,
  },
  statusPillText: {
    fontSize: 11.5,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  scrollContent: {
    paddingHorizontal: Layout.spacing.base,
    paddingTop: Layout.spacing.sm,
    paddingBottom: Layout.spacing.xxl,
  },
  illustrationWrapper: {
    alignItems: "center",
    marginVertical: Layout.spacing.base,
  },
  illustrationCard: {
    width: 190,
    height: 190,
    borderRadius: Layout.radius.xxl,
    alignItems: "center",
    justifyContent: "center",
    padding: Layout.spacing.base,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  illustrationImage: {
    width: "100%",
    height: "100%",
  },
  textSection: {
    alignItems: "center",
    marginBottom: Layout.spacing.base,
  },
  featureTag: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.2,
    marginBottom: 6,
  },
  headingText: {
    fontSize: 22,
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: -0.4,
    marginBottom: 8,
    lineHeight: 28,
  },
  subtitleText: {
    fontSize: 14,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 8,
    lineHeight: 20,
  },
  descriptionText: {
    fontSize: 12.5,
    lineHeight: 18,
    textAlign: "center",
    paddingHorizontal: 8,
  },
  developmentBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: Layout.radius.full,
    borderWidth: 1,
    marginBottom: Layout.spacing.base,
  },
  developmentBannerText: {
    fontSize: 11.5,
    fontWeight: "700",
  },
  highlightsSection: {
    marginBottom: Layout.spacing.lg,
    gap: 8,
  },
  highlightsHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  highlightsSectionTitle: {
    fontSize: 13,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  highlightCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 12,
    borderRadius: Layout.radius.lg,
    borderWidth: 1,
  },
  highlightIconWrap: {
    width: 32,
    height: 32,
    borderRadius: Layout.radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  highlightTextWrap: {
    flex: 1,
  },
  highlightTitle: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 2,
  },
  highlightDesc: {
    fontSize: 11.5,
    lineHeight: 16,
  },
  actionsSection: {
    gap: 10,
    marginTop: Layout.spacing.sm,
  },
  primaryActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: Layout.radius.xl,
    shadowColor: "#FF7A00",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryActionBtnText: {
    color: "#FFFFFF",
    fontSize: 13.5,
    fontWeight: "800",
  },
  secondaryActionBtn: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
  },
  secondaryActionBtnText: {
    fontSize: 12.5,
    fontWeight: "700",
  },
});
