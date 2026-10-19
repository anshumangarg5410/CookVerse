import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  ChevronLeft,
  Mail,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
} from "lucide-react-native";
import { authService } from "../../services/authService";
import { useTheme } from "../../context/ThemeContext";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleReset = async () => {
    if (loading) return;
    setErrorMessage("");
    setSuccessMessage("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage("Please enter your email address.");
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setErrorMessage("Please enter a valid email address.");
      return false;
    }

    setLoading(true);

    try {
      const res = await authService.resetPassword(trimmedEmail);
      if (res.success) {
        setSuccessMessage(
          res.message || "Password reset instructions have been sent to your email."
        );
      } else {
        setErrorMessage(res.message || "Could not process password reset request.");
      }
    } catch {
      setErrorMessage("Unable to connect to CookVerse. Please check your internet connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? "light" : "dark"} />

      {/* Top Header */}
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          activeOpacity={0.7}
          style={[
            styles.backButton,
            { backgroundColor: isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.06)" },
          ]}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <ChevronLeft size={24} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardContainer}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header Title */}
          <View style={styles.headerSection}>
            <Text style={[styles.mainHeading, { color: colors.textPrimary }]}>
              Reset <Text style={styles.orangeText}>Password 🔑</Text>
            </Text>
            <Text style={[styles.subHeading, { color: colors.textSecondary }]}>
              Enter your email address and we'll send you instructions to reset your password.
            </Text>
          </View>

          {/* Form */}
          <View style={styles.formContainer}>
            <View
              style={[
                styles.inputWrapper,
                {
                  backgroundColor: isDark ? "#191613" : "#FFFFFF",
                  borderColor: isDark ? "#332C25" : "#EFE6D9",
                },
              ]}
            >
              <Mail size={18} color={isDark ? "#B5AAA0" : "#8E8277"} style={styles.inputIcon} />
              <TextInput
                value={email}
                onChangeText={(val) => {
                  setEmail(val);
                  if (errorMessage) setErrorMessage("");
                }}
                placeholder="Enter your email"
                placeholderTextColor={isDark ? "#7A726A" : "#A89E94"}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                style={[styles.textInput, { color: colors.textPrimary }]}
              />
            </View>

            {/* Error Banner */}
            {errorMessage ? (
              <View style={styles.errorBox}>
                <AlertCircle size={16} color="#EF4444" style={styles.alertIcon} />
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            ) : null}

            {/* Success Banner */}
            {successMessage ? (
              <View style={styles.successBox}>
                <CheckCircle2 size={16} color="#20A45A" style={styles.alertIcon} />
                <Text style={styles.successText}>{successMessage}</Text>
              </View>
            ) : null}

            {/* Send Reset Link Button */}
            <TouchableOpacity
              onPress={handleReset}
              disabled={loading}
              activeOpacity={0.88}
              style={[
                styles.sendButton,
                { backgroundColor: colors.primary },
                loading && styles.buttonDisabled,
              ]}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <View style={styles.buttonContent}>
                  <Text style={styles.sendButtonText}>Send Reset Link</Text>
                  <ArrowRight size={18} color="#FFFFFF" strokeWidth={2.4} />
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Footer Navigation */}
          <View style={styles.footerContainer}>
            <TouchableOpacity
              onPress={() => router.replace("/(auth)/login")}
              activeOpacity={0.7}
              style={styles.backLink}
            >
              <Text style={[styles.backLinkText, { color: colors.primary }]}>← Back to Login</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0D0C0A",
  },
  topBar: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
    height: 48,
    justifyContent: "center",
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  keyboardContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 36,
    justifyContent: "space-between",
  },
  headerSection: {
    marginBottom: 32,
  },
  mainHeading: {
    fontSize: 26,
    fontWeight: "800",
    color: "#FFF4E6",
    letterSpacing: -0.4,
  },
  orangeText: {
    color: "#FF9826",
  },
  subHeading: {
    fontSize: 14,
    color: "#B5AAA0",
    marginTop: 8,
    lineHeight: 20,
  },
  formContainer: {
    width: "100%",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#191613",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#332C25",
    paddingHorizontal: 16,
    height: 54,
    marginBottom: 16,
  },
  inputIcon: {
    marginRight: 12,
  },
  textInput: {
    flex: 1,
    color: "#FFF4E6",
    fontSize: 15,
    height: "100%",
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(239, 68, 68, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.3)",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 16,
    gap: 8,
  },
  alertIcon: {
    flexShrink: 0,
  },
  errorText: {
    color: "#F87171",
    fontSize: 13,
    flex: 1,
    lineHeight: 18,
  },
  successBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(32, 164, 90, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(32, 164, 90, 0.3)",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 16,
    gap: 8,
  },
  successText: {
    color: "#43C85A",
    fontSize: 13,
    flex: 1,
    lineHeight: 18,
  },
  sendButton: {
    height: 52,
    borderRadius: 26,
    backgroundColor: "#FF9826",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#FF9826",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 6,
    marginTop: 6,
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sendButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  footerContainer: {
    marginTop: 36,
    alignItems: "center",
  },
  backLink: {
    paddingVertical: 8,
  },
  backLinkText: {
    color: "#FF9826",
    fontSize: 14,
    fontWeight: "600",
  },
});
