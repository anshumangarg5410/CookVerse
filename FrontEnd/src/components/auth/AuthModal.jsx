import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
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
  Loader2,
  Info,
  ChevronLeft,
  ChevronRight,
  Plus,
} from "lucide-react";
import { FaGoogle, FaApple, FaGithub } from "react-icons/fa6";
import { useNavigate, useLocation } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";
import { useAuthModal } from "../../context/AuthModalContext";
import { useAuth } from "../../context/AuthContext";
import { useBackendHealth } from "../../context/BackendHealthContext";
import {
  loginUser,
  registerUser,
  requestPasswordReset,
  resetPasswordWithToken,
} from "../../services/authService";
import { API_BASE_URL } from "../../config/constants";
import AuthLayout from "./AuthLayout";
import OnboardingFlow from "../onboarding/OnboardingFlow";
import {
  HEALTH_GOALS_OPTIONS,
  DIETARY_PREFERENCES_OPTIONS,
  COMMON_ALLERGIES,
  ACTIVITY_LEVELS,
} from "../onboarding/NutritionOnboardingModal";

export default function AuthModal() {
  const { isDark } = useTheme();
  const { isOpen, activeTab, setActiveTab, closeAuth } = useAuthModal();
  const { login, loginAsGuest, isAuthenticated } = useAuth();
  const { isHealthy, waitForReady } = useBackendHealth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleContinueAsGuest = () => {
    loginAsGuest();
    closeAuth();
    toast.success("Welcome, Guest Explorer! Enjoy exploring CookVerse demo mode.", {
      icon: "✨",
      duration: 3500,
    });
    navigate("/dashboard");
  };

  // Mode: "auth" (login or signup) | "forgotPassword" | "resetPassword"
  const [viewMode, setViewMode] = useState("auth");

  // If already authenticated and not finishing onboarding, close modal & redirect to /dashboard
  useEffect(() => {
    if (isOpen && isAuthenticated && viewMode !== "onboarding") {
      closeAuth();
      navigate("/dashboard");
    }
  }, [isOpen, isAuthenticated, viewMode, closeAuth, navigate]);
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  // Form Fields
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    rememberMe: false,
    agreeTerms: true,
  });

  // Password visibility
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // States
  const [loading, setLoading] = useState(false);
  const [waitingForServer, setWaitingForServer] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [socialNotice, setSocialNotice] = useState("");

  // Pre-Login Multi-Step Sign-Up & Nutrition State
  // 1: Account Essentials, 2: Biometrics (Step 1 of 3), 3: Health Goals (Step 2 of 3), 4: Dietary & Screening (Step 3 of 3)
  const [signupStep, setSignupStep] = useState(1);
  const [nutritionData, setNutritionData] = useState({
    age: "",
    sex: "",
    heightCm: "",
    currentWeightKg: "",
    targetWeightKg: "",
    activityLevel: "Moderately Active",
    healthGoals: ["General healthy eating"],
    healthGoalsOther: "",
    dietaryPreferences: [],
    allergies: [],
  });
  const [customAllergyInput, setCustomAllergyInput] = useState("");

  const toggleGoal = (id) => {
    setNutritionData((prev) => {
      const current = prev.healthGoals || [];
      if (current.includes(id)) {
        if (current.length === 1) return prev;
        return { ...prev, healthGoals: current.filter((g) => g !== id) };
      }
      return { ...prev, healthGoals: [...current, id] };
    });
  };

  const toggleDiet = (diet) => {
    setNutritionData((prev) => {
      const current = prev.dietaryPreferences || [];
      return {
        ...prev,
        dietaryPreferences: current.includes(diet)
          ? current.filter((d) => d !== diet)
          : [...current, diet],
      };
    });
  };

  const toggleAllergy = (allergy) => {
    setNutritionData((prev) => {
      const current = prev.allergies || [];
      return {
        ...prev,
        allergies: current.includes(allergy)
          ? current.filter((a) => a !== allergy)
          : [...current, allergy],
      };
    });
  };

  const addCustomAllergy = () => {
    const clean = customAllergyInput.trim();
    if (clean && !nutritionData.allergies.includes(clean)) {
      setNutritionData((prev) => ({
        ...prev,
        allergies: [...prev.allergies, clean],
      }));
      setCustomAllergyInput("");
    }
  };

  const removeAllergy = (allergy) => {
    setNutritionData((prev) => ({
      ...prev,
      allergies: prev.allergies.filter((a) => a !== allergy),
    }));
  };

  // Reset view mode when modal opens or activeTab changes
  useEffect(() => {
    if (isOpen) {
      setViewMode("auth");
      setSignupStep(1);
      setErrorMessage("");
      setSuccessMessage("");
      setSocialNotice("");
    }
  }, [isOpen, activeTab]);

  // Handle inputs
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (errorMessage) setErrorMessage("");
    if (socialNotice) setSocialNotice("");
  };

  // Switch tabs
  const handleTabSwitch = (tab) => {
    setActiveTab(tab);
    setViewMode("auth");
    setSignupStep(1);
    setErrorMessage("");
    setSuccessMessage("");
    setSocialNotice("");
  };

  // Validate form
  const validate = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (viewMode === "forgotPassword") {
      if (!formData.email.trim()) {
        setErrorMessage("Please enter your email address.");
        return false;
      }
      if (!emailRegex.test(formData.email.trim())) {
        setErrorMessage("Please provide a valid email address.");
        return false;
      }
      return true;
    }

    if (activeTab === "signup" && !formData.name.trim()) {
      setErrorMessage("Please enter your full name.");
      return false;
    }

    if (!formData.email.trim()) {
      setErrorMessage("Please enter your email address.");
      return false;
    }

    if (!emailRegex.test(formData.email.trim())) {
      setErrorMessage("Please provide a valid email address.");
      return false;
    }

    if (!formData.password) {
      setErrorMessage("Please enter your password.");
      return false;
    }

    if (formData.password.length < 6) {
      setErrorMessage("Password must be at least 6 characters long.");
      return false;
    }

    if (activeTab === "signup") {
      if (formData.password !== formData.confirmPassword) {
        setErrorMessage("Passwords do not match.");
        return false;
      }
      if (!formData.agreeTerms) {
        setErrorMessage("You must accept the Terms of Service to continue.");
        return false;
      }
    }

    return true;
  };

  // Move to Step 2 (Nutrition & Biometrics) before login
  const handleProceedToNutrition = (e) => {
    if (e && typeof e.preventDefault === "function") e.preventDefault();
    if (validate()) {
      setErrorMessage("");
      setSignupStep(2);
    }
  };

  // Final Registration Dispatch with Nutrition Profile
  const handleFinalRegister = async (skipNutrition = false) => {
    setErrorMessage("");
    setSuccessMessage("");
    setSocialNotice("");

    if (!validate()) {
      setSignupStep(1);
      return;
    }

    setLoading(true);

    try {
      if (!isHealthy) {
        setWaitingForServer(true);
        const ready = await waitForReady(45000);
        setWaitingForServer(false);

        if (!ready) {
          setLoading(false);
          setErrorMessage(
            "Our server is taking a little longer to wake up. Please wait a moment and try again."
          );
          return;
        }
      }

      const profilePayload = skipNutrition
        ? { onboardingCompleted: true }
        : {
            onboardingCompleted: true,
            age: nutritionData.age ? parseInt(nutritionData.age, 10) : null,
            sex: nutritionData.sex || null,
            heightCm: nutritionData.heightCm ? parseFloat(nutritionData.heightCm) : null,
            currentWeightKg: nutritionData.currentWeightKg ? parseFloat(nutritionData.currentWeightKg) : null,
            targetWeightKg: nutritionData.targetWeightKg ? parseFloat(nutritionData.targetWeightKg) : null,
            activityLevel: nutritionData.activityLevel || "Moderately Active",
            healthGoals: Array.isArray(nutritionData.healthGoals) && nutritionData.healthGoals.length > 0
              ? nutritionData.healthGoals
              : ["General healthy eating"],
            healthGoalsOther: nutritionData.healthGoals?.includes("Other personal goals")
              ? nutritionData.healthGoalsOther.trim()
              : "",
            dietaryPreferences: nutritionData.dietaryPreferences || [],
            allergies: nutritionData.allergies || [],
          };

      const res = await registerUser({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        preferences: {
          dietaryPreference: nutritionData.dietaryPreferences?.[0] || null,
          dietaryExclusions: [],
          allergies: nutritionData.allergies || [],
          healthGoals: nutritionData.healthGoals || ["General healthy eating"],
        },
        dietaryExclusions: [],
        allergies: nutritionData.allergies || [],
        nutritionProfile: profilePayload,
      });

      if (res.success) {
        const userObj = {
          ...(res.data?.data?.user || {
            name: formData.name.trim(),
            email: formData.email.trim(),
          }),
          token: res.data?.data?.token || res.data?.token || undefined,
          onboardingCompleted: true,
          nutritionProfile: profilePayload,
        };
        login(userObj);
        setSuccessMessage("Account created successfully! Welcome to CookVerse.");
        toast.success("Account created successfully! Welcome to CookVerse.");
        setTimeout(() => {
          closeAuth();
          navigate("/dashboard");
        }, 500);
      } else {
        setErrorMessage(res.message);
        toast.error(res.message || "Registration failed. Please check your details.");
      }
    } catch {
      setErrorMessage("A network error occurred. Please try again.");
      toast.error("A network error occurred. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  // Handle Form Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setSocialNotice("");

    if (!validate()) return;

    if (activeTab === "signup") {
      if (signupStep === 1) {
        handleProceedToNutrition();
        return;
      }
      await handleFinalRegister(false);
      return;
    }

    setLoading(true);

    try {
      // If backend is waking up or not yet available, wait patiently without failing
      if (!isHealthy) {
        setWaitingForServer(true);
        const ready = await waitForReady(45000);
        setWaitingForServer(false);

        if (!ready) {
          setLoading(false);
          setErrorMessage(
            "Our server is taking a little longer to wake up. Please wait a moment and try again."
          );
          return;
        }
      }

      if (viewMode === "forgotPassword") {
        const res = await requestPasswordReset(formData.email.trim());
        if (res.success) {
          const msg = res.data?.resetToken
            ? "Reset link generated! Token auto-filled below."
            : "Password reset instructions have been sent to your email.";
          setSuccessMessage(msg);
          toast.info("Password reset instructions sent.");
          if (res.data?.resetToken) {
            setResetToken(res.data.resetToken);
          }
        } else {
          setErrorMessage(res.message);
          toast.error(res.message || "Failed to process reset request.");
        }
      } else if (activeTab === "login") {
        const res = await loginUser({
          email: formData.email.trim(),
          password: formData.password,
          rememberMe: formData.rememberMe,
        });

        if (res.success) {
          const userObj = {
            ...(res.data?.data?.user || {
              name: formData.email.split("@")[0],
              email: formData.email,
            }),
            token: res.data?.data?.token || res.data?.token || undefined,
          };
          login(userObj);
          setSuccessMessage("Login successful! Welcome back.");
          toast.success(`Welcome back, ${userObj.name || "Chef"}!`);
          setTimeout(() => {
            closeAuth();
            const fromState = location.state?.from?.pathname;
            const validDest =
              fromState &&
              fromState.startsWith("/") &&
              !fromState.startsWith("//") &&
              fromState !== "/login" &&
              fromState !== "/register" &&
              fromState !== "/signup"
                ? fromState
                : "/dashboard";
            navigate(validDest);
          }, 500);
        } else {
          setErrorMessage(res.message);
          toast.error(res.message || "Invalid email or password.");
        }
      }
    } catch {
      setErrorMessage("A network error occurred. Please try again.");
      toast.error("A network error occurred. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  // Handle Password Reset with Token
  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!resetToken.trim()) {
      setErrorMessage("Please enter your verification token.");
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      setErrorMessage("Password must be at least 6 characters long.");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      if (!isHealthy) {
        setWaitingForServer(true);
        const ready = await waitForReady(45000);
        setWaitingForServer(false);

        if (!ready) {
          setLoading(false);
          setErrorMessage(
            "Our server is taking a little longer to wake up. Please wait a moment and try again."
          );
          return;
        }
      }

      const res = await resetPasswordWithToken({
        token: resetToken.trim(),
        password: newPassword,
      });

      if (res.success) {
        setSuccessMessage("Password reset successfully! Redirecting to login...");
        toast.success("Password reset successfully! You can now log in.");
        setTimeout(() => {
          setViewMode("auth");
          setActiveTab("login");
          setSuccessMessage("");
        }, 1200);
      } else {
        setErrorMessage(res.message);
        toast.error(res.message || "Failed to reset password.");
      }
    } catch {
      setErrorMessage("A network error occurred. Please try again.");
      toast.error("A network error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Handle OAuth error messages returned in URL params
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const authError = params.get("error");
    if (authError) {
      toast.error(decodeURIComponent(authError));
      window.history.replaceState({}, document.title, location.pathname);
    }
  }, [location.search, location.pathname]);

  // Social login handler
  const handleSocialClick = (provider) => {
    if (provider === "Google") {
      const returnOrigin = window.location.origin;
      window.location.href = `${API_BASE_URL}/auth/google?returnTo=${encodeURIComponent(returnOrigin)}`;
      return;
    }
    setSocialNotice(`${provider} authentication is coming in the next backend update.`);
    setTimeout(() => setSocialNotice(""), 4000);
  };

  // Dynamic Theme Tokens
  const themeCardBg = isDark
    ? "bg-[#10131A] border-white/[0.12] shadow-[0_25px_80px_rgba(0,0,0,0.85)]"
    : "bg-white border-neutral-200/90 shadow-[0_25px_80px_rgba(0,0,0,0.18)]";

  const themeLeftBg = isDark
    ? "bg-[#0A0D14]"
    : "bg-[#FFF9F3] border-r border-neutral-200/80";

  const themeInnerGradient = isDark
    ? "from-[#10131A]"
    : "from-white";

  const themeCloseBtn = isDark
    ? "bg-[#181C26]/90 hover:bg-[#222736] border-white/20 text-neutral-300 hover:text-white"
    : "bg-neutral-100 hover:bg-neutral-200 border-neutral-300 text-neutral-600 hover:text-neutral-900";

  const themeTabPill = isDark
    ? "bg-[#181C26] border-white/10"
    : "bg-neutral-100 border-neutral-200";

  const themeTabTextInactive = isDark
    ? "text-neutral-400 hover:text-white"
    : "text-neutral-600 hover:text-neutral-900";

  const themeHeading = isDark ? "text-white" : "text-neutral-900";
  const themeSubtext = isDark ? "text-neutral-400" : "text-neutral-600";
  const themeLabel = isDark ? "text-neutral-300" : "text-neutral-700";

  const themeInput = isDark
    ? "bg-[#181C26] border-white/10 text-white placeholder-neutral-500"
    : "bg-neutral-50 border-neutral-200 text-neutral-900 placeholder-neutral-400 focus:bg-white";

  const themeInputIcon = isDark ? "text-neutral-400" : "text-neutral-500";
  const themeEyeBtn = isDark
    ? "text-neutral-400 hover:text-neutral-200"
    : "text-neutral-500 hover:text-neutral-800";

  const themeDivider = isDark ? "border-white/10" : "border-neutral-200";
  const themeDividerText = isDark ? "bg-[#10131A] text-neutral-400" : "bg-white text-neutral-500";

  const themeSocialBtn = isDark
    ? "border-white/10 bg-[#181C26] hover:bg-[#202533] text-neutral-200 hover:border-white/20"
    : "border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-800 shadow-sm hover:border-neutral-300";

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 md:p-6 overflow-y-auto"
          aria-modal="true"
          role="dialog"
        >
          {/* Backdrop with blur & darken */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeAuth}
            className={`fixed inset-0 ${isDark ? "bg-black/75" : "bg-black/45"} backdrop-blur-md transition-opacity`}
            aria-hidden="true"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 w-full max-w-[1040px] my-auto"
          >
            <AuthLayout isModal={true} onClose={closeAuth}>
              {viewMode === "onboarding" ? (
                <OnboardingFlow
                  onFinished={() => {
                    closeAuth();
                    navigate("/dashboard");
                  }}
                />
              ) : (
                <div className="flex flex-col justify-between h-full">
                  <div>
                    {/* Top Segmented Tab Switcher */}
                <div className="flex items-center justify-between mb-5 sm:mb-6 pr-8 md:pr-0">
                  <div className={`${themeTabPill} p-1 rounded-full flex items-center border shadow-inner`}>
                    <button
                      type="button"
                      onClick={() => handleTabSwitch("login")}
                      className={`px-5 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer ${
                        activeTab === "login" && viewMode === "auth"
                          ? "bg-gradient-to-r from-[#FF9F43] to-[#FF8008] text-white shadow-[0_2px_12px_rgba(255,159,67,0.35)]"
                          : themeTabTextInactive
                      }`}
                    >
                      Login
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTabSwitch("signup")}
                      className={`px-5 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer ${
                        activeTab === "signup" && viewMode === "auth"
                          ? "bg-gradient-to-r from-[#FF9F43] to-[#FF8008] text-white shadow-[0_2px_12px_rgba(255,159,67,0.35)]"
                          : themeTabTextInactive
                      }`}
                    >
                      Sign Up
                    </button>
                  </div>

                  {/* Step badge if on nutrition step */}
                  {activeTab === "signup" && signupStep > 1 ? (
                    <span className="text-xs font-semibold text-[#FF9F43] flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF9F43]/10 border border-[#FF9F43]/20">
                      <Sparkles size={13} />
                      Step {signupStep - 1} of 3
                    </span>
                  ) : (
                    <div className="flex items-center gap-1 text-[#FF9F43] opacity-90 select-none">
                      <Sparkles size={16} className="animate-pulse" />
                    </div>
                  )}
                </div>

                {/* ── FORGOT PASSWORD VIEW ── */}
                {viewMode === "forgotPassword" ? (
                  <div>
                    <h2 className={`text-xl sm:text-2xl font-black font-heading tracking-tight ${themeHeading}`}>
                      Reset Password 🔑
                    </h2>
                    <p className={`text-xs sm:text-sm mt-1 mb-5 ${themeSubtext}`}>
                      Enter your account email to receive reset instructions.
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div>
                        <label className={`block text-xs font-medium mb-1.5 ${themeLabel}`}>
                          Email address
                        </label>
                        <div className="relative flex items-center">
                          <Mail className={`absolute left-3.5 w-4 h-4 pointer-events-none ${themeInputIcon}`} />
                          <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="Enter your email"
                            required
                            className={`w-full ${themeInput} border focus:border-[#FF9F43] focus:ring-1 focus:ring-[#FF9F43]/40 rounded-xl pl-10 pr-4 py-2.5 sm:py-3 text-sm outline-none transition-all`}
                          />
                        </div>
                      </div>

                      {/* Error Banner */}
                      {errorMessage && (
                        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-500 text-xs flex items-start gap-2">
                          <AlertCircle size={15} className="shrink-0 mt-0.5 text-red-500" />
                          <span>{errorMessage}</span>
                        </div>
                      )}

                      {/* Success Banner */}
                      {successMessage && (
                        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 text-xs flex items-start gap-2">
                          <Check size={15} className="shrink-0 mt-0.5 text-emerald-600" />
                          <span>{successMessage}</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-2.5 sm:py-3 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-[#FF9F43] to-[#FF8008] hover:from-[#FFA955] hover:to-[#FF8C1A] shadow-[0_4px_20px_rgba(255,159,67,0.35)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                      >
                        {loading ? (
                          <>
                            <Loader2 size={16} className="animate-spin" />
                            <span>Sending link...</span>
                          </>
                        ) : (
                          <>
                            <span>Send Reset Link</span>
                            <ArrowRight size={15} />
                          </>
                        )}
                      </button>

                      <div className="flex items-center justify-between pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            setViewMode("resetPassword");
                            setErrorMessage("");
                            setSuccessMessage("");
                          }}
                          className={`text-xs ${themeSubtext} hover:text-[#FF9F43] cursor-pointer`}
                        >
                          Have a token? Reset password →
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setViewMode("auth");
                            setErrorMessage("");
                          }}
                          className="text-xs text-[#FF9F43] hover:underline font-medium cursor-pointer"
                        >
                          ← Back to Login
                        </button>
                      </div>
                    </form>
                  </div>
                ) : viewMode === "resetPassword" ? (
                  <div>
                    <h2 className={`text-xl sm:text-2xl font-black font-heading tracking-tight ${themeHeading}`}>
                      Enter New Password 🔒
                    </h2>
                    <p className={`text-xs sm:text-sm mt-1 mb-5 ${themeSubtext}`}>
                      Paste your verification token and choose a new password.
                    </p>

                    <form onSubmit={handleResetSubmit} className="space-y-3.5 sm:space-y-4">
                      <div>
                        <label className={`block text-xs font-medium mb-1.5 ${themeLabel}`}>
                          Verification Token
                        </label>
                        <input
                          type="text"
                          value={resetToken}
                          onChange={(e) => setResetToken(e.target.value)}
                          placeholder="Paste reset token"
                          required
                          className={`w-full ${themeInput} border focus:border-[#FF9F43] focus:ring-1 focus:ring-[#FF9F43]/40 rounded-xl px-4 py-2.5 sm:py-3 text-xs sm:text-sm font-mono outline-none`}
                        />
                      </div>

                      <div>
                        <label className={`block text-xs font-medium mb-1.5 ${themeLabel}`}>
                          New Password
                        </label>
                        <div className="relative flex items-center">
                          <Lock className={`absolute left-3.5 w-4 h-4 pointer-events-none ${themeInputIcon}`} />
                          <input
                            type={showPassword ? "text" : "password"}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="At least 6 characters"
                            required
                            className={`w-full ${themeInput} border focus:border-[#FF9F43] focus:ring-1 focus:ring-[#FF9F43]/40 rounded-xl pl-10 pr-10 py-2.5 sm:py-3 text-sm outline-none`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className={`absolute right-3 ${themeEyeBtn} cursor-pointer`}
                          >
                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className={`block text-xs font-medium mb-1.5 ${themeLabel}`}>
                          Confirm New Password
                        </label>
                        <div className="relative flex items-center">
                          <Lock className={`absolute left-3.5 w-4 h-4 pointer-events-none ${themeInputIcon}`} />
                          <input
                            type={showConfirmPassword ? "text" : "password"}
                            value={confirmNewPassword}
                            onChange={(e) => setConfirmNewPassword(e.target.value)}
                            placeholder="Confirm new password"
                            required
                            className={`w-full ${themeInput} border focus:border-[#FF9F43] focus:ring-1 focus:ring-[#FF9F43]/40 rounded-xl pl-10 pr-10 py-2.5 sm:py-3 text-sm outline-none`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className={`absolute right-3 ${themeEyeBtn} cursor-pointer`}
                          >
                            {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>

                      {/* Error Banner */}
                      {errorMessage && (
                        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-500 text-xs flex items-start gap-2">
                          <AlertCircle size={15} className="shrink-0 mt-0.5 text-red-500" />
                          <span>{errorMessage}</span>
                        </div>
                      )}

                      {/* Success Banner */}
                      {successMessage && (
                        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 text-xs flex items-start gap-2">
                          <Check size={15} className="shrink-0 mt-0.5 text-emerald-600" />
                          <span>{successMessage}</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-2.5 sm:py-3 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-[#FF9F43] to-[#FF8008] hover:from-[#FFA955] hover:to-[#FF8C1A] shadow-[0_4px_20px_rgba(255,159,67,0.35)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                      >
                        {loading ? (
                          <>
                            <Loader2 size={16} className="animate-spin" />
                            <span>Updating password...</span>
                          </>
                        ) : (
                          <span>Update Password</span>
                        )}
                      </button>

                      <div className="flex items-center justify-between pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            setViewMode("forgotPassword");
                            setErrorMessage("");
                          }}
                          className={`text-xs ${themeSubtext} hover:text-[#FF9F43] cursor-pointer`}
                        >
                          ← Request New Token
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setViewMode("auth");
                            setActiveTab("login");
                            setErrorMessage("");
                          }}
                          className="text-xs text-[#FF9F43] hover:underline font-medium cursor-pointer"
                        >
                          Back to Login
                        </button>
                      </div>
                    </form>
                  </div>
                ) : activeTab === "login" ? (
                  /* ── LOGIN FORM ── */
                  <div>
                    <h2 className={`text-xl sm:text-2xl font-black font-heading tracking-tight ${themeHeading}`}>
                      Welcome Back 👋
                    </h2>
                    <p className={`text-xs sm:text-sm mt-1 mb-4 sm:mb-5 ${themeSubtext}`}>
                      Log in to continue your delicious journey with CookVerse.
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-3.5 sm:space-y-4">
                      {/* Email Field */}
                      <div>
                        <div className="relative flex items-center">
                          <Mail className={`absolute left-3.5 w-4 h-4 pointer-events-none ${themeInputIcon}`} />
                          <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="Enter your email"
                            required
                            autoComplete="email"
                            className={`w-full ${themeInput} border focus:border-[#FF9F43] focus:ring-1 focus:ring-[#FF9F43]/40 rounded-xl pl-10 pr-4 py-2.5 sm:py-3 text-sm outline-none transition-all`}
                          />
                        </div>
                      </div>

                      {/* Password Field */}
                      <div>
                        <div className="relative flex items-center">
                          <Lock className={`absolute left-3.5 w-4 h-4 pointer-events-none ${themeInputIcon}`} />
                          <input
                            type={showPassword ? "text" : "password"}
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Enter your password"
                            required
                            autoComplete="current-password"
                            className={`w-full ${themeInput} border focus:border-[#FF9F43] focus:ring-1 focus:ring-[#FF9F43]/40 rounded-xl pl-10 pr-11 py-2.5 sm:py-3 text-sm outline-none transition-all`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={showPassword ? "Hide password" : "Show password"}
                            className={`absolute right-3.5 ${themeEyeBtn} transition-colors cursor-pointer`}
                          >
                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>

                      {/* Remember me & Forgot Password */}
                      <div className="flex items-center justify-between text-xs pt-0.5">
                        <label className={`flex items-center gap-2 ${themeLabel} cursor-pointer select-none`}>
                          <input
                            type="checkbox"
                            name="rememberMe"
                            checked={formData.rememberMe}
                            onChange={handleChange}
                            className={`w-4 h-4 rounded ${isDark ? "bg-[#181C26] border-white/20" : "bg-white border-neutral-300"} text-[#FF9F43] accent-[#FF9F43] focus:ring-0 cursor-pointer`}
                          />
                          <span>Remember me</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setViewMode("forgotPassword");
                            setErrorMessage("");
                          }}
                          className="text-[#FF9F43] hover:underline transition-colors font-medium cursor-pointer"
                        >
                          Forgot password?
                        </button>
                      </div>

                      {/* Error Banner */}
                      {errorMessage && (
                        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-500 text-xs flex items-start gap-2">
                          <AlertCircle size={15} className="shrink-0 mt-0.5 text-red-500" />
                          <span>{errorMessage}</span>
                        </div>
                      )}

                      {/* Success Banner */}
                      {successMessage && (
                        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 text-xs flex items-start gap-2">
                          <Check size={15} className="shrink-0 mt-0.5 text-emerald-600" />
                          <span>{successMessage}</span>
                        </div>
                      )}

                      {/* Primary Log In Button */}
                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-2.5 sm:py-3 rounded-xl font-bold text-sm sm:text-base text-white bg-gradient-to-r from-[#FF9F43] to-[#FF7500] hover:from-[#FFA955] hover:to-[#FF8008] shadow-[0_4px_22px_rgba(255,159,67,0.38)] hover:shadow-[0_6px_28px_rgba(255,159,67,0.5)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                      >
                        {waitingForServer ? (
                          <>
                            <Loader2 size={17} className="animate-spin" />
                            <span>Connecting to kitchen...</span>
                          </>
                        ) : loading ? (
                          <>
                            <Loader2 size={17} className="animate-spin" />
                            <span>Signing in...</span>
                          </>
                        ) : (
                          <>
                            <span>Log In</span>
                            <ArrowRight size={16} />
                          </>
                        )}
                      </button>

                      {/* OR CONTINUE WITH Divider */}
                      <div className="relative flex items-center justify-center pt-2 pb-1">
                        <div className="absolute inset-0 flex items-center">
                          <div className={`w-full border-t ${themeDivider}`} />
                        </div>
                        <span className={`relative ${themeDividerText} px-3 text-[10px] sm:text-[11px] font-bold uppercase tracking-widest`}>
                          OR CONTINUE WITH
                        </span>
                      </div>

                      {/* Social Login Buttons */}
                      <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleSocialClick("Google")}
                          className={`flex items-center justify-center gap-1.5 py-2 sm:py-2.5 px-3 rounded-xl ${themeSocialBtn} border text-xs font-medium transition-all cursor-pointer`}
                        >
                          <FaGoogle className="w-3.5 h-3.5 text-[#EA4335]" />
                          <span className="hidden sm:inline">Google</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSocialClick("Apple")}
                          className={`flex items-center justify-center gap-1.5 py-2 sm:py-2.5 px-3 rounded-xl ${themeSocialBtn} border text-xs font-medium transition-all cursor-pointer`}
                        >
                          <FaApple className={`w-3.5 h-3.5 ${isDark ? "text-white" : "text-black"}`} />
                          <span className="hidden sm:inline">Apple</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSocialClick("GitHub")}
                          className={`flex items-center justify-center gap-1.5 py-2 sm:py-2.5 px-3 rounded-xl ${themeSocialBtn} border text-xs font-medium transition-all cursor-pointer`}
                        >
                          <FaGithub className={`w-3.5 h-3.5 ${isDark ? "text-neutral-200" : "text-neutral-800"}`} />
                          <span className="hidden sm:inline">GitHub</span>
                        </button>
                      </div>

                      {/* Guest Mode Entry Action */}
                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={handleContinueAsGuest}
                          className={`w-full p-3 sm:p-3.5 rounded-2xl border transition-all duration-200 flex items-center justify-between text-left group cursor-pointer ${
                            isDark
                              ? "bg-gradient-to-r from-[#FF9F43]/15 via-white/[0.04] to-transparent border-[#FF9F43]/35 hover:border-[#FF9F43]/70 hover:bg-[#FF9F43]/20 shadow-sm"
                              : "bg-gradient-to-r from-[#FFF6EC] via-orange-50/50 to-white border-orange-200/90 hover:border-orange-400 hover:shadow-md"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center bg-[#FF9F43]/20 text-[#FF9F43] shrink-0 group-hover:scale-105 transition-transform">
                              <Sparkles className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="text-xs sm:text-sm font-bold tracking-tight text-[#FF9F43] dark:text-[#FFB060] flex items-center gap-1.5">
                                <span>Continue as Guest</span>
                                <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded-md bg-[#FF9F43]/20 text-[#FF9F43]">Demo</span>
                              </p>
                              <p className={`text-[10px] sm:text-[11px] leading-tight mt-0.5 ${themeSubtext}`}>
                                Just exploring? Experience CookVerse without creating an account or sharing your personal information.
                              </p>
                            </div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-[#FF9F43] shrink-0 group-hover:translate-x-1 transition-transform ml-2" />
                        </button>
                      </div>

                      {/* Social Provider Notice if clicked */}
                      {socialNotice && (
                        <p className="text-center text-[11px] text-[#FF9F43] animate-fade-in">
                          {socialNotice}
                        </p>
                      )}
                    </form>
                  </div>
                ) : (
                  /* ── SIGN UP FORM (PRE-LOGIN ONBOARDING) ── */
                  <div>
                    {signupStep === 1 && (
                      <div>
                        <h2 className={`text-xl sm:text-2xl font-black font-heading tracking-tight ${themeHeading}`}>
                          Join the CookVerse Family 🍳
                        </h2>
                        <p className={`text-xs sm:text-sm mt-1 mb-4 sm:mb-5 ${themeSubtext}`}>
                          Create your account and discover a smarter way to cook.
                        </p>

                        <form onSubmit={handleProceedToNutrition} className="space-y-3 sm:space-y-3.5">
                          {/* Name Field */}
                          <div>
                            <div className="relative flex items-center">
                              <User className={`absolute left-3.5 w-4 h-4 pointer-events-none ${themeInputIcon}`} />
                              <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Enter your full name"
                                required
                                autoComplete="name"
                                className={`w-full ${themeInput} border focus:border-[#FF9F43] focus:ring-1 focus:ring-[#FF9F43]/40 rounded-xl pl-10 pr-4 py-2 sm:py-2.5 text-sm outline-none transition-all`}
                              />
                            </div>
                          </div>

                          {/* Email Field */}
                          <div>
                            <div className="relative flex items-center">
                              <Mail className={`absolute left-3.5 w-4 h-4 pointer-events-none ${themeInputIcon}`} />
                              <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Enter your email"
                                required
                                autoComplete="email"
                                className={`w-full ${themeInput} border focus:border-[#FF9F43] focus:ring-1 focus:ring-[#FF9F43]/40 rounded-xl pl-10 pr-4 py-2 sm:py-2.5 text-sm outline-none transition-all`}
                              />
                            </div>
                          </div>

                          {/* Password Field */}
                          <div>
                            <div className="relative flex items-center">
                              <Lock className={`absolute left-3.5 w-4 h-4 pointer-events-none ${themeInputIcon}`} />
                              <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Create a strong password (6+ chars)"
                                required
                                autoComplete="new-password"
                                className={`w-full ${themeInput} border focus:border-[#FF9F43] focus:ring-1 focus:ring-[#FF9F43]/40 rounded-xl pl-10 pr-11 py-2 sm:py-2.5 text-sm outline-none transition-all`}
                              />
                              <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                                className={`absolute right-3.5 ${themeEyeBtn} transition-colors cursor-pointer`}
                              >
                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                              </button>
                            </div>
                          </div>

                          {/* Confirm Password Field */}
                          <div>
                            <div className="relative flex items-center">
                              <Lock className={`absolute left-3.5 w-4 h-4 pointer-events-none ${themeInputIcon}`} />
                              <input
                                type={showConfirmPassword ? "text" : "password"}
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                placeholder="Confirm your password"
                                required
                                autoComplete="new-password"
                                className={`w-full ${themeInput} border focus:border-[#FF9F43] focus:ring-1 focus:ring-[#FF9F43]/40 rounded-xl pl-10 pr-11 py-2 sm:py-2.5 text-sm outline-none transition-all`}
                              />
                              <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                                className={`absolute right-3.5 ${themeEyeBtn} transition-colors cursor-pointer`}
                              >
                                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                              </button>
                            </div>
                          </div>

                          {/* Terms Checkbox */}
                          <label className={`flex items-start gap-2 text-xs ${themeLabel} cursor-pointer select-none pt-0.5`}>
                            <input
                              type="checkbox"
                              name="agreeTerms"
                              checked={formData.agreeTerms}
                              onChange={handleChange}
                              className={`mt-0.5 w-3.5 h-3.5 rounded ${isDark ? "bg-[#181C26] border-white/20" : "bg-white border-neutral-300"} text-[#FF9F43] accent-[#FF9F43] focus:ring-0 cursor-pointer shrink-0`}
                            />
                            <span className={`text-[11px] leading-snug ${themeSubtext}`}>
                              I agree to CookVerse's{" "}
                              <span className="text-[#FF9F43] hover:underline">Terms of Service</span> and{" "}
                              <span className="text-[#FF9F43] hover:underline">Privacy Policy</span>.
                            </span>
                          </label>

                          {/* Error Banner */}
                          {errorMessage && (
                            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-500 text-xs flex items-start gap-2">
                              <AlertCircle size={15} className="shrink-0 mt-0.5 text-red-500" />
                              <span>{errorMessage}</span>
                            </div>
                          )}

                          {/* Continue to Personalize (Step 1 of 3) Button */}
                          <button
                            type="button"
                            onClick={handleProceedToNutrition}
                            className="w-full py-2.5 sm:py-3 rounded-xl font-bold text-sm sm:text-base text-white bg-gradient-to-r from-[#FF9F43] to-[#FF7500] hover:from-[#FFA955] hover:to-[#FF8008] shadow-[0_4px_22px_rgba(255,159,67,0.38)] hover:shadow-[0_6px_28px_rgba(255,159,67,0.5)] transition-all flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <span>Continue to Personalize (Step 1 of 3)</span>
                            <ArrowRight size={16} />
                          </button>

                          {/* Quick Sign Up option */}
                          <div className="text-center pt-0.5">
                            <button
                              type="button"
                              onClick={() => handleFinalRegister(true)}
                              disabled={loading}
                              className={`text-xs ${themeSubtext} hover:text-[#FF9F43] transition-colors cursor-pointer underline`}
                            >
                              or Skip Personalization & Create Account Immediately
                            </button>
                          </div>

                          {/* OR CONTINUE WITH Divider */}
                          <div className="relative flex items-center justify-center pt-1.5 pb-0.5">
                            <div className="absolute inset-0 flex items-center">
                              <div className={`w-full border-t ${themeDivider}`} />
                            </div>
                            <span className={`relative ${themeDividerText} px-3 text-[10px] font-bold uppercase tracking-widest`}>
                              OR CONTINUE WITH
                            </span>
                          </div>

                          {/* Social Login Buttons */}
                          <div className="grid grid-cols-3 gap-2">
                            <button
                              type="button"
                              onClick={() => handleSocialClick("Google")}
                              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl ${themeSocialBtn} border text-xs font-medium transition-all cursor-pointer`}
                            >
                              <FaGoogle className="w-3.5 h-3.5 text-[#EA4335]" />
                              <span className="hidden sm:inline">Google</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSocialClick("Apple")}
                              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl ${themeSocialBtn} border text-xs font-medium transition-all cursor-pointer`}
                            >
                              <FaApple className={`w-3.5 h-3.5 ${isDark ? "text-white" : "text-black"}`} />
                              <span className="hidden sm:inline">Apple</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSocialClick("GitHub")}
                              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl ${themeSocialBtn} border text-xs font-medium transition-all cursor-pointer`}
                            >
                              <FaGithub className={`w-3.5 h-3.5 ${isDark ? "text-neutral-200" : "text-neutral-800"}`} />
                              <span className="hidden sm:inline">GitHub</span>
                            </button>
                          </div>

                          {/* Guest Mode Entry Action */}
                          <div className="pt-2">
                            <button
                              type="button"
                              onClick={handleContinueAsGuest}
                              className={`w-full p-2.5 sm:p-3 rounded-2xl border transition-all duration-200 flex items-center justify-between text-left group cursor-pointer ${
                                isDark
                                  ? "bg-gradient-to-r from-[#FF9F43]/15 via-white/[0.04] to-transparent border-[#FF9F43]/35 hover:border-[#FF9F43]/70 hover:bg-[#FF9F43]/20 shadow-sm"
                                  : "bg-gradient-to-r from-[#FFF6EC] via-orange-50/50 to-white border-orange-200/90 hover:border-orange-400 hover:shadow-md"
                              }`}
                            >
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-xl flex items-center justify-center bg-[#FF9F43]/20 text-[#FF9F43] shrink-0 group-hover:scale-105 transition-transform">
                                  <Sparkles className="w-3.5 h-3.5" />
                                </div>
                                <div>
                                  <p className="text-xs font-bold tracking-tight text-[#FF9F43] dark:text-[#FFB060] flex items-center gap-1.5">
                                    <span>Continue as Guest</span>
                                    <span className="text-[9px] uppercase font-mono px-1.5 py-0.5 rounded-md bg-[#FF9F43]/20 text-[#FF9F43]">Demo</span>
                                  </p>
                                  <p className={`text-[10px] leading-tight mt-0.5 ${themeSubtext}`}>
                                    Just exploring? Experience CookVerse without creating an account or sharing personal info.
                                  </p>
                                </div>
                              </div>
                              <ArrowRight className="w-3.5 h-3.5 text-[#FF9F43] shrink-0 group-hover:translate-x-1 transition-transform ml-2" />
                            </button>
                          </div>
                        </form>
                      </div>
                    )}

                    {/* ──── PRE-LOGIN STEP 1 OF 3: Personal Information & Biometrics ──── */}
                    {signupStep === 2 && (
                      <div className="space-y-4">
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="px-2.5 py-1 text-[11px] font-bold tracking-wider uppercase rounded-full bg-[#FF922E]/10 text-[#FF922E] border border-[#FF922E]/20">
                              Personalized Nutrition
                            </span>
                            <span className="text-xs text-stone-400 font-medium">Step 1 of 3</span>
                          </div>
                          <h2 className={`text-xl sm:text-2xl font-black font-heading tracking-tight ${themeHeading}`}>
                            Personal Information & Biometrics
                          </h2>
                          <p className={`text-xs sm:text-sm mt-1 ${themeSubtext} leading-relaxed`}>
                            "Everyone has different nutritional needs. Let's personalize CookVerse to help you understand what you eat."
                          </p>
                        </div>

                        <div className="p-3 rounded-2xl bg-[#FF922E]/5 border border-[#FF922E]/15 flex items-start gap-2.5 text-xs text-stone-400">
                          <Info className="w-4 h-4 text-[#FF922E] shrink-0 mt-0.5" />
                          <span>
                            CookVerse collects only the minimal information needed to calculate optional metric BMI screening and evaluate serving trade-offs. You may skip optional fields.
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          {/* Age */}
                          <div>
                            <label className={`block text-xs font-semibold ${themeLabel} mb-1`}>
                              Age (years)
                            </label>
                            <input
                              type="number"
                              min="1"
                              max="120"
                              placeholder="e.g. 28"
                              value={nutritionData.age}
                              onChange={(e) => setNutritionData({ ...nutritionData, age: e.target.value })}
                              className={`w-full px-3.5 py-2.5 rounded-xl border ${themeInput} text-sm focus:outline-none focus:ring-2 focus:ring-[#FF922E]/50`}
                            />
                            <p className="text-[11px] text-stone-400 mt-1">Adult BMI standards apply to ages 18+</p>
                          </div>

                          {/* Sex */}
                          <div>
                            <label className={`block text-xs font-semibold ${themeLabel} mb-1`}>
                              Biological Sex <span className="text-[11px] font-normal text-stone-400">(Optional)</span>
                            </label>
                            <select
                              value={nutritionData.sex}
                              onChange={(e) => setNutritionData({ ...nutritionData, sex: e.target.value })}
                              className={`w-full px-3.5 py-2.5 rounded-xl border ${themeInput} text-sm focus:outline-none focus:ring-2 focus:ring-[#FF922E]/50 cursor-pointer`}
                            >
                              <option value="">Prefer not to say</option>
                              <option value="male">Male</option>
                              <option value="female">Female</option>
                              <option value="other">Other</option>
                            </select>
                            <p className="text-[11px] text-stone-400 mt-1">Nutrient limits are never derived from sex alone</p>
                          </div>

                          {/* Height */}
                          <div>
                            <label className={`block text-xs font-semibold ${themeLabel} mb-1`}>
                              Height (cm)
                            </label>
                            <input
                              type="number"
                              min="50"
                              max="260"
                              placeholder="e.g. 175"
                              value={nutritionData.heightCm}
                              onChange={(e) => setNutritionData({ ...nutritionData, heightCm: e.target.value })}
                              className={`w-full px-3.5 py-2.5 rounded-xl border ${themeInput} text-sm focus:outline-none focus:ring-2 focus:ring-[#FF922E]/50`}
                            />
                          </div>

                          {/* Current Weight */}
                          <div>
                            <label className={`block text-xs font-semibold ${themeLabel} mb-1`}>
                              Current Weight (kg)
                            </label>
                            <input
                              type="number"
                              min="20"
                              max="400"
                              step="0.5"
                              placeholder="e.g. 70"
                              value={nutritionData.currentWeightKg}
                              onChange={(e) => setNutritionData({ ...nutritionData, currentWeightKg: e.target.value })}
                              className={`w-full px-3.5 py-2.5 rounded-xl border ${themeInput} text-sm focus:outline-none focus:ring-2 focus:ring-[#FF922E]/50`}
                            />
                          </div>

                          {/* Target Weight */}
                          <div>
                            <label className={`block text-xs font-semibold ${themeLabel} mb-1`}>
                              Target Weight (kg) <span className="text-[11px] font-normal text-stone-400">(Optional)</span>
                            </label>
                            <input
                              type="number"
                              min="20"
                              max="400"
                              step="0.5"
                              placeholder="e.g. 68"
                              value={nutritionData.targetWeightKg}
                              onChange={(e) => setNutritionData({ ...nutritionData, targetWeightKg: e.target.value })}
                              className={`w-full px-3.5 py-2.5 rounded-xl border ${themeInput} text-sm focus:outline-none focus:ring-2 focus:ring-[#FF922E]/50`}
                            />
                          </div>

                          {/* Activity Level */}
                          <div>
                            <label className={`block text-xs font-semibold ${themeLabel} mb-1`}>
                              Activity Level
                            </label>
                            <select
                              value={nutritionData.activityLevel}
                              onChange={(e) => setNutritionData({ ...nutritionData, activityLevel: e.target.value })}
                              className={`w-full px-3.5 py-2.5 rounded-xl border ${themeInput} text-sm focus:outline-none focus:ring-2 focus:ring-[#FF922E]/50 cursor-pointer`}
                            >
                              {ACTIVITY_LEVELS.map((lvl) => (
                                <option key={lvl.id} value={lvl.id}>
                                  {lvl.label} - {lvl.desc}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* Navigation Controls */}
                        <div className="flex items-center justify-between pt-3 border-t border-white/10">
                          <button
                            type="button"
                            onClick={() => setSignupStep(1)}
                            className="px-4 py-2 rounded-xl border border-white/10 hover:border-white/20 text-xs font-semibold text-neutral-300 hover:text-white transition-all cursor-pointer flex items-center gap-1.5"
                          >
                            <ChevronLeft size={14} />
                            <span>Back</span>
                          </button>
                          <div className="flex items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => setSignupStep(3)}
                              className={`text-xs ${themeSubtext} hover:text-white transition-colors cursor-pointer px-2 py-1`}
                            >
                              Skip for now
                            </button>
                            <button
                              type="button"
                              onClick={() => setSignupStep(3)}
                              className="px-5 py-2 rounded-xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-[#FF9F43] to-[#FF8008] hover:from-[#FFA955] hover:to-[#FF8C1A] shadow-[0_2px_12px_rgba(255,159,67,0.35)] transition-all cursor-pointer flex items-center gap-1.5"
                            >
                              <span>Continue</span>
                              <ChevronRight size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ──── PRE-LOGIN STEP 2 OF 3: Health and Fitness Goals ──── */}
                    {signupStep === 3 && (
                      <div className="space-y-4">
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="px-2.5 py-1 text-[11px] font-bold tracking-wider uppercase rounded-full bg-[#FF922E]/10 text-[#FF922E] border border-[#FF922E]/20">
                              Personalized Nutrition
                            </span>
                            <span className="text-xs text-stone-400 font-medium">Step 2 of 3</span>
                          </div>
                          <h2 className={`text-xl sm:text-2xl font-black font-heading tracking-tight ${themeHeading}`}>
                            What does healthy eating mean to you?
                          </h2>
                          <p className={`text-xs sm:text-sm mt-1 ${themeSubtext} leading-relaxed`}>
                            "Everyone has different nutritional needs. Let's personalize CookVerse to help you understand what you eat."
                          </p>
                        </div>

                        <p className="text-xs text-stone-400">
                          Select one or more goals to calibrate your product scanner and nutrient highlights:
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[36vh] overflow-y-auto no-scrollbar pr-1">
                          {HEALTH_GOALS_OPTIONS.map((goal) => {
                            const isSelected = nutritionData.healthGoals.includes(goal.id);
                            return (
                              <button
                                key={goal.id}
                                type="button"
                                onClick={() => toggleGoal(goal.id)}
                                className={`text-left p-2.5 rounded-xl border transition-all cursor-pointer flex items-start gap-2.5 ${
                                  isSelected
                                    ? "bg-[#FF922E]/10 border-[#FF922E] text-white shadow-xs"
                                    : "bg-white/5 border-white/10 hover:border-white/20 text-stone-300"
                                }`}
                              >
                                <div
                                  className={`w-4 h-4 rounded-md mt-0.5 flex items-center justify-center shrink-0 border transition-colors ${
                                    isSelected
                                      ? "bg-[#FF922E] border-[#FF922E] text-white"
                                      : "border-white/20"
                                  }`}
                                >
                                  {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                                </div>
                                <div>
                                  <div className="text-xs font-bold leading-snug">{goal.label}</div>
                                  <div className="text-[11px] text-stone-400 leading-tight mt-0.5">
                                    {goal.desc}
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        {nutritionData.healthGoals.includes("Other personal goals") && (
                          <div className="pt-1">
                            <label className={`block text-xs font-semibold ${themeLabel} mb-1`}>
                              Describe your other personal nutrition goal:
                            </label>
                            <input
                              type="text"
                              maxLength={200}
                              placeholder="e.g. Low FODMAP, intermittent fasting window, renal considerations..."
                              value={nutritionData.healthGoalsOther}
                              onChange={(e) =>
                                setNutritionData({ ...nutritionData, healthGoalsOther: e.target.value })
                              }
                              className={`w-full px-3.5 py-2 rounded-xl border ${themeInput} text-xs focus:outline-none focus:ring-2 focus:ring-[#FF922E]/50`}
                            />
                          </div>
                        )}

                        {/* Navigation Controls */}
                        <div className="flex items-center justify-between pt-3 border-t border-white/10">
                          <button
                            type="button"
                            onClick={() => setSignupStep(2)}
                            className="px-4 py-2 rounded-xl border border-white/10 hover:border-white/20 text-xs font-semibold text-neutral-300 hover:text-white transition-all cursor-pointer flex items-center gap-1.5"
                          >
                            <ChevronLeft size={14} />
                            <span>Back</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setSignupStep(4)}
                            className="px-5 py-2 rounded-xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-[#FF9F43] to-[#FF8008] hover:from-[#FFA955] hover:to-[#FF8C1A] shadow-[0_2px_12px_rgba(255,159,67,0.35)] transition-all cursor-pointer flex items-center gap-1.5"
                          >
                            <span>Continue</span>
                            <ChevronRight size={14} />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* ──── PRE-LOGIN STEP 3 OF 3: Dietary Preferences & Allergies ──── */}
                    {signupStep === 4 && (
                      <div className="space-y-4">
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="px-2.5 py-1 text-[11px] font-bold tracking-wider uppercase rounded-full bg-[#FF922E]/10 text-[#FF922E] border border-[#FF922E]/20">
                              Personalized Nutrition
                            </span>
                            <span className="text-xs text-stone-400 font-medium">Step 3 of 3</span>
                          </div>
                          <h2 className={`text-xl sm:text-2xl font-black font-heading tracking-tight ${themeHeading}`}>
                            Dietary Preferences & Screening
                          </h2>
                          <p className={`text-xs sm:text-sm mt-1 ${themeSubtext} leading-relaxed`}>
                            "Everyone has different nutritional needs. Let's personalize CookVerse to help you understand what you eat."
                          </p>
                        </div>

                        {/* Dietary Preferences */}
                        <div>
                          <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-2">
                            Dietary Patterns (Optional)
                          </label>
                          <div className="flex flex-wrap gap-2">
                            {DIETARY_PREFERENCES_OPTIONS.map((diet) => {
                              const isSelected = nutritionData.dietaryPreferences.includes(diet);
                              return (
                                <button
                                  key={diet}
                                  type="button"
                                  onClick={() => toggleDiet(diet)}
                                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                                    isSelected
                                      ? "bg-[#FF922E] border-[#FF922E] text-white shadow-xs"
                                      : "bg-white/5 border-white/10 text-stone-300 hover:border-white/20"
                                  }`}
                                >
                                  {diet}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Food Allergies */}
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                              Food Allergies & Avoidances
                            </label>
                            <span className="text-[10px] text-amber-500 font-medium">Not inferred from diet</span>
                          </div>

                          <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-400 mb-2.5">
                            ⚠️ CookVerse evaluates explicit allergen statements and ingredient words. Allergies are never inferred from dietary preferences alone.
                          </div>

                          <div className="flex flex-wrap gap-1.5 mb-2.5">
                            {COMMON_ALLERGIES.map((allergy) => {
                              const isSelected = nutritionData.allergies.includes(allergy);
                              return (
                                <button
                                  key={allergy}
                                  type="button"
                                  onClick={() => toggleAllergy(allergy)}
                                  className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                                    isSelected
                                      ? "bg-rose-500/20 border-rose-500 text-rose-300"
                                      : "bg-white/5 border-white/10 text-stone-400 hover:border-white/20"
                                  }`}
                                >
                                  {allergy}
                                </button>
                              );
                            })}
                          </div>

                          {/* Custom Allergy Input */}
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={customAllergyInput}
                              onChange={(e) => setCustomAllergyInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  addCustomAllergy();
                                }
                              }}
                              placeholder="Add custom ingredient to avoid (e.g. Sesame, Corn)..."
                              className={`flex-1 px-3 py-1.5 rounded-xl border ${themeInput} text-xs focus:outline-none focus:ring-1 focus:ring-[#FF922E]`}
                            />
                            <button
                              type="button"
                              onClick={addCustomAllergy}
                              className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition-colors cursor-pointer flex items-center gap-1"
                            >
                              <Plus size={13} />
                              <span>Add</span>
                            </button>
                          </div>
                        </div>

                        {/* Authoritative Screening Note */}
                        <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-400 flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>
                            CookVerse starts with WHO dietary screening benchmarks (&lt;10% free sugars, &lt;2,000mg sodium, &lt;10% saturated fat). You can adjust any threshold anytime in Profile Settings.
                          </span>
                        </div>

                        {/* Error Banner */}
                        {errorMessage && (
                          <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/25 text-red-500 text-xs flex items-start gap-2">
                            <AlertCircle size={15} className="shrink-0 mt-0.5 text-red-500" />
                            <span>{errorMessage}</span>
                          </div>
                        )}

                        {/* Navigation Controls */}
                        <div className="flex items-center justify-between pt-3 border-t border-white/10">
                          <button
                            type="button"
                            onClick={() => setSignupStep(3)}
                            className="px-4 py-2 rounded-xl border border-white/10 hover:border-white/20 text-xs font-semibold text-neutral-300 hover:text-white transition-all cursor-pointer flex items-center gap-1.5"
                          >
                            <ChevronLeft size={14} />
                            <span>Back</span>
                          </button>
                          <button
                            type="button"
                            disabled={loading}
                            onClick={() => handleFinalRegister(false)}
                            className="px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-[#FF9F43] to-[#FF7500] hover:from-[#FFA955] hover:to-[#FF8008] shadow-[0_4px_22px_rgba(255,159,67,0.38)] transition-all cursor-pointer flex items-center gap-2 disabled:opacity-60"
                          >
                            {loading ? (
                              <>
                                <Loader2 size={15} className="animate-spin" />
                                <span>Creating Account...</span>
                              </>
                            ) : (
                              <>
                                <span>Complete & Personalize 🍳</span>
                                <Sparkles size={14} />
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Bottom Footer Switcher Banner */}
              {viewMode === "auth" && (activeTab === "login" || signupStep === 1) && (
                <div className={`mt-5 pt-3.5 border-t ${themeDivider} flex items-center justify-between gap-3 text-xs`}>
                  {activeTab === "login" ? (
                    <>
                      <div className="text-left">
                        <p className={`font-semibold ${themeHeading}`}>New to CookVerse?</p>
                        <p className={`${themeSubtext} text-[11px]`}>
                          Create an account and start your cooking journey.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleTabSwitch("signup")}
                        className="px-4 py-1.5 rounded-full border border-[#FF9F43]/40 text-[#FF9F43] hover:bg-[#FF9F43]/10 font-bold transition-all text-xs whitespace-nowrap cursor-pointer shrink-0 flex items-center gap-1"
                      >
                        <span>Sign Up</span>
                        <ArrowRight size={13} />
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="text-left">
                        <p className={`font-semibold ${themeHeading}`}>Already have an account?</p>
                        <p className={`${themeSubtext} text-[11px]`}>
                          Log in to access your saved recipes and meal plans.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleTabSwitch("login")}
                        className="px-4 py-1.5 rounded-full border border-[#FF9F43]/40 text-[#FF9F43] hover:bg-[#FF9F43]/10 font-bold transition-all text-xs whitespace-nowrap cursor-pointer shrink-0 flex items-center gap-1"
                      >
                        <span>Log In</span>
                        <ArrowRight size={13} />
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </AuthLayout>
      </motion.div>
    </div>
  )}
</AnimatePresence>
  );
}
