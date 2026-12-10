import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  Dimensions,
  Platform,
  AccessibilityInfo,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withRepeat,
  withSequence,
  withDelay,
  Easing,
  interpolate,
  Extrapolation,
  cancelAnimation,
  runOnJS,
  type SharedValue,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";

import { useTheme } from "../../context/ThemeContext";

export interface AnimatedSplashScreenProps {
  onFinish?: () => void;
  durationMs?: number;
  isReady?: boolean;
  message?: string;
}

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

/* ──────────────────────────── Layout tokens ──────────────────────────── */

const MASCOT_HEIGHT = Math.min(
  Math.max(Math.round(SCREEN_HEIGHT * 0.3), 190),
  262
);
const MASCOT_WIDTH = Math.round(MASCOT_HEIGHT * (225 / 350));
const BAR_WIDTH = Math.min(Math.max(Math.round(SCREEN_WIDTH * 0.62), 190), 300);
const RING_INNER = Math.round(MASCOT_WIDTH * 0.92) + 54;
const RING_OUTER = RING_INNER + 58;
const GLOW_SIZE = Math.round(MASCOT_WIDTH * 2.15);

const ACCENT = "#FF9828";
const ACCENT_SOFT = "#FFB961";
const ACCENT_DEEP = "#F07000";

const EXTRA_MESSAGES = [
  "Warming up the pans…",
  "Gathering fresh ingredients…",
  "Plating up your recipes…",
];

/* ───────────────────────── Decorative particles ───────────────────────── */

type ParticleSpec = {
  src: any;
  size: number;
  left: number;
  duration: number;
  delay: number;
  drift: number;
  opacity: number;
  spin: number;
};

const PARTICLES: ParticleSpec[] = [
  {
    src: require("../../assets/images/splash/splash-tomato.png"),
    size: 24,
    left: 0.09,
    duration: 12500,
    delay: 0,
    drift: 14,
    opacity: 0.3,
    spin: 22,
  },
  {
    src: require("../../assets/images/splash/splash-leaves.png"),
    size: 20,
    left: 0.84,
    duration: 14800,
    delay: 1500,
    drift: -12,
    opacity: 0.26,
    spin: -18,
  },
  {
    src: require("../../assets/images/splash/splash-carrot.png"),
    size: 18,
    left: 0.19,
    duration: 17200,
    delay: 3100,
    drift: 9,
    opacity: 0.22,
    spin: 16,
  },
  {
    src: require("../../assets/images/splash/splash-heart.png"),
    size: 15,
    left: 0.75,
    duration: 13600,
    delay: 4500,
    drift: 11,
    opacity: 0.24,
    spin: -14,
  },
  {
    src: require("../../assets/images/splash/splash-spoon.png"),
    size: 17,
    left: 0.92,
    duration: 18900,
    delay: 6000,
    drift: -15,
    opacity: 0.2,
    spin: 12,
  },
  {
    src: require("../../assets/images/splash/splash-leaves.png"),
    size: 15,
    left: 0.34,
    duration: 20500,
    delay: 7600,
    drift: 7,
    opacity: 0.16,
    spin: 20,
  },
  {
    src: require("../../assets/images/splash/splash-tomato.png"),
    size: 13,
    left: 0.6,
    duration: 19800,
    delay: 9300,
    drift: -9,
    opacity: 0.15,
    spin: -10,
  },
];

const PARTICLE_START_Y = SCREEN_HEIGHT * 0.86;
const PARTICLE_END_Y = -140;

