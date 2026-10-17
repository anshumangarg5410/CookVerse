import React from "react";
import { BarChart3, TrendingUp, Leaf, ClipboardList } from "lucide-react";
import DashboardComingSoon from "../components/common/DashboardComingSoon";

export default function NutritionPage() {
  const nutritionFeatures = [
    {
      id: "breakdown",
      title: "Detailed Nutrition Breakdown",
      description:
        "Understand calories, macronutrients, and available micronutrient information across your food intake.",
      icon: BarChart3,
      tag: "Macro & Micronutrients",
      color: "text-[#FF922E]",
      badgeBg: "bg-[#FF922E]/15",
      details:
        "Clear visualization of calories, protein quality, essential fats, complex carbohydrates, vitamins, and minerals derived from your recorded recipes.",
    },
    {
      id: "trends",
      title: "Daily Nutrition Trends",
      description:
        "Explore changes in your recorded dietary intake and identify useful patterns over time.",
      icon: TrendingUp,
      tag: "Intake Patterns",
      color: "text-[#10B981]",
      badgeBg: "bg-[#10B981]/15",
      details:
        "Longitudinal visibility into your daily eating rhythm to help you recognize energy fluctuations, macro balance shifts, and nutritional consistency.",
    },
    {
      id: "quality",
      title: "Food Quality Insights",
      description:
        "Discover practical observations about your food choices, nutrient balance, and dietary variety.",
      icon: Leaf,
      tag: "Nutrient Balance",
      color: "text-[#14B8A6]",
      badgeBg: "bg-[#14B8A6]/15",
      details:
        "Practical observations on dietary density, ingredient variety, whole-food balance, and fiber content without complicated medical jargon.",
    },
    {
      id: "summaries",
      title: "Personalized Nutrition Summaries",
      description:
        "Review nutrition summaries based on the food information and preferences you choose to provide.",
      icon: ClipboardList,
      tag: "Dietary Summaries",
      color: "text-[#3B82F6]",
      badgeBg: "bg-[#3B82F6]/15",
      details:
        "Customizable daily digests synthesizing your meal choices against your selected dietary lifestyle, completely private and tailored to you.",
    },
  ];

  return (
    <DashboardComingSoon
      eyebrow="NUTRITION INSIGHTS & HEALTH ANALYTICS"
      eyebrowIcon={Leaf}
      title="Deep Nutritional Clarity"
      titleHighlight="Is On Its Way."
      supportingHeading="Comprehensive nutrition insights and personalized health analytics."
      description="Soon, you'll gain a clearer understanding of your dietary patterns through detailed nutritional breakdowns, daily nutrition summaries, and meaningful insights into your food choices."
      statusBadges={["COMING SOON", "IN ACTIVE DEVELOPMENT"]}
      statusText="Simmering to Perfection"
      illustration="/dashboard/nutrition_insights.png"
      illustrationAlt="Nutrition Insights & Health Analytics graphic depicting fresh salad bowl, protein, and calories"
      speechBubbleText="Track Smart, Live Vibrant! 🥗"
      speechBubbleIcon="🥗"
      featuresTitle="What to Expect in This Release"
      featuresSubtitle="Clear, transparent analytics to illuminate the nutritional composition of your daily food intake."
      features={nutritionFeatures}
      reassuranceText="Stay tuned for something delicious! 🍽️ • We'll let you know as soon as it's ready!"
      featureName="Nutrition Insights"
      illustrationPosition="left"
    />
  );
}
