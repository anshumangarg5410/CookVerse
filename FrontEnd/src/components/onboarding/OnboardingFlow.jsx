import React, { useState, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { updateUserPreferences } from "../../services/authService";

import WelcomeStep from "./WelcomeStep";
import DietaryStep from "./DietaryStep";
import HealthGoalsStep from "./HealthGoalsStep";
import CuisineStep from "./CuisineStep";
import CookingPrefsStep from "./CookingPrefsStep";
import CompletionStep from "./CompletionStep";

const DRAFT_STORAGE_KEY = "cookverse_onboarding_draft";

export default function OnboardingFlow({ onFinished, initialStep = 1 }) {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();

  // Load drafted preferences or fallback to initial defaults
  const [step, setStep] = useState(() => {
    try {
      const saved = sessionStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.step && parsed.step >= 1 && parsed.step <= 6) {
          return parsed.step;
        }
      }
    } catch {
      // ignore
    }
    return initialStep;
  });

  const [preferences, setPreferences] = useState(() => {
    try {
      const saved = sessionStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.preferences) return parsed.preferences;
      }
    } catch {
      // ignore
    }

    // Prefill from user session if available
    const existingPrefs = user?.preferences || {};
    return {
      dietaryPreference: existingPrefs.dietaryPreference ?? user?.dietaryPreferences?.[0] ?? null,
      dietaryExclusions: existingPrefs.dietaryExclusions || [],
      allergies: existingPrefs.allergies || [],
      healthGoals: existingPrefs.healthGoals || [],
      favoriteCuisines: existingPrefs.favoriteCuisines || [],
      cookingExperience: existingPrefs.cookingExperience ?? null,
      preferredCookingTime: existingPrefs.preferredCookingTime ?? null,
      usualServings: existingPrefs.usualServings ?? null,
    };
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");

  // Persist draft to sessionStorage on state changes
  useEffect(() => {
    try {
      sessionStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({ step, preferences })
      );
    } catch (e) {
      console.warn("Could not save onboarding draft to storage:", e);
    }
  }, [step, preferences]);

  // Preference update helper
  const updatePrefField = (field, val) => {
    setPreferences((prev) => ({
      ...prev,
      [field]: val,
    }));
  };

  // Complete action: persist to MongoDB
  const handleComplete = async () => {
    setIsSubmitting(true);
    setApiError("");

    try {
      const res = await updateUserPreferences({
        onboardingCompleted: true,
        preferences,
      });

      if (res.success && res.user) {
        // Clear draft
        sessionStorage.removeItem(DRAFT_STORAGE_KEY);

        // Update local auth context session
        updateUser({
          ...res.user,
          onboardingCompleted: true,
          preferences: res.user.preferences || preferences,
        });

        // Trigger finish callback or redirect
        if (onFinished) {
          onFinished();
        } else {
          navigate("/dashboard");
        }
      } else {
        setApiError(
          res.message || "Failed to save preferences. Please check your connection and try again."
        );
      }
    } catch (err) {
      setApiError(err.message || "A network error occurred while saving your preferences. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFinishEarly = () => {
    handleComplete();
  };

  return (
    <div className="w-full h-full flex flex-col justify-between">
      <AnimatePresence mode="wait">
        {step === 1 && (
          <WelcomeStep
            key="step-1"
            onNext={() => setStep(2)}
            onFinishEarly={handleFinishEarly}
          />
        )}

        {step === 2 && (
          <DietaryStep
            key="step-2"
            value={preferences.dietaryPreference}
            exclusions={preferences.dietaryExclusions}
            allergies={preferences.allergies}
            onChange={(val) => updatePrefField("dietaryPreference", val)}
            onExclusionsChange={(val) => updatePrefField("dietaryExclusions", val)}
            onAllergiesChange={(val) => updatePrefField("allergies", val)}
            onNext={() => setStep(3)}
            onBack={() => setStep(1)}
            onSkip={() => setStep(3)}
            onFinishEarly={handleFinishEarly}
          />
        )}

        {step === 3 && (
          <HealthGoalsStep
            key="step-3"
            selectedGoals={preferences.healthGoals}
            onChange={(val) => updatePrefField("healthGoals", val)}
            onNext={() => setStep(4)}
            onBack={() => setStep(2)}
            onSkip={() => setStep(4)}
            onFinishEarly={handleFinishEarly}
          />
        )}

        {step === 4 && (
          <CuisineStep
            key="step-4"
            selectedCuisines={preferences.favoriteCuisines}
            onChange={(val) => updatePrefField("favoriteCuisines", val)}
            onNext={() => setStep(5)}
            onBack={() => setStep(3)}
            onSkip={() => setStep(5)}
            onFinishEarly={handleFinishEarly}
          />
        )}

        {step === 5 && (
          <CookingPrefsStep
            key="step-5"
            experience={preferences.cookingExperience}
            cookingTime={preferences.preferredCookingTime}
            servings={preferences.usualServings}
            onExperienceChange={(val) => updatePrefField("cookingExperience", val)}
            onCookingTimeChange={(val) => updatePrefField("preferredCookingTime", val)}
            onServingsChange={(val) => updatePrefField("usualServings", val)}
            onNext={() => setStep(6)}
            onBack={() => setStep(4)}
            onSkip={() => setStep(6)}
            onFinishEarly={handleFinishEarly}
          />
        )}

        {step === 6 && (
          <CompletionStep
            key="step-6"
            preferences={preferences}
            onComplete={handleComplete}
            onBack={() => setStep(5)}
            isSubmitting={isSubmitting}
            apiError={apiError}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
