import React, { Suspense, lazy, useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Toaster } from "sonner";
import { ChefHat } from "lucide-react";
import HeroSection from "./components/hero/HeroSection";
import FeatureStrip from "./components/hero/FeatureStrip";
import HowCookVerseWorks from "./components/landing/HowCookVerseWorks";
import FeaturesOverview from "./components/landing/FeaturesOverview";
import PopularRecipesSection from "./components/landing/PopularRecipesSection";
import InteractiveAIDemo from "./components/landing/InteractiveAIDemo";
import TestimonialsSection from "./components/landing/TestimonialsSection";
import MobileAppPromotion from "./components/landing/MobileAppPromotion";
import FAQSection from "./components/landing/FAQSection";
import CTASection from "./components/cta/CTASection";
import Footer from "./components/layout/Footer";
import CurvedDivider from "./components/common/CurvedDivider";
import PublicLayout from "./components/layout/PublicLayout";
import AuthModal from "./components/auth/AuthModal";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import SpoonCursor from "./components/cursor/SpoonCursor";
import BackendOfflineModal from "./components/common/BackendOfflineModal";
import GuestConversionModal from "./components/auth/GuestConversionModal";
import { useTheme } from "./context/ThemeContext";
import { useAuth } from "./context/AuthContext";
import { useAuthModal } from "./context/AuthModalContext";
import { pageVariants } from "./utils/animations";

