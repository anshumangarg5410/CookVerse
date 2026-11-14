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
  Alert,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  ChevronLeft,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Check,
  AlertCircle,
  CheckCircle2,
} from "lucide-react-native";
import { useAuth } from "../../context/AuthContext";
import { useBackendHealth } from "../../context/BackendHealthContext";
import { useTheme } from "../../context/ThemeContext";
import { authService } from "../../services/authService";
import { GoogleIcon } from "../../components/common/GoogleIcon";

export default function RegisterScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { loginUser } = useAuth();
  const { isHealthy, waitForReady } = useBackendHealth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(true);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [waitingForServer, setWaitingForServer] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const validate = (): boolean => {
    if (!name.trim()) {
      setErrorMessage("Please enter your full name.");
      return false;
    }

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
      setErrorMessage("Please enter a password.");
      return false;
    }

    if (password.length < 6) {
      setErrorMessage("Password must be at least 6 characters long.");
      return false;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return false;
    }

    if (!agreeTerms) {
      setErrorMessage("Please agree to the Terms of Service & Privacy Policy.");
      return false;
    }

    return true;
  };

  const handleRegister = async () => {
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

      const res = await authService.register(name.trim(), email.trim(), password);

      if (res.success && res.user) {
        setSuccessMessage("Account created successfully!");
        // Log in user as new registration so personalization is triggered
        loginUser(res.user, true);

        setTimeout(() => {
          router.replace("/(auth)/personalization");
        }, 500);
      } else {
        const errorText = res.message || "Registration failed. Please check your details.";
        setErrorMessage(errorText);
      }
    } catch {
      setErrorMessage("Unable to connect to CookVerse. Please check your internet connection.");
    } finally {
      setLoading(false);
    }
  };

  const showTermsInfo = () => {
    Alert.alert(
      "Terms & Privacy",
      "CookVerse values your privacy. Your recipes, meal plans, and nutritional preferences are securely synchronized and never sold to third parties.",
      [{ text: "Understood" }]
    );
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
          {/* Header Title */}
          <View style={styles.headerSection}>
            <Text style={[styles.mainHeading, { color: colors.textPrimary }]}>
              Create <Text style={styles.orangeText}>Your Account</Text>
            </Text>
            <Text style={[styles.subHeading, { color: colors.textSecondary }]}>
              Join CookVerse and start your healthy cooking journey.
            </Text>
          </View>

          {/* Form Fields */}
          <View style={styles.formContainer}>
            {/* Full Name */}
            <View
              style={[
                styles.inputWrapper,
                {
                  backgroundColor: isDark ? "#191613" : "#FFFFFF",
                  borderColor: isDark ? "#332C25" : "#EFE6D9",
                },
              ]}
            >
              <User size={18} color={isDark ? "#B5AAA0" : "#8E8277"} style={styles.inputIcon} />
              <TextInput
                value={name}
                onChangeText={(val) => {
                  setName(val);
                  if (errorMessage) setErrorMessage("");
                }}
                placeholder="Full Name"
                placeholderTextColor={isDark ? "#7A726A" : "#A89E94"}
                autoCapitalize="words"
                autoCorrect={false}
                style={[styles.textInput, { color: colors.textPrimary }]}
              />
            </View>

            {/* Email Address */}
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

            {/* Password */}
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
                placeholder="Password (6+ chars)"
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

            {/* Confirm Password */}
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
                value={confirmPassword}
                onChangeText={(val) => {
                  setConfirmPassword(val);
                  if (errorMessage) setErrorMessage("");
                }}
                placeholder="Confirm Password"
                placeholderTextColor={isDark ? "#7A726A" : "#A89E94"}
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
                style={[styles.textInput, { color: colors.textPrimary }]}
              />
              <TouchableOpacity
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                activeOpacity={0.7}
                style={styles.eyeToggle}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                {showConfirmPassword ? (
                  <EyeOff size={18} color={isDark ? "#B5AAA0" : "#8E8277"} />
                ) : (
                  <Eye size={18} color={isDark ? "#B5AAA0" : "#8E8277"} />
                )}
              </TouchableOpacity>
            </View>

            {/* Terms of Service Checkbox */}
            <TouchableOpacity
              onPress={() => setAgreeTerms(!agreeTerms)}
              activeOpacity={0.8}
              style={styles.termsRow}
            >
              <View style={[styles.checkbox, agreeTerms && styles.checkboxActive]}>
                {agreeTerms && <Check size={12} color="#0D0C0A" strokeWidth={3} />}
              </View>
              <Text style={[styles.termsText, { color: colors.textSecondary }]}>
                I agree to the{" "}
                <Text style={styles.termsLink} onPress={showTermsInfo}>
                  Terms of Service
                </Text>{" "}
                and{" "}
                <Text style={styles.termsLink} onPress={showTermsInfo}>
                  Privacy Policy
                </Text>
              </Text>
            </TouchableOpacity>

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

            {/* Create Account Button */}
            <TouchableOpacity
              onPress={handleRegister}
              disabled={loading || waitingForServer}
              activeOpacity={0.88}
              style={[
                styles.createButton,
                { backgroundColor: colors.primary },
                (loading || waitingForServer) && styles.buttonDisabled,
              ]}
            >
              {waitingForServer ? (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <ActivityIndicator size="small" color="#FFFFFF" />
                  <Text style={styles.createButtonText}>Connecting to kitchen...</Text>
                </View>
              ) : loading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.createButtonText}>Create Account</Text>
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

          {/* Footer Navigation */}
          <View style={styles.footerContainer}>
            <TouchableOpacity
              onPress={() => router.push("/(auth)/login")}
              activeOpacity={0.7}
              style={styles.logInLinkRow}
            >
              <Text style={[styles.footerText, { color: colors.textSecondary }]}>
                Already have an account?{" "}
                <Text style={[styles.logInLinkText, { color: colors.primary }]}>Log In</Text>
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
    paddingTop: 8,
    paddingBottom: 36,
    justifyContent: "space-between",
  },
  headerSection: {
    marginTop: 8,
    marginBottom: 24,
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
    fontSize: 13.5,
    color: "#B5AAA0",
    marginTop: 6,
    lineHeight: 19,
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
    height: 52,
    marginBottom: 14,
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
  termsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 12,
    gap: 10,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: "#7A726A",
    backgroundColor: "#191613",
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxActive: {
    backgroundColor: "#FF9826",
    borderColor: "#FF9826",
  },
  termsText: {
    flex: 1,
    color: "#B5AAA0",
    fontSize: 12.5,
    lineHeight: 18,
  },
  termsLink: {
    color: "#FF9826",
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
    marginBottom: 14,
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
    marginBottom: 14,
    gap: 8,
  },
  successText: {
    color: "#43C85A",
    fontSize: 13,
    flex: 1,
    lineHeight: 18,
  },
  createButton: {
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
    marginTop: 8,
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
  buttonDisabled: {
    opacity: 0.65,
  },
  createButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  footerContainer: {
    marginTop: 28,
    alignItems: "center",
  },
  logInLinkRow: {
    paddingVertical: 8,
  },
  footerText: {
    color: "#B5AAA0",
    fontSize: 14,
  },
  logInLinkText: {
    color: "#FF9826",
    fontWeight: "700",
  },
});
