import React from "react";
import { Target, Activity, HeartPulse, ShieldCheck } from "lucide-react-native";
import { ComingSoonScreen, ComingSoonHighlight } from "../components/common/ComingSoonScreen";

const IMG_DIET = require("../assets/images/action-nutrition.png");

export default function DietPlannerScreen() {
  const highlights: ComingSoonHighlight[] = [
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
    <ComingSoonScreen
      featureName="Personalized AI Diet Planner"
      heading="Targeted Nutrition Protocols, Coming Soon."
      subtitle="Intelligent dietary personalization tailored to your unique metabolic profile."
      description="Soon, you will be able to craft scientifically structured nutritional protocols tailored precisely to your body composition, daily energy demands, and culinary taste profile."
      illustration={IMG_DIET}
      highlights={highlights}
    />
  );
}