// Lazy-loaded Public Pages for route code splitting
const PricingPage = lazy(() => import("./pages/PricingPage"));
const FeaturesPage = lazy(() => import("./pages/FeaturesPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));

// Lazy-loaded Dashboard and Dedicated Feature Pages (Protected)
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const RecipesPage = lazy(() => import("./pages/RecipesPage"));
const MealPlannerPage = lazy(() => import("./pages/MealPlannerPage"));
const IngredientScannerPage = lazy(() => import("./pages/IngredientScannerPage"));
const NutritionPage = lazy(() => import("./pages/NutritionPage"));
const SavedRecipesPage = lazy(() => import("./pages/SavedRecipesPage"));
const MyRecipesPage = lazy(() => import("./pages/MyRecipesPage"));
const ShoppingListPage = lazy(() => import("./pages/ShoppingListPage"));
const DietPlannerPage = lazy(() => import("./pages/DietPlannerPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const OnboardingPage = lazy(() => import("./pages/OnboardingPage"));
const AuthCallbackPage = lazy(() => import("./pages/AuthCallbackPage"));

// Non-blocking CookVerse Page Loading Fallback
function PageLoadingFallback() {
  const { isDark } = useTheme();

  return (
    <div
      className={`min-h-[70vh] w-full flex flex-col items-center justify-center transition-colors duration-300 ${
        isDark ? "bg-[#0B0F17] text-white" : "bg-[#F7F4EE] text-stone-900"
      }`}
    >
      <div className="relative flex flex-col items-center gap-3">
        <div className="relative w-12 h-12 rounded-2xl bg-[#FF922E]/15 border border-[#FF922E]/30 flex items-center justify-center shadow-[0_0_24px_rgba(255,146,46,0.22)] animate-pulse">
          <ChefHat className="w-6 h-6 text-[#FF922E]" />
        </div>
        <div className="w-20 h-1 bg-stone-500/20 rounded-full overflow-hidden">
          <div className="w-1/2 h-full bg-[#FF922E] rounded-full animate-pulse" />
        </div>
      </div>
    </div>
  );
}

// Coordinated Page-Level Entrance Transition
function PageTransition({ children }) {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="w-full min-h-screen"
    >
      {children}
    </motion.div>
  );
}

// Landing Page Component - Complete Redesign Following Official Reference
function LandingPage() {
  const { isDark } = useTheme();

  return (
    <main
      id="home"
      className={`w-full min-h-screen overflow-x-hidden selection:bg-[#FF8A24]/30 selection:text-white transition-colors duration-500 ${
        isDark ? "bg-[#0B0F17] text-[#F8F7F4]" : "bg-[#FAF7F2] text-stone-900"
      }`}
    >
      {/* 1. Hero Section with AI input and mascot */}
      <HeroSection />

      {/* 2. Feature Quick-Access Strip */}
      <FeatureStrip />

      {/* Curved Divider: Hero / Strip to How It Works */}
      <CurvedDivider variant="wave" />

      {/* 3. How CookVerse Works (4 Illustrated Steps) */}
      <HowCookVerseWorks />

      {/* Curved Divider: How It Works to Features */}
      <CurvedDivider variant="crest" />

      {/* 4. Features Overview (6 Core Features) */}
      <FeaturesOverview />

      {/* Curved Divider: Features to Popular Recipes */}
      <CurvedDivider variant="gentle" />

      {/* 5. Popular Recipes (Filter Chips & Real Discovery API) */}
      <PopularRecipesSection />

      {/* Curved Divider: Popular Recipes to Interactive Demo */}
      <CurvedDivider variant="arch" />

      {/* 6. Interactive AI Demo (Live Kitchen Ingredient Tester) */}
      <InteractiveAIDemo />

      {/* Curved Divider: Interactive Demo to Testimonials */}
      <CurvedDivider variant="wave" />

      {/* 7. Testimonials (What Our Users Say) */}
      <TestimonialsSection />

      {/* Curved Divider: Testimonials to Mobile App */}
      <CurvedDivider variant="crest" />

      {/* 8. Mobile App Promotion (PWA & Native App Preview) */}
      <MobileAppPromotion />

      {/* Curved Divider: Mobile App to FAQ */}
      <CurvedDivider variant="gentle" />

      {/* 9. FAQ Section (Accordion Controls) */}
      <FAQSection />

      {/* Curved Divider: FAQ to Final CTA */}
      <CurvedDivider variant="arch" />

      {/* 10. Final Call to Action */}
      <CTASection />

      {/* 11. Multi-Column Dark Footer with Top Curved Boundary */}
      <Footer />
    </main>
  );
}

// Auth Redirect Handler:
// - If already authenticated: redirects directly to /dashboard.
// - If unauthenticated: opens the modal on the home page.
function AuthRedirectHandler({ mode = "login" }) {
  const { isAuthenticated, isLoading } = useAuth();
  const { openLogin, openSignUp } = useAuthModal();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      if (mode === "signup") {
        openSignUp();
      } else {
        openLogin();
      }
    }
  }, [isLoading, isAuthenticated, mode, openLogin, openSignUp]);

  if (isLoading) {
    return null;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Navigate to="/" replace />;
}

// Global Scroll Restoration & Anchor Hash Navigation Handler
function ScrollReset() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const id = hash.replace("#", "");
      const scrollToHash = () => {
        const elem = document.getElementById(id);
        if (elem) {
          const navbarOffset = 96;
          const elementPosition = elem.getBoundingClientRect().top + window.scrollY;
          window.scrollTo({
            top: Math.max(0, elementPosition - navbarOffset),
            behavior: "smooth",
          });
          return true;
        }
        return false;
      };

      // Try immediately or retry as soon as DOM component and page transitions finish mounting
      if (!scrollToHash()) {
        const timer1 = setTimeout(scrollToHash, 60);
        const timer2 = setTimeout(scrollToHash, 250);
        const timer3 = setTimeout(scrollToHash, 480);
        return () => {
          clearTimeout(timer1);
          clearTimeout(timer2);
          clearTimeout(timer3);
        };
      }
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return null;
}

