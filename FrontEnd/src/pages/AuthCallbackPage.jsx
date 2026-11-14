import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Loader2, ChefHat, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { API_BASE_URL } from "../config/constants";

export default function AuthCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useAuth();
  const { isDark } = useTheme();
  const [statusText, setStatusText] = useState("Authenticating with Google...");

  useEffect(() => {
    let isCancelled = false;

    async function handleAuth() {
      const token = searchParams.get("token");
      const error = searchParams.get("error");

      if (error) {
        toast.error(decodeURIComponent(error));
        navigate("/login", { replace: true });
        return;
      }

      if (!token) {
        toast.error("No authentication token received. Please try logging in again.");
        navigate("/login", { replace: true });
        return;
      }

      try {
        setStatusText("Preparing your personalized kitchen...");

        // Fetch user identity with the received JWT token
        const response = await fetch(`${API_BASE_URL}/auth/me`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          credentials: "include",
        });

        const data = await response.json();

        if (isCancelled) return;

        if (!response.ok || !data?.data?.user) {
          throw new Error(data?.message || "Failed to retrieve user profile.");
        }

        const user = data.data.user;

        // Save session in AuthContext & LocalStorage
        login({
          ...user,
          token,
        });

        toast.success(`Welcome to CookVerse, ${user.name || "Chef"}!`);

        // Check if onboarding is needed
        if (user.onboardingCompleted === false) {
          navigate("/onboarding", { replace: true });
        } else {
          navigate("/dashboard", { replace: true });
        }
      } catch (err) {
        if (isCancelled) return;
        console.error("Auth callback verification error:", err);
        toast.error(err.message || "Authentication failed. Please try logging in again.");
        navigate("/login", { replace: true });
      }
    }

    handleAuth();

    return () => {
      isCancelled = true;
    };
  }, [searchParams, navigate, login]);

  return (
    <div
      className={`min-h-screen flex flex-col items-center justify-center p-4 transition-colors duration-300 ${
        isDark ? "bg-[#0A0D14] text-white" : "bg-[#FDFBF7] text-neutral-900"
      }`}
    >
      <div className="flex flex-col items-center text-center max-w-sm w-full">
        {/* Brand Logo Icon */}
        <div className="relative mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FF6B35] to-[#FF8C42] flex items-center justify-center shadow-lg shadow-[#FF6B35]/25 animate-pulse">
            <ChefHat className="w-9 h-9 text-white" />
          </div>
          <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-[#10B981] flex items-center justify-center text-white shadow-md">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Loading Spinner & Status */}
        <div className="flex items-center gap-3 mb-3">
          <Loader2 className="w-5 h-5 text-[#FF6B35] animate-spin" />
          <h2 className="text-lg font-semibold tracking-tight">
            {statusText}
          </h2>
        </div>

        <p className={`text-xs ${isDark ? "text-neutral-400" : "text-neutral-500"}`}>
          Securing your session with CookVerse Cloud. You will be redirected momentarily.
        </p>
      </div>
    </div>
  );
}
