import React from "react";
import { Target, ChefHat, SlidersHorizontal, Activity } from "lucide-react";
import DashboardComingSoon from "../components/common/DashboardComingSoon";

export default function DietPlannerPage() {
  const dietPlannerFeatures = [
    {
      id: "goals",
      title: "Goal-Based Nutrition Planning",
      description:
        "Explore dietary recommendations aligned with goals such as balanced eating, muscle gain, or general wellness.",
      icon: Target,
      tag: "Target Goals",
      color: "text-[#FF922E]",
      badgeBg: "bg-[#FF922E]/15",
      details:
        "Flexible meal planning strategies structured around your daily wellness goals—whether optimizing for sustained energy, muscle support, or balanced whole-food eating.",
    },
    {
      id: "recommendations",
      title: "Personalized Meal Recommendations",
      description:
        "Discover meal suggestions based on your food preferences, dietary restrictions, and nutritional priorities.",
      icon: ChefHat,
      tag: "Smart Suggestions",
      color: "text-[#10B981]",
      badgeBg: "bg-[#10B981]/15",
      details:
        "AI-curated recipes thoughtfully aligned with your favorite cuisines, cooking time constraints, and household pantry inventory.",
    },
    {
      id: "preferences",
      title: "Flexible Dietary Preferences",
      description:
        "Customize recommendations around preferences such as vegetarian eating and selected ingredient restrictions.",
      icon: SlidersHorizontal,
      tag: "Custom Regimens",
      color: "text-[#F59E0B]",
      badgeBg: "bg-[#F59E0B]/15",
      details:
        "Effortlessly adjust allergen filters, plant-based choices, gluten-sensitive requirements, and ingredient dislikes across all weekly meal ideas.",
    },
    {
      id: "tracking",
      title: "Nutrition Goal Tracking",
      description:
        "Review your selected dietary goals and understand how recommended meals relate to your priorities.",
      icon: Activity,
      tag: "Goal Alignment",
      color: "text-[#3B82F6]",
      badgeBg: "bg-[#3B82F6]/15",
      details:
        "Clear insights into how each recommended meal supports your chosen dietary targets, without restrictive counting or unrealistic formulas.",
    },
  ];

  return (
    <DashboardComingSoon
      eyebrow="PERSONALIZED AI DIET PLANNER"
      eyebrowIcon={Target}
      title="Personalized Nutrition Planning"
      titleHighlight="Is Coming Soon."
      supportingHeading="Smarter dietary guidance tailored to your preferences and goals."
      description="Soon, CookVerse will help you explore personalized meal recommendations based on your dietary preferences, nutritional goals, food choices, and daily routine."
      statusBadges={["COMING SOON", "IN ACTIVE DEVELOPMENT"]}
      statusText="Simmering to Perfection"
      illustration="/dashboard/diet_planner.png"
      illustrationAlt="Personalized AI Diet Planner artwork with clipboard, checklist, and healthy meal bowl"
      speechBubbleText="Tailored To Your Unique Goals! 🎯"
      speechBubbleIcon="🎯"
      featuresTitle="What to Expect in This Release"
      featuresSubtitle="Smart dietary guidance designed to harmonize with your lifestyle and dietary habits."
      features={dietPlannerFeatures}
      reassuranceText="Stay tuned for something delicious! 🍽️ • We'll let you know as soon as it's ready!"
      featureName="AI Diet Planner"
      illustrationPosition="left"
    />
  );
}
