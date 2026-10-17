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
  ShieldAlert,
  Ban,
  ChevronDown,
  ChevronUp,
  Plus,
} from "lucide-react";
import { FaGoogle, FaApple, FaGithub } from "react-icons/fa6";
import { useNavigate, useLocation } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";
import { useAuthModal } from "../../context/AuthModalContext";
import { useAuth } from "../../context/AuthContext";
import {
  loginUser,
  registerUser,
  requestPasswordReset,
  resetPasswordWithToken,
} from "../../services/authService";
import AuthLayout from "./AuthLayout";
import OnboardingFlow from "../onboarding/OnboardingFlow";

export default function AuthModal() {
  const { isDark } = useTheme();
  const { isOpen, activeTab, setActiveTab, closeAuth } = useAuthModal();
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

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
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [socialNotice, setSocialNotice] = useState("");

  // Optional Signup Dietary Exclusions & Allergies
  const [signupExclusions, setSignupExclusions] = useState([]);
  const [signupAllergies, setSignupAllergies] = useState([]);
  const [showDietSection, setShowDietSection] = useState(false);
  const [customExclusionInput, setCustomExclusionInput] = useState("");
  const [customAllergyInput, setCustomAllergyInput] = useState("");

  // Reset view mode when modal opens or activeTab changes
  useEffect(() => {
    if (isOpen) {
      setViewMode("auth");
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

  // Handle Form Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setSocialNotice("");

    if (!validate()) return;

    setLoading(true);

    try {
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
          const userObj = res.data?.data?.user || {
            name: formData.email.split("@")[0],
            email: formData.email,
          };
          login(userObj);
          setSuccessMessage("Login successful! Welcome back.");
          toast.success(`Welcome back, ${userObj.name || "Chef"}!`);
          setTimeout(() => {
            if (userObj.onboardingCompleted === false) {
              setViewMode("onboarding");
              setSuccessMessage("");
            } else {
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
            }
          }, 500);
        } else {
          setErrorMessage(res.message);
          toast.error(res.message || "Invalid email or password.");
        }
      } else {
        const res = await registerUser({
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
          dietaryExclusions: signupExclusions,
          allergies: signupAllergies,
          preferences: {
            dietaryExclusions: signupExclusions,
            allergies: signupAllergies,
          },
        });

        if (res.success) {
          const userObj = res.data?.data?.user || {
            name: formData.name.trim(),
            email: formData.email.trim(),
            onboardingCompleted: false,
            preferences: {
              dietaryExclusions: signupExclusions,
              allergies: signupAllergies,
            },
          };
          login(userObj);
          setSuccessMessage("Account created successfully! Let's personalize your experience.");
          toast.success("Account created successfully! Welcome to CookVerse.");
          setTimeout(() => {
            setViewMode("onboarding");
            setSuccessMessage("");
          }, 500);
        } else {
          setErrorMessage(res.message);
          toast.error(res.message || "Registration failed. Please check your details.");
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

  // Social login placeholder notice
  const handleSocialClick = (provider) => {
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

                  {/* Playful Orange Radiant Sparkles */}
                  <div className="flex items-center gap-1 text-[#FF9F43] opacity-90 select-none">
                    <Sparkles size={16} className="animate-pulse" />
                  </div>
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
                        {loading ? (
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

                      {/* Social Provider Notice if clicked */}
                      {socialNotice && (
                        <p className="text-center text-[11px] text-[#FF9F43] animate-fade-in">
                          {socialNotice}
                        </p>
                      )}
                    </form>
                  </div>
                ) : (
                  /* ── SIGN UP FORM ── */
                  <div>
                    <h2 className={`text-xl sm:text-2xl font-black font-heading tracking-tight ${themeHeading}`}>
                      Join the CookVerse Family 🍳
                    </h2>
                    <p className={`text-xs sm:text-sm mt-1 mb-4 sm:mb-5 ${themeSubtext}`}>
                      Create your account and discover a smarter way to cook.
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-3.5">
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

                      {/* Dietary Exclusions & Allergies (Optional Accordion) */}
                      <div className={`rounded-xl border transition-all ${isDark ? "bg-[#141822]/80 border-white/10" : "bg-neutral-50 border-neutral-200"}`}>
                        <button
                          type="button"
                          onClick={() => setShowDietSection(!showDietSection)}
                          className="w-full flex items-center justify-between p-2.5 sm:p-3 text-xs font-semibold cursor-pointer"
                        >
                          <div className="flex items-center gap-1.5 text-left">
                            <span className={themeHeading}>Dietary Exclusions & Allergies</span>
                            <span className="text-[10px] text-[#FF9F43] font-medium">(Optional)</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[11px] text-[#FF9F43] font-bold">
                            {(signupExclusions.length > 0 || signupAllergies.length > 0) && (
                              <span className="px-1.5 py-0.5 rounded-full bg-[#FF9F43]/20 text-[10px]">
                                {signupExclusions.length + signupAllergies.length} selected
                              </span>
                            )}
                            <span>{showDietSection ? "Hide" : "+ Add"}</span>
                            {showDietSection ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                          </div>
                        </button>

                        {showDietSection && (
                          <div className="p-3 pt-0 space-y-3 border-t border-white/5 mt-1">
                            {/* Exclusions */}
                            <div>
                              <div className="flex items-center justify-between mb-1">
                                <label className="text-[11px] font-bold text-white/90 flex items-center gap-1">
                                  <Ban className="w-3 h-3 text-[#FF9828]" />
                                  <span>Dietary Exclusions (Avoid)</span>
                                </label>
                                <span className="text-[9px] text-neutral-400">Pork, Beef, Alcohol...</span>
                              </div>
                              <div className="flex flex-wrap gap-1 mb-2">
                                {["Pork", "Beef", "Alcohol", "Onion & Garlic", "Mushrooms", "Gelatin", "Sugar"].map((item) => {
                                  const sel = signupExclusions.includes(item);
                                  return (
                                    <button
                                      type="button"
                                      key={`sign-ex-${item}`}
                                      onClick={() => {
                                        if (sel) {
                                          setSignupExclusions(signupExclusions.filter((x) => x !== item));
                                        } else {
                                          setSignupExclusions([...signupExclusions, item]);
                                        }
                                      }}
                                      className={`text-[10px] px-2 py-0.5 rounded-lg border transition-all cursor-pointer ${
                                        sel
                                          ? "bg-[#FF7A1A]/25 border-[#FF7A1A] text-[#FF9F43] font-bold"
                                          : "bg-white/[0.04] border-white/10 text-neutral-300 hover:bg-white/10"
                                      }`}
                                    >
                                      {item} {sel ? "✓" : "+"}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Allergies */}
                            <div>
                              <div className="flex items-center justify-between mb-1">
                                <label className="text-[11px] font-bold text-white/90 flex items-center gap-1">
                                  <ShieldAlert className="w-3 h-3 text-amber-400" />
                                  <span>Food Allergies (Strict)</span>
                                </label>
                                <span className="text-[9px] text-amber-400/80">⚠️ Medical filters</span>
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {["Peanuts", "Dairy", "Gluten", "Shellfish", "Tree Nuts", "Eggs", "Soy"].map((item) => {
                                  const sel = signupAllergies.includes(item);
                                  return (
                                    <button
                                      type="button"
                                      key={`sign-al-${item}`}
                                      onClick={() => {
                                        if (sel) {
                                          setSignupAllergies(signupAllergies.filter((x) => x !== item));
                                        } else {
                                          setSignupAllergies([...signupAllergies, item]);
                                        }
                                      }}
                                      className={`text-[10px] px-2 py-0.5 rounded-lg border transition-all cursor-pointer ${
                                        sel
                                          ? "bg-amber-500/25 border-amber-500 text-amber-300 font-bold"
                                          : "bg-white/[0.04] border-white/10 text-neutral-300 hover:bg-white/10"
                                      }`}
                                    >
                                      {item} {sel ? "✓" : "+"}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        )}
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

                      {/* Success Banner */}
                      {successMessage && (
                        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 text-xs flex items-start gap-2">
                          <Check size={15} className="shrink-0 mt-0.5 text-emerald-600" />
                          <span>{successMessage}</span>
                        </div>
                      )}

                      {/* Primary Create Account Button */}
                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-2.5 sm:py-3 rounded-xl font-bold text-sm sm:text-base text-white bg-gradient-to-r from-[#FF9F43] to-[#FF7500] hover:from-[#FFA955] hover:to-[#FF8008] shadow-[0_4px_22px_rgba(255,159,67,0.38)] hover:shadow-[0_6px_28px_rgba(255,159,67,0.5)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                      >
                        {loading ? (
                          <>
                            <Loader2 size={17} className="animate-spin" />
                            <span>Creating account...</span>
                          </>
                        ) : (
                          <>
                            <span>Create Account</span>
                            <ArrowRight size={16} />
                          </>
                        )}
                      </button>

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

                      {socialNotice && (
                        <p className="text-center text-[11px] text-[#FF9F43] animate-fade-in">
                          {socialNotice}
                        </p>
                      )}
                    </form>
                  </div>
                )}
              </div>

              {/* Bottom Footer Switcher Banner */}
              {viewMode === "auth" && (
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
