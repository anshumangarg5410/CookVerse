import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
  FlatList,
  Platform,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ChevronLeft, ArrowRight } from "lucide-react-native";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const SLIDES = [
  {
    id: "welcome",
    headerType: "brand",
    brandSubtitle: "Good Food Brings Good Mood",
    headlinePart1: "Your AI-Powered",
    headlinePart2: "Cooking Companion",
    description: "Discover, plan and cook delicious meals for a healthier you.",
    image: require("../../assets/images/onboarding/cookverse-onboarding-hero.png"),
    primaryButton: "Get Started",
  },
  {
    id: "meal-plans",
    headerType: "nav",
    headlinePart1: "Personalized",
    headlinePart2: "Meal Plans",
    description: "Get customized meal plans based on your goals, preferences and lifestyle.",
    image: require("../../assets/images/onboarding/cookverse-meal-planning.png"),
    primaryButton: "Next",
  },
  {
    id: "scanner",
    headerType: "nav",
    headlinePart1: "Scan & Know",
    headlinePart2: "What You Eat",
    description: "Scan barcodes to get instant nutrition information and healthier choices.",
    image: require("../../assets/images/onboarding/cookverse-scanner-hero.png"),
    primaryButton: "Get Started",
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { setHasSeenOnboarding } = useAuth();
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const handleNext = async () => {
    if (activeIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({
        index: activeIndex + 1,
        animated: true,
      });
      setActiveIndex(activeIndex + 1);
    } else {
      await finishOnboarding("/(auth)/register");
    }
  };

  const handleBack = () => {
    if (activeIndex > 0) {
      flatListRef.current?.scrollToIndex({
        index: activeIndex - 1,
        animated: true,
      });
      setActiveIndex(activeIndex - 1);
    }
  };

  const finishOnboarding = async (targetRoute: "/(auth)/login" | "/(auth)/register") => {
    await setHasSeenOnboarding(true);
    router.replace(targetRoute);
  };

  const onMomentumScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / SCREEN_WIDTH);
    if (index >= 0 && index < SLIDES.length) {
      setActiveIndex(index);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? "light" : "dark"} />

      {/* Top Header Bar */}
      <View style={styles.topHeader}>
        {activeIndex > 0 ? (
          <TouchableOpacity
            onPress={handleBack}
            activeOpacity={0.7}
            style={[
              styles.backButton,
              { backgroundColor: isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.06)" },
            ]}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <ChevronLeft size={24} color={colors.textPrimary} />
          </TouchableOpacity>
        ) : (
          <View style={styles.backPlaceholder} />
        )}

        <TouchableOpacity
          onPress={() => finishOnboarding("/(auth)/register")}
          activeOpacity={0.7}
          style={styles.skipButton}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <Text style={[styles.skipText, { color: colors.textSecondary }]}>Skip</Text>
        </TouchableOpacity>
      </View>

      {/* Carousel Slides */}
      <FlatList
        ref={flatListRef}
        data={SLIDES}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        onMomentumScrollEnd={onMomentumScrollEnd}
        style={styles.carouselList}
        renderItem={({ item, index }) => (
          <View style={[styles.slideContainer, { width: SCREEN_WIDTH }]}>
            {/* Slide 1 Brand Header */}
            {index === 0 && (
              <View style={styles.brandRow}>
                <Image
                  source={require("../../assets/onlylogo.png")}
                  style={styles.brandLogo}
                  resizeMode="contain"
                />
                <View style={styles.brandTextWrap}>
                  <Text style={[styles.brandName, { color: colors.textPrimary }]}>CookVerse</Text>
                  <Text style={[styles.brandMotto, { color: colors.textSecondary }]}>
                    Good Food Brings Good Mood
                  </Text>
                </View>
              </View>
            )}

            {/* Slide Title */}
            <View style={styles.titleContainer}>
              <Text style={[styles.headlineWhite, { color: colors.textPrimary }]}>
                {item.headlinePart1}{" "}
                <Text style={styles.headlineOrange}>{item.headlinePart2}</Text>
              </Text>
              <Text style={[styles.descriptionText, { color: colors.textSecondary }]}>
                {item.description}
              </Text>
            </View>

            {/* Illustration */}
            <View style={styles.illustrationWrapper}>
              <Image
                source={item.image}
                style={styles.illustrationImage}
                resizeMode="contain"
              />
            </View>
          </View>
        )}
      />

      {/* Bottom Controls Area */}
      <View style={styles.bottomArea}>
        {/* Pagination Dots */}
        <View style={styles.paginationRow}>
          {SLIDES.map((_, idx) => (
            <View
              key={idx}
              style={[
                styles.dot,
                activeIndex === idx
                  ? [styles.activeDot, { backgroundColor: colors.primary }]
                  : [styles.inactiveDot, { backgroundColor: isDark ? "#2E2A25" : "#E5DCD0" }],
              ]}
            />
          ))}
        </View>

        {/* Primary Action Button */}
        <TouchableOpacity
          onPress={handleNext}
          activeOpacity={0.88}
          style={[styles.primaryButton, { backgroundColor: colors.primary }]}
        >
          <Text style={styles.primaryButtonText}>
            {SLIDES[activeIndex].primaryButton}
          </Text>
          <ArrowRight size={18} color="#FFFFFF" strokeWidth={2.4} />
        </TouchableOpacity>

        {/* Secondary Login Action */}
        <TouchableOpacity
          onPress={() => finishOnboarding("/(auth)/login")}
          activeOpacity={0.7}
          style={styles.secondaryAction}
        >
          <Text style={[styles.secondaryText, { color: colors.textSecondary }]}>
            Already have an account?{" "}
            <Text style={[styles.loginLink, { color: colors.primary }]}>Log In</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0D0C0A",
  },
  topHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
    height: 48,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  backPlaceholder: {
    width: 36,
  },
  skipButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  skipText: {
    color: "#B5AAA0",
    fontSize: 14,
    fontWeight: "600",
  },
  carouselList: {
    flex: 1,
  },
  slideContainer: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 24,
    justifyContent: "space-between",
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 4,
    marginBottom: 8,
  },
  brandLogo: {
    width: 36,
    height: 36,
  },
  brandTextWrap: {
    flexDirection: "column",
  },
  brandName: {
    fontSize: 20,
    fontWeight: "800",
    color: "#FFF4E6",
    letterSpacing: -0.3,
  },
  brandMotto: {
    fontSize: 10.5,
    color: "#B5AAA0",
    fontWeight: "500",
  },
  titleContainer: {
    alignItems: "center",
    paddingHorizontal: 12,
    marginTop: 6,
  },
  headlineWhite: {
    fontSize: 26,
    lineHeight: 34,
    fontWeight: "800",
    color: "#FFF4E6",
    textAlign: "center",
    letterSpacing: -0.5,
  },
  headlineOrange: {
    color: "#FF9826",
  },
  descriptionText: {
    fontSize: 14,
    lineHeight: 21,
    color: "#B5AAA0",
    textAlign: "center",
    marginTop: 10,
    maxWidth: 320,
  },
  illustrationWrapper: {
    flex: 1,
    width: "100%",
    maxHeight: 340,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 12,
  },
  illustrationImage: {
    width: "90%",
    height: "100%",
    maxHeight: 320,
  },
  bottomArea: {
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === "ios" ? 16 : 24,
    alignItems: "center",
  },
  paginationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 20,
  },
  dot: {
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  },
  activeDot: {
    width: 24,
    backgroundColor: "#FF9826",
  },
  inactiveDot: {
    width: 8,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
  },
  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    width: "100%",
    height: 52,
    borderRadius: 26,
    backgroundColor: "#FF9826",
    shadowColor: "#FF9826",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 6,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  secondaryAction: {
    marginTop: 16,
    paddingVertical: 4,
  },
  secondaryText: {
    color: "#B5AAA0",
    fontSize: 13.5,
    fontWeight: "500",
  },
  loginLink: {
    color: "#FF9826",
    fontWeight: "700",
  },
});
