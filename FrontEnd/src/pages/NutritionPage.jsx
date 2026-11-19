import React, { useState } from "react";
import { toast } from "sonner";
import { useTheme } from "../context/ThemeContext";
import DashboardLayout from "../components/dashboard/DashboardLayout";

// Subcomponents for Nutrition Insights
import NutritionInsightsHero from "../components/nutritionInsights/NutritionInsightsHero";
import NutritionTabs from "../components/nutritionInsights/NutritionTabs";
import WeeklyNutritionOverviewCard from "../components/nutritionInsights/WeeklyNutritionOverviewCard";
import MacronutrientDistributionCard from "../components/nutritionInsights/MacronutrientDistributionCard";
import GoalProgressCard from "../components/nutritionInsights/GoalProgressCard";
import NutritionTrendsCard from "../components/nutritionInsights/NutritionTrendsCard";
import NutrientHighlightsCard from "../components/nutritionInsights/NutrientHighlightsCard";
import FoodQualityScoreCard from "../components/nutritionInsights/FoodQualityScoreCard";
import AINutritionSummaryCard from "../components/nutritionInsights/AINutritionSummaryCard";
import CookVerseAIChatPanel from "../components/nutritionInsights/CookVerseAIChatPanel";

// Modals
import ExpandedAIChatModal from "../components/nutritionInsights/ExpandedAIChatModal";
import NutritionHowItWorksModal from "../components/nutritionInsights/NutritionHowItWorksModal";

export default function NutritionPage() {
  const { isDark } = useTheme();

  // Active tab state: "overview" | "breakdown" | "trends" | "quality" | "ai-summary"
  const [activeTab, setActiveTab] = useState("overview");

  // Modals state
  const [isExpandedChatOpen, setIsExpandedChatOpen] = useState(false);
  const [isHowItWorksOpen, setIsHowItWorksOpen] = useState(false);

  const handleDateRangeClick = () => {
    toast.info("Showing current 7-day nutritional window (Nov 17 - Nov 23)");
  };

  return (
    <DashboardLayout title="Nutrition Insights" activeNav="nutrition">
      <div className="space-y-6 sm:space-y-8 max-w-[1600px] mx-auto pb-12">
        {/* ── Top Hero Section ── */}
        <NutritionInsightsHero
          onAskAi={() => setIsExpandedChatOpen(true)}
          onHowItWorks={() => setIsHowItWorksOpen(true)}
        />

        {/* ── Navigation Tabs & Date Range Filter ── */}
        <NutritionTabs
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          onDateRangeClick={handleDateRangeClick}
        />

        {/* ── Two-Column Main Content Grid ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* ════ LEFT COLUMN: Analytics & Cards (8 Cols) ════ */}
          <div className="lg:col-span-8 space-y-6 sm:space-y-8">
            {/* OVERVIEW TAB */}
            {activeTab === "overview" && (
              <>
                {/* Row 1: Three Horizontal Overview Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <WeeklyNutritionOverviewCard />
                  <MacronutrientDistributionCard />
                  <GoalProgressCard />
                </div>

                {/* Row 2: Nutrition Trends & Nutrient Highlights */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
                  <div className="xl:col-span-7 flex flex-col">
                    <NutritionTrendsCard />
                  </div>
                  <div className="xl:col-span-5 flex flex-col">
                    <NutrientHighlightsCard />
                  </div>
                </div>

                {/* Row 3: Food Quality Score & AI Nutrition Summary */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
                  <FoodQualityScoreCard />
                  <AINutritionSummaryCard />
                </div>
              </>
            )}

            {/* DETAILED BREAKDOWN TAB */}
            {activeTab === "breakdown" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <MacronutrientDistributionCard />
                  <GoalProgressCard />
                </div>
                <FoodQualityScoreCard />
              </div>
            )}

            {/* TRENDS & ANALYTICS TAB */}
            {activeTab === "trends" && (
              <div className="space-y-6">
                <NutritionTrendsCard />
                <NutrientHighlightsCard />
              </div>
            )}

            {/* FOOD QUALITY TAB */}
            {activeTab === "quality" && (
              <div className="space-y-6">
                <FoodQualityScoreCard />
                <NutrientHighlightsCard />
              </div>
            )}

            {/* AI SUMMARY TAB */}
            {activeTab === "ai-summary" && (
              <div className="space-y-6">
                <AINutritionSummaryCard />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <WeeklyNutritionOverviewCard />
                  <FoodQualityScoreCard />
                </div>
              </div>
            )}
          </div>

          {/* ════ RIGHT COLUMN: Persistent CookVerse AI Assistant (4 Cols) ════ */}
          <div className="lg:col-span-4 lg:sticky lg:top-6">
            <CookVerseAIChatPanel
              onExpandChat={() => setIsExpandedChatOpen(true)}
            />
          </div>
        </div>
      </div>

      {/* ── Interactive Modals ── */}
      <ExpandedAIChatModal
        isOpen={isExpandedChatOpen}
        onClose={() => setIsExpandedChatOpen(false)}
      />

      <NutritionHowItWorksModal
        isOpen={isHowItWorksOpen}
        onClose={() => setIsHowItWorksOpen(false)}
      />
    </DashboardLayout>
  );
}
