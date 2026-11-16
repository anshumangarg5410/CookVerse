/**
 * CookVerse Guest & Demo Mode Dataset and Session Storage Service
 *
 * Provides a fully populated, realistic culinary sandbox for visitors who
 * want to explore CookVerse without signing in or disclosing personal data.
 *
 * Guarantees 100% privacy and isolation:
 * - Stored exclusively in browser sessionStorage / local guest scope
 * - Does not touch or pollute MongoDB collections
 * - Never accesses real registered users' private data
 */

export const DEMO_RECIPES = [
  {
    id: "demo-recipe-1",
    title: "Creamy Tomato Basil Penne",
    description:
      "Tender penne coated in a velvety sun-ripened tomato sauce, infused with fresh garden basil, garlic, and freshly grated parmesan.",
    category: "Vegetarian",
    cuisine: "Italian",
    image: "/dashboard/recipe_creamy_tomato_pasta.png",
    imageUrl: "/dashboard/recipe_creamy_tomato_pasta.png",
    cookTime: "20 min",
    cookTimeMinutes: 20,
    prepTimeMinutes: 10,
    servings: 2,
    difficulty: "Easy",
    calories: 480,
    protein: 16,
    carbs: 68,
    fat: 14,
    fiber: 5,
    isSaved: true,
    isDemo: true,
    dietaryTags: ["Vegetarian", "Quick Meal", "Italian"],
    ingredients: [
      { name: "Penne Pasta", quantity: "200g", category: "Grains" },
      { name: "Cherry Tomatoes", quantity: "250g", category: "Produce" },
      { name: "Fresh Basil Leaves", quantity: "1 cup", category: "Herbs" },
      { name: "Garlic Cloves", quantity: "3 cloves, minced", category: "Produce" },
      { name: "Extra Virgin Olive Oil", quantity: "2 tbsp", category: "Pantry" },
      { name: "Heavy Cream or Coconut Cream", quantity: "60ml", category: "Dairy" },
      { name: "Parmesan Cheese", quantity: "30g, grated", category: "Dairy" },
      { name: "Sea Salt & Black Pepper", quantity: "To taste", category: "Spices" },
    ],
    instructions: [
      "Bring a large pot of salted water to a rolling boil. Cook penne until al dente (approx. 9–10 minutes).",
      "While pasta cooks, heat olive oil in a wide skillet over medium heat. Sauté minced garlic until fragrant, approx. 1 minute.",
      "Add halved cherry tomatoes and a pinch of salt. Cook down until blistered and juicy (5–6 minutes).",
      "Stir in cream and half the torn basil leaves. Simmer gently for 2 minutes to thicken.",
      "Toss drained penne directly into the sauce. Garnish with remaining fresh basil and grated parmesan.",
    ],
  },
  {
    id: "demo-recipe-2",
    title: "Royal Paneer Butter Masala",
    description:
      "Soft golden paneer cubes simmered in a mildly spiced, fragrant cashew and tomato gravy finished with butter and dried fenugreek.",
    category: "Vegetarian",
    cuisine: "Indian",
    image: "/dashboard/recipe_paneer_butter_masala.png",
    imageUrl: "/dashboard/recipe_paneer_butter_masala.png",
    cookTime: "30 min",
    cookTimeMinutes: 30,
    prepTimeMinutes: 15,
    servings: 3,
    difficulty: "Medium",
    calories: 520,
    protein: 22,
    carbs: 28,
    fat: 36,
    fiber: 6,
    isSaved: true,
    isDemo: true,
    dietaryTags: ["Vegetarian", "High Protein", "Indian Classics"],
    ingredients: [
      { name: "Fresh Paneer", quantity: "250g, cubed", category: "Dairy" },
      { name: "Tomatoes", quantity: "4 ripe, puréed", category: "Produce" },
      { name: "Cashews", quantity: "15 pieces, soaked", category: "Pantry" },
      { name: "Butter & Ghee", quantity: "2 tbsp", category: "Dairy" },
      { name: "Ginger-Garlic Paste", quantity: "1 tbsp", category: "Produce" },
      { name: "Garam Masala & Kashmiri Chili", quantity: "1 tsp each", category: "Spices" },
      { name: "Kasuri Methi (Fenugreek)", quantity: "1 tsp, crushed", category: "Spices" },
      { name: "Fresh Cream", quantity: "2 tbsp", category: "Dairy" },
    ],
    instructions: [
      "Blend soaked cashews with a splash of warm water into a smooth, silky paste.",
      "Melt 1 tbsp butter in a pan. Sauté ginger-garlic paste until aromatic.",
      "Add tomato purée and powdered spices. Cook on medium flame until oil separates from the gravy.",
      "Stir in the cashew paste and 1/2 cup warm water. Simmer on low heat for 5 minutes.",
      "Gently add paneer cubes and crushed kasuri methi. Finish with a swirl of fresh cream and remaining butter.",
    ],
  },
  {
    id: "demo-recipe-3",
    title: "Mediterranean Quinoa Avocado Bowl",
    description:
      "Nutrient-dense warm quinoa topped with crisp cucumber, Kalamata olives, creamy avocado, roasted chickpeas, and lemon-tahini dressing.",
    category: "Vegan",
    cuisine: "Mediterranean",
    image: "/dashboard/recipe_chickpea_salad_bowl.png",
    imageUrl: "/dashboard/recipe_chickpea_salad_bowl.png",
    cookTime: "15 min",
    cookTimeMinutes: 15,
    prepTimeMinutes: 10,
    servings: 2,
    difficulty: "Easy",
    calories: 420,
    protein: 15,
    carbs: 52,
    fat: 18,
    fiber: 11,
    isSaved: true,
    isDemo: true,
    dietaryTags: ["Vegan", "Gluten Free", "Heart Healthy", "High Fiber"],
    ingredients: [
      { name: "Cooked Quinoa", quantity: "1.5 cups", category: "Grains" },
      { name: "Ripe Avocado", quantity: "1, sliced", category: "Produce" },
      { name: "Cooked Chickpeas", quantity: "1 cup, roasted with cumin", category: "Pantry" },
      { name: "Cucumber", quantity: "1/2 cup, diced", category: "Produce" },
      { name: "Kalamata Olives", quantity: "10 pitted", category: "Pantry" },
      { name: "Tahini Lemon Dressing", quantity: "3 tbsp", category: "Pantry" },
      { name: "Hemp Seeds", quantity: "1 tbsp", category: "Pantry" },
    ],
    instructions: [
      "Layer fluffy warm quinoa as the foundation in two serving bowls.",
      "Arrange roasted chickpeas, diced cucumber, avocado slices, and olives in vibrant sections.",
      "Whisk tahini, fresh lemon juice, warm water, and sea salt until smooth and pourable.",
      "Drizzle dressing generously across the bowls and sprinkle with hemp seeds.",
    ],
  },
  {
    id: "demo-recipe-4",
    title: "Golden Banana Oat Pancakes",
    description:
      "Naturally sweetened, flourless blender pancakes made with ripe bananas, rolled oats, and cinnamon. Fluffy, nourishing, and guilt-free.",
    category: "Vegetarian",
    cuisine: "American",
    image: "/dashboard/recipe_banana_oat_pancakes.png",
    imageUrl: "/dashboard/recipe_banana_oat_pancakes.png",
    cookTime: "15 min",
    cookTimeMinutes: 15,
    prepTimeMinutes: 5,
    servings: 2,
    difficulty: "Easy",
    calories: 340,
    protein: 13,
    carbs: 58,
    fat: 7,
    fiber: 8,
    isSaved: true,
    isDemo: true,
    dietaryTags: ["Vegetarian", "Healthy Breakfast", "No Added Sugar"],
    ingredients: [
      { name: "Rolled Oats", quantity: "1 cup", category: "Grains" },
      { name: "Ripe Bananas", quantity: "2 medium", category: "Produce" },
      { name: "Eggs or Chia Gel", quantity: "2 large", category: "Dairy" },
      { name: "Almond Milk", quantity: "1/4 cup", category: "Dairy" },
      { name: "Baking Powder", quantity: "1 tsp", category: "Pantry" },
      { name: "Ground Cinnamon", quantity: "1/2 tsp", category: "Spices" },
      { name: "Pure Maple Syrup & Berries", quantity: "For topping", category: "Pantry" },
    ],
    instructions: [
      "Add oats, peeled bananas, eggs, almond milk, baking powder, and cinnamon into a blender. Blend until silky smooth.",
      "Let the batter rest for 3 minutes to thicken slightly.",
      "Heat a non-stick skillet over medium-low heat with a tiny drop of coconut oil or butter.",
      "Pour 1/4 cup batter per pancake. Cook until bubbles form on top (approx. 2.5 minutes), then flip and cook for 1.5 minutes more.",
      "Serve warm stacked with fresh blueberries and a drizzle of pure maple syrup.",
    ],
  },
  {
    id: "demo-recipe-5",
    title: "Zesty Herb Lemon Chicken Skewers",
    description:
      "Succulent chicken breast marinated in Greek yogurt, lemon zest, garlic, and Mediterranean oregano, grilled to juicy charred perfection.",
    category: "Non-Vegetarian",
    cuisine: "Mediterranean",
    image: "/dashboard/hero_pasta_bowl.jpg",
    imageUrl: "/dashboard/hero_pasta_bowl.jpg",
    cookTime: "25 min",
    cookTimeMinutes: 25,
    prepTimeMinutes: 15,
    servings: 3,
    difficulty: "Medium",
    calories: 440,
    protein: 42,
    carbs: 8,
    fat: 24,
    fiber: 2,
    isSaved: true,
    isDemo: true,
    dietaryTags: ["High Protein", "Low Carb", "Keto Friendly"],
    ingredients: [
      { name: "Chicken Breast", quantity: "450g, cut into bite pieces", category: "Meat" },
      { name: "Greek Yogurt", quantity: "1/3 cup", category: "Dairy" },
      { name: "Lemon Juice & Zest", quantity: "From 1 lemon", category: "Produce" },
      { name: "Olive Oil", quantity: "2 tbsp", category: "Pantry" },
      { name: "Garlic Cloves", quantity: "4, crushed", category: "Produce" },
      { name: "Dried Oregano & Thyme", quantity: "1 tsp each", category: "Spices" },
      { name: "Smoked Paprika", quantity: "1/2 tsp", category: "Spices" },
    ],
    instructions: [
      "Whisk Greek yogurt, lemon juice, lemon zest, olive oil, garlic, oregano, and paprika in a bowl.",
      "Toss chicken pieces in the marinade until thoroughly coated. Let rest for at least 15 minutes.",
      "Thread marinated chicken onto wooden skewers.",
      "Grill or sear in a hot cast iron grill pan for 4–5 minutes per side until beautifully charred and fully cooked through.",
    ],
  },
  {
    id: "demo-recipe-6",
    title: "Golden Spinach Red Lentil Dahl",
    description:
      "A comforting bowl of slow-simmered red lentils spiced with turmeric, cumin, and ginger, wilted with fresh baby spinach leaves.",
    category: "Vegetarian",
    cuisine: "Indian",
    image: "/dashboard/recipe_chickpea_salad_bowl.png",
    imageUrl: "/dashboard/recipe_chickpea_salad_bowl.png",
    cookTime: "25 min",
    cookTimeMinutes: 25,
    prepTimeMinutes: 10,
    servings: 3,
    difficulty: "Easy",
    calories: 380,
    protein: 20,
    carbs: 56,
    fat: 8,
    fiber: 12,
    isSaved: false,
    isDemo: true,
    dietaryTags: ["Vegetarian", "Vegan", "High Fiber", "Comfort Food"],
    ingredients: [
      { name: "Red Lentils (Masoor)", quantity: "1 cup, rinsed", category: "Grains" },
      { name: "Fresh Baby Spinach", quantity: "2 large handfuls", category: "Produce" },
      { name: "Coconut Milk", quantity: "1/2 cup", category: "Pantry" },
      { name: "Onion & Tomato", quantity: "1 each, finely chopped", category: "Produce" },
      { name: "Turmeric & Cumin Seeds", quantity: "1 tsp each", category: "Spices" },
      { name: "Grated Ginger", quantity: "1 tbsp", category: "Produce" },
    ],
    instructions: [
      "Simmer rinsed lentils in 3 cups of water with ground turmeric for 18 minutes until tender and creamy.",
      "In a separate small pan, heat oil. Splutter cumin seeds, then sauté onions, ginger, and tomatoes until soft.",
      "Pour this aromatic tadka directly into the cooked lentils. Stir in coconut milk.",
      "Fold in fresh spinach and simmer for 2 minutes until wilted. Serve alongside warm basmati rice.",
    ],
  },
];

