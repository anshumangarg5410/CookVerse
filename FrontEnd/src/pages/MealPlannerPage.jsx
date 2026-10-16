import React from "react";
import { Calendar, PlusCircle, ShoppingCart, Clock, Utensils, Zap } from "lucide-react";
import FeatureLayout from "../components/layout/FeatureLayout";
import ComingSoonView from "../components/common/ComingSoonView";

export default function MealPlannerPage() {
  const highlights = [
    {
      icon: Calendar,
      title: "Dynamic 7-Day Culinary Calendar",
      desc: "Effortlessly plan breakfast, lunch, and dinner across the week with intelligent drag-and-drop culinary scheduling.",
    },
    {
      icon: Zap,
      title: "Automatic Caloric & Macro Balancing",
      desc: "Keeps your daily caloric and protein targets balanced across all 7 days without tedious spreadsheet calculations.",
    },
    {
      icon: Clock,
      title: "Batch Cooking & Prep Optimization",
      desc: "Smart recommendations for what to chop and prep ahead of time on Sundays, saving hours throughout busy workweeks.",
    },
    {
      icon: ShoppingCart,
      title: "One-Tap Grocery List Generation",
      desc: "Instantly compile every ingredient needed for your planned meals into your consolidated shopping list.",
    },
  ];

  return (
    <FeatureLayout
      title="Weekly Meal Planner"
      subtitle="Plan your meals, optimize nutrition, and automate your weekly culinary schedule."
      badgeText="Intelligent Meal Planning"
      badgeColor="text-[#22C55E] bg-[#22C55E]/15"
    >
      <ComingSoonView
        featureName="Smart Weekly Meal Planner"
        heading="Culinary Planning, Perfected."
        subtitle="Your intelligent weekly calendar and automated nutrition schedule is simmering."
        description="Soon, you will be able to organize 7-day culinary calendars, auto-balance macros across every meal, schedule family meal preps, and generate organized grocery runs automatically."
        illustration="/dashboard/meal_planner.png"
        badgeColor="text-[#22C55E] bg-[#22C55E]/15 border-[#22C55E]/30"
        highlights={highlights}
      />
    </FeatureLayout>
  );
}
