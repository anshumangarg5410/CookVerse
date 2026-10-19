import nutritionIntelligenceService, {
  AUTHORITATIVE_STANDARDS,
  getDefaultThresholds,
  calculateAdultBmi,
  classifyNutrient,
  calculateNutrientAmounts,
  analyzeIngredientsForGoals,
  assessProductWithProfile,
} from "./src/services/nutritionIntelligenceService.js";
import { KNOWN_PRODUCTS_CATALOG } from "./src/services/openFoodFactsService.js";

console.log("=================================================");
console.log("RUNNING COOKVERSE NUTRITION INTELLIGENCE SUITE");
console.log("=================================================\n");

let passedTests = 0;
let totalTests = 0;

function assert(condition, testName) {
  totalTests++;
  if (condition) {
    console.log(`[PASS] ${testName}`);
    passedTests++;
  } else {
    console.error(`[FAIL] ${testName}`);
    throw new Error(`Assertion failed: ${testName}`);
  }
}

// ── TEST 1: Adult BMI Calculation & Limitations ──
console.log("--- 1. BMI Calculation & Safeguards ---");
const adultBmi = calculateAdultBmi({ heightCm: 175, weightKg: 70, age: 28 });
assert(adultBmi.bmi === 22.9, "Adult BMI for 70kg, 175cm should be 22.9");
assert(adultBmi.category === "Normal weight", "Category should be Normal weight");
assert(typeof adultBmi.limitations === "string" && adultBmi.limitations.length > 20, "Limitations notice must be present");

// Pediatric safeguard
const childBmi = calculateAdultBmi({ heightCm: 150, weightKg: 45, age: 14 });
assert(childBmi.bmi === 20.0, "Child numeric BMI is computed");
assert(childBmi.category === "Pediatric (Age under 18)" && !childBmi.isAdultCategory, "Adult BMI categories MUST NOT be applied to minors");
assert(childBmi.message.includes("under 18"), "Pediatric notice must be explicitly stated");

// Incomplete data safeguard
const missingBmi = calculateAdultBmi({ heightCm: 175, weightKg: null });
assert(missingBmi.bmi === null, "Incomplete height/weight must return null without fabrication");

// ── TEST 2: Authoritative Public Health Guidance Thresholds ──
console.log("\n--- 2. Default Authoritative Reference Thresholds ---");
const defaults = getDefaultThresholds();
assert(defaults.sugar.value === 12.5, "Default sugar screening threshold is 12.5g (quarter of WHO daily benchmark)");
assert(defaults.addedSugar.value === 10, "Default added sugar screening threshold is 10g");
assert(defaults.saturatedFat.value === 4, "Default saturated fat screening threshold is 4g");
assert(defaults.sodium.value === 400, "Default sodium screening threshold is 400mg");
assert(AUTHORITATIVE_STANDARDS.sugar.basis.includes("WHO Guidance on Free Sugars"), "WHO Guidance on Free Sugars must be cited");
assert(AUTHORITATIVE_STANDARDS.sugar.basis.includes("<10%"), "WHO 10% free sugar benchmark must be documented");
assert(AUTHORITATIVE_STANDARDS.sugar.basis.includes("<5%"), "WHO 5% free sugar benchmark must be documented");

// ── TEST 3: Deterministic Nutrient Classification ──
console.log("\n--- 3. Deterministic Nutrient Classification ---");
const lowSugar = classifyNutrient({ key: "sugar", amountPerServing: 3.0, thresholdObj: { value: 10 } });
assert(lowSugar.status === "Low", "3g sugar relative to 10g threshold should be Low");

const modSugar = classifyNutrient({ key: "sugar", amountPerServing: 8.5, thresholdObj: { value: 10 } });
assert(modSugar.status === "Moderate", "8.5g sugar relative to 10g threshold should be Moderate");

const highSugar = classifyNutrient({ key: "sugar", amountPerServing: 16.0, thresholdObj: { value: 10 } });
assert(highSugar.status === "High", "16g sugar relative to 10g threshold should be High");