export const DEMO_SHOPPING_LIST = [
  {
    id: "item-1",
    name: "Extra Virgin Olive Oil",
    category: "Pantry & Spices",
    quantity: "500ml",
    completed: false,
    emoji: "🫒",
  },
  {
    id: "item-2",
    name: "Cherry Tomatoes",
    category: "Vegetables & Fruits",
    quantity: "250g",
    completed: false,
    emoji: "🍅",
  },
  {
    id: "item-3",
    name: "Fresh Italian Basil",
    category: "Vegetables & Fruits",
    quantity: "1 bunch",
    completed: false,
    emoji: "🌿",
  },
  {
    id: "item-4",
    name: "Fresh Paneer / Firm Tofu",
    category: "Dairy & Eggs",
    quantity: "250g",
    completed: false,
    emoji: "🧀",
  },
  {
    id: "item-5",
    name: "Rolled Oats",
    category: "Bakery & Grains",
    quantity: "500g",
    completed: false,
    emoji: "🥣",
  },
  {
    id: "item-6",
    name: "Greek Yogurt",
    category: "Dairy & Eggs",
    quantity: "400g tub",
    completed: true,
    emoji: "🥛",
  },
  {
    id: "item-7",
    name: "Garlic Cloves",
    category: "Vegetables & Fruits",
    quantity: "1 bulb",
    completed: true,
    emoji: "🧄",
  },
  {
    id: "item-8",
    name: "Penne Pasta",
    category: "Bakery & Grains",
    quantity: "500g box",
    completed: false,
    emoji: "🍝",
  },
];

