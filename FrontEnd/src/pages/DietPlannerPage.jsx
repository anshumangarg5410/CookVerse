import React from "react";
import { Sparkles, Salad, Target, ShieldCheck, HeartPulse, Activity } from "lucide-react";
import FeatureLayout from "../components/layout/FeatureLayout";
import ComingSoonView from "../components/common/ComingSoonView";

export default function DietPlannerPage() {
  const highlights = [
    {
      icon: Target,
      title: "Custom Metabolic Protocols",
      desc: "Tailored regimens whether following Mediterranean Longevity, High-Protein Clean, Whole-Food Plant-Based, or Low-Carb.",
    },
    {
      icon: Activity,
      title: "Goal-Based Nutrient Timing",
      desc: "Distributes healthy carbs, amino acids, and essential fats strategically around your active hours and workout windows.",
    },
    {
      icon: HeartPulse,
      title: "Micronutrient & Longevity Focus",
      desc: "Prioritizes potassium, magnesium, polyphenols, and prebiotic fibers alongside basic caloric benchmarks.",
    },
    {
      icon: ShieldCheck,
      title: "Personal Health Verification",
      desc: "Customizable allergen, intolerance, and bio-individual exclusions so your plan is 100% safe and sustainable.",
    },
  ];

  return (
    <FeatureLayout
      title="Personalized AI Diet Planner"
      subtitle="Targeted dietary protocols based on body composition, energy goals, and metabolic health."
      badgeText="Precision Nutrition AI"
      badgeColor="text-[#10B981] bg-[#10B981]/15"
    >
      <ComingSoonView
        featureName="Personalized AI Diet Planner"
        heading="Targeted Nutrition Protocols, Coming Soon."
        subtitle="Intelligent dietary personalization tailored to your unique metabolic profile."
        description="Soon, you will be able to craft scientifically structured nutritional protocols tailored precisely to your body composition, daily energy demands, and culinary taste profile."
        illustration="/dashboard/diet_planner.png"
        badgeColor="text-[#10B981] bg-[#10B981]/15 border-[#10B981]/30"
        highlights={highlights}
      />
    </FeatureLayout>
  );
}
