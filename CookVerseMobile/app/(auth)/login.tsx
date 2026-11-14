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
  Image,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  ChevronLeft,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
} from "lucide-react-native";
import { useAuth } from "../../context/AuthContext";
import { useBackendHealth } from "../../context/BackendHealthContext";
import { useTheme } from "../../context/ThemeContext";
import { authService } from "../../services/authService";
import { GoogleIcon } from "../../components/common/GoogleIcon";

export default function LoginScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { loginUser } = useAuth();
  const { isHealthy, waitForReady } = useBackendHealth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [waitingForServer, setWaitingForServer] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const validate = (): boolean => {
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

    if (!password) {
      setErrorMessage("Please enter your password.");
      return false;
    }

    if (password.length < 6) {
      setErrorMessage("Password must be at least 6 characters.");
      return false;
    }

    return true;
  };

  const handleLogin = async () => {
    if (loading) return;
    setErrorMessage("");
    setSuccessMessage("");

    if (!validate()) return;

    setLoading(true);

    try {
      if (!isHealthy) {
        setWaitingForServer(true);
        const ready = await waitForReady(45000);
        setWaitingForServer(false);

        if (!ready) {
          setLoading(false);
          setErrorMessage("Our server is taking a little longer to wake up. Please wait a moment and try again.");
          return;
        }
      }

      const res = await authService.login(email.trim(), password, true);

      if (res.success && res.user) {
        setSuccessMessage("Welcome back to CookVerse!");
        // Update context
        loginUser(res.user);

        // Allow token persistence and smooth navigation
        setTimeout(() => {
          router.replace("/(tabs)");
        }, 500);
      } else {
        setErrorMessage(res.message || "Invalid email or password. Please try again.");
      }
    } catch {
      setErrorMessage("Unable to connect to CookVerse. Please check your internet connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setErrorMessage("");
      await authService.initiateGoogleLogin();
    } catch {
      setErrorMessage("Unable to open Google sign-in. Please try again.");
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? "light" : "dark"} />

      {/* Top Header */}
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => {
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace("/(auth)/onboarding");
            }
          }}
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
          {/* Logo & Brand Header */}
          <View style={styles.brandHeader}>
            <Image
              source={require("../../assets/onlylogo.png")}
              style={styles.logoIcon}
              resizeMode="contain"
            />
            <Text style={[styles.brandTitle, { color: colors.textPrimary }]}>CookVerse</Text>
          </View>

          {/* Heading */}
          <View style={styles.headingSection}>
            <Text style={[styles.mainHeading, { color: colors.textPrimary }]}>
              Welcome <Text style={styles.orangeText}>Back!</Text>
            </Text>
            <Text style={[styles.subHeading, { color: colors.textSecondary }]}>
              Log in to continue your cooking journey.
            </Text>
          </View>

          {/* Input Fields */}
          <View style={styles.formContainer}>
            {/* Email Field */}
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
                placeholder="Email address"
                placeholderTextColor={isDark ? "#7A726A" : "#A89E94"}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                style={[styles.textInput, { color: colors.textPrimary }]}
              />
            </View>

            {/* Password Field */}
            <View
              style={[
                styles.inputWrapper,
                {
                  backgroundColor: isDark ? "#191613" : "#FFFFFF",
                  borderColor: isDark ? "#332C25" : "#EFE6D9",
                },
              ]}
            >
              <Lock size={18} color={isDark ? "#B5AAA0" : "#8E8277"} style={styles.inputIcon} />
              <TextInput
                value={password}
                onChangeText={(val) => {
                  setPassword(val);
                  if (errorMessage) setErrorMessage("");
                }}
                placeholder="Password"
                placeholderTextColor={isDark ? "#7A726A" : "#A89E94"}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                style={[styles.textInput, { color: colors.textPrimary }]}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                activeOpacity={0.7}
                style={styles.eyeToggle}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                {showPassword ? (
                  <EyeOff size={18} color={isDark ? "#B5AAA0" : "#8E8277"} />
                ) : (
                  <Eye size={18} color={isDark ? "#B5AAA0" : "#8E8277"} />
                )}
              </TouchableOpacity>
            </View>

            {/* Forgot Password */}
            <View style={styles.forgotPasswordRow}>
              <TouchableOpacity
                onPress={() => router.push("/(auth)/forgot-password")}
                activeOpacity={0.7}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
              </TouchableOpacity>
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

            {/* Primary Log In Button */}
            <TouchableOpacity
              onPress={handleLogin}
              disabled={loading || waitingForServer}
              activeOpacity={0.88}
              style={[
                styles.loginButton,
                { backgroundColor: colors.primary },
                (loading || waitingForServer) && styles.buttonDisabled,
              ]}
            >
              {waitingForServer ? (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <ActivityIndicator size="small" color="#FFFFFF" />
                  <Text style={styles.loginButtonText}>Connecting to kitchen...</Text>
                </View>
              ) : loading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.loginButtonText}>Log In</Text>
              )}
            </TouchableOpacity>

            {/* OR CONTINUE WITH Divider */}
            <View style={styles.dividerRow}>
              <View
                style={[
                  styles.dividerLine,
                  { backgroundColor: isDark ? "#28231D" : "#EFE6D9" },
                ]}
              />
              <Text
                style={[
                  styles.dividerText,
                  { color: isDark ? "#7A726A" : "#A89E94" },
                ]}
              >
                OR CONTINUE WITH
              </Text>
              <View
                style={[
                  styles.dividerLine,
                  { backgroundColor: isDark ? "#28231D" : "#EFE6D9" },
                ]}
              />
            </View>

            {/* Google Sign In Button */}
            <TouchableOpacity
              onPress={handleGoogleLogin}
              disabled={loading || waitingForServer}
              activeOpacity={0.85}
              style={[
                styles.googleButton,
                {
                  backgroundColor: isDark ? "#191613" : "#FFFFFF",
                  borderColor: isDark ? "#332C25" : "#EFE6D9",
                },
              ]}
            >
              <GoogleIcon size={18} />
              <Text style={[styles.googleButtonText, { color: colors.textPrimary }]}>
                Continue with Google
              </Text>
            </TouchableOpacity>
          </View>

          {/* Footer Action */}
          <View style={styles.footerContainer}>
            <TouchableOpacity
              onPress={() => router.push("/(auth)/register")}
              activeOpacity={0.7}
              style={styles.signUpLinkRow}
            >
              <Text style={[styles.footerText, { color: colors.textSecondary }]}>
                Don't have an account?{" "}
                <Text style={[styles.signUpLinkText, { color: colors.primary }]}>Sign Up</Text>
              </Text>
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
  brandHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginBottom: 28,
  },
  logoIcon: {
    width: 38,
    height: 38,
  },
  brandTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#FFF4E6",
    letterSpacing: -0.4,
  },
  headingSection: {
    marginBottom: 32,
    alignItems: "center",
  },
  mainHeading: {
    fontSize: 28,
    fontWeight: "800",
    color: "#FFF4E6",
    letterSpacing: -0.5,
    textAlign: "center",
  },
  orangeText: {
    color: "#FF9826",
  },
  subHeading: {
    fontSize: 14,
    color: "#B5AAA0",
    marginTop: 8,
    textAlign: "center",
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
  eyeToggle: {
    padding: 6,
  },
  forgotPasswordRow: {
    alignItems: "flex-end",
    marginBottom: 20,
    marginTop: -4,
  },
  forgotPasswordText: {
    color: "#FF9826",
    fontSize: 13,
    fontWeight: "600",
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
  loginButton: {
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
  loginButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 18,
    gap: 12,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  googleButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    height: 52,
    borderRadius: 26,
    borderWidth: 1,
  },
  googleButtonText: {
    fontSize: 15,
    fontWeight: "600",
  },
  footerContainer: {
    marginTop: 36,
    alignItems: "center",
  },
  signUpLinkRow: {
    paddingVertical: 8,
  },
  footerText: {
    color: "#B5AAA0",
    fontSize: 14,
  },
  signUpLinkText: {
    color: "#FF9826",
    fontWeight: "700",
  },
});