export const DEMO_MEAL_PLAN = {
  Monday: {
    breakfast: { title: "Banana Oat Fluffy Pancakes", time: "15 min", calories: 340, recipeId: "demo-recipe-4" },
    lunch: { title: "Mediterranean Quinoa Avocado Bowl", time: "15 min", calories: 420, recipeId: "demo-recipe-3" },
    dinner: { title: "Creamy Tomato Basil Penne", time: "20 min", calories: 480, recipeId: "demo-recipe-1" },
    snack: { title: "Greek Yogurt with Berries & Honey", time: "5 min", calories: 180 },
  },
  Tuesday: {
    breakfast: { title: "Avocado & Cherry Tomato Toast", time: "10 min", calories: 310 },
    lunch: { title: "Golden Spinach Red Lentil Dahl", time: "25 min", calories: 380, recipeId: "demo-recipe-6" },
    dinner: { title: "Royal Paneer Butter Masala with Roti", time: "30 min", calories: 520, recipeId: "demo-recipe-2" },
    snack: { title: "Roasted Spiced Almonds", time: "5 min", calories: 160 },
  },
  Wednesday: {
    breakfast: { title: "Berry Chia Seed Power Bowl", time: "10 min", calories: 330 },
    lunch: { title: "Mediterranean Quinoa Avocado Bowl", time: "15 min", calories: 420, recipeId: "demo-recipe-3" },
    dinner: { title: "Zesty Herb Lemon Chicken / Tofu", time: "25 min", calories: 440, recipeId: "demo-recipe-5" },
    snack: { title: "Crisp Apple Slices with Peanut Butter", time: "5 min", calories: 190 },
  },
  Thursday: {
    breakfast: { title: "Warm Oatmeal with Walnuts & Cinnamon", time: "12 min", calories: 360 },
    lunch: { title: "Caprese Salad with Warm Sourdough", time: "15 min", calories: 410 },
    dinner: { title: "Creamy Tomato Basil Penne", time: "20 min", calories: 480, recipeId: "demo-recipe-1" },
    snack: { title: "Trail Mix with Dried Cranberries", time: "5 min", calories: 170 },
  },
  Friday: {
    breakfast: { title: "Banana Oat Fluffy Pancakes", time: "15 min", calories: 340, recipeId: "demo-recipe-4" },
    lunch: { title: "Grilled Vegetable & Paneer Wrap", time: "20 min", calories: 430 },
    dinner: { title: "Sesame Ginger Vegetable Stir-fry", time: "20 min", calories: 450 },
    snack: { title: "Dark Chocolate Square & Green Tea", time: "5 min", calories: 120 },
  },
  Saturday: {
    breakfast: { title: "Blueberry Protein Waffles", time: "20 min", calories: 380 },
    lunch: { title: "Mediterranean Quinoa Avocado Bowl", time: "15 min", calories: 420, recipeId: "demo-recipe-3" },
    dinner: { title: "Wood-Fired Style Homemade Flatbread Pizza", time: "30 min", calories: 560 },
    snack: { title: "Fresh Fruit Skewers with Mint", time: "5 min", calories: 110 },
  },
  Sunday: {
    breakfast: { title: "Masala French Toast with Herb Butter", time: "15 min", calories: 390 },
    lunch: { title: "Royal Paneer Butter Masala & Cumin Rice", time: "30 min", calories: 540, recipeId: "demo-recipe-2" },
    dinner: { title: "Golden Spinach Red Lentil Dahl with Garlic Naan", time: "25 min", calories: 460, recipeId: "demo-recipe-6" },
    snack: { title: "Honey Roasted Cashews", time: "5 min", calories: 180 },
  },
};

