import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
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
} from "lucide-react";
import { FaGoogle, FaApple, FaGithub } from "react-icons/fa6";
import { useAuthModal } from "../../context/AuthModalContext";
import { loginUser, registerUser, requestPasswordReset } from "../../services/authService";

export default function AuthModal() {
  const { isOpen, activeTab, setActiveTab, closeAuth } = useAuthModal();

  // Mode: "auth" (login or signup) | "forgotPassword"
  const [viewMode, setViewMode] = useState("auth");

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
    // Clear error upon typing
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
          setSuccessMessage("Password reset instructions have been sent to your email.");
        } else {
          setErrorMessage(res.message);
        }
      } else if (activeTab === "login") {
        const res = await loginUser({
          email: formData.email.trim(),
          password: formData.password,
          rememberMe: formData.rememberMe,
        });

        if (res.success) {
          setSuccessMessage("Login successful! Welcome back.");
          setTimeout(() => {
            closeAuth();
          }, 1200);
        } else {
          setErrorMessage(res.message);
        }
      } else {
        const res = await registerUser({
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
        });

        if (res.success) {
          setSuccessMessage("Account created successfully! Welcome to CookVerse.");
          setTimeout(() => {
            closeAuth();
          }, 1200);
        } else {
          setErrorMessage(res.message);
        }
      }
    } catch {
      setErrorMessage("A network error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Social login placeholder notice
  const handleSocialClick = (provider) => {
    setSocialNotice(`${provider} authentication is coming in the next backend update.`);
    setTimeout(() => setSocialNotice(""), 4000);
  };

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
            className="fixed inset-0 bg-black/75 backdrop-blur-md transition-opacity"
            aria-hidden="true"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 w-full max-w-[960px] rounded-[26px] sm:rounded-[30px] overflow-hidden bg-[#10131A] border border-white/[0.12] shadow-[0_25px_80px_rgba(0,0,0,0.85)] my-auto flex flex-col md:flex-row max-h-[92vh] md:min-h-[580px]"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={closeAuth}
              aria-label="Close authentication modal"
              className="absolute top-4 right-4 z-30 w-8 h-8 rounded-full bg-[#181C26]/90 hover:bg-[#222736] border border-white/20 shadow-lg flex items-center justify-center text-neutral-300 hover:text-white transition-all cursor-pointer group"
            >
              <X size={16} className="group-hover:rotate-90 transition-transform duration-200" />
            </button>

            {/* ══════════════════════════════════════════════════
                LEFT PANEL: CookVerse Chef Robot Illustration
               ══════════════════════════════════════════════════ */}
            <div className="relative md:w-[46%] shrink-0 bg-[#0A0D14] overflow-hidden hidden md:block">
              {/* Actual Robot Artwork supplied by user */}
              <img
                src="/loginRobot.png"
                alt="CookVerse Chef Robot"
                className="h-full w-full object-cover object-center select-none"
              />

              {/* Subtle inner edge gradient for smooth blending into form */}
              <div className="absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-[#10131A] to-transparent pointer-events-none" />
            </div>

            {/* Mobile Hero Banner (< 768px screens) */}
            <div className="relative w-full h-36 sm:h-44 shrink-0 bg-[#0A0D14] overflow-hidden md:hidden">
              <img
                src="/loginRobot.png"
                alt="CookVerse Chef Robot"
                className="h-full w-full object-cover object-[center_35%] select-none"
              />
              <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#10131A] to-transparent pointer-events-none" />
            </div>

            {/* ══════════════════════════════════════════════════
                RIGHT PANEL: Authentication Form
               ══════════════════════════════════════════════════ */}
            <div className="flex-1 p-5 sm:p-7 md:p-8 lg:p-9 flex flex-col justify-between overflow-y-auto no-scrollbar">
              <div>
                {/* Top Segmented Tab Switcher */}
                <div className="flex items-center justify-between mb-5 sm:mb-6 pr-8 md:pr-0">
                  <div className="bg-[#181C26] p-1 rounded-full flex items-center border border-white/10 shadow-inner">
                    <button
                      type="button"
                      onClick={() => handleTabSwitch("login")}
                      className={`px-5 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer ${
                        activeTab === "login" && viewMode === "auth"
                          ? "bg-gradient-to-r from-[#FF9F43] to-[#FF8008] text-white shadow-[0_2px_12px_rgba(255,159,67,0.35)]"
                          : "text-neutral-400 hover:text-white"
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
                          : "text-neutral-400 hover:text-white"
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
                    <h2 className="text-xl sm:text-2xl font-black text-white font-heading tracking-tight">
                      Reset Password 🔑
                    </h2>
                    <p className="text-xs sm:text-sm text-neutral-400 mt-1 mb-5">
                      Enter your account email to receive reset instructions.
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div>
                        <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                          Email address
                        </label>
                        <div className="relative flex items-center">
                          <Mail className="absolute left-3.5 w-4 h-4 text-neutral-400 pointer-events-none" />
                          <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="Enter your email"
                            required
                            className="w-full bg-[#181C26] border border-white/10 focus:border-[#FF9F43] focus:ring-1 focus:ring-[#FF9F43]/40 rounded-xl pl-10 pr-4 py-2.5 sm:py-3 text-sm text-white placeholder-neutral-500 outline-none transition-all"
                          />
                        </div>
                      </div>

                      {/* Error Banner */}
                      {errorMessage && (
                        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-300 text-xs flex items-start gap-2">
                          <AlertCircle size={15} className="shrink-0 mt-0.5 text-red-400" />
                          <span>{errorMessage}</span>
                        </div>
                      )}

                      {/* Success Banner */}
                      {successMessage && (
                        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs flex items-start gap-2">
                          <Check size={15} className="shrink-0 mt-0.5 text-emerald-400" />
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

                      <div className="text-center pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            setViewMode("auth");
                            setErrorMessage("");
                          }}
                          className="text-xs text-[#FF9F43] hover:underline font-medium"
                        >
                          ← Back to Login
                        </button>
                      </div>
                    </form>
                  </div>
                ) : activeTab === "login" ? (
                  /* ── LOGIN FORM ── */
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black text-white font-heading tracking-tight">
                      Welcome Back 👋
                    </h2>
                    <p className="text-xs sm:text-sm text-neutral-400 mt-1 mb-4 sm:mb-5">
                      Log in to continue your delicious journey with CookVerse.
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-3.5 sm:space-y-4">
                      {/* Email Field */}
                      <div>
                        <div className="relative flex items-center">
                          <Mail className="absolute left-3.5 w-4 h-4 text-neutral-400 pointer-events-none" />
                          <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="Enter your email"
                            required
                            autoComplete="email"
                            className="w-full bg-[#181C26] border border-white/10 focus:border-[#FF9F43] focus:ring-1 focus:ring-[#FF9F43]/40 rounded-xl pl-10 pr-4 py-2.5 sm:py-3 text-sm text-white placeholder-neutral-500 outline-none transition-all"
                          />
                        </div>
                      </div>

                      {/* Password Field */}
                      <div>
                        <div className="relative flex items-center">
                          <Lock className="absolute left-3.5 w-4 h-4 text-neutral-400 pointer-events-none" />
                          <input
                            type={showPassword ? "text" : "password"}
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Enter your password"
                            required
                            autoComplete="current-password"
                            className="w-full bg-[#181C26] border border-white/10 focus:border-[#FF9F43] focus:ring-1 focus:ring-[#FF9F43]/40 rounded-xl pl-10 pr-11 py-2.5 sm:py-3 text-sm text-white placeholder-neutral-500 outline-none transition-all"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={showPassword ? "Hide password" : "Show password"}
                            className="absolute right-3.5 text-neutral-400 hover:text-neutral-200 transition-colors cursor-pointer"
                          >
                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>

                      {/* Remember me & Forgot Password */}
                      <div className="flex items-center justify-between text-xs pt-0.5">
                        <label className="flex items-center gap-2 text-neutral-300 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            name="rememberMe"
                            checked={formData.rememberMe}
                            onChange={handleChange}
                            className="w-4 h-4 rounded bg-[#181C26] border-white/20 text-[#FF9F43] accent-[#FF9F43] focus:ring-0 cursor-pointer"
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
                        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-300 text-xs flex items-start gap-2">
                          <AlertCircle size={15} className="shrink-0 mt-0.5 text-red-400" />
                          <span>{errorMessage}</span>
                        </div>
                      )}

                      {/* Success Banner */}
                      {successMessage && (
                        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs flex items-start gap-2">
                          <Check size={15} className="shrink-0 mt-0.5 text-emerald-400" />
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
                          <div className="w-full border-t border-white/10" />
                        </div>
                        <span className="relative bg-[#10131A] px-3 text-[10px] sm:text-[11px] font-bold text-neutral-500 uppercase tracking-widest">
                          OR CONTINUE WITH
                        </span>
                      </div>

                      {/* Social Login Buttons */}
                      <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleSocialClick("Google")}
                          className="flex items-center justify-center gap-1.5 py-2 sm:py-2.5 px-3 rounded-xl bg-[#181C26] hover:bg-[#202533] border border-white/10 text-xs text-neutral-200 font-medium transition-all cursor-pointer hover:border-white/20"
                        >
                          <FaGoogle className="w-3.5 h-3.5 text-[#EA4335]" />
                          <span className="hidden sm:inline">Google</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSocialClick("Apple")}
                          className="flex items-center justify-center gap-1.5 py-2 sm:py-2.5 px-3 rounded-xl bg-[#181C26] hover:bg-[#202533] border border-white/10 text-xs text-neutral-200 font-medium transition-all cursor-pointer hover:border-white/20"
                        >
                          <FaApple className="w-3.5 h-3.5 text-white" />
                          <span className="hidden sm:inline">Apple</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSocialClick("GitHub")}
                          className="flex items-center justify-center gap-1.5 py-2 sm:py-2.5 px-3 rounded-xl bg-[#181C26] hover:bg-[#202533] border border-white/10 text-xs text-neutral-200 font-medium transition-all cursor-pointer hover:border-white/20"
                        >
                          <FaGithub className="w-3.5 h-3.5 text-neutral-200" />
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
                    <h2 className="text-xl sm:text-2xl font-black text-white font-heading tracking-tight">
                      Join the CookVerse Family 🍳
                    </h2>
                    <p className="text-xs sm:text-sm text-neutral-400 mt-1 mb-4 sm:mb-5">
                      Create your account and discover a smarter way to cook.
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-3.5">
                      {/* Name Field */}
                      <div>
                        <div className="relative flex items-center">
                          <User className="absolute left-3.5 w-4 h-4 text-neutral-400 pointer-events-none" />
                          <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Enter your full name"
                            required
                            autoComplete="name"
                            className="w-full bg-[#181C26] border border-white/10 focus:border-[#FF9F43] focus:ring-1 focus:ring-[#FF9F43]/40 rounded-xl pl-10 pr-4 py-2 sm:py-2.5 text-sm text-white placeholder-neutral-500 outline-none transition-all"
                          />
                        </div>
                      </div>

                      {/* Email Field */}
                      <div>
                        <div className="relative flex items-center">
                          <Mail className="absolute left-3.5 w-4 h-4 text-neutral-400 pointer-events-none" />
                          <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="Enter your email"
                            required
                            autoComplete="email"
                            className="w-full bg-[#181C26] border border-white/10 focus:border-[#FF9F43] focus:ring-1 focus:ring-[#FF9F43]/40 rounded-xl pl-10 pr-4 py-2 sm:py-2.5 text-sm text-white placeholder-neutral-500 outline-none transition-all"
                          />
                        </div>
                      </div>

                      {/* Password Field */}
                      <div>
                        <div className="relative flex items-center">
                          <Lock className="absolute left-3.5 w-4 h-4 text-neutral-400 pointer-events-none" />
                          <input
                            type={showPassword ? "text" : "password"}
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Create a strong password (6+ chars)"
                            required
                            autoComplete="new-password"
                            className="w-full bg-[#181C26] border border-white/10 focus:border-[#FF9F43] focus:ring-1 focus:ring-[#FF9F43]/40 rounded-xl pl-10 pr-11 py-2 sm:py-2.5 text-sm text-white placeholder-neutral-500 outline-none transition-all"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={showPassword ? "Hide password" : "Show password"}
                            className="absolute right-3.5 text-neutral-400 hover:text-neutral-200 transition-colors cursor-pointer"
                          >
                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>

                      {/* Confirm Password Field */}
                      <div>
                        <div className="relative flex items-center">
                          <Lock className="absolute left-3.5 w-4 h-4 text-neutral-400 pointer-events-none" />
                          <input
                            type={showConfirmPassword ? "text" : "password"}
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            placeholder="Confirm your password"
                            required
                            autoComplete="new-password"
                            className="w-full bg-[#181C26] border border-white/10 focus:border-[#FF9F43] focus:ring-1 focus:ring-[#FF9F43]/40 rounded-xl pl-10 pr-11 py-2 sm:py-2.5 text-sm text-white placeholder-neutral-500 outline-none transition-all"
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                            className="absolute right-3.5 text-neutral-400 hover:text-neutral-200 transition-colors cursor-pointer"
                          >
                            {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>

                      {/* Terms Checkbox */}
                      <label className="flex items-start gap-2 text-xs text-neutral-300 cursor-pointer select-none pt-0.5">
                        <input
                          type="checkbox"
                          name="agreeTerms"
                          checked={formData.agreeTerms}
                          onChange={handleChange}
                          className="mt-0.5 w-3.5 h-3.5 rounded bg-[#181C26] border-white/20 text-[#FF9F43] accent-[#FF9F43] focus:ring-0 cursor-pointer shrink-0"
                        />
                        <span className="text-[11px] leading-snug text-neutral-400">
                          I agree to CookVerse's{" "}
                          <span className="text-[#FF9F43] hover:underline">Terms of Service</span> and{" "}
                          <span className="text-[#FF9F43] hover:underline">Privacy Policy</span>.
                        </span>
                      </label>

                      {/* Error Banner */}
                      {errorMessage && (
                        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-300 text-xs flex items-start gap-2">
                          <AlertCircle size={15} className="shrink-0 mt-0.5 text-red-400" />
                          <span>{errorMessage}</span>
                        </div>
                      )}

                      {/* Success Banner */}
                      {successMessage && (
                        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs flex items-start gap-2">
                          <Check size={15} className="shrink-0 mt-0.5 text-emerald-400" />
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
                          <div className="w-full border-t border-white/10" />
                        </div>
                        <span className="relative bg-[#10131A] px-3 text-[10px] font-bold text-neutral-500 uppercase tracking-widest">
                          OR CONTINUE WITH
                        </span>
                      </div>

                      {/* Social Login Buttons */}
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => handleSocialClick("Google")}
                          className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#181C26] hover:bg-[#202533] border border-white/10 text-xs text-neutral-200 font-medium transition-all cursor-pointer hover:border-white/20"
                        >
                          <FaGoogle className="w-3.5 h-3.5 text-[#EA4335]" />
                          <span className="hidden sm:inline">Google</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSocialClick("Apple")}
                          className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#181C26] hover:bg-[#202533] border border-white/10 text-xs text-neutral-200 font-medium transition-all cursor-pointer hover:border-white/20"
                        >
                          <FaApple className="w-3.5 h-3.5 text-white" />
                          <span className="hidden sm:inline">Apple</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSocialClick("GitHub")}
                          className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#181C26] hover:bg-[#202533] border border-white/10 text-xs text-neutral-200 font-medium transition-all cursor-pointer hover:border-white/20"
                        >
                          <FaGithub className="w-3.5 h-3.5 text-neutral-200" />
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
                <div className="mt-5 pt-3.5 border-t border-white/10 flex items-center justify-between gap-3 text-xs">
                  {activeTab === "login" ? (
                    <>
                      <div className="text-left">
                        <p className="font-semibold text-white">New to CookVerse?</p>
                        <p className="text-neutral-400 text-[11px]">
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
                        <p className="font-semibold text-white">Already have an account?</p>
                        <p className="text-neutral-400 text-[11px]">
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
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
