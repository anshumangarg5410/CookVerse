import "dotenv/config";
import connectDB, { disconnectDB } from "../src/config/database.js";
import {
  User,
  SavedRecipe,
  CustomRecipe,
  GeneratedRecipe,
  ScanHistory,
  SavedProduct,
  ShoppingList,
  MealPlan,
} from "../src/models/index.js";

async function verifyMigration() {
  console.log("=================================================");
  console.log("🔍 Verifying CookVerse Database Migration Status");
  console.log("=================================================\n");

  await connectDB();

  const userCount = await User.countDocuments();
  const savedRecipeCount = await SavedRecipe.countDocuments();
  const customRecipeCount = await CustomRecipe.countDocuments();
  const generatedRecipeCount = await GeneratedRecipe.countDocuments();
  const scanHistoryCount = await ScanHistory.countDocuments();
  const savedProductCount = await SavedProduct.countDocuments();
  const shoppingListCount = await ShoppingList.countDocuments();
  const mealPlanCount = await MealPlan.countDocuments();

  console.log(`Users in DB:            ${userCount}`);
  console.log(`Saved Recipes:          ${savedRecipeCount}`);
  console.log(`Custom Recipes:         ${customRecipeCount}`);
  console.log(`Generated Recipes:      ${generatedRecipeCount}`);
  console.log(`Scan History Items:     ${scanHistoryCount}`);
  console.log(`Saved Products:         ${savedProductCount}`);
  console.log(`Shopping Lists:         ${shoppingListCount}`);
  console.log(`Meal Plans:             ${mealPlanCount}`);

  console.log("\n=================================================");
  console.log("✅ Verification complete.");
  console.log("=================================================\n");

  await disconnectDB();
}

verifyMigration().catch((err) => {
  console.error("Verification failed:", err);
  process.exit(1);
});