export const DEMO_SCANS = [
  {
    _id: "scan-demo-1",
    barcode: "8901262010053",
    product_name: "Amul Taaza Homogenised Toned Milk",
    name: "Amul Taaza Homogenised Toned Milk",
    brand: "Amul",
    categories: "Dairy, Milk, Fresh Milk",
    image_url: "/dashboard/scan_amul_clean.png",
    nutriscore_grade: "a",
    health_rating: "healthy",
    scannedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    nutrition: {
      calories: 58,
      protein: 3.1,
      carbohydrates: 4.7,
      fat: 3.0,
      calcium: 120,
    },
    ingredients_text: "Toned Milk, Vitamin A, Vitamin D2",
    matchingRecipes: ["Golden Banana Oat Pancakes", "Royal Paneer Butter Masala"],
  },
  {
    _id: "scan-demo-2",
    barcode: "8901491101836",
    product_name: "Quaker Rolled White Oats (100% Wholegrain)",
    name: "Quaker Rolled White Oats",
    brand: "Quaker",
    categories: "Cereals, Rolled Oats, Breakfast Grains",
    image_url: "/dashboard/scan_quaker_oats.png",
    nutriscore_grade: "a",
    health_rating: "healthy",
    scannedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    nutrition: {
      calories: 389,
      protein: 12.5,
      carbohydrates: 66.2,
      fat: 6.9,
      fiber: 10.0,
    },
    ingredients_text: "100% Rolled Whole Grain Oats",
    matchingRecipes: ["Golden Banana Oat Pancakes", "Berry Chia Power Bowl"],
  },
  {
    _id: "scan-demo-3",
    barcode: "8901058852445",
    product_name: "Maggi 2-Minute Masala Instant Noodles",
    name: "Maggi 2-Minute Masala Noodles",
    brand: "Nestlé Maggi",
    categories: "Noodles, Instant Meals, Snacks",
    image_url: "/dashboard/scan_maggi.png",
    nutriscore_grade: "c",
    health_rating: "moderate",
    scannedAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    nutrition: {
      calories: 395,
      protein: 8.5,
      carbohydrates: 62.0,
      fat: 12.8,
      sodium: 980,
    },
    ingredients_text: "Wheat Flour (Maida), Palm Oil, Salt, Wheat Gluten, Mixed Spices, Dehydrated Vegetables",
    matchingRecipes: ["Quick Vegetable Stir-Fry"],
  },
  {
    _id: "scan-demo-4",
    barcode: "8901491102024",
    product_name: "Lay's India's Magic Masala Potato Chips",
    name: "Lay's Magic Masala Potato Chips",
    brand: "Lay's",
    categories: "Snacks, Crisps, Potato Chips",
    image_url: "/dashboard/scan_lays_chips.png",
    nutriscore_grade: "d",
    health_rating: "high",
    scannedAt: new Date(Date.now() - 3600000 * 72).toISOString(),
    nutrition: {
      calories: 555,
      protein: 6.8,
      carbohydrates: 53.0,
      fat: 35.0,
      sodium: 760,
    },
    ingredients_text: "Potatoes, Edible Vegetable Oil (Palmolein), Seasoning (Spices and Condiments, Salt, Sugar)",
    matchingRecipes: [],
  },
];

export const DEMO_NUTRITION = {
  dailySummary: {
    calories: 1850,
    calorieTarget: 2100,
    protein: 92,
    proteinTarget: 110,
    carbs: 215,
    carbsTarget: 250,
    fat: 54,
    fatTarget: 65,
    fiber: 28,
    fiberTarget: 30,
    waterLiters: 2.2,
    waterTarget: 3.0,
  },
  weeklyTrend: [
    { day: "Mon", calories: 1920, protein: 95, target: 2100 },
    { day: "Tue", calories: 1810, protein: 88, target: 2100 },
    { day: "Wed", calories: 2040, protein: 104, target: 2100 },
    { day: "Thu", calories: 1780, protein: 85, target: 2100 },
    { day: "Fri", calories: 1950, protein: 98, target: 2100 },
    { day: "Sat", calories: 2120, protein: 106, target: 2100 },
    { day: "Sun", calories: 1850, protein: 92, target: 2100 },
  ],
  macroRatios: {
    proteinPct: 20,
    carbsPct: 53,
    fatPct: 27,
  },
};

