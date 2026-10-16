import React from "react";
import { BarChart3, TrendingUp, Flame, Activity, PieChart, ShieldCheck } from "lucide-react";
import FeatureLayout from "../components/layout/FeatureLayout";
import ComingSoonView from "../components/common/ComingSoonView";

export default function NutritionPage() {
  const highlights = [
    {
      icon: BarChart3,
      title: "Granular Micronutrient Visibility",
      desc: "Full tracking for essential vitamins (A, B-complex, C, D), electrolytes, iron, calcium, and dietary fiber.",
    },
    {
      icon: TrendingUp,
      title: "Energy & Glycemic Vitality Curves",
      desc: "Understand how your meals impact sustained all-day mental focus, avoiding mid-afternoon energy crashes.",
    },
    {
      icon: PieChart,
      title: "Macro Distribution Breakdown",
      desc: "Visual clarity on protein quality, complex carbohydrates, healthy monounsaturated fats, and daily caloric balance.",
    },
    {
      icon: ShieldCheck,
      title: "Laboratory-Verified Food Data",
      desc: "Zero hallucinated or fake nutritional claims—powered by verified global nutritional databases and real recipe analytics.",
    },
  ];

  return (
    <FeatureLayout
      title="Nutrition Insights & Health Analytics"
      subtitle="Gain complete visibility into your daily micronutrients, caloric intake, and clean metabolic energy balance."
      badgeText="Personal Health Analytics"
      badgeColor="text-[#A855F7] bg-[#A855F7]/15"
    >
      <ComingSoonView
        featureName="Nutrition Insights & Health Analytics"
        heading="Deep Nutritional Clarity Is On Its Way."
        subtitle="Comprehensive micronutrient breakdowns and daily health analytics."
        description="Soon, you will gain deep visibility into your dietary patterns with verified nutritional analytics, real-time energy balance, glycemic impact estimates, and long-term vitality tracking."
        illustration="/dashboard/nutrition_insights.png"
        badgeColor="text-[#A855F7] bg-[#A855F7]/15 border-[#A855F7]/30"
        highlights={highlights}
      />
    </FeatureLayout>
  );
}
