import React, { useEffect } from "react";
import { useRouter } from "expo-router";
import { useAuth } from "../context/AuthContext";
import { AuthLoadingScreen } from "../components/AuthLoadingScreen";

export default function AppIndex() {
  const router = useRouter();
  const {
    isLoggedIn,
    isLoading,
    hasSeenOnboarding,
    hasCompletedPersonalization,
  } = useAuth();

  useEffect(() => {
    if (isLoading) return;

    if (!isLoggedIn) {
      if (!hasSeenOnboarding) {
        router.replace("/(auth)/onboarding");
      } else {
        router.replace("/(auth)/login");
      }
    } else {
      if (!hasCompletedPersonalization) {
        router.replace("/(auth)/personalization");
      } else {
        router.replace("/(tabs)");
      }
    }
  }, [isLoading, isLoggedIn, hasSeenOnboarding, hasCompletedPersonalization]);

  return <AuthLoadingScreen />;
}