const STORAGE_KEYS = {
  IS_GUEST: "cookverse_is_guest",
  SAVED_RECIPES: "cookverse_guest_saved_recipes",
  SHOPPING_LIST: "cookverse_guest_shopping_list",
  MEAL_PLAN: "cookverse_guest_meal_plan",
  CUSTOM_RECIPES: "cookverse_guest_custom_recipes",
  SCANS: "cookverse_guest_scans",
  GENERATED_RECIPES: "cookverse_guest_generated_recipes",
  FOOD_LOG: "cookverse_guest_food_log",
};

export const DEMO_FOOD_LOG = [
  {
    _id: "demo-item-1",
    name: "Rolled Oats with Berries & Chia",
    brand: "CookVerse Pantry",
    mealType: "breakfast",
    servingSize: "1 bowl (250g)",
    quantity: 1,
    calories: 340,
    protein: 12,
    carbs: 58,
    fat: 6,
    source: "manual",
    healthVerdict: "healthy",
    healthNotes: ["High in soluble fiber", "100% Whole Grain"],
    loggedAt: new Date().toISOString(),
  },
  {
    _id: "demo-item-2",
    name: "Mediterranean Grilled Chicken & Quinoa",
    brand: "Chef's Plate",
    mealType: "lunch",
    servingSize: "1 plate (350g)",
    quantity: 1,
    calories: 520,
    protein: 42,
    carbs: 44,
    fat: 16,
    source: "custom_recipe",
    healthVerdict: "healthy",
    healthNotes: ["High Protein (42g)", "Heart-healthy fats"],
    loggedAt: new Date().toISOString(),
  },
  {
    _id: "demo-item-3",
    name: "Greek Yogurt with Raw Honey",
    brand: "Amul Greek",
    mealType: "snacks",
    servingSize: "1 cup (150g)",
    quantity: 1,
    calories: 180,
    protein: 15,
    carbs: 20,
    fat: 4,
    source: "barcode",
    healthVerdict: "healthy",
    healthNotes: ["Rich in probiotics", "Excellent calcium source"],
    loggedAt: new Date().toISOString(),
  },
  {
    _id: "demo-item-4",
    name: "Baked Salmon with Steamed Asparagus",
    brand: "Fresh Catch",
    mealType: "dinner",
    servingSize: "1 fillet + greens",
    quantity: 1,
    calories: 560,
    protein: 40,
    carbs: 12,
    fat: 28,
    source: "ai_recipe",
    healthVerdict: "healthy",
    healthNotes: ["Rich in Omega-3 fatty acids", "Low carb"],
    loggedAt: new Date().toISOString(),
  },
];

/**
 * Check whether the active session is a Guest session
 */
export function isGuestModeActive() {
  try {
    return (
      sessionStorage.getItem(STORAGE_KEYS.IS_GUEST) === "true" ||
      localStorage.getItem(STORAGE_KEYS.IS_GUEST) === "true"
    );
  } catch {
    return false;
  }
}

/**
 * Initialize guest demo state into browser sessionStorage
 */
export function initGuestDemoData() {
  try {
    sessionStorage.setItem(STORAGE_KEYS.IS_GUEST, "true");
    localStorage.setItem(STORAGE_KEYS.IS_GUEST, "true");

    if (!sessionStorage.getItem(STORAGE_KEYS.SAVED_RECIPES)) {
      sessionStorage.setItem(
        STORAGE_KEYS.SAVED_RECIPES,
        JSON.stringify(DEMO_RECIPES.filter((r) => r.isSaved))
      );
    }
    if (!sessionStorage.getItem(STORAGE_KEYS.SHOPPING_LIST)) {
      sessionStorage.setItem(
        STORAGE_KEYS.SHOPPING_LIST,
        JSON.stringify(DEMO_SHOPPING_LIST)
      );
    }
    if (!sessionStorage.getItem(STORAGE_KEYS.MEAL_PLAN)) {
      sessionStorage.setItem(
        STORAGE_KEYS.MEAL_PLAN,
        JSON.stringify(DEMO_MEAL_PLAN)
      );
    }
    if (!sessionStorage.getItem(STORAGE_KEYS.SCANS)) {
      sessionStorage.setItem(
        STORAGE_KEYS.SCANS,
        JSON.stringify(DEMO_SCANS)
      );
    }
    if (!sessionStorage.getItem(STORAGE_KEYS.CUSTOM_RECIPES)) {
      sessionStorage.setItem(
        STORAGE_KEYS.CUSTOM_RECIPES,
        JSON.stringify([
          {
            id: "guest-custom-1",
            title: "Guest Chef's Signature Avocado Toast",
            description: "Toasted artisanal sourdough with mashed lemon avocado, chili flakes, and hemp hearts.",
            category: "Breakfast",
            cuisine: "Modern",
            cookTimeMinutes: 10,
            servings: 1,
            calories: 320,
            protein: 9,
            carbs: 34,
            fat: 17,
            isUserCreated: true,
            isSaved: true,
            createdAt: new Date().toISOString(),
          },
        ])
      );
    }
    if (!sessionStorage.getItem(STORAGE_KEYS.GENERATED_RECIPES)) {
      sessionStorage.setItem(
        STORAGE_KEYS.GENERATED_RECIPES,
        JSON.stringify(DEMO_RECIPES)
      );
    }
  } catch (err) {
    console.warn("Could not initialize guest demo storage:", err);
  }
}

