import React from "react";
import { Scan, Sparkles, AlertCircle, Eye, ShieldAlert, Cpu } from "lucide-react";
import FeatureLayout from "../components/layout/FeatureLayout";
import ComingSoonView from "../components/common/ComingSoonView";

export default function IngredientScannerPage() {
  const highlights = [
    {
      icon: Scan,
      title: "Barcode & Label Computer Vision",
      desc: "Point your device camera at packaged food barcodes or physical nutrition labels for instant OCR ingredient extraction.",
    },
    {
      icon: ShieldAlert,
      title: "Hidden Additives & Ultra-Processed Alerts",
      desc: "Instant safety flags for artificial emulsifiers, synthetic sweeteners, inflammatory seed oils, and allergens.",
    },
    {
      icon: Eye,
      title: "Dietary Compatibility Scoring",
      desc: "Instantly checks whether grocery items match your Vegetarian, Vegan, Gluten-Free, or custom nutrition goals.",
    },
    {
      icon: Cpu,
      title: "Pantry-to-Recipe Matcher",
      desc: "Automatically turns scanned ingredients into verified dishes available right inside your CookVerse cookbook.",
    },
  ];

  return (
    <FeatureLayout
      title="Product Scanner & Nutrition Vision"
      subtitle="Scan packaged foods, explore ingredients, inspect allergens, and understand your food."
      badgeText="Computer Vision AI"
      badgeColor="text-[#3B82F6] bg-[#3B82F6]/15"
    >
      <ComingSoonView
        featureName="Product Scanner & Nutrition Vision"
        heading="Something Delicious Is Coming!"
        subtitle="Your smart food-scanning & pantry vision experience is on its way."
        description="Soon, you will be able to scan product barcodes, explore ingredient safety, inspect verified nutritional facts, and discover how grocery items fit your exact dietary preferences."
        illustration="/dashboard/ingredient_scanner.png"
        badgeColor="text-[#3B82F6] bg-[#3B82F6]/15 border-[#3B82F6]/30"
        highlights={highlights}
      />
    </FeatureLayout>
  );
}
