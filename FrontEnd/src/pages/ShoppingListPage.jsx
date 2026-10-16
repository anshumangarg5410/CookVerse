import React from "react";
import { ShoppingCart, ListPlus, CheckSquare, Layers, Sparkles, Store } from "lucide-react";
import FeatureLayout from "../components/layout/FeatureLayout";
import ComingSoonView from "../components/common/ComingSoonView";

export default function ShoppingListPage() {
  const highlights = [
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
    <FeatureLayout
      title="Smart Shopping List"
      subtitle="Auto-consolidate ingredients, group items by grocery aisle, and eliminate supermarket stress."
      badgeText="Supermarket AI Assistant"
      badgeColor="text-[#F59E0B] bg-[#F59E0B]/15"
    >
      <ComingSoonView
        featureName="Smart Supermarket Shopping List"
        heading="Effortless Grocery Shopping In Development."
        subtitle="Aisle-organized shopping lists synchronized directly with your recipes and meal plans."
        description="Soon, CookVerse will automatically aggregate ingredients from your chosen recipes and meal plans, group them by grocery aisle, consolidate duplicate amounts, and let you check items off seamlessly in real time."
        illustration="/dashboard/shopping_list.png"
        badgeColor="text-[#F59E0B] bg-[#F59E0B]/15 border-[#F59E0B]/30"
        highlights={highlights}
      />
    </FeatureLayout>
  );
}