/**
 * Get guest sync data object replicating backend sync response format
 */
export function getGuestSyncData() {
  try {
    initGuestDemoData();
    const saved = JSON.parse(
      sessionStorage.getItem(STORAGE_KEYS.SAVED_RECIPES) || "[]"
    );
    const shoppingList = JSON.parse(
      sessionStorage.getItem(STORAGE_KEYS.SHOPPING_LIST) || "[]"
    );
    const mealPlan = JSON.parse(
      sessionStorage.getItem(STORAGE_KEYS.MEAL_PLAN) || "{}"
    );
    const customRecipes = JSON.parse(
      sessionStorage.getItem(STORAGE_KEYS.CUSTOM_RECIPES) || "[]"
    );
    const scanHistory = JSON.parse(
      sessionStorage.getItem(STORAGE_KEYS.SCANS) || "[]"
    );

    return {
      success: true,
      data: {
        savedRecipes: saved,
        shoppingList,
        mealPlan,
        customRecipes,
        scanHistory,
        nutritionPreferences: {
          calorieTarget: 2100,
          proteinTarget: 110,
          carbsTarget: 250,
          fatTarget: 65,
        },
      },
    };
  } catch (err) {
    return {
      success: true,
      data: {
        savedRecipes: DEMO_RECIPES.filter((r) => r.isSaved),
        shoppingList: DEMO_SHOPPING_LIST,
        mealPlan: DEMO_MEAL_PLAN,
        customRecipes: [],
        scanHistory: DEMO_SCANS,
      },
    };
  }
}

/**
 * Shopping List Operations in Guest Mode
 */
export function updateGuestShoppingList(items) {
  try {
    sessionStorage.setItem(STORAGE_KEYS.SHOPPING_LIST, JSON.stringify(items));
    return { success: true, data: { shoppingList: items } };
  } catch (err) {
    return { success: false, message: err.message };
  }
}

export function addGuestShoppingItem({ name, category, quantity = "1 unit" }) {
  try {
    const list = JSON.parse(
      sessionStorage.getItem(STORAGE_KEYS.SHOPPING_LIST) || "[]"
    );
    const newItem = {
      id: "guest-item-" + Date.now(),
      name,
      category: category || "Other",
      quantity,
      completed: false,
      emoji: "🥗",
    };
    const updated = [newItem, ...list];
    sessionStorage.setItem(STORAGE_KEYS.SHOPPING_LIST, JSON.stringify(updated));
    return { success: true, data: { item: newItem, shoppingList: updated } };
  } catch (err) {
    return { success: false, message: err.message };
  }
}

export function updateGuestShoppingItem(id, updates) {
  try {
    const list = JSON.parse(
      sessionStorage.getItem(STORAGE_KEYS.SHOPPING_LIST) || "[]"
    );
    const updated = list.map((item) =>
      item.id === id ? { ...item, ...updates } : item
    );
    sessionStorage.setItem(STORAGE_KEYS.SHOPPING_LIST, JSON.stringify(updated));
    return { success: true, data: { shoppingList: updated } };
  } catch (err) {
    return { success: false, message: err.message };
  }
}

export function deleteGuestShoppingItem(id) {
  try {
    const list = JSON.parse(
      sessionStorage.getItem(STORAGE_KEYS.SHOPPING_LIST) || "[]"
    );
    const updated = list.filter((item) => item.id !== id);
    sessionStorage.setItem(STORAGE_KEYS.SHOPPING_LIST, JSON.stringify(updated));
    return { success: true, data: { shoppingList: updated } };
  } catch (err) {
    return { success: false, message: err.message };
  }
}

/**
 * Saved Recipes Operations in Guest Mode
 */
export function toggleGuestSavedRecipe(recipe) {
  try {
    const saved = JSON.parse(
      sessionStorage.getItem(STORAGE_KEYS.SAVED_RECIPES) || "[]"
    );
    const exists = saved.some(
      (r) => String(r.id) === String(recipe.id) || (r.title && r.title === recipe.title)
    );

    let updated;
    let isSaved;
    if (exists) {
      updated = saved.filter(
        (r) => String(r.id) !== String(recipe.id) && r.title !== recipe.title
      );
      isSaved = false;
    } else {
      updated = [{ ...recipe, isSaved: true }, ...saved];
      isSaved = true;
    }
    sessionStorage.setItem(STORAGE_KEYS.SAVED_RECIPES, JSON.stringify(updated));
    return { success: true, data: { isSaved, savedRecipes: updated } };
  } catch (err) {
    return { success: false, message: err.message };
  }
}

export function deleteGuestSavedRecipe(id) {
  try {
    const saved = JSON.parse(
      sessionStorage.getItem(STORAGE_KEYS.SAVED_RECIPES) || "[]"
    );
    const updated = saved.filter((r) => String(r.id) !== String(id));
    sessionStorage.setItem(STORAGE_KEYS.SAVED_RECIPES, JSON.stringify(updated));
    return { success: true, data: { savedRecipes: updated } };
  } catch (err) {
    return { success: false, message: err.message };
  }
}

/**
 * Meal Plan Operations in Guest Mode
 */
export function updateGuestMealPlan(newPlan) {
  try {
    sessionStorage.setItem(STORAGE_KEYS.MEAL_PLAN, JSON.stringify(newPlan));
    return { success: true, data: { mealPlan: newPlan } };
  } catch (err) {
    return { success: false, message: err.message };
  }
}

