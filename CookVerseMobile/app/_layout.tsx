import React, { useState, useEffect } from "react";
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ThemeProvider, useTheme } from "../context/ThemeContext";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { UpdateProvider } from "../context/UpdateContext";
import { BackendHealthProvider } from "../context/BackendHealthContext";
import { AuthModal } from "../components/AuthModal";
import { UpdateNotification } from "../components/UpdateNotification";
import { BackendOfflineModal } from "../components/common/BackendOfflineModal";
import { AnimatedSplashScreen } from "../components/splash/AnimatedSplashScreen";
import { AuthLoadingScreen } from "../components/AuthLoadingScreen";

function AuthGatekeeper() {
  const { isLoggedIn, isLoading, hasSeenOnboarding, hasCompletedPersonalization } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === "(auth)";

    if (!isLoggedIn) {
      if (!inAuthGroup) {
        if (!hasSeenOnboarding) {
          router.replace("/(auth)/onboarding");
        } else {
          router.replace("/(auth)/login");
        }
      }
    } else {
      // User is logged in
      if (!hasCompletedPersonalization) {
        const onPersonalization =
          segments[0] === "(auth)" && segments[1] === "personalization";
        if (!onPersonalization) {
          router.replace("/(auth)/personalization");
        }
      } else if (inAuthGroup) {
        // Logged-in user should not remain on auth screens
        router.replace("/(tabs)");
      }
    }
  }, [isLoggedIn, isLoading, hasSeenOnboarding, hasCompletedPersonalization, segments]);

  return null;
}

function RootNavigator() {
  const { colors, isDark } = useTheme();
  const { isLoading } = useAuth();

  if (isLoading) {
    return <AuthLoadingScreen />;
  }

  return (
    <>
      <StatusBar style={isDark ? "light" : "dark"} />
      <AuthGatekeeper />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: "slide_from_right",
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="recipe/[id]"
          options={{
            headerShown: false,
            presentation: "card",
          }}
        />
        <Stack.Screen
          name="product/[barcode]"
          options={{
            headerShown: false,
            presentation: "card",
          }}
        />
        <Stack.Screen
          name="saved-recipes"
          options={{
            headerShown: false,
            presentation: "card",
          }}
        />
        <Stack.Screen
          name="shopping-list"
          options={{
            headerShown: false,
            presentation: "card",
          }}
        />
        <Stack.Screen
          name="nutrition"
          options={{
            headerShown: false,
            presentation: "card",
          }}
        />
        <Stack.Screen
          name="diet-planner"
          options={{
            headerShown: false,
            presentation: "card",
          }}
        />
        <Stack.Screen
          name="settings"
          options={{
            headerShown: false,
            presentation: "card",
          }}
        />
        <Stack.Screen
          name="notifications"
          options={{
            headerShown: false,
            presentation: "card",
          }}
        />
        <Stack.Screen
          name="edit-profile"
          options={{
            headerShown: false,
            presentation: "card",
          }}
        />
      </Stack>
      <AuthModal />
    </>
  );
}

function AppStartupOverlay({ onFinish }: { onFinish: () => void }) {
  const { isLoading } = useAuth();
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);

  useEffect(() => {
    // Brief entrance window (~900ms) to allow mascot animation to enter smoothly without flashing
    const timer = setTimeout(() => {
      setMinTimeElapsed(true);
    }, 900);
    return () => clearTimeout(timer);
  }, []);

  const isReady = !isLoading && minTimeElapsed;

  return (
    <AnimatedSplashScreen
      isReady={isReady}
      onFinish={onFinish}
    />
  );
}

export default function RootLayout() {
  const [isSplashComplete, setIsSplashComplete] = useState(false);

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <BackendHealthProvider>
          <AuthProvider>
            <UpdateProvider>
              <RootNavigator />
              <UpdateNotification />
              <BackendOfflineModal />
              {!isSplashComplete && (
                <AppStartupOverlay onFinish={() => setIsSplashComplete(true)} />
              )}
            </UpdateProvider>
          </AuthProvider>
        </BackendHealthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