const missingNutrient = classifyNutrient({ key: "sugar", amountPerServing: null, thresholdObj: { value: 10 } });
assert(missingNutrient.status === "Unknown", "Missing nutrient must be classified as Unknown");
assert(missingNutrient.value === null, "Missing values must remain null (not fabricated)");

// ── TEST 4: Per-Serving Calculations & Unit Safety ──
console.log("\n--- 4. Per-Serving Calculations & Unit Safety ---");
const per100gValues = {
  calories: 200,
  protein: 10,
  sugar: 12,
  totalFat: 8,
  saturatedFat: 2.5,
  sodium: 300,
  fiber: 4,
};
const servingAmounts = calculateNutrientAmounts({ nutritionPer100g: per100gValues }, 50); // 50g serving
assert(servingAmounts.perServing.calories === 100, "50g serving of 200 kcal is 100 kcal");
assert(servingAmounts.perServing.protein === 5, "50g serving of 10g protein is 5g");
assert(servingAmounts.perServing.sugar === 6, "50g serving of 12g sugar is 6g");
assert(servingAmounts.perServing.sodium === 150, "50g serving of 300mg sodium is 150mg");

// ── TEST 5: Goal-Aligned Ingredient Analysis ──
console.log("\n--- 5. Goal-Aligned Ingredient Observations ---");
const sampleIngredients = "Whole wheat flour, high fructose corn syrup, palm oil, salt, cocoa, soy lecithin";
const goalAnalysis = analyzeIngredientsForGoals({
  ingredientsText: sampleIngredients,
  healthGoals: [
    "Lower sugar consumption",
    "Monitoring saturated fat",
  ],
});
assert(goalAnalysis.highlights.length >= 2, "Should identify high fructose corn syrup and palm oil");
const hasSugarHighlight = goalAnalysis.highlights.some(h => h.type === "sugar");
const hasSatFatHighlight = goalAnalysis.highlights.some(h => h.type === "fat");
assert(hasSugarHighlight, "Must highlight sweetener for sugar reduction goal");
assert(hasSatFatHighlight, "Must highlight saturated fat source for saturated fat monitoring");

// ── TEST 6: Curated Catalog Priority & Full Assessment ──
console.log("\n--- 6. Curated Catalog & End-to-End Assessment ---");
const verifiedBarcodes = Object.keys(KNOWN_PRODUCTS_CATALOG);
assert(verifiedBarcodes.length > 0, "Curated verified products catalog must be loaded");

const sampleBarcode = verifiedBarcodes[0];
const sampleProduct = KNOWN_PRODUCTS_CATALOG[sampleBarcode];
const userProfile = {
  healthGoals: ["Lower sugar consumption", "Fitness and muscle building"],
  dietaryPreferences: ["Vegetarian"],
  configuredThresholds: {
    sugar: { value: 8, isCustomized: true, unit: "g" },
  },
};

const fullAssessment = assessProductWithProfile({
  product: sampleProduct,
  nutritionProfile: userProfile,
  customServingGrams: 100,
});
assert(fullAssessment.verificationStatus.includes("Verified"), "Must reflect verified status for catalog items");
assert(fullAssessment.classifications.sugar !== undefined, "Sugar classification must be present");
const sugarNutrient = fullAssessment.nutrients.find((n) => n.key === "sugar");
assert(sugarNutrient.thresholdValue === 8, "Must use custom threshold of 8g");
assert(sugarNutrient.isCustomized === true, "Must flag that threshold is customized");
assert(fullAssessment.sugarGuidance.rule.includes("WHO"), "Must include WHO sugar guidance rule");
assert(typeof fullAssessment.summary === "string" && fullAssessment.summary.length > 20, "Must generate balanced summary");

console.log("\n=================================================");
console.log(`ALL ${passedTests}/${totalTests} TESTS PASSED SUCCESSFULLY!`);
console.log("=================================================");
