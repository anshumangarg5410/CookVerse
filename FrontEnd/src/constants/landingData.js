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

export const NAV_LINKS = [
  { name: "Home", href: "/home" },
  { name: "Features", href: "/home#features" },
  { name: "Recipes", href: "/home#recipes" },
  { name: "Diet Planner", href: "/under-development" },
  { name: "Blog", href: "/blog" },
  { name: "About", href: "/about" },
];

export const PANTRY_ITEMS = ["Tomato", "Onion", "Paneer", "Capsicum", "Soya"];

export const QUICK_ACTIONS = [
  { label: "Recipes", icon: ClipboardList },
  { label: "AI Chef", icon: ChefHat },
  { label: "Scanner", icon: ScanLine },
  { label: "Diet Plan", icon: FlaskConical },
];

export const FEATURES = [
  {
    icon: ChefHat,
    title: "AI Recipe Generator",
    description: "Create delicious recipes from ingredients you already have.",
    color: "from-orange-500 to-amber-500",
    glow: "shadow-orange-900/40",
  },
  {
    icon: Play,
    title: "Live Cooking Simulator",
    description:
      "Follow interactive, step-by-step cooking guidance in real time.",
    color: "from-amber-500 to-orange-500",
    glow: "shadow-amber-900/40",
  },
  {
    icon: ScanLine,
    title: "Food Barcode Scanner",
    description:
      "Scan packaged food and understand ingredients in simple language.",
    color: "from-emerald-500 to-teal-500",
    glow: "shadow-emerald-900/40",
  },
  {
    icon: FlaskConical,
    title: "Recipe Experiment Lab",
    description:
      "Track cooking experiments and perfect your signature recipes.",
    color: "from-rose-500 to-amber-500",
    glow: "shadow-rose-900/40",
  },
  {
    icon: Heart,
    title: "AI Diet Planner",
    description: "Generate personalized meal plans tailored to your goals.",
    color: "from-emerald-500 to-green-500",
    glow: "shadow-emerald-900/40",
  },
];

export const FOODIE_FEATURES = [
  {
    icon: BookOpen,
    title: "Recipe Vault",
    desc: "Store, organize and access all your favorite recipes in one place.",
    accent: "text-rose-400",
    art: "from-rose-500/20 to-orange-500/10",
    tag: "Collection",
  },
  {
    icon: FlaskConical,
    title: "Recipe Lab",
    desc: "Add custom creations, test variations, and track results.",
    accent: "text-rose-400",
    art: "from-rose-500/20 to-amber-500/10",
    tag: "Experiment",
  },
  {
    icon: Sparkles,
    title: "AI Recipe Generator",
    desc: "Turn pantry items into gourmet meals with instant AI suggestions.",
    accent: "text-amber-400",
    art: "from-amber-500/20 to-orange-500/10",
    tag: "Smart AI",
  },
  {
    icon: Play,
    title: "Live Cooking Simulator",
    desc: "Step-by-step real-time guidance that adapts to your cooking pace.",
    accent: "text-amber-400",
    art: "from-orange-500/20 to-amber-500/10",
    tag: "Real-time",
  },
  {
    icon: ScanLine,
    title: "Food Barcode Scanner",
    desc: "Scan packaged food and decode ingredients into clear language.",
    accent: "text-emerald-400",
    art: "from-emerald-500/20 to-teal-500/10",
    tag: "Health Check",
  },
  {
    icon: Salad,
    title: "AI Diet Planner",
    desc: "Custom daily meal plans tailored to your macros & taste.",
    accent: "text-emerald-400",
    art: "from-emerald-500/20 to-green-500/10",
    tag: "Nutrition",
  },
  {
    icon: ShoppingCart,
    title: "Pantry & Shopping",
    desc: "Track ingredient stock and generate auto-organized shopping lists.",
    accent: "text-emerald-400",
    art: "from-teal-500/20 to-emerald-500/10",
    tag: "Pantry",
  },
  {
    icon: Mic,
    title: "Voice Cooking Assistant",
    desc: "Cook hands-free using intuitive voice step commands.",
    accent: "text-amber-400",
    art: "from-amber-500/20 to-orange-500/10",
    tag: "Hands-free",
  },
];

export const RECIPES = [
  {
    title: "Protein Oats Bowl",
    time: "10 min",
    difficulty: "Easy",
    rating: "4.9",
    image:
      "https://images.unsplash.com/photo-1517673400267-0251440c45dc?auto=format&fit=crop&w=600&q=80",
    calories: "380 kcal",
  },
  {
    title: "Soya Granules Rice",
    time: "40 min",
    difficulty: "Medium",
    rating: "4.8",
    image:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80",
    calories: "520 kcal",
  },
  {
    title: "Paneer Tikka",
    time: "30 min",
    difficulty: "Medium",
    rating: "4.8",
    image:
      "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80",
    calories: "450 kcal",
  },
  {
    title: "Healthy Pasta",
    time: "25 min",
    difficulty: "Easy",
    rating: "4.7",
    // image:
    // "https://images.unsplash.com/photo-1621996346565-e3d5d6281316?auto=format&fit=crop&w=600&q=80",
    image:
      "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80",
    calories: "410 kcal",
  },
];

export const STATS = [
  {
    icon: Utensils,
    value: "50K+",
    label: "Recipes Created",
    color: "text-amber-400",
  },
  {
    icon: Trophy,
    value: "120K+",
    label: "Meals Cooked",
    color: "text-orange-400",
  },
  {
    icon: SmilePlus,
    value: "98%",
    label: "User Satisfaction",
    color: "text-emerald-400",
  },
  {
    icon: Users,
    value: "25K+",
    label: "Active Foodies",
    color: "text-rose-400",
  },
];

export const TESTIMONIALS = [
  {
    quote:
      "The live cooking simulator is a game changer! I feel like a real chef now.",
    name: "Ritika Sharma",
    role: "Home Baker",
    color: "#f97316",
    dish: "Cooked Saffron Risotto 🍲",
    dishImage:
      "https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?auto=format&fit=crop&w=200&q=80",
  },
  {
    quote:
      "Barcode scanner explains ingredients in such simple terms. Now I shop much smarter!",
    name: "Karan Mehta",
    role: "Fitness Enthusiast",
    color: "#10b981",
    dish: "Scanned Protein Bar 🍫",
    dishImage:
      "https://images.unsplash.com/photo-1622484210800-a4d320921473?auto=format&fit=crop&w=200&q=80",
  },
  {
    quote:
      "My diet planner uses my favorite recipes. Eating healthy has never been this easy.",
    name: "Priya Singh",
    role: "College Student",
    color: "#f43f5e",
    dish: "Keto Buddha Bowl 🥗",
    dishImage:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=200&q=80",
  },
];

export const FOOTER_SECTIONS = [
  {
    title: "Product",
    links: [
      { name: "Features", href: "/home#features" },
      { name: "Recipes", href: "/home#recipes" },
      { name: "Diet Planner", href: "/under-development" },
      { name: "Pricing", href: "/under-development" },
      { name: "What's New", href: "/under-development" },
    ],
  },
  {
    title: "Resources",
    links: [
      { name: "Blog", href: "/blog" },
      { name: "Guides", href: "/under-development" },
      { name: "Help Center", href: "/under-development" },
      { name: "Community", href: "/under-development" },
    ],
  },
  {
    title: "Company",
    links: [
      { name: "About Us", href: "/about" },
      { name: "Careers", href: "/under-development" },
      { name: "Contact", href: "/under-development" },
      { name: "Privacy Policy", href: "/under-development" },
      { name: "Terms", href: "/under-development" },
    ],
  },
];
