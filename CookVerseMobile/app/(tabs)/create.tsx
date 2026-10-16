import React from "react";
import { Sparkles, ChefHat, RefreshCw, Layers } from "lucide-react-native";
import { ComingSoonScreen, ComingSoonHighlight } from "../../components/common/ComingSoonScreen";

const IMG_AI_RECIPES = require("../../assets/images/action-ai-recipes.png");

export default function CreateRecipeScreen() {
  const highlights: ComingSoonHighlight[] = [
    {
      icon: Sparkles,
      title: "Fridge-to-Table AI Generation",
      desc: "Turn random ingredients in your pantry into restaurant-quality recipes tailored to your taste.",
    },
    {
      icon: ChefHat,
      title: "Hands-Free Voice Cooking Assistant",
      desc: "Step-by-step guidance while you chop, sear, and simmer without touching your screen with messy hands.",
    },
    {
      icon: RefreshCw,
      title: "Smart Culinary Substitutions",
      desc: "Missing buttermilk, white wine, or fresh shallots? Get instant Chef AI swaps using items you already own.",
    },
    {
      icon: Layers,
      title: "Flavor Pairing Science",
      desc: "Discover molecular flavor affinities and unconventional ingredient pairings that taste extraordinary.",
    },
  ];

  return (
    <ComingSoonScreen
      featureName="Chef AI Recipe Creator & Assistant"
      heading="Your Culinary AI Is Simmering."
      subtitle="Transform random fridge ingredients into restaurant-quality meals."
      description="Soon, you will be able to photograph your fridge or type in random ingredients you have on hand to generate gourmet recipes, complete with interactive voice cooking guidance and live substitutions."
      illustration={IMG_AI_RECIPES}
      highlights={highlights}
    />
  );
}
