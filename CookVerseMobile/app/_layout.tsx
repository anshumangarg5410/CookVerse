import React, { useState } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ThemeProvider, useTheme } from "../context/ThemeContext";
import { AuthProvider } from "../context/AuthContext";
import { UpdateProvider } from "../context/UpdateContext";
import { AuthModal } from "../components/AuthModal";
import { UpdateNotification } from "../components/UpdateNotification";
import { AnimatedSplashScreen } from "../components/splash/AnimatedSplashScreen";

function RootNavigator() {
  const { colors, isDark } = useTheme();

  return (
    <>
      <StatusBar style={isDark ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: "slide_from_right",
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="recipe/[id]"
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

export default function RootLayout() {
  const [isSplashComplete, setIsSplashComplete] = useState(false);

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <UpdateProvider>
            <RootNavigator />
            <UpdateNotification />
            {!isSplashComplete && (
              <AnimatedSplashScreen
                onFinish={() => setIsSplashComplete(true)}
                durationMs={2800}
              />
            )}
          </UpdateProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

