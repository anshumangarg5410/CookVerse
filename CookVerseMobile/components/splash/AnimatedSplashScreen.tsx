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
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../../context/ThemeContext";

interface AnimatedSplashScreenProps {
  onFinish: () => void;
  durationMs?: number;
}

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

const STAGES = [
  {
    image: require("../../assets/images/splash/splash-chef-pot.png"),
    message: "Preheating the kitchen...",
  },
  {
    image: require("../../assets/images/splash/splash-chef-cooking.png"),
    message: "Cooking up something delicious for you...",
  },
  {
    image: require("../../assets/images/splash/splash-chef-serving.png"),
    message: "Almost ready...",
  },
  {
    image: require("../../assets/images/splash/splash-chef-celebration.png"),
    message: "Let's cook together!",
  },
];

export const AnimatedSplashScreen: React.FC<AnimatedSplashScreenProps> = ({
  onFinish,
  durationMs = 2800,
}) => {
  const { colors, isDark } = useTheme();
  const [reduceMotion, setReduceMotion] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);

  // Animation values
  const screenFadeAnim = useRef(new Animated.Value(1)).current;
  const logoFadeAnim = useRef(new Animated.Value(0)).current;
  const logoTranslateY = useRef(new Animated.Value(-12)).current;

  const mascotFadeAnim = useRef(new Animated.Value(0)).current;
  const mascotScaleAnim = useRef(new Animated.Value(0.88)).current;
  const mascotFloatY = useRef(new Animated.Value(0)).current;

  const messageFadeAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  // Floating ingredients
  const leafFloatY = useRef(new Animated.Value(0)).current;
  const leafRotate = useRef(new Animated.Value(0)).current;
  const tomatoFloatY = useRef(new Animated.Value(0)).current;
  const carrotFloatY = useRef(new Animated.Value(0)).current;
  const heartScaleAnim = useRef(new Animated.Value(1)).current;

  // Check accessibility reduce motion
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

  useEffect(() => {
    let isMounted = true;
    const timeouts: ReturnType<typeof setTimeout>[] = [];

    if (reduceMotion) {
      // Simplified static flow
      logoFadeAnim.setValue(1);
      mascotFadeAnim.setValue(1);
      mascotScaleAnim.setValue(1);
      messageFadeAnim.setValue(1);

      Animated.timing(progressAnim, {
        toValue: 1,
        duration: durationMs - 400,
        useNativeDriver: false,
      }).start();

      timeouts.push(
        setTimeout(() => {
          if (!isMounted) return;
          Animated.timing(screenFadeAnim, {
            toValue: 0,
            duration: 350,
            useNativeDriver: true,
          }).start(() => {
            if (isMounted) onFinish();
          });
        }, durationMs - 350)
      );

      return () => {
        isMounted = false;
        timeouts.forEach(clearTimeout);
      };
    }

    // ── 1. LOGO ENTRANCE ──
    Animated.parallel([
      Animated.timing(logoFadeAnim, {
        toValue: 1,
        duration: 450,
        useNativeDriver: true,
      }),
      Animated.spring(logoTranslateY, {
        toValue: 0,
        friction: 7,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    // ── 2. MASCOT ENTRANCE ──
    Animated.parallel([
      Animated.timing(mascotFadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(mascotScaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 45,
        useNativeDriver: true,
      }),
      Animated.timing(messageFadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();

    // ── 3. CONTINUOUS GENTLE FLOATING LOOP ──
    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(mascotFloatY, {
          toValue: -8,
          duration: 1100,
          useNativeDriver: true,
        }),
        Animated.timing(mascotFloatY, {
          toValue: 0,
          duration: 1100,
          useNativeDriver: true,
        }),
      ])
    );
    floatLoop.start();

    // ── 4. FLOATING INGREDIENTS LOOPS ──
    const leafLoop = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(leafFloatY, { toValue: -10, duration: 1300, useNativeDriver: true }),
          Animated.timing(leafRotate, { toValue: 1, duration: 1300, useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(leafFloatY, { toValue: 0, duration: 1300, useNativeDriver: true }),
          Animated.timing(leafRotate, { toValue: 0, duration: 1300, useNativeDriver: true }),
        ]),
      ])
    );
    leafLoop.start();

    const tomatoLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(tomatoFloatY, { toValue: -7, duration: 950, useNativeDriver: true }),
        Animated.timing(tomatoFloatY, { toValue: 0, duration: 950, useNativeDriver: true }),
      ])
    );
    tomatoLoop.start();

    const carrotLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(carrotFloatY, { toValue: 6, duration: 1200, useNativeDriver: true }),
        Animated.timing(carrotFloatY, { toValue: 0, duration: 1200, useNativeDriver: true }),
      ])
    );
    carrotLoop.start();

    const heartLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(heartScaleAnim, { toValue: 1.12, duration: 650, useNativeDriver: true }),
        Animated.timing(heartScaleAnim, { toValue: 0.96, duration: 650, useNativeDriver: true }),
      ])
    );
    heartLoop.start();

    // ── 5. SMOOTH PROGRESS INDICATOR FILL ──
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: durationMs - 400,
      useNativeDriver: false,
    }).start();

    // ── 6. STORY STAGES ROTATION (0.75s, 1.5s, 2.2s) ──
    const stageDuration = (durationMs - 600) / (STAGES.length - 1);

    for (let i = 1; i < STAGES.length; i++) {
      timeouts.push(
        setTimeout(() => {
          if (!isMounted) return;
          // Smooth message & mascot crossfade
          Animated.sequence([
            Animated.timing(messageFadeAnim, {
              toValue: 0.2,
              duration: 120,
              useNativeDriver: true,
            }),
            Animated.timing(messageFadeAnim, {
              toValue: 1,
              duration: 200,
              useNativeDriver: true,
            }),
          ]).start();

          setStageIndex(i);
        }, stageDuration * i)
      );
    }

    // ── 7. SMOOTH TRANSITION TO APPLICATION ──
    timeouts.push(
      setTimeout(() => {
        if (!isMounted) return;
        Animated.timing(screenFadeAnim, {
          toValue: 0,
          duration: 380,
          useNativeDriver: true,
        }).start(() => {
          if (isMounted) onFinish();
        });
      }, durationMs - 380)
    );

    return () => {
      isMounted = false;
      timeouts.forEach(clearTimeout);
      floatLoop.stop();
      leafLoop.stop();
      tomatoLoop.stop();
      carrotLoop.stop();
      heartLoop.stop();
    };
  }, [reduceMotion, durationMs]);

  // Leaf rotation interpolation
  const leafSpin = leafRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ["-6deg", "10deg"],
  });

  const progressBarWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  const currentStage = STAGES[stageIndex];

  return (
    <Animated.View
      style={[
        styles.overlayContainer,
        {
          backgroundColor: isDark ? "#0B0F17" : "#FFF8ED",
          opacity: screenFadeAnim,
        },
      ]}
    >
      <SafeAreaView style={styles.safeArea}>
        {/* ── TOP: BRAND LOGO & TAGLINE ── */}
        <Animated.View
          style={[
            styles.brandHeader,
            {
              opacity: logoFadeAnim,
              transform: [{ translateY: logoTranslateY }],
            },
          ]}
        >
          <View style={styles.logoRow}>
            <Image
              source={require("../../assets/images/splash/splash-logo-hat.png")}
              style={styles.logoHatIcon}
              resizeMode="contain"
            />
            <Text style={styles.brandTitle}>
              <Text style={{ color: isDark ? "#FFFDFC" : "#2C2219" }}>Cook</Text>
              <Text style={{ color: colors.primary }}>Verse</Text>
            </Text>
          </View>
          <Text style={[styles.brandTagline, { color: isDark ? "#9C8F84" : "#8A7D71" }]}>
            Cook  •  Create  •  Nourish
          </Text>
        </Animated.View>

        {/* ── CENTER: MASCOT & FLOATING INGREDIENTS ── */}
        <View style={styles.centerContainer}>
          {/* Floating Leaves (Top Left) */}
          <Animated.Image
            source={require("../../assets/images/splash/splash-leaves.png")}
            style={[
              styles.floatingLeaf,
              {
                transform: [{ translateY: leafFloatY }, { rotate: leafSpin }],
              },
            ]}
            resizeMode="contain"
          />

          {/* Floating Tomato (Top Right) */}
          <Animated.Image
            source={require("../../assets/images/splash/splash-tomato.png")}
            style={[
              styles.floatingTomato,
              {
                transform: [{ translateY: tomatoFloatY }],
              },
            ]}
            resizeMode="contain"
          />

          {/* Floating Carrot (Bottom Left) */}
          <Animated.Image
            source={require("../../assets/images/splash/splash-carrot.png")}
            style={[
              styles.floatingCarrot,
              {
                transform: [{ translateY: carrotFloatY }],
              },
            ]}
            resizeMode="contain"
          />

          {/* Floating Heart (Center Right) */}
          <Animated.Image
            source={require("../../assets/images/splash/splash-heart.png")}
            style={[
              styles.floatingHeart,
              {
                transform: [{ scale: heartScaleAnim }],
              },
            ]}
            resizeMode="contain"
          />

          {/* Central Animated Mascot Chef */}
          <Animated.View
            style={[
              styles.mascotWrapper,
              {
                opacity: mascotFadeAnim,
                transform: [
                  { scale: mascotScaleAnim },
                  { translateY: mascotFloatY },
                ],
              },
            ]}
          >
            <Image
              source={currentStage.image}
              style={styles.mascotImage}
              resizeMode="contain"
            />
          </Animated.View>
        </View>

        {/* ── BOTTOM: ANIMATED MESSAGE & SLIM PROGRESS BAR ── */}
        <View style={styles.bottomContainer}>
          {/* Animated Loading Message */}
          <Animated.Text
            style={[
              styles.loadingMessage,
              {
                color: isDark ? "#E5DC D3" : "#4A3E34",
                opacity: messageFadeAnim,
              },
            ]}
          >
            {currentStage.message}
          </Animated.Text>

          {/* Slim Progress Indicator */}
          <View
            style={[
              styles.progressTrack,
              {
                backgroundColor: isDark ? "#231F1C" : "#EFE4D6",
              },
            ]}
          >
            <Animated.View
              style={[
                styles.progressBar,
                {
                  backgroundColor: colors.primary,
                  width: progressBarWidth,
                },
              ]}
            />
          </View>
        </View>
      </SafeAreaView>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  overlayContainer: {
    ...StyleSheet.absoluteFill,
    zIndex: 9999,
    justifyContent: "space-between",
  },
  safeArea: {
    flex: 1,
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Platform.OS === "ios" ? 18 : 24,
  },
  brandHeader: {
    alignItems: "center",
    marginTop: 18,
  },
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  logoHatIcon: {
    width: 38,
    height: 38,
  },
  brandTitle: {
    fontSize: 32,
    fontWeight: "900",
    letterSpacing: -0.6,
  },
  brandTagline: {
    fontSize: 12.5,
    fontWeight: "700",
    letterSpacing: 2.2,
    textTransform: "uppercase",
  },
  centerContainer: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  mascotWrapper: {
    width: SCREEN_WIDTH * 0.72,
    height: SCREEN_WIDTH * 0.78,
    alignItems: "center",
    justifyContent: "center",
  },
  mascotImage: {
    width: "100%",
    height: "100%",
  },
  floatingLeaf: {
    position: "absolute",
    top: "14%",
    left: "10%",
    width: 52,
    height: 52,
    opacity: 0.9,
  },
  floatingTomato: {
    position: "absolute",
    top: "16%",
    right: "9%",
    width: 54,
    height: 54,
    opacity: 0.92,
  },
  floatingCarrot: {
    position: "absolute",
    bottom: "12%",
    left: "9%",
    width: 56,
    height: 48,
    opacity: 0.88,
  },
  floatingHeart: {
    position: "absolute",
    top: "38%",
    right: "12%",
    width: 32,
    height: 32,
    opacity: 0.95,
  },
  bottomContainer: {
    width: "100%",
    alignItems: "center",
    paddingHorizontal: 36,
    marginBottom: Platform.OS === "ios" ? 14 : 20,
  },
  loadingMessage: {
    fontSize: 14.5,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 16,
    letterSpacing: -0.2,
    height: 22,
  },
  progressTrack: {
    width: "68%",
    height: 7,
    borderRadius: 3.5,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    borderRadius: 3.5,
  },
});