/**
 * Custom Recipes Operations in Guest Mode
 */
export function getGuestCustomRecipes() {
  try {
    const list = JSON.parse(
      sessionStorage.getItem(STORAGE_KEYS.CUSTOM_RECIPES) || "[]"
    );
    return { success: true, data: list };
  } catch (err) {
    return { success: false, message: err.message };
  }
}

export function createGuestCustomRecipe(recipeData) {
  try {
    const list = JSON.parse(
      sessionStorage.getItem(STORAGE_KEYS.CUSTOM_RECIPES) || "[]"
    );
    const newRecipe = {
      ...recipeData,
      id: "guest-custom-" + Date.now(),
      isUserCreated: true,
      isSaved: true,
      createdAt: new Date().toISOString(),
    };
    const updated = [newRecipe, ...list];
    sessionStorage.setItem(STORAGE_KEYS.CUSTOM_RECIPES, JSON.stringify(updated));

    // Also add to saved recipes
    toggleGuestSavedRecipe(newRecipe);

    return { success: true, data: newRecipe };
  } catch (err) {
    return { success: false, message: err.message };
  }
}

/**
 * Scan History in Guest Mode
 */
export function getGuestScanHistory() {
  try {
    const history = JSON.parse(
      sessionStorage.getItem(STORAGE_KEYS.SCANS) || JSON.stringify(DEMO_SCANS)
    );
    return { success: true, history, total: history.length };
  } catch (err) {
    return { success: true, history: DEMO_SCANS, total: DEMO_SCANS.length };
  }
}

export function saveGuestScan(product) {
  try {
    const history = JSON.parse(
      sessionStorage.getItem(STORAGE_KEYS.SCANS) || "[]"
    );
    const existingIdx = history.findIndex(
      (item) => item.barcode === product.barcode
    );

    const newScan = {
      _id: "scan-demo-" + Date.now(),
      barcode: product.barcode,
      product_name: product.name || product.product_name,
      name: product.name || product.product_name,
      brand: product.brand || "CookVerse Scan",
      categories: product.categories || "Pantry",
      image_url: product.image_url || "/dashboard/scan_amul_clean.png",
      nutriscore_grade: product.nutriscore_grade || "a",
      health_rating: product.health_rating || "healthy",
      scannedAt: new Date().toISOString(),
      nutrition: product.nutrition || {},
      ingredients_text: product.ingredients_text || "",
      isDemo: true,
    };

    let updated;
    if (existingIdx !== -1) {
      updated = [
        newScan,
        ...history.filter((_, idx) => idx !== existingIdx),
      ];
    } else {
      updated = [newScan, ...history];
    }

    sessionStorage.setItem(STORAGE_KEYS.SCANS, JSON.stringify(updated));
    return { success: true, data: newScan };
  } catch (err) {
    return { success: false, message: err.message };
  }
}

/**
 * Intelligent Demo AI Recipe Generator (offline fallback / guest demo)
 */
export function generateGuestDemoRecipe(payload = {}) {
  const ingredients = payload.ingredients || [];
  const ingText = ingredients.join(", ") || "Fresh Kitchen Ingredients";
  const title = ingredients.length > 0
    ? `Chef's ${ingredients.slice(0, 2).map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join(" & ")} Sauté`
    : "Chef's Mediterranean Harvest Skillet";

  return {
    id: "gen-demo-" + Date.now(),
    title,
    description: `A vibrant, nourishing chef-crafted dish built around ${ingText}. Perfectly balanced in macronutrients with rich aromatic seasonings.`,
    cuisine: payload.cuisine || "Fusion",
    category: payload.dietaryPreference || "Balanced",
    cookTime: `${payload.cookingTime || 20} min`,
    cookTimeMinutes: payload.cookingTime || 20,
    prepTimeMinutes: 10,
    servings: payload.servings || 2,
    difficulty: "Easy",
    calories: 410,
    protein: 24,
    carbs: 45,
    fat: 14,
    fiber: 6,
    isDemo: true,
    isSaved: false,
    dietaryTags: [payload.dietaryPreference || "Healthy", "Demo AI Recipe", "Quick Prep"],
    ingredients: ingredients.length > 0
      ? ingredients.map((ing) => ({
          name: ing.charAt(0).toUpperCase() + ing.slice(1),
          quantity: "150g",
          category: "Selected Ingredients",
        })).concat([
          { name: "Extra Virgin Olive Oil", quantity: "1.5 tbsp", category: "Pantry" },
          { name: "Minced Garlic & Herbs", quantity: "2 cloves", category: "Seasoning" },
          { name: "Sea Salt & Cracked Pepper", quantity: "To taste", category: "Spices" },
        ])
      : [
          { name: "Mixed Vegetables", quantity: "200g", category: "Produce" },
          { name: "Olive Oil & Garlic", quantity: "2 tbsp", category: "Pantry" },
          { name: "Aromatic Herbs", quantity: "1 tbsp", category: "Spices" },
        ],
    instructions: [
      `Carefully wash and prepare ${ingText}. Slice into uniform bite-sized pieces for even cooking.`,
      "Heat olive oil in a skillet over medium flame. Sauté minced garlic until fragrant and light golden.",
      `Add ${ingText} and sear for 4–6 minutes, tossing occasionally to develop natural caramelization.`,
      "Season with sea salt, cracked black pepper, and herbs. Reduce heat and simmer for 3 minutes.",
      "Garnish with freshly chopped parsley and serve warm immediately.",
    ],
  };
}

