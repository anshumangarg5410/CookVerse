import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AuthLayout from "../components/auth/AuthLayout";
import OnboardingFlow from "../components/onboarding/OnboardingFlow";

export default function OnboardingPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "Personalized Onboarding | CookVerse";
  }, []);

  // If already completed, redirect to dashboard unless user specifically navigated to update
  useEffect(() => {
    if (!isLoading && isAuthenticated && user?.onboardingCompleted) {
      // User has already completed onboarding
      // Check query parameter if editing
      const params = new URLSearchParams(window.location.search);
      if (!params.get("edit")) {
        navigate("/dashboard", { replace: true });
      }
    }
  }, [isLoading, isAuthenticated, user, navigate]);

  return (
    <div className="w-full min-h-screen bg-[#070A0F] text-white flex items-center justify-center p-3 sm:p-5 md:p-8">
      {/* Radial culinary background glow */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#FF7A1A]/10 via-transparent to-transparent pointer-events-none" />

      <AuthLayout isModal={false}>
        <OnboardingFlow
          onFinished={() => {
            navigate("/dashboard");
          }}
        />
      </AuthLayout>
    </div>
  );
}
