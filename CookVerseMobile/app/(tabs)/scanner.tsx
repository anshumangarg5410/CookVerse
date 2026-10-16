import React from "react";
import { Scan, ShieldAlert, Eye, Cpu } from "lucide-react-native";
import { ComingSoonScreen, ComingSoonHighlight } from "../../components/common/ComingSoonScreen";

const IMG_SCANNER = require("../../assets/images/food-scanner.png");

export default function ScannerScreen() {
  const highlights: ComingSoonHighlight[] = [
    {
      icon: Scan,
      title: "Barcode & Label Vision",
      desc: "Point your phone camera at food barcodes or physical nutrition labels for instant OCR ingredient extraction.",
    },
    {
      icon: ShieldAlert,
      title: "Additive & Allergen Alerts",
      desc: "Detect harmful artificial preservatives, emulsifiers, seed oils, and allergens before purchasing.",
    },
    {
      icon: Eye,
      title: "Dietary Compatibility Score",
      desc: "Instantly checks whether groceries match your Vegetarian, Vegan, Gluten-Free, or custom nutrition goals.",
    },
    {
      icon: Cpu,
      title: "Pantry-to-Recipe Matcher",
      desc: "Automatically turns scanned ingredients into verified dishes available right inside your CookVerse cookbook.",
    },
  ];

  return (
    <ComingSoonScreen
      featureName="Product Scanner & Vision"
      heading="Something Delicious Is Coming!"
      subtitle="Your smart food-scanning & pantry vision experience is on its way."
      description="Soon, you will be able to scan packaged food barcodes, inspect ingredients with instant computer vision, detect hidden allergens, and discover how groceries align with your dietary preferences."
      illustration={IMG_SCANNER}
      highlights={highlights}
    />
  );
}