const FloatingParticle: React.FC<{ spec: ParticleSpec; paused: boolean }> = ({
  spec,
  paused,
}) => {
  const t = useSharedValue(0);

  useEffect(() => {
    if (paused) return;
    t.value = withDelay(
      spec.delay,
      withRepeat(
        withTiming(1, { duration: spec.duration, easing: Easing.linear }),
        -1,
        false
      )
    );
    return () => cancelAnimation(t);
  }, [paused, spec.delay, spec.duration]);

  const style = useAnimatedStyle(() => {
    const v = t.value;
    return {
      opacity: interpolate(
        v,
        [0, 0.12, 0.86, 1],
        [0, spec.opacity, spec.opacity, 0],
        Extrapolation.CLAMP
      ),
      transform: [
        {
          translateY: interpolate(
            v,
            [0, 1],
            [PARTICLE_START_Y, PARTICLE_END_Y],
            Extrapolation.CLAMP
          ),
        },
        {
          translateX: interpolate(
            v,
            [0, 0.5, 1],
            [0, spec.drift, 0],
            Extrapolation.CLAMP
          ),
        },
        {
          rotate: `${interpolate(v, [0, 1], [0, spec.spin])}deg`,
        },
      ],
    };
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.particle,
        {
          left: spec.left * SCREEN_WIDTH,
          width: spec.size,
          height: spec.size,
        },
        style,
      ]}
    >
      <Image
        source={spec.src}
        style={{ width: spec.size, height: spec.size }}
        resizeMode="contain"
      />
    </Animated.View>
  );
};

/* ───────────────────────── Celebration sparks ───────────────────────── */

const Spark: React.FC<{
  index: number;
  total: number;
  burst: SharedValue<number>;
  color: string;
}> = ({ index, total, burst, color }) => {
  const angle = (index / total) * Math.PI * 2;
  const distance = 84 + (index % 3) * 20;

  const style = useAnimatedStyle(() => {
    const b = burst.value;
    return {
      opacity:
        b <= 0
          ? 0
          : interpolate(b, [0, 0.12, 1], [0, 1, 0], Extrapolation.CLAMP),
      transform: [
        { translateX: Math.cos(angle) * distance * b },
        { translateY: Math.sin(angle) * distance * b },
        { scale: interpolate(b, [0, 1], [0.9, 0.15], Extrapolation.CLAMP) },
      ],
    };
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.spark,
        {
          backgroundColor: color,
          width: index % 2 === 0 ? 7 : 5,
          height: index % 2 === 0 ? 7 : 5,
          borderRadius: 4,
        },
        style,
      ]}
    />
  );
};

/* ──────────────────────────── Main component ──────────────────────────── */

