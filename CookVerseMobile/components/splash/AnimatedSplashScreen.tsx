import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  Animated,
  Dimensions,
  AccessibilityInfo,
  Platform,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../../context/ThemeContext";

export interface AnimatedSplashScreenProps {
  onFinish?: () => void;
  durationMs?: number;
  isReady?: boolean;
  message?: string;
}

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

// Proportional mascot dimensions (25-30% of screen height)
const MASCOT_HEIGHT = Math.min(Math.max(Math.round(SCREEN_HEIGHT * 0.28), 180), 245);
const MASCOT_WIDTH = Math.round(MASCOT_HEIGHT * (225 / 350));
const PROGRESS_BAR_WIDTH = Math.min(Math.max(Math.round(SCREEN_WIDTH * 0.68), 200), 280);

export const AnimatedSplashScreen: React.FC<AnimatedSplashScreenProps> = ({
  onFinish,
  durationMs,
  isReady,
  message = "Preparing your kitchen...",
}) => {
  const { isDark } = useTheme();
  const [reduceMotion, setReduceMotion] = useState(false);

  // Animation values
  const screenFadeAnim = useRef(new Animated.Value(1)).current;
  const contentFadeAnim = useRef(new Animated.Value(0)).current;
  const contentScaleAnim = useRef(new Animated.Value(0.95)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const indeterminateAnim = useRef(new Animated.Value(0)).current;

  // Track finished state to avoid double execution
  const hasFinishedRef = useRef(false);

  // Check accessibility reduced motion preference
  useEffect(() => {
    let isMounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (isMounted) setReduceMotion(enabled);
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  // ── 1. ENTRANCE & FLOATING ANIMATIONS ──
  useEffect(() => {
    if (reduceMotion) {
      contentFadeAnim.setValue(1);
      contentScaleAnim.setValue(1);
      return;
    }

    Animated.parallel([
      Animated.timing(contentFadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.spring(contentScaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    // Gentle continuous mascot floating (4-6px)
    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -5,
          duration: 1600,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 1600,
          useNativeDriver: true,
        }),
      ])
    );
    floatLoop.start();

    return () => {
      floatLoop.stop();
    };
  }, [reduceMotion]);

  // ── 2. PROGRESS BAR & DISMISSAL LOGIC ──
  useEffect(() => {
    let isMounted = true;
    const timeouts: ReturnType<typeof setTimeout>[] = [];

    const dismissScreen = () => {
      if (hasFinishedRef.current) return;
      hasFinishedRef.current = true;

      Animated.timing(screenFadeAnim, {
        toValue: 0,
        duration: 320,
        useNativeDriver: true,
      }).start(() => {
        if (isMounted && onFinish) {
          onFinish();
        }
      });
    };

    // Case A: Driven by genuine app initialization readiness (`isReady`)
    if (isReady !== undefined) {
      if (!isReady) {
        // Creep forward to 80% while waiting for async initialization
        Animated.timing(progressAnim, {
          toValue: 0.8,
          duration: 1200,
          useNativeDriver: false,
        }).start();
      } else {
        // App is ready: rapidly complete to 100% and fade out
        Animated.timing(progressAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: false,
        }).start(() => {
          timeouts.push(setTimeout(dismissScreen, 100));
        });
      }
    }
    // Case B: Driven by fixed duration fallback (`durationMs`)
    else if (onFinish && durationMs && durationMs > 0) {
      const progressDuration = Math.max(durationMs - 400, 800);
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: progressDuration,
        useNativeDriver: false,
      }).start();

      timeouts.push(setTimeout(dismissScreen, durationMs - 320));
    }
    // Case C: Indeterminate continuous loading
    else {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(indeterminateAnim, {
            toValue: 1,
            duration: 1400,
            useNativeDriver: false,
          }),
          Animated.timing(indeterminateAnim, {
            toValue: 0,
            duration: 1400,
            useNativeDriver: false,
          }),
        ])
      );
      loop.start();
      return () => loop.stop();
    }

    return () => {
      isMounted = false;
      timeouts.forEach(clearTimeout);
    };
  }, [durationMs, isReady, onFinish]);

  // Design Tokens strictly following reference
  const themeBg = isDark ? "#0B0F17" : "#FFF8EE";
  const primaryText = isDark ? "#FFFFFF" : "#171717";
  const secondaryText = isDark ? "#A6A6A6" : "#8F8983";
  const trackBg = isDark ? "#30343B" : "#EBDCCB";
  const accentOrange = "#F28C28";

  // Select theme-matched mascot asset
  const robotSource = isDark
    ? require("../../assets/images/splash/splash-robot-dark.png")
    : require("../../assets/images/splash/splash-robot-light.png");

  // Determine progress bar fill width
  const isIndeterminate = !onFinish && (!durationMs || durationMs <= 0) && isReady === undefined;
  const progressWidth = isIndeterminate
    ? indeterminateAnim.interpolate({
        inputRange: [0, 0.5, 1],
        outputRange: ["20%", "85%", "35%"],
      })
    : progressAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ["0%", "100%"],
      });

  return (
    <Animated.View
      style={[
        styles.overlayContainer,
        {
          backgroundColor: themeBg,
          opacity: screenFadeAnim,
        },
      ]}
      accessibilityRole="progressbar"
      accessibilityLabel="CookVerse loading screen"
    >
      <StatusBar style={isDark ? "light" : "dark"} />

      <SafeAreaView style={styles.safeArea}>
        <Animated.View
          style={[
            styles.contentContainer,
            {
              opacity: contentFadeAnim,
              transform: [{ scale: contentScaleAnim }],
            },
          ]}
        >
          {/* ── 1. TOP BRANDING: LOGO & TAGLINE ── */}
          <View style={styles.brandingSection}>
            <View style={styles.logoRow}>
              <Image
                source={require("../../assets/images/splash/splash-logo-hat.png")}
                style={styles.logoHatIcon}
                resizeMode="contain"
              />
              <Text style={styles.brandTitleText}>
                <Text style={{ color: primaryText }}>Cook</Text>
                <Text style={{ color: accentOrange }}>Verse</Text>
              </Text>
            </View>

            <Text style={[styles.brandTagline, { color: secondaryText }]}>
              COOK  ·  CREATE  ·  NOURISH
            </Text>
          </View>

          {/* ── 2. CENTER: CUTE ROBOT CHEF MASCOT ── */}
          <View style={styles.mascotSection}>
            <Animated.View
              style={[
                styles.mascotWrapper,
                {
                  transform: [{ translateY: floatAnim }],
                },
              ]}
            >
              <Image
                source={robotSource}
                style={styles.robotImage}
                resizeMode="contain"
              />
            </Animated.View>
          </View>

          {/* ── 3. LOWER SECTION: MESSAGE & PROGRESS INDICATOR ── */}
          <View style={styles.bottomSection}>
            <Text style={[styles.loadingMessage, { color: primaryText }]}>
              {message}
            </Text>

            {/* Slim rounded progress bar */}
            <View style={[styles.progressTrack, { backgroundColor: trackBg }]}>
              <Animated.View
                style={[
                  styles.progressFill,
                  {
                    backgroundColor: accentOrange,
                    width: progressWidth,
                  },
                ]}
              />
            </View>
          </View>
        </Animated.View>
      </SafeAreaView>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  overlayContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 99999,
  },
  safeArea: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: Platform.OS === "android" ? 18 : 8,
    paddingBottom: Platform.OS === "android" ? 38 : 48,
  },

  /* ── 1. Branding ── */
  brandingSection: {
    alignItems: "center",
    marginTop: Platform.OS === "ios" ? 12 : 8,
  },
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  logoHatIcon: {
    width: 36,
    height: 36,
    marginRight: 9,
  },
  brandTitleText: {
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: -0.6,
  },
  brandTagline: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2.8,
    marginTop: 7,
  },

  /* ── 2. Center Mascot ── */
  mascotSection: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  mascotWrapper: {
    alignItems: "center",
    justifyContent: "center",
  },
  robotImage: {
    width: MASCOT_WIDTH,
    height: MASCOT_HEIGHT,
  },

  /* ── 3. Bottom Section ── */
  bottomSection: {
    alignItems: "center",
    width: "100%",
    marginBottom: Platform.OS === "ios" ? 28 : 20,
  },
  loadingMessage: {
    fontSize: 16,
    fontWeight: "500",
    letterSpacing: -0.1,
    textAlign: "center",
    marginBottom: 18,
  },
  progressTrack: {
    width: PROGRESS_BAR_WIDTH,
    height: 7,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
});

export default AnimatedSplashScreen;
