import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator, Image } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { authService } from "../../services/authService";

export default function AuthCallbackScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { loginUser } = useAuth();
  const params = useLocalSearchParams<{ token?: string; error?: string }>();
  const [statusText, setStatusText] = useState("Securing CookVerse session...");
  const [errorText, setErrorText] = useState("");

  useEffect(() => {
    let isCancelled = false;

    async function processCallback() {
      const token = params.token;
      const error = params.error;

      if (error) {
        setErrorText(decodeURIComponent(error));
        setTimeout(() => {
          if (!isCancelled) router.replace("/(auth)/login");
        }, 2500);
        return;
      }

      if (!token) {
        setErrorText("Authentication token missing. Returning to login.");
        setTimeout(() => {
          if (!isCancelled) router.replace("/(auth)/login");
        }, 2000);
        return;
      }

      try {
        setStatusText("Preparing your personalized kitchen...");
        const res = await authService.handleAuthCallbackToken(token);

        if (isCancelled) return;

        if (res.success && res.user) {
          loginUser(res.user);
          setTimeout(() => {
            if (!isCancelled) router.replace("/(tabs)");
          }, 300);
        } else {
          setErrorText(res.message || "Failed to finalize authentication.");
          setTimeout(() => {
            if (!isCancelled) router.replace("/(auth)/login");
          }, 2500);
        }
      } catch (err: any) {
        if (isCancelled) return;
        console.error("Mobile auth callback error:", err);
        setErrorText(err?.message || "An error occurred during authentication.");
        setTimeout(() => {
          if (!isCancelled) router.replace("/(auth)/login");
        }, 2500);
      }
    }

    processCallback();

    return () => {
      isCancelled = true;
    };
  }, [params.token, params.error, router, loginUser]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? "light" : "dark"} />
      <View style={styles.content}>
        <Image
          source={require("../../assets/onlylogo.png")}
          style={styles.logo}
          resizeMode="contain"
        />

        {errorText ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorTitle}>Sign-In Notice</Text>
            <Text style={styles.errorMessage}>{errorText}</Text>
          </View>
        ) : (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} style={styles.spinner} />
            <Text style={[styles.statusText, { color: colors.textPrimary }]}>
              {statusText}
            </Text>
            <Text style={[styles.subText, { color: colors.textSecondary }]}>
              Syncing your Google credentials with CookVerse Cloud
            </Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    alignItems: "center",
    paddingHorizontal: 32,
    maxWidth: 360,
  },
  logo: {
    width: 64,
    height: 64,
    marginBottom: 32,
  },
  loadingContainer: {
    alignItems: "center",
  },
  spinner: {
    marginBottom: 18,
  },
  statusText: {
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 8,
  },
  subText: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 18,
  },
  errorContainer: {
    alignItems: "center",
    backgroundColor: "rgba(239, 68, 68, 0.12)",
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.25)",
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#EF4444",
    marginBottom: 6,
  },
  errorMessage: {
    fontSize: 13,
    color: "#EF4444",
    textAlign: "center",
    lineHeight: 18,
  },
});