export default function App() {
  const { isDark } = useTheme();

  return (
    <>
      <ScrollReset />

      <Suspense fallback={<PageLoadingFallback />}>
        <Routes>
          {/* ── Public & Featured Website Routes (Persistent Navbar, No Reload on Menu Change) ── */}
          <Route element={<PublicLayout />}>
            <Route
              path="/"
              element={
                <PageTransition>
                  <LandingPage />
                </PageTransition>
              }
            />
            <Route
              path="/features"
              element={
                <PageTransition>
                  <FeaturesPage />
                </PageTransition>
              }
            />
            <Route
              path="/pricing"
              element={
                <PageTransition>
                  <PricingPage />
                </PageTransition>
              }
            />
            <Route
              path="/about"
              element={
                <PageTransition>
                  <AboutPage />
                </PageTransition>
              }
            />
            <Route
              path="/contact"
              element={
                <PageTransition>
                  <ContactPage />
                </PageTransition>
              }
            />
          </Route>

          {/* ── Auth Redirect Routes ── */}
          <Route path="/login" element={<AuthRedirectHandler mode="login" />} />
          <Route path="/register" element={<AuthRedirectHandler mode="signup" />} />
          <Route path="/signup" element={<AuthRedirectHandler mode="signup" />} />
          <Route path="/auth/callback" element={<AuthCallbackPage />} />

          {/* ── Onboarding Flow (Accessible Before & After Login) ── */}
          <Route
            path="/onboarding"
            element={
              <PageTransition>
                <OnboardingPage />
              </PageTransition>
            }
          />

          {/* ── Primary Authenticated Dashboard (Protected) ── */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <PageTransition>
                  <DashboardPage />
                </PageTransition>
              </ProtectedRoute>
            }
          />

          {/* ── Dedicated Feature Pages (Protected) ── */}
          <Route
            path="/recipes"
            element={
              <ProtectedRoute>
                <PageTransition>
                  <RecipesPage />
                </PageTransition>
              </ProtectedRoute>
            }
          />
          <Route
            path="/meal-planner"
            element={
              <ProtectedRoute>
                <PageTransition>
                  <MealPlannerPage />
                </PageTransition>
              </ProtectedRoute>
            }
          />
          <Route
            path="/ingredient-scanner"
            element={
              <ProtectedRoute>
                <PageTransition>
                  <IngredientScannerPage />
                </PageTransition>
              </ProtectedRoute>
            }
          />
          <Route
            path="/scanner"
            element={
              <ProtectedRoute>
                <PageTransition>
                  <IngredientScannerPage />
                </PageTransition>
              </ProtectedRoute>
            }
          />
          <Route
            path="/nutrition"
            element={
              <ProtectedRoute>
                <PageTransition>
                  <NutritionPage />
                </PageTransition>
              </ProtectedRoute>
            }
          />

          <Route
            path="/cookbook"
            element={
              <ProtectedRoute>
                <PageTransition>
                  <MyRecipesPage />
                </PageTransition>
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-recipes"
            element={
              <ProtectedRoute>
                <PageTransition>
                  <MyRecipesPage />
                </PageTransition>
              </ProtectedRoute>
            }
          />
          <Route
            path="/saved-recipes"
            element={
              <ProtectedRoute>
                <PageTransition>
                  <SavedRecipesPage />
                </PageTransition>
              </ProtectedRoute>
            }
          />
          <Route
            path="/shopping-list"
            element={
              <ProtectedRoute>
                <PageTransition>
                  <ShoppingListPage />
                </PageTransition>
              </ProtectedRoute>
            }
          />
          <Route
            path="/diet-planner"
            element={
              <ProtectedRoute>
                <PageTransition>
                  <DietPlannerPage />
                </PageTransition>
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <PageTransition>
                  <SettingsPage />
                </PageTransition>
              </ProtectedRoute>
            }
          />

          {/* ── Catch-all redirect ── */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>

      {/* Global CookVerse Toast Notifications */}
      <Toaster
        position="top-right"
        theme={isDark ? "dark" : "light"}
        richColors
        closeButton
        toastOptions={{
          className: isDark
            ? "!bg-[#181D2A] !text-white !border-white/10 !shadow-2xl"
            : "!bg-white !text-stone-900 !border-stone-200 !shadow-xl",
          duration: 3500,
        }}
      />

      {/* Global Auth Modal */}
      <AuthModal />

      {/* Global Guest Registration Conversion Modal */}
      <GuestConversionModal />

      {/* Global Backend Offline Blocking Modal */}
      <BackendOfflineModal />

      {/* Global Custom Spoon Cursor */}
      <SpoonCursor />
    </>
  );
}
