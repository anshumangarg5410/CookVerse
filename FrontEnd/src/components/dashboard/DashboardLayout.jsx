import { useState, useRef, useEffect } from "react";
import DashboardSidebar from "./DashboardSidebar";
import DashboardUtilityBar from "./DashboardUtilityBar";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import NutritionOnboardingModal from "../onboarding/NutritionOnboardingModal";

export default function DashboardLayout({ children }) {
  const { isDark } = useTheme();
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const heroSearchInputRef = useRef(null);

  // Check backend nutrition profile onboarding status
  const [showNutritionOnboarding, setShowNutritionOnboarding] = useState(false);

  useEffect(() => {
    if (user) {
      const isCompleted = Boolean(user.nutritionProfile?.onboardingCompleted);
      const isDismissed = sessionStorage.getItem("cookverse_nutrition_onboarding_dismissed") === "true";
      if (!isCompleted && !isDismissed) {
        setShowNutritionOnboarding(true);
      }
    }
  }, [user]);

  const focusHeroSearch = () => {
    if (heroSearchInputRef.current) {
      heroSearchInputRef.current.focus();
    }
  };

  return (
    <div
      className={`min-h-screen w-full flex overflow-x-hidden selection:bg-[#FF922E]/30 ${
        isDark ? "bg-[#100D08] text-[#FFF8EF]" : "bg-[#FAF7F2] text-stone-900"
      }`}
    >
      {/* ── Fixed Left Ultra-Slim Sidebar (84px on desktop) ── */}
      <DashboardSidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* ── Main Dashboard Workspace ── */}
      <div className="flex-1 md:ml-[84px] flex flex-col min-w-0 min-h-screen">
        {/* Compact Utility Controls (No Full-Width Navbar) */}
        <DashboardUtilityBar
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onFocusSearch={focusHeroSearch}
        />

        {/* Scrollable Page Body */}
        <div className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 max-w-[1680px] w-full mx-auto space-y-6 sm:space-y-7">
          {typeof children === "function"
            ? children({ searchInputRef: heroSearchInputRef })
            : children}
        </div>
      </div>

      {/* First-Login Personalized Nutrition Onboarding Modal */}
      <NutritionOnboardingModal
        isOpen={showNutritionOnboarding}
        onClose={() => setShowNutritionOnboarding(false)}
        onCompleted={() => setShowNutritionOnboarding(false)}
      />
    </div>
  );
}
