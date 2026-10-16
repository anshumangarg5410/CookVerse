import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import HeroSection from "./components/hero/HeroSection";
import HowItWorks from "./components/howItWorks/HowItWorks";
import CTASection from "./components/cta/CTASection";
import Footer from "./components/layout/Footer";
import AuthModal from "./components/auth/AuthModal";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import SpoonCursor from "./components/cursor/SpoonCursor";
import BackendOfflineModal from "./components/common/BackendOfflineModal";
import { useTheme } from "./context/ThemeContext";

// Dashboard and Dedicated Feature Pages
import DashboardPage from "./pages/DashboardPage";
import RecipesPage from "./pages/RecipesPage";
import MealPlannerPage from "./pages/MealPlannerPage";
import IngredientScannerPage from "./pages/IngredientScannerPage";
import NutritionPage from "./pages/NutritionPage";
import SavedRecipesPage from "./pages/SavedRecipesPage";
import ShoppingListPage from "./pages/ShoppingListPage";
import DietPlannerPage from "./pages/DietPlannerPage";
import SettingsPage from "./pages/SettingsPage";
import PricingPage from "./pages/PricingPage";
import OnboardingPage from "./pages/OnboardingPage";

// Landing Page Component
function LandingPage() {
  const { isDark } = useTheme();

  return (
    <main
      className={`w-full min-h-screen transition-colors duration-500 ${
        isDark ? "bg-[#0B0F17] text-white" : "bg-[#F7F4EE] text-[#111827]"
      }`}
    >
      <HeroSection />
      <HowItWorks />
      <CTASection />
      <Footer />
    </main>
  );
}

export default function App() {
  return (
    <>
      <Routes>
        {/* Landing Page Route */}
        <Route path="/" element={<LandingPage />} />

        {/* Onboarding Flow (Protected) */}
        <Route
          path="/onboarding"
          element={
            <ProtectedRoute>
              <OnboardingPage />
            </ProtectedRoute>
          }
        />

        {/* Post-Login Feature-Selection Dashboard (Protected) */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />

        {/* Dedicated Feature Pages */}
        <Route
          path="/recipes"
          element={
            <ProtectedRoute>
              <RecipesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/meal-planner"
          element={
            <ProtectedRoute>
              <MealPlannerPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ingredient-scanner"
          element={
            <ProtectedRoute>
              <IngredientScannerPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/nutrition"
          element={
            <ProtectedRoute>
              <NutritionPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/saved-recipes"
          element={
            <ProtectedRoute>
              <SavedRecipesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/shopping-list"
          element={
            <ProtectedRoute>
              <ShoppingListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/diet-planner"
          element={
            <ProtectedRoute>
              <DietPlannerPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <SettingsPage />
            </ProtectedRoute>
          }
        />

        {/* Pricing Page */}
        <Route path="/pricing" element={<PricingPage />} />

        {/* Catch-all redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Global Auth Modal */}
      <AuthModal />

      {/* Global Backend Offline Blocking Modal */}
      <BackendOfflineModal />

      {/* Global Custom Spoon Cursor */}
      <SpoonCursor />
    </>
  );
}