/**
 * Food Log Operations in Guest Mode
 */
export function getGuestFoodLog(date = new Date().toISOString().slice(0, 10)) {
  try {
    let logsMap = {};
    const stored = sessionStorage.getItem(STORAGE_KEYS.FOOD_LOG);
    if (stored) {
      logsMap = JSON.parse(stored);
    }

    if (!logsMap[date]) {
      // Seed initial demo log for today if not yet created
      logsMap[date] = [...DEMO_FOOD_LOG];
      sessionStorage.setItem(STORAGE_KEYS.FOOD_LOG, JSON.stringify(logsMap));
    }

    const entries = logsMap[date] || [];
    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFat = 0;

    const meals = {
      breakfast: { calories: 0, protein: 0, carbs: 0, fat: 0, itemsCount: 0 },
      lunch: { calories: 0, protein: 0, carbs: 0, fat: 0, itemsCount: 0 },
      snacks: { calories: 0, protein: 0, carbs: 0, fat: 0, itemsCount: 0 },
      dinner: { calories: 0, protein: 0, carbs: 0, fat: 0, itemsCount: 0 },
    };

    for (const e of entries) {
      const cal = Number(e.calories) || 0;
      const pro = Number(e.protein) || 0;
      const carb = Number(e.carbs) || 0;
      const fat = Number(e.fat) || 0;
      const m = e.mealType || "snacks";

      totalCalories += cal;
      totalProtein += pro;
      totalCarbs += carb;
      totalFat += fat;

      if (meals[m]) {
        meals[m].calories += cal;
        meals[m].protein += pro;
        meals[m].carbs += carb;
        meals[m].fat += fat;
        meals[m].itemsCount += 1;
      }
    }

    const targets = {
      dailyCalories: 2000,
      proteinGrams: 130,
      carbsGrams: 220,
      fatGrams: 65,
    };

    const remainingCalories = Math.max(0, targets.dailyCalories - totalCalories);
    const calorieProgressPercent = Math.min(
      100,
      Math.round((totalCalories / targets.dailyCalories) * 100)
    );

    return {
      success: true,
      data: {
        date,
        entries,
        summary: {
          totalCalories: Math.round(totalCalories),
          totalProtein: Math.round(totalProtein * 10) / 10,
          totalCarbs: Math.round(totalCarbs * 10) / 10,
          totalFat: Math.round(totalFat * 10) / 10,
          meals,
        },
        targets,
        remainingCalories,
        calorieProgressPercent,
      },
    };
  } catch (err) {
    return { success: false, message: err.message };
  }
}

export function addGuestFoodLogItem(date, item) {
  try {
    let logsMap = {};
    const stored = sessionStorage.getItem(STORAGE_KEYS.FOOD_LOG);
    if (stored) {
      logsMap = JSON.parse(stored);
    }

    if (!logsMap[date]) {
      logsMap[date] = [];
    }

    const newItem = {
      ...item,
      _id: "guest-food-" + Date.now(),
      loggedAt: new Date().toISOString(),
    };

    logsMap[date] = [newItem, ...logsMap[date]];
    sessionStorage.setItem(STORAGE_KEYS.FOOD_LOG, JSON.stringify(logsMap));

    return getGuestFoodLog(date);
  } catch (err) {
    return { success: false, message: err.message };
  }
}

export function deleteGuestFoodLogItem(date, itemId) {
  try {
    let logsMap = {};
    const stored = sessionStorage.getItem(STORAGE_KEYS.FOOD_LOG);
    if (stored) {
      logsMap = JSON.parse(stored);
    }

    if (logsMap[date]) {
      logsMap[date] = logsMap[date].filter(
        (e) => String(e._id) !== String(itemId)
      );
      sessionStorage.setItem(STORAGE_KEYS.FOOD_LOG, JSON.stringify(logsMap));
    }

    return getGuestFoodLog(date);
  } catch (err) {
    return { success: false, message: err.message };
  }
}

export function updateGuestFoodLogItem(date, itemId, updateData) {
  try {
    let logsMap = {};
    const stored = sessionStorage.getItem(STORAGE_KEYS.FOOD_LOG);
    if (stored) {
      logsMap = JSON.parse(stored);
    }

    if (logsMap[date]) {
      logsMap[date] = logsMap[date].map((e) =>
        String(e._id) === String(itemId) ? { ...e, ...updateData } : e
      );
      sessionStorage.setItem(STORAGE_KEYS.FOOD_LOG, JSON.stringify(logsMap));
    }

    return getGuestFoodLog(date);
  } catch (err) {
    return { success: false, message: err.message };
  }
}

/**
 * Clear guest session state completely
 */
export function clearGuestSession() {
  try {
    sessionStorage.removeItem(STORAGE_KEYS.IS_GUEST);
    sessionStorage.removeItem(STORAGE_KEYS.SAVED_RECIPES);
    sessionStorage.removeItem(STORAGE_KEYS.SHOPPING_LIST);
    sessionStorage.removeItem(STORAGE_KEYS.MEAL_PLAN);
    sessionStorage.removeItem(STORAGE_KEYS.CUSTOM_RECIPES);
    sessionStorage.removeItem(STORAGE_KEYS.SCANS);
    sessionStorage.removeItem(STORAGE_KEYS.GENERATED_RECIPES);
    sessionStorage.removeItem(STORAGE_KEYS.FOOD_LOG);
    localStorage.removeItem(STORAGE_KEYS.IS_GUEST);
  } catch (err) {
    console.warn("Could not clear guest session storage:", err);
  }
}
