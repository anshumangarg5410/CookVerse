import React from "react";
import { ListPlus, Store, Layers, CheckSquare } from "lucide-react-native";
import { ComingSoonScreen, ComingSoonHighlight } from "../components/common/ComingSoonScreen";

const IMG_SHOPPING = require("../assets/images/action-shopping-list.png");

export default function ShoppingListScreen() {
  const highlights: ComingSoonHighlight[] = [
    {
      icon: ListPlus,
      title: "One-Tap Recipe Ingredient Export",
      desc: "Instantly pull missing ingredients from any CookVerse recipe or meal plan directly into your organized shopping list.",
    },
    {
      icon: Store,
      title: "Smart Supermarket Aisle Grouping",
      desc: "Items automatically organize by Produce, Dairy & Eggs, Pantry, Spices, and Meat for lightning-fast grocery trips.",
    },
    {
      icon: Layers,
      title: "Intelligent Quantity Consolidation",
      desc: "Combines 2 tablespoons of olive oil from Monday with 3 tablespoons on Wednesday into an efficient purchase amount.",
    },
    {
      icon: CheckSquare,
      title: "Real-Time Mobile Checklist",
      desc: "Check off items as you walk through supermarket aisles with offline caching and instant cross-device synchronization.",
    },
  ];

  return (
    <ComingSoonScreen
      featureName="Smart Supermarket Shopping List"
      heading="Effortless Grocery Shopping In Development."
      subtitle="Aisle-organized shopping lists synchronized directly with your recipes and meal plans."
      description="Soon, CookVerse will automatically aggregate ingredients from your chosen recipes and meal plans, group them by grocery aisle, consolidate duplicate amounts, and let you check items off seamlessly in real time."
      illustration={IMG_SHOPPING}
      highlights={highlights}
    />
  );
}
