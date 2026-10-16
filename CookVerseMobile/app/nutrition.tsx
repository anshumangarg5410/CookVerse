import React from "react";
import { BarChart3, TrendingUp, PieChart, ShieldCheck } from "lucide-react-native";
import { ComingSoonScreen, ComingSoonHighlight } from "../components/common/ComingSoonScreen";

const IMG_NUTRITION = require("../assets/images/action-nutrition.png");

export default function NutritionScreen() {
  const highlights: ComingSoonHighlight[] = [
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
    <ComingSoonScreen
      featureName="Nutrition Insights & Health Analytics"
      heading="Deep Nutritional Clarity Is On Its Way."
      subtitle="Comprehensive micronutrient breakdowns and daily health analytics."
      description="Soon, you will gain deep visibility into your dietary patterns with verified nutritional analytics, real-time energy balance, glycemic impact estimates, and long-term vitality tracking."
      illustration={IMG_NUTRITION}
      highlights={highlights}
    />
  );
}