export const AnimatedSplashScreen: React.FC<AnimatedSplashScreenProps> = ({
  onFinish,
  durationMs,
  isReady,
  message = "Preparing your kitchen…",
}) => {
  const { isDark } = useTheme();
  const [reduceMotion, setReduceMotion] = useState(false);
  const [lineIndex, setLineIndex] = useState(0);

  const onFinishRef = useRef(onFinish);
  const doneRef = useRef(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  /* ── Shared animation values ── */
  const entrance = useSharedValue(0);
  const titleIn = useSharedValue(0);
  const hatTilt = useSharedValue(0);
  const float = useSharedValue(0);
  const breathe = useSharedValue(0);
  const glow = useSharedValue(0);
  const orbitA = useSharedValue(0);
  const orbitB = useSharedValue(0);
  const shimmer = useSharedValue(0);
  const progress = useSharedValue(0);
  const exitP = useSharedValue(0);
  const msgOpacity = useSharedValue(1);
  const mascotLift = useSharedValue(0);
  const mascotScale = useSharedValue(1);
  const burst = useSharedValue(0);

  const lines = useMemo(() => [message, ...EXTRA_MESSAGES], [message]);

  /* ── Keep the latest callback without restarting effects ── */
  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  const invokeFinish = useCallback(() => {
    onFinishRef.current?.();
  }, []);

  /* ── Accessibility: respect reduced motion ── */
  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted) setReduceMotion(!!enabled);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  /* ── Cleanup timers ── */
  useEffect(() => {
    return () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    };
  }, []);

  /* ── Entrance + ambient loops ── */
  useEffect(() => {
    if (reduceMotion) {
      entrance.value = 1;
      titleIn.value = 1;
      return;
    }

    entrance.value = withTiming(1, {
      duration: 640,
      easing: Easing.out(Easing.cubic),
    });
    titleIn.value = withDelay(
      120,
      withTiming(1, { duration: 560, easing: Easing.out(Easing.cubic) })
    );

    // Chef hat gives a playful wiggle once the logo has landed.
    hatTilt.value = withDelay(
      760,
      withSequence(
        withTiming(-11, { duration: 120, easing: Easing.out(Easing.quad) }),
        withTiming(8, { duration: 140, easing: Easing.inOut(Easing.quad) }),
        withTiming(-5, { duration: 120, easing: Easing.inOut(Easing.quad) }),
        withSpring(0, { damping: 8, stiffness: 140, mass: 0.7 })
      )
    );

    float.value = withRepeat(
      withTiming(1, { duration: 2700, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
    breathe.value = withRepeat(
      withTiming(1, { duration: 2900, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
    glow.value = withRepeat(
      withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
    orbitA.value = withRepeat(
      withTiming(1, { duration: 26000, easing: Easing.linear }),
      -1,
      false
    );
    orbitB.value = withRepeat(
      withTiming(1, { duration: 38000, easing: Easing.linear }),
      -1,
      false
    );
    shimmer.value = withRepeat(
      withTiming(1, { duration: 1900, easing: Easing.inOut(Easing.ease) }),
      -1,
      false
    );

    return () => {
      cancelAnimation(entrance);
      cancelAnimation(titleIn);
      cancelAnimation(hatTilt);
      cancelAnimation(float);
      cancelAnimation(breathe);
      cancelAnimation(glow);
      cancelAnimation(orbitA);
      cancelAnimation(orbitB);
      cancelAnimation(shimmer);
    };
  }, [reduceMotion]);

  /* ── Rotating status copy ── */
  useEffect(() => {
    if (reduceMotion || lines.length <= 1) return;
    const interval = setInterval(() => {
      msgOpacity.value = withTiming(0, {
        duration: 220,
        easing: Easing.out(Easing.quad),
      });
      const t = setTimeout(() => {
        setLineIndex((i) => (i + 1) % lines.length);
        msgOpacity.value = withTiming(1, {
          duration: 320,
          easing: Easing.out(Easing.quad),
        });
      }, 230);
      timersRef.current.push(t);
    }, 2600);

    return () => clearInterval(interval);
  }, [reduceMotion, lines.length]);

  /* ── Completion: celebrate, then hand off ── */
  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;

    try {
      Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Success
      ).catch(() => {});
    } catch {
      /* haptics unsupported (e.g. web) — ignore */
    }

    if (reduceMotion) {
      exitP.value = withTiming(1, { duration: 220 });
      const t = setTimeout(invokeFinish, 230);
      timersRef.current.push(t);
      return;
    }

    cancelAnimation(entrance);
    entrance.value = 1;

    burst.value = withTiming(1, {
      duration: 640,
      easing: Easing.out(Easing.cubic),
    });

    mascotLift.value = withSequence(
      withTiming(-14, { duration: 170, easing: Easing.out(Easing.quad) }),
      withSpring(0, { damping: 9, stiffness: 170, mass: 0.8 })
    );
    mascotScale.value = withSequence(
      withTiming(1.07, { duration: 190, easing: Easing.out(Easing.quad) }),
      withSpring(1, { damping: 11, stiffness: 190, mass: 0.8 })
    );

    const t = setTimeout(() => {
      exitP.value = withTiming(
        1,
        { duration: 440, easing: Easing.in(Easing.cubic) },
        (finished) => {
          "worklet";
          if (finished) runOnJS(invokeFinish)();
        }
      );
    }, 520);
    timersRef.current.push(t);
  }, [reduceMotion, invokeFinish]);

  /* ── Drive the progress bar from readiness / duration ── */
  useEffect(() => {
    if (isReady !== undefined) {
      if (!isReady) {
        progress.value = withTiming(0.82, {
          duration: 1600,
          easing: Easing.out(Easing.quad),
        });
      } else {
        progress.value = withTiming(1, {
          duration: 300,
          easing: Easing.out(Easing.cubic),
        });
        const t = setTimeout(finish, 320);
        timersRef.current.push(t);
      }
      return;
    }

    if (durationMs && durationMs > 0) {
      progress.value = withTiming(1, {
        duration: Math.max(durationMs - 520, 800),
        easing: Easing.inOut(Easing.ease),
      });
      const t = setTimeout(finish, Math.max(durationMs - 480, 400));
      timersRef.current.push(t);
      return;
    }

    progress.value = withRepeat(
      withTiming(0.78, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
    return () => cancelAnimation(progress);
  }, [isReady, durationMs, finish]);

  /* ────────────────────────── Animated styles ────────────────────────── */

  const rootStyle = useAnimatedStyle(() => ({
    opacity: interpolate(exitP.value, [0, 1], [1, 0], Extrapolation.CLAMP),
  }));

  const exitScaleStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: interpolate(exitP.value, [0, 1], [1, 1.06], Extrapolation.CLAMP) },
    ],
  }));

  const contentStyle = useAnimatedStyle(() => ({
    opacity: entrance.value,
    transform: [
      {
        translateY: interpolate(
          entrance.value,
          [0, 1],
          [22, 0],
          Extrapolation.CLAMP
        ),
      },
      {
        scale: interpolate(
          entrance.value,
          [0, 1],
          [0.95, 1],
          Extrapolation.CLAMP
        ),
      },
    ],
  }));

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleIn.value,
    transform: [
      {
        translateY: interpolate(
          titleIn.value,
          [0, 1],
          [14, 0],
          Extrapolation.CLAMP
        ),
      },
    ],
  }));

  const hatStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${hatTilt.value}deg` }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: interpolate(glow.value, [0, 1], [0.42, 0.78], Extrapolation.CLAMP),
    transform: [
      {
        scale: interpolate(glow.value, [0, 1], [0.92, 1.06], Extrapolation.CLAMP),
      },
    ],
  }));

  const orbitAStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${orbitA.value * 360}deg` }],
  }));

  const orbitBStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${orbitB.value * -360}deg` }],
  }));

  const mascotStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: float.value * -6 + mascotLift.value },
      {
        scale: (1 + breathe.value * 0.022) * mascotScale.value,
      },
    ],
  }));

  const fillStyle = useAnimatedStyle(() => ({
    width: Math.max(0, progress.value * BAR_WIDTH),
  }));

  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: interpolate(
          shimmer.value,
          [0, 1],
          [-70, BAR_WIDTH],
          Extrapolation.CLAMP
        ),
      },
    ],
  }));

  const msgStyle = useAnimatedStyle(() => ({
    opacity: msgOpacity.value,
  }));

  /* ────────────────────────────── Theme ────────────────────────────── */

  const themeBg = isDark ? "#100E0C" : "#FFF8EE";
  const primaryText = isDark ? "#F8EFE3" : "#2D2119";
  const secondaryText = isDark ? "#A89E94" : "#8F8983";
  const trackBg = isDark ? "#2A2724" : "#EBDCCB";

  const bgGradient = isDark
    ? (["#13100D", "#100E0C", "#080706"] as const)
    : (["#FFFBF4", "#FFF3E2", "#FFFDF8"] as const);

  const robotSource = isDark
    ? require("../../assets/images/splash/splash-robot-dark.png")
    : require("../../assets/images/splash/splash-robot-light.png");

  return (
    <Animated.View
      style={[styles.overlay, { backgroundColor: themeBg }, rootStyle]}
      accessibilityRole="progressbar"
      accessibilityLabel="CookVerse is loading"
    >
      <LinearGradient
        colors={bgGradient}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <StatusBar style={isDark ? "light" : "dark"} />

      <Animated.View style={[styles.fill, exitScaleStyle]}>
        {/* Drifting ingredient confetti */}
        <View style={styles.particleLayer} pointerEvents="none">
          {PARTICLES.map((spec, i) => (
            <FloatingParticle key={i} spec={spec} paused={reduceMotion} />
          ))}
        </View>

        <SafeAreaView style={styles.safeArea}>
          <Animated.View style={[styles.content, contentStyle]}>
            {/* ── Branding ── */}
            <Animated.View style={[styles.branding, titleStyle]}>
              <View style={styles.logoRow}>
                <Animated.Image
                  source={require("../../assets/images/splash/splash-logo-hat.png")}
                  style={[styles.logoHat, hatStyle]}
                  resizeMode="contain"
                />
                <Text style={styles.brandTitle}>
                  <Text style={{ color: primaryText }}>Cook</Text>
                  <Text style={{ color: ACCENT }}>Verse</Text>
                </Text>
              </View>
              <Text style={[styles.tagline, { color: secondaryText }]}>
                COOK · CREATE · NOURISH
              </Text>
            </Animated.View>

            {/* ── Mascot stage ── */}
            <View style={styles.stage}>
              {/* Outer orbit ring */}
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.ringBase,
                  {
                    width: RING_OUTER,
                    height: RING_OUTER,
                    marginLeft: -RING_OUTER / 2,
                    marginTop: -RING_OUTER / 2,
                  },
                  orbitBStyle,
                ]}
              >
                <Svg width={RING_OUTER} height={RING_OUTER}>
                  <Circle
                    cx={RING_OUTER / 2}
                    cy={RING_OUTER / 2}
                    r={RING_OUTER / 2 - 1}
                    stroke={ACCENT}
                    strokeOpacity={0.14}
                    strokeWidth={1}
                    strokeDasharray="2 12"
                    fill="none"
                  />
                  <Circle
                    cx={RING_OUTER / 2}
                    cy={4}
                    r={2.5}
                    fill={ACCENT}
                    fillOpacity={0.55}
                  />
                </Svg>
              </Animated.View>

              {/* Inner orbit ring */}
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.ringBase,
                  {
                    width: RING_INNER,
                    height: RING_INNER,
                    marginLeft: -RING_INNER / 2,
                    marginTop: -RING_INNER / 2,
                  },
                  orbitAStyle,
                ]}
              >
                <Svg width={RING_INNER} height={RING_INNER}>
                  <Circle
                    cx={RING_INNER / 2}
                    cy={RING_INNER / 2}
                    r={RING_INNER / 2 - 1}
                    stroke={ACCENT}
                    strokeOpacity={0.26}
                    strokeWidth={1}
                    strokeDasharray="3 9"
                    fill="none"
                  />
                  <Circle
                    cx={RING_INNER / 2}
                    cy={3}
                    r={3.5}
                    fill={ACCENT}
                    fillOpacity={0.9}
                  />
                  <Circle
                    cx={RING_INNER - 3}
                    cy={RING_INNER / 2}
                    r={2}
                    fill={ACCENT}
                    fillOpacity={0.5}
                  />
                </Svg>
              </Animated.View>

              {/* Breathing radial glow */}
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.glowBase,
                  {
                    width: GLOW_SIZE,
                    height: GLOW_SIZE,
                    marginLeft: -GLOW_SIZE / 2,
                    marginTop: -GLOW_SIZE / 2,
                  },
                  glowStyle,
                ]}
              >
                <Svg width={GLOW_SIZE} height={GLOW_SIZE}>
                  <Defs>
                    <RadialGradient id="splashGlow" cx="50%" cy="50%" r="50%">
                      <Stop offset="0" stopColor={ACCENT} stopOpacity={0.5} />
                      <Stop
                        offset="0.55"
                        stopColor={ACCENT}
                        stopOpacity={0.16}
                      />
                      <Stop offset="1" stopColor={ACCENT} stopOpacity={0} />
                    </RadialGradient>
                  </Defs>
                  <Circle
                    cx={GLOW_SIZE / 2}
                    cy={GLOW_SIZE / 2}
                    r={GLOW_SIZE / 2}
                    fill="url(#splashGlow)"
                  />
                </Svg>
              </Animated.View>

              {/* Celebration sparks */}
              <View style={styles.sparkLayer} pointerEvents="none">
                {Array.from({ length: 8 }).map((_, i) => (
                  <Spark
                    key={i}
                    index={i}
                    total={8}
                    burst={burst}
                    color={i % 2 === 0 ? ACCENT : ACCENT_SOFT}
                  />
                ))}
              </View>

              {/* Mascot */}
              <Animated.View style={mascotStyle}>
                <Image
                  source={robotSource}
                  style={styles.robot}
                  resizeMode="contain"
                />
              </Animated.View>
            </View>

            {/* ── Footer: status + progress ── */}
            <View style={styles.footer}>
              <Animated.Text
                style={[styles.message, { color: primaryText }, msgStyle]}
              >
                {lines[lineIndex]}
              </Animated.Text>

              <View style={[styles.track, { backgroundColor: trackBg }]}>
                <Animated.View style={[styles.fillBar, fillStyle]}>
                  <LinearGradient
                    colors={[ACCENT_DEEP, ACCENT, "#FFC773"] as const}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={StyleSheet.absoluteFill}
                  />
                  <Animated.View style={[styles.shimmer, shimmerStyle]}>
                    <LinearGradient
                      colors={
                        [
                          "rgba(255,255,255,0)",
                          "rgba(255,255,255,0.55)",
                          "rgba(255,255,255,0)",
                        ] as const
                      }
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={StyleSheet.absoluteFill}
                    />
                  </Animated.View>
                </Animated.View>
              </View>
            </View>
          </Animated.View>
        </SafeAreaView>
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 99999,
  },
  fill: {
    flex: 1,
  },
  particleLayer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: "hidden",
  },
  particle: {
    position: "absolute",
    top: 0,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingTop: Platform.OS === "android" ? 18 : 10,
    paddingBottom: Platform.OS === "android" ? 40 : 52,
  },

  /* Branding */
  branding: {
    alignItems: "center",
    marginTop: Platform.OS === "ios" ? 10 : 6,
  },
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  logoHat: {
    width: 38,
    height: 38,
    marginRight: 9,
  },
  brandTitle: {
    fontSize: 32,
    fontWeight: "800",
    letterSpacing: -0.7,
  },
  tagline: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 3.1,
    marginTop: 8,
  },

  /* Mascot stage */
  stage: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  ringBase: {
    position: "absolute",
    top: "50%",
    left: "50%",
  },
  glowBase: {
    position: "absolute",
    top: "50%",
    left: "50%",
  },
  sparkLayer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  spark: {
    position: "absolute",
  },
  robot: {
    width: MASCOT_WIDTH,
    height: MASCOT_HEIGHT,
  },

  /* Footer */
  footer: {
    alignItems: "center",
    width: "100%",
    marginBottom: Platform.OS === "ios" ? 24 : 16,
  },
  message: {
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: -0.1,
    textAlign: "center",
    marginBottom: 18,
    minHeight: 22,
  },
  track: {
    width: BAR_WIDTH,
    height: 7,
    borderRadius: 999,
    overflow: "hidden",
  },
  fillBar: {
    height: "100%",
    borderRadius: 999,
    overflow: "hidden",
  },
  shimmer: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 70,
  },
});

export default AnimatedSplashScreen;
