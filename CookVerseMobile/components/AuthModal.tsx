import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  Image,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  useColorScheme,
} from "react-native";
import {
  X,
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  ArrowRight,
  Sparkles,
  Check,
  AlertCircle,
  ShieldCheck,
} from "lucide-react-native";

import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { useBackendHealth } from "../context/BackendHealthContext";
import { authService } from "../services/authService";
import { Colors } from "../constants/Colors";
import { Layout } from "../constants/Layout";

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, authTab, closeAuth, setAuthTab, loginUser } = useAuth();
  const { isHealthy, waitForReady } = useBackendHealth();
  const { isDark } = useTheme();

  // "auth" | "forgotPassword"
  const [viewMode, setViewMode] = useState<"auth" | "forgotPassword">("auth");

  // Form Fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [agreeTerms, setAgreeTerms] = useState(true);

  // Password visibility
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Feedback states
  const [loading, setLoading] = useState(false);
  const [waitingForServer, setWaitingForServer] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [socialNotice, setSocialNotice] = useState("");

  // Reset errors and view when modal re-opens or tab changes
  useEffect(() => {
    if (isAuthModalOpen) {
      setViewMode("auth");
      setErrorMessage("");
      setSuccessMessage("");
      setSocialNotice("");
    }
  }, [isAuthModalOpen, authTab]);

  const handleTabSwitch = (tab: "login" | "signup") => {
    setAuthTab(tab);
    setViewMode("auth");
    setErrorMessage("");
    setSuccessMessage("");
    setSocialNotice("");
  };

  const validate = (): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (viewMode === "forgotPassword") {
      if (!email.trim()) {
        setErrorMessage("Please enter your email address.");
        return false;
      }
      if (!emailRegex.test(email.trim())) {
        setErrorMessage("Please provide a valid email address.");
        return false;
      }
      return true;
    }

    if (authTab === "signup" && !name.trim()) {
      setErrorMessage("Please enter your full name.");
      return false;
    }

    if (!email.trim()) {
      setErrorMessage("Please enter your email address.");
      return false;
    }

    if (!emailRegex.test(email.trim())) {
      setErrorMessage("Please enter a valid email address.");
      return false;
    }

    if (!password) {
      setErrorMessage("Please enter your password.");
      return false;
    }

    if (password.length < 6) {
      setErrorMessage("Password must be at least 6 characters long.");
      return false;
    }

    if (authTab === "signup") {
      if (password !== confirmPassword) {
        setErrorMessage("Passwords do not match.");
        return false;
      }
      if (!agreeTerms) {
        setErrorMessage("You must accept the Terms of Service to continue.");
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async () => {
    setErrorMessage("");
    setSuccessMessage("");
    setSocialNotice("");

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

      if (viewMode === "forgotPassword") {
        const res = await authService.resetPassword(email.trim());
        if (res.success) {
          setSuccessMessage(res.message || "Reset link sent to your email.");
        } else {
          setErrorMessage(res.message || "Could not send reset link.");
        }
      } else if (authTab === "login") {
        const res = await authService.login(email.trim(), password, rememberMe);
        if (res.success && res.user) {
          setSuccessMessage("Login successful! Welcome back.");
          setTimeout(() => {
            loginUser(res.user!);
          }, 800);
        } else {
          setErrorMessage(res.message || "Login failed.");
        }
      } else {
        const res = await authService.register(name.trim(), email.trim(), password);
        if (res.success && res.user) {
          setSuccessMessage("Account created successfully!");
          setTimeout(() => {
            loginUser(res.user!);
          }, 800);
        } else {
          setErrorMessage(res.message || "Sign up failed.");
        }
      }
    } catch {
      setErrorMessage("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSocialClick = (provider: string) => {
    setSocialNotice(`${provider} authentication is coming in the next update.`);
    setTimeout(() => setSocialNotice(""), 4000);
  };

  const themeStyles = {
    modalCard: {
      backgroundColor: isDark ? "#10131A" : "#FFFFFF",
      borderColor: isDark ? "rgba(255, 255, 255, 0.12)" : "rgba(0, 0, 0, 0.1)",
    },
    closeButton: {
      backgroundColor: isDark ? "rgba(24, 28, 38, 0.85)" : "rgba(241, 245, 249, 0.95)",
      borderColor: isDark ? "rgba(255, 255, 255, 0.15)" : "rgba(0, 0, 0, 0.1)",
    },
    closeIconColor: isDark ? Colors.textPrimary : "#0F172A",
    segmentedPill: {
      backgroundColor: isDark ? "#181C26" : "#F1F5F9",
      borderColor: isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.08)",
    },
    pillText: {
      color: isDark ? Colors.textMuted : "#64748B",
    },
    formTitle: {
      color: isDark ? Colors.textPrimary : "#0F172A",
    },
    formSubtitle: {
      color: isDark ? Colors.textSecondary : "#64748B",
    },
    inputContainer: {
      backgroundColor: isDark ? "#181C26" : "#F8FAFC",
      borderColor: isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.12)",
    },
    textInput: {
      color: isDark ? Colors.textPrimary : "#0F172A",
    },
    placeholderTextColor: isDark ? Colors.textMuted : "#94A3B8",
    inputIconColor: isDark ? Colors.textMuted : "#64748B",
    checkbox: {
      backgroundColor: isDark ? "#181C26" : "#FFFFFF",
      borderColor: isDark ? "rgba(255, 255, 255, 0.25)" : "rgba(0, 0, 0, 0.25)",
    },
    checkboxLabel: {
      color: isDark ? Colors.textSecondary : "#475569",
    },
    termsText: {
      color: isDark ? Colors.textSecondary : "#64748B",
    },
    dividerLine: {
      backgroundColor: isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.08)",
    },
    dividerText: {
      color: isDark ? Colors.textMuted : "#94A3B8",
    },
    socialBtn: {
      backgroundColor: isDark ? "#181C26" : "#F8FAFC",
      borderColor: isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)",
    },
    socialBtnText: {
      color: isDark ? Colors.textPrimary : "#0F172A",
    },
    footerRow: {
      borderTopColor: isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.08)",
    },
    footerTitle: {
      color: isDark ? Colors.textPrimary : "#0F172A",
    },
    footerDesc: {
      color: isDark ? Colors.textMuted : "#64748B",
    },
  };

  return (
    <Modal
      visible={isAuthModalOpen}
      transparent
      animationType="fade"
      onRequestClose={closeAuth}
    >
      <View style={styles.backdrop}>
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={closeAuth}
        />

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardContainer}
        >
          <View style={[styles.modalCard, themeStyles.modalCard]}>
            {/* Top Close Button */}
            <TouchableOpacity
              onPress={closeAuth}
              activeOpacity={0.8}
              style={[styles.closeButton, themeStyles.closeButton]}
            >
              <X size={16} color={themeStyles.closeIconColor} />
            </TouchableOpacity>

            {/* ── Robot Chef Artwork Banner ── */}
            <View style={styles.robotBannerContainer}>
              <Image
                source={require("../assets/loginRobot.png")}
                style={styles.robotImage}
                resizeMode="cover"
              />
              <View style={styles.bannerFadeOverlay} />
            </View>

            {/* ── Modal Form Content ── */}
            <ScrollView
              style={styles.scrollView}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Top Segmented Tab Switcher */}
              <View style={styles.tabSwitcherRow}>
                <View style={[styles.segmentedPill, themeStyles.segmentedPill]}>
                  <TouchableOpacity
                    onPress={() => handleTabSwitch("login")}
                    activeOpacity={0.8}
                    style={[
                      styles.pillTab,
                      authTab === "login" && viewMode === "auth" && styles.pillTabActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.pillText,
                        themeStyles.pillText,
                        authTab === "login" && viewMode === "auth" && styles.pillTextActive,
                      ]}
                    >
                      Login
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => handleTabSwitch("signup")}
                    activeOpacity={0.8}
                    style={[
                      styles.pillTab,
                      authTab === "signup" && viewMode === "auth" && styles.pillTabActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.pillText,
                        themeStyles.pillText,
                        authTab === "signup" && viewMode === "auth" && styles.pillTextActive,
                      ]}
                    >
                      Sign Up
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Radiant Sparkle */}
                <View style={styles.sparkleWrap}>
                  <Sparkles size={16} color={Colors.primary} />
                </View>
              </View>

              {/* ── FORGOT PASSWORD VIEW ── */}
              {viewMode === "forgotPassword" ? (
                <View>
                  <Text style={[styles.formTitle, themeStyles.formTitle]}>Reset Password 🔑</Text>
                  <Text style={[styles.formSubtitle, themeStyles.formSubtitle]}>
                    Enter your email to receive password reset instructions.
                  </Text>

                  <View style={[styles.inputContainer, themeStyles.inputContainer]}>
                    <Mail size={16} color={themeStyles.inputIconColor} style={styles.inputIcon} />
                    <TextInput
                      value={email}
                      onChangeText={(val) => {
                        setEmail(val);
                        if (errorMessage) setErrorMessage("");
                      }}
                      placeholder="Enter your email"
                      placeholderTextColor={themeStyles.placeholderTextColor}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      style={[styles.textInput, themeStyles.textInput]}
                    />
                  </View>

                  {errorMessage ? (
                    <View style={styles.errorBox}>
                      <AlertCircle size={14} color="#EF4444" style={styles.feedbackIcon} />
                      <Text style={styles.errorText}>{errorMessage}</Text>
                    </View>
                  ) : null}

                  {successMessage ? (
                    <View style={styles.successBox}>
                      <Check size={14} color="#10B981" style={styles.feedbackIcon} />
                      <Text style={styles.successText}>{successMessage}</Text>
                    </View>
                  ) : null}

                  <TouchableOpacity
                    onPress={handleSubmit}
                    disabled={loading}
                    activeOpacity={0.85}
                    style={[styles.primaryButton, loading && styles.buttonDisabled]}
                  >
                    {loading ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <View style={styles.buttonContentRow}>
                        <Text style={styles.primaryButtonText}>Send Reset Link</Text>
                        <ArrowRight size={16} color="#FFFFFF" />
                      </View>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => {
                      setViewMode("auth");
                      setErrorMessage("");
                    }}
                    style={styles.backLink}
                  >
                    <Text style={styles.backLinkText}>← Back to Login</Text>
                  </TouchableOpacity>
                </View>
              ) : authTab === "login" ? (
                /* ── LOGIN FORM ── */
                <View>
                  <Text style={[styles.formTitle, themeStyles.formTitle]}>Welcome Back 👋</Text>
                  <Text style={[styles.formSubtitle, themeStyles.formSubtitle]}>
                    Log in to continue your delicious journey with CookVerse.
                  </Text>

                  {/* Email Input */}
                  <View style={[styles.inputContainer, themeStyles.inputContainer]}>
                    <Mail size={16} color={themeStyles.inputIconColor} style={styles.inputIcon} />
                    <TextInput
                      value={email}
                      onChangeText={(val) => {
                        setEmail(val);
                        if (errorMessage) setErrorMessage("");
                      }}
                      placeholder="Enter your email"
                      placeholderTextColor={themeStyles.placeholderTextColor}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      style={[styles.textInput, themeStyles.textInput]}
                    />
                  </View>

                  {/* Password Input */}
                  <View style={[styles.inputContainer, themeStyles.inputContainer]}>
                    <Lock size={16} color={themeStyles.inputIconColor} style={styles.inputIcon} />
                    <TextInput
                      value={password}
                      onChangeText={(val) => {
                        setPassword(val);
                        if (errorMessage) setErrorMessage("");
                      }}
                      placeholder="Enter your password"
                      placeholderTextColor={themeStyles.placeholderTextColor}
                      secureTextEntry={!showPassword}
                      style={[styles.textInput, themeStyles.textInput]}
                    />
                    <TouchableOpacity
                      onPress={() => setShowPassword(!showPassword)}
                      style={styles.eyeToggle}
                    >
                      {showPassword ? (
                        <EyeOff size={16} color={themeStyles.inputIconColor} />
                      ) : (
                        <Eye size={16} color={themeStyles.inputIconColor} />
                      )}
                    </TouchableOpacity>
                  </View>

                  {/* Remember me & Forgot Password */}
                  <View style={styles.metaRow}>
                    <TouchableOpacity
                      onPress={() => setRememberMe(!rememberMe)}
                      activeOpacity={0.8}
                      style={styles.checkboxRow}
                    >
                      <View style={[styles.checkbox, themeStyles.checkbox, rememberMe && styles.checkboxActive]}>
                        {rememberMe ? <Check size={11} color="#0B0F17" strokeWidth={3} /> : null}
                      </View>
                      <Text style={[styles.checkboxLabel, themeStyles.checkboxLabel]}>Remember me</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => {
                        setViewMode("forgotPassword");
                        setErrorMessage("");
                      }}
                    >
                      <Text style={styles.forgotText}>Forgot password?</Text>
                    </TouchableOpacity>
                  </View>

                  {/* Error & Success Banners */}
                  {errorMessage ? (
                    <View style={styles.errorBox}>
                      <AlertCircle size={14} color="#EF4444" style={styles.feedbackIcon} />
                      <Text style={styles.errorText}>{errorMessage}</Text>
                    </View>
                  ) : null}

                  {successMessage ? (
                    <View style={styles.successBox}>
                      <Check size={14} color="#10B981" style={styles.feedbackIcon} />
                      <Text style={styles.successText}>{successMessage}</Text>
                    </View>
                  ) : null}

                  {/* Primary Login Button */}
                  <TouchableOpacity
                    onPress={handleSubmit}
                    disabled={loading || waitingForServer}
                    activeOpacity={0.85}
                    style={[styles.primaryButton, (loading || waitingForServer) && styles.buttonDisabled]}
                  >
                    {waitingForServer ? (
                      <View style={styles.buttonContentRow}>
                        <ActivityIndicator size="small" color="#FFFFFF" />
                        <Text style={styles.primaryButtonText}>Connecting to kitchen...</Text>
                      </View>
                    ) : loading ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <View style={styles.buttonContentRow}>
                        <Text style={styles.primaryButtonText}>Log In</Text>
                        <ArrowRight size={16} color="#FFFFFF" />
                      </View>
                    )}
                  </TouchableOpacity>

                  {/* Divider */}
                  <View style={styles.dividerRow}>
                    <View style={[styles.dividerLine, themeStyles.dividerLine]} />
                    <Text style={[styles.dividerText, themeStyles.dividerText]}>OR CONTINUE WITH</Text>
                    <View style={[styles.dividerLine, themeStyles.dividerLine]} />
                  </View>

                  {/* Social Buttons */}
                  <View style={styles.socialRow}>
                    <TouchableOpacity
                      onPress={() => handleSocialClick("Google")}
                      activeOpacity={0.8}
                      style={[styles.socialBtn, themeStyles.socialBtn]}
                    >
                      <Text style={[styles.socialBtnText, themeStyles.socialBtnText]}>Google</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => handleSocialClick("Apple")}
                      activeOpacity={0.8}
                      style={[styles.socialBtn, themeStyles.socialBtn]}
                    >
                      <Text style={[styles.socialBtnText, themeStyles.socialBtnText]}>Apple</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => handleSocialClick("GitHub")}
                      activeOpacity={0.8}
                      style={[styles.socialBtn, themeStyles.socialBtn]}
                    >
                      <Text style={[styles.socialBtnText, themeStyles.socialBtnText]}>GitHub</Text>
                    </TouchableOpacity>
                  </View>

                  {socialNotice ? (
                    <Text style={styles.noticeText}>{socialNotice}</Text>
                  ) : null}
                </View>
              ) : (
                /* ── SIGN UP FORM ── */
                <View>
                  <Text style={[styles.formTitle, themeStyles.formTitle]}>Join the CookVerse Family 🍳</Text>
                  <Text style={[styles.formSubtitle, themeStyles.formSubtitle]}>
                    Create your account and discover a smarter way to cook.
                  </Text>

                  {/* Full Name */}
                  <View style={[styles.inputContainer, themeStyles.inputContainer]}>
                    <User size={16} color={themeStyles.inputIconColor} style={styles.inputIcon} />
                    <TextInput
                      value={name}
                      onChangeText={(val) => {
                        setName(val);
                        if (errorMessage) setErrorMessage("");
                      }}
                      placeholder="Enter your full name"
                      placeholderTextColor={themeStyles.placeholderTextColor}
                      style={[styles.textInput, themeStyles.textInput]}
                    />
                  </View>

                  {/* Email */}
                  <View style={[styles.inputContainer, themeStyles.inputContainer]}>
                    <Mail size={16} color={themeStyles.inputIconColor} style={styles.inputIcon} />
                    <TextInput
                      value={email}
                      onChangeText={(val) => {
                        setEmail(val);
                        if (errorMessage) setErrorMessage("");
                      }}
                      placeholder="Enter your email"
                      placeholderTextColor={themeStyles.placeholderTextColor}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      style={[styles.textInput, themeStyles.textInput]}
                    />
                  </View>

                  {/* Password */}
                  <View style={[styles.inputContainer, themeStyles.inputContainer]}>
                    <Lock size={16} color={themeStyles.inputIconColor} style={styles.inputIcon} />
                    <TextInput
                      value={password}
                      onChangeText={(val) => {
                        setPassword(val);
                        if (errorMessage) setErrorMessage("");
                      }}
                      placeholder="Create a password (6+ chars)"
                      placeholderTextColor={themeStyles.placeholderTextColor}
                      secureTextEntry={!showPassword}
                      style={[styles.textInput, themeStyles.textInput]}
                    />
                    <TouchableOpacity
                      onPress={() => setShowPassword(!showPassword)}
                      style={styles.eyeToggle}
                    >
                      {showPassword ? (
                        <EyeOff size={16} color={themeStyles.inputIconColor} />
                      ) : (
                        <Eye size={16} color={themeStyles.inputIconColor} />
                      )}
                    </TouchableOpacity>
                  </View>

                  {/* Confirm Password */}
                  <View style={[styles.inputContainer, themeStyles.inputContainer]}>
                    <Lock size={16} color={themeStyles.inputIconColor} style={styles.inputIcon} />
                    <TextInput
                      value={confirmPassword}
                      onChangeText={(val) => {
                        setConfirmPassword(val);
                        if (errorMessage) setErrorMessage("");
                      }}
                      placeholder="Confirm your password"
                      placeholderTextColor={themeStyles.placeholderTextColor}
                      secureTextEntry={!showConfirmPassword}
                      style={[styles.textInput, themeStyles.textInput]}
                    />
                    <TouchableOpacity
                      onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                      style={styles.eyeToggle}
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={16} color={themeStyles.inputIconColor} />
                      ) : (
                        <Eye size={16} color={themeStyles.inputIconColor} />
                      )}
                    </TouchableOpacity>
                  </View>

                  {/* Terms Checkbox */}
                  <TouchableOpacity
                    onPress={() => setAgreeTerms(!agreeTerms)}
                    activeOpacity={0.8}
                    style={styles.termsRow}
                  >
                    <View style={[styles.checkbox, themeStyles.checkbox, agreeTerms && styles.checkboxActive]}>
                      {agreeTerms ? <Check size={11} color="#0B0F17" strokeWidth={3} /> : null}
                    </View>
                    <Text style={[styles.termsText, themeStyles.termsText]}>
                      I agree to CookVerse's Terms of Service and Privacy Policy.
                    </Text>
                  </TouchableOpacity>

                  {/* Error & Success */}
                  {errorMessage ? (
                    <View style={styles.errorBox}>
                      <AlertCircle size={14} color="#EF4444" style={styles.feedbackIcon} />
                      <Text style={styles.errorText}>{errorMessage}</Text>
                    </View>
                  ) : null}

                  {successMessage ? (
                    <View style={styles.successBox}>
                      <Check size={14} color="#10B981" style={styles.feedbackIcon} />
                      <Text style={styles.successText}>{successMessage}</Text>
                    </View>
                  ) : null}

                  {/* Primary Button */}
                  <TouchableOpacity
                    onPress={handleSubmit}
                    disabled={loading || waitingForServer}
                    activeOpacity={0.85}
                    style={[styles.primaryButton, (loading || waitingForServer) && styles.buttonDisabled]}
                  >
                    {waitingForServer ? (
                      <View style={styles.buttonContentRow}>
                        <ActivityIndicator size="small" color="#FFFFFF" />
                        <Text style={styles.primaryButtonText}>Connecting to kitchen...</Text>
                      </View>
                    ) : loading ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <View style={styles.buttonContentRow}>
                        <Text style={styles.primaryButtonText}>Create Account</Text>
                        <ArrowRight size={16} color="#FFFFFF" />
                      </View>
                    )}
                  </TouchableOpacity>

                  {/* Divider */}
                  <View style={styles.dividerRow}>
                    <View style={[styles.dividerLine, themeStyles.dividerLine]} />
                    <Text style={[styles.dividerText, themeStyles.dividerText]}>OR CONTINUE WITH</Text>
                    <View style={[styles.dividerLine, themeStyles.dividerLine]} />
                  </View>

                  {/* Social Row */}
                  <View style={styles.socialRow}>
                    <TouchableOpacity
                      onPress={() => handleSocialClick("Google")}
                      activeOpacity={0.8}
                      style={[styles.socialBtn, themeStyles.socialBtn]}
                    >
                      <Text style={[styles.socialBtnText, themeStyles.socialBtnText]}>Google</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => handleSocialClick("Apple")}
                      activeOpacity={0.8}
                      style={[styles.socialBtn, themeStyles.socialBtn]}
                    >
                      <Text style={[styles.socialBtnText, themeStyles.socialBtnText]}>Apple</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => handleSocialClick("GitHub")}
                      activeOpacity={0.8}
                      style={[styles.socialBtn, themeStyles.socialBtn]}
                    >
                      <Text style={[styles.socialBtnText, themeStyles.socialBtnText]}>GitHub</Text>
                    </TouchableOpacity>
                  </View>

                  {socialNotice ? (
                    <Text style={styles.noticeText}>{socialNotice}</Text>
                  ) : null}
                </View>
              )}

              {/* Bottom Switcher Footer */}
              {viewMode === "auth" ? (
                <View style={[styles.footerRow, themeStyles.footerRow]}>
                  {authTab === "login" ? (
                    <>
                      <View style={styles.footerTextWrap}>
                        <Text style={[styles.footerTitle, themeStyles.footerTitle]}>New to CookVerse?</Text>
                        <Text style={[styles.footerDesc, themeStyles.footerDesc]}>
                          Create an account & start cooking.
                        </Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => handleTabSwitch("signup")}
                        activeOpacity={0.8}
                        style={styles.footerSwitchBtn}
                      >
                        <Text style={styles.footerSwitchText}>Sign Up</Text>
                        <ArrowRight size={12} color={Colors.primary} />
                      </TouchableOpacity>
                    </>
                  ) : (
                    <>
                      <View style={styles.footerTextWrap}>
                        <Text style={[styles.footerTitle, themeStyles.footerTitle]}>Already have an account?</Text>
                        <Text style={[styles.footerDesc, themeStyles.footerDesc]}>
                          Log in to access your saved recipes.
                        </Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => handleTabSwitch("login")}
                        activeOpacity={0.8}
                        style={styles.footerSwitchBtn}
                      >
                        <Text style={styles.footerSwitchText}>Log In</Text>
                        <ArrowRight size={12} color={Colors.primary} />
                      </TouchableOpacity>
                    </>
                  )}
                </View>
              ) : null}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.78)",
    justifyContent: "center",
    alignItems: "center",
    padding: Layout.spacing.base,
  },
  keyboardContainer: {
    width: "100%",
    alignItems: "center",
  },
  modalCard: {
    width: "100%",
    maxWidth: 420,
    maxHeight: "92%",
    backgroundColor: "#10131A",
    borderRadius: 26,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
    overflow: "hidden",
  },
  closeButton: {
    position: "absolute",
    top: 14,
    right: 14,
    zIndex: 20,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(24, 28, 38, 0.85)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  robotBannerContainer: {
    width: "100%",
    height: 140,
    position: "relative",
    backgroundColor: "#0A0D14",
  },
  robotImage: {
    width: "100%",
    height: "100%",
  },
  bannerFadeOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(16, 19, 26, 0.2)",
  },
  scrollView: {
    width: "100%",
  },
  scrollContent: {
    padding: Layout.spacing.base,
  },
  tabSwitcherRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Layout.spacing.md,
  },
  segmentedPill: {
    flexDirection: "row",
    backgroundColor: "#181C26",
    borderRadius: Layout.radius.full,
    padding: 3,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
  },
  pillTab: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: Layout.radius.full,
  },
  pillTabActive: {
    backgroundColor: Colors.primary,
  },
  pillText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textMuted,
  },
  pillTextActive: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  sparkleWrap: {
    paddingRight: 4,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.textPrimary,
    letterSpacing: -0.4,
  },
  formSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
    marginBottom: Layout.spacing.base,
    lineHeight: 17,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#181C26",
    borderRadius: Layout.radius.md,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    paddingHorizontal: 12,
    marginBottom: 10,
    height: 46,
  },
  inputIcon: {
    marginRight: 8,
  },
  textInput: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: 13,
    paddingVertical: 0,
  },
  eyeToggle: {
    padding: 4,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 2,
    marginBottom: Layout.spacing.base,
  },
  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  checkbox: {
    width: 17,
    height: 17,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.25)",
    backgroundColor: "#181C26",
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  checkboxLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  forgotText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: "600",
  },
  termsRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginTop: 4,
    marginBottom: Layout.spacing.base,
  },
  termsText: {
    flex: 1,
    fontSize: 11,
    color: Colors.textSecondary,
    lineHeight: 16,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(239, 68, 68, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.28)",
    borderRadius: Layout.radius.sm,
    padding: 8,
    marginBottom: 10,
  },
  feedbackIcon: {
    marginRight: 6,
  },
  errorText: {
    flex: 1,
    fontSize: 12,
    color: "#FCA5A5",
  },
  successBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(16, 185, 129, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(16, 185, 129, 0.28)",
    borderRadius: Layout.radius.sm,
    padding: 8,
    marginBottom: 10,
  },
  successText: {
    flex: 1,
    fontSize: 12,
    color: "#6EE7B7",
  },
  primaryButton: {
    backgroundColor: Colors.primary,
    borderRadius: Layout.radius.md,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 4,
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  buttonContentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 14,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
  },
  dividerText: {
    fontSize: 10,
    fontWeight: "700",
    color: Colors.textMuted,
    paddingHorizontal: 10,
    letterSpacing: 1,
  },
  socialRow: {
    flexDirection: "row",
    gap: 8,
  },
  socialBtn: {
    flex: 1,
    height: 38,
    backgroundColor: "#181C26",
    borderRadius: Layout.radius.sm,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  socialBtnText: {
    fontSize: 12,
    color: Colors.textPrimary,
    fontWeight: "600",
  },
  noticeText: {
    fontSize: 11,
    color: Colors.primary,
    textAlign: "center",
    marginTop: 8,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.08)",
  },
  footerTextWrap: {
    flex: 1,
  },
  footerTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  footerDesc: {
    fontSize: 10,
    color: Colors.textMuted,
    marginTop: 1,
  },
  footerSwitchBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderColor: "rgba(255, 159, 67, 0.4)",
    borderRadius: Layout.radius.full,
    paddingHorizontal: 12,
    paddingVertical: 5,
    backgroundColor: "rgba(255, 159, 67, 0.08)",
  },
  footerSwitchText: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.primary,
  },
  backLink: {
    alignItems: "center",
    marginTop: 12,
  },
  backLinkText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: "600",
  },
});

export default AuthModal;
