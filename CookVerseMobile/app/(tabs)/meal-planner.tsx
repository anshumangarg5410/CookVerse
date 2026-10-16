import React from "react";
import { Calendar, PlusCircle, ShoppingCart, Clock, Zap } from "lucide-react-native";
import { ComingSoonScreen, ComingSoonHighlight } from "../../components/common/ComingSoonScreen";

const IMG_MEAL_PLANNER = require("../../assets/images/meal-planner.png");

export default function MealPlannerScreen() {
  const highlights: ComingSoonHighlight[] = [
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
    <ComingSoonScreen
      featureName="Smart Weekly Meal Planner"
      heading="Culinary Planning, Perfected."
      subtitle="Your intelligent weekly calendar and automated nutrition schedule is simmering."
      description="Soon, you will be able to organize 7-day culinary calendars, auto-balance macros across every meal, schedule family meal preps, and generate organized grocery runs automatically."
      illustration={IMG_MEAL_PLANNER}
      highlights={highlights}
    />
  );
}
