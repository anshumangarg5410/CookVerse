import {
  ChefHat,
  Play,
  ScanLine,
  Heart,
  FlaskConical,
  ClipboardList,
  ShoppingCart,
  Mic,
  Sparkles,
  BookOpen,
  Salad,
  Utensils,
  Trophy,
  SmilePlus,
  Users,
} from "lucide-react";

/** Global Header Navigation Links */
export const NAV_LINKS = ["Home", "Features", "Recipes", "Diet Planner", "Blog", "About"];

/** Sample Pantry Items List */
export const PANTRY_ITEMS = ["Tomato", "Onion", "Paneer", "Capsicum", "Soya"];

/** Quick Action Links for Hero Phone Mockup */
export const QUICK_ACTIONS = [
  { label: "Recipes", icon: ClipboardList },
  { label: "AI Chef", icon: ChefHat },
  { label: "Scanner", icon: ScanLine },
  { label: "Diet Plan", icon: FlaskConical },
];

/** Core App Features for Feature Strip */
export const FEATURES = [
  {
    icon: ChefHat,
    title: "AI Recipe Generator",
    description: "Create delicious recipes from ingredients you already have.",
    color: "from-orange-500 to-amber-600",
    glow: "shadow-orange-900/40",
  },
  {
    icon: Play,
    title: "Live Cooking Simulator",
    description: "Follow interactive, step-by-step cooking guidance in real time.",
    color: "from-fuchsia-600 to-pink-600",
    glow: "shadow-pink-900/40",
  },
  {
    icon: ScanLine,
    title: "Food Barcode Scanner",
    description: "Scan packaged food and understand ingredients in simple language.",
    color: "from-emerald-500 to-green-600",
    glow: "shadow-emerald-900/40",
  },
  {
    icon: FlaskConical,
    title: "Recipe Experiment Lab",
    description: "Track cooking experiments and perfect your signature recipes.",
    color: "from-violet-500 to-purple-600",
    glow: "shadow-violet-900/40",
  },
  {
    icon: Heart,
    title: "AI Diet Planner",
    description: "Generate personalized meal plans tailored to your goals.",
    color: "from-lime-500 to-green-500",
    glow: "shadow-lime-900/40",
  },
];

/** Feature Cards Data for Foodie Features Grid */
export const FOODIE_FEATURES = [
  {
    icon: BookOpen,
    title: "Recipe Vault",
    desc: "Store, organize and access all your favorite recipes.",
    accent: "text-orange-400",
    art: "from-orange-500/25 to-red-600/10",
  },
  {
    icon: FlaskConical,
    title: "Recipe Lab",
    desc: "Add your own recipes, experiment and mark them as Success or Failure.",
    accent: "text-violet-400",
    art: "from-violet-500/25 to-purple-600/10",
  },
  {
    icon: Sparkles,
    title: "AI Recipe Generator",
    desc: "Create amazing recipes from ingredients you have.",
    accent: "text-amber-400",
    art: "from-amber-500/25 to-orange-600/10",
  },
  {
    icon: Play,
    title: "Live Cooking Simulator",
    desc: "Step-by-step real-time guidance like a pro chef.",
    accent: "text-pink-400",
    art: "from-pink-500/25 to-fuchsia-600/10",
  },
  {
    icon: ScanLine,
    title: "Food Barcode Scanner",
    desc: "Scan any packaged food, understand ingredients in simple terms.",
    accent: "text-emerald-400",
    art: "from-emerald-500/25 to-green-600/10",
  },
  {
    icon: Salad,
    title: "AI Diet Planner",
    desc: "Plan your whole day diet based on your goals & fav recipes.",
    accent: "text-lime-400",
    art: "from-lime-500/25 to-green-600/10",
  },
  {
    icon: ShoppingCart,
    title: "Pantry & Shopping",
    desc: "Track ingredients, get smart shopping lists.",
    accent: "text-sky-400",
    art: "from-sky-500/25 to-blue-600/10",
  },
  {
    icon: Mic,
    title: "Voice Cooking Assistant",
    desc: "Cook hands-free with voice commands.",
    accent: "text-purple-400",
    art: "from-purple-500/25 to-indigo-600/10",
  },
];

/** Popular Recipe Showcase List */
export const RECIPES = [
  {
    title: "Protein Oats Bowl",
    time: "10 min",
    difficulty: "Easy",
    rating: "4.9",
    art: "from-amber-300/40 via-orange-400/20 to-red-400/10",
    emoji: "🥣",
  },
  {
    title: "Soya Granules Rice",
    time: "40 min",
    difficulty: "Medium",
    rating: "4.8",
    art: "from-orange-500/40 via-red-500/20 to-amber-600/10",
    emoji: "🍛",
  },
  {
    title: "Paneer Tikka",
    time: "30 min",
    difficulty: "Medium",
    rating: "4.8",
    art: "from-red-500/40 via-orange-400/20 to-yellow-500/10",
    emoji: "🍢",
  },
  {
    title: "Healthy Pasta",
    time: "25 min",
    difficulty: "Easy",
    rating: "4.7",
    art: "from-lime-400/40 via-green-400/20 to-emerald-500/10",
    emoji: "🍝",
  },
];

/** Statistical Achievements Counter Data */
export const STATS = [
  { icon: Utensils, value: "50K+", label: "Recipes Created", color: "text-orange-400" },
  { icon: Trophy, value: "120K+", label: "Meals Cooked", color: "text-amber-400" },
  { icon: SmilePlus, value: "98%", label: "User Satisfaction", color: "text-lime-400" },
  { icon: Users, value: "25K+", label: "Active Foodies", color: "text-violet-400" },
];

/** Customer Reviews and Testimonials List */
export const TESTIMONIALS = [
  {
    quote: "The live cooking simulator is a game changer! I feel like a real chef now.",
    name: "Ritika Sharma",
    role: "Home Baker",
    color: "#f97316",
  },
  {
    quote: "Barcode scanner explains ingredients in such simple terms. Now I shop much smarter!",
    name: "Karan Mehta",
    role: "Fitness Enthusiast",
    color: "#3b82f6",
  },
  {
    quote: "My diet planner uses my favorite recipes. Eating healthy has never been this easy.",
    name: "Priya Singh",
    role: "College Student",
    color: "#ec4899",
  },
];

/** Footer Links Categorized Mapping */
export const FOOTER_LINKS = {
  Product: ["Features", "Recipes", "Diet Planner", "Pricing", "What's New"],
  Resources: ["Blog", "Guides", "Help Center", "Community", "API"],
  Company: ["About Us", "Careers", "Contact", "Privacy Policy", "Terms"],
};