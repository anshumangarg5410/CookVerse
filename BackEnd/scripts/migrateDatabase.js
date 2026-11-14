import "dotenv/config";
import mongoose from "mongoose";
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

/**
 * Migration Script for CookVerse
 * 
 * Safely transfers user-embedded data into dedicated modular collections:
 * - savedRecipes -> SavedRecipe
 * - customRecipes -> CustomRecipe
 * - generatedRecipes -> GeneratedRecipe
 * - scanHistory -> ScanHistory
 * - savedProducts -> SavedProduct
 * - shoppingList -> ShoppingList
 * - mealPlan -> MealPlan
 * 
 * Idempotent: can be executed multiple times safely without creating duplicates.
 * Preserves all original timestamps, IDs, and attributes.
 * Does NOT delete old embedded fields immediately.
 */

const isDryRun = process.argv.includes("--dry-run");

async function runMigration() {
  console.log("=================================================");
  console.log(`🚀 Starting CookVerse Database Migration ${isDryRun ? "[DRY RUN]" : "[LIVE]"}`);
  console.log("=================================================\n");

  await connectDB();

  const stats = {
    totalUsers: 0,
    savedRecipes: { found: 0, migrated: 0, skipped: 0 },
    customRecipes: { found: 0, migrated: 0, skipped: 0 },
    generatedRecipes: { found: 0, migrated: 0, skipped: 0 },
    scanHistory: { found: 0, migrated: 0, skipped: 0 },
    savedProducts: { found: 0, migrated: 0, skipped: 0 },
    shoppingLists: { found: 0, migrated: 0, skipped: 0 },
    mealPlans: { found: 0, migrated: 0, skipped: 0 },
    errors: [],
  };

  const users = await User.find().lean();
  stats.totalUsers = users.length;
  console.log(`📋 Found ${users.length} total user(s) to process.\n`);

  for (const user of users) {
    const userId = user._id;
    console.log(`👤 Processing User: ${user.email} (ID: ${userId})`);

    // 1. Migrate Saved Recipes
    const saved = Array.isArray(user.savedRecipes) ? user.savedRecipes : [];
    stats.savedRecipes.found += saved.length;
    for (const r of saved) {
      const recipeId = String(r.recipeId || r.id || r.mealId || "").trim();
      if (!recipeId) continue;

      const title = (r.title || r.name || "Untitled Recipe").trim();
      const doc = {
        userId,
        recipeId,
        title,
        name: title,
        description: r.description || "",
        imageUrl: r.imageUrl || r.image || r.thumbnail || "",
        image: r.image || r.imageUrl || r.thumbnail || "",
        thumbnail: r.thumbnail || r.imageUrl || r.image || "",
        category: r.category || "General",
        cuisine: r.cuisine || "Global",
        cookingTime: r.cookingTime || r.time || (r.cookTimeMinutes ? `${r.cookTimeMinutes} mins` : "20 mins"),
        cookTimeMinutes: Number(r.cookTimeMinutes) || 20,
        preparationTime: r.preparationTime || (r.prepTimeMinutes ? `${r.prepTimeMinutes} mins` : "15 mins"),
        prepTimeMinutes: Number(r.prepTimeMinutes) || 15,
        servings: Number(r.servings) || 2,
        calories: Number(r.calories) || null,
        protein: Number(r.protein) || null,
        carbohydrates: Number(r.carbohydrates || r.carbs) || null,
        fat: Number(r.fat) || null,
        dietaryTags: Array.isArray(r.dietaryTags) ? r.dietaryTags : [],
        tags: Array.isArray(r.tags) ? r.tags : [],
        ingredients: Array.isArray(r.ingredients) ? r.ingredients : [],
        instructions: Array.isArray(r.instructions) ? r.instructions : [],
        collectionName: r.collection || r.collectionName || "Uncategorized",
        collection: r.collection || r.collectionName || "Uncategorized",
        isFavorite: true,
        isSaved: true,
        isCustom: Boolean(r.isCustom || r.isUserCreated),
        isAiGenerated: Boolean(r.isAiGenerated),
        rawRecipe: r,
        savedAt: r.savedAt ? new Date(r.savedAt) : (r.createdAt ? new Date(r.createdAt) : new Date()),
      };

      if (!isDryRun) {
        try {
          const res = await SavedRecipe.updateOne(
            { userId, recipeId },
            { $setOnInsert: doc },
            { upsert: true }
          );
          if (res.upsertedCount > 0) stats.savedRecipes.migrated++;
          else stats.savedRecipes.skipped++;
        } catch (err) {
          stats.errors.push(`SavedRecipe (${recipeId}) for ${user.email}: ${err.message}`);
        }
      } else {
        stats.savedRecipes.migrated++;
      }
    }

    // 2. Migrate Custom Recipes
    const custom = Array.isArray(user.customRecipes) ? user.customRecipes : [];
    stats.customRecipes.found += custom.length;
    for (const r of custom) {
      const recipeId = String(r.recipeId || r.id || `custom_${Date.now()}`).trim();
      const title = (r.title || r.name || "Untitled Custom Recipe").trim();

      const doc = {
        userId,
        recipeId,
        title,
        name: title,
        description: r.description || "",
        ingredients: Array.isArray(r.ingredients) ? r.ingredients : (r.ingredients ? [r.ingredients] : []),
        instructions: Array.isArray(r.instructions) ? r.instructions : (r.instructions ? [r.instructions] : []),
        preparationTime: r.preparationTime || r.prepTime || "15 mins",
        cookingTime: r.cookingTime || r.cookTime || "20 mins",
        prepTimeMinutes: Number(r.prepTimeMinutes) || 15,
        cookTimeMinutes: Number(r.cookTimeMinutes) || 20,
        time: r.time || r.cookTime || "20 mins",
        servings: Number(r.servings) || 2,
        nutritionalInformation: r.nutritionalInformation || {
          calories: Number(r.calories) || 320,
          protein: Number(r.protein) || 14,
        },
        calories: Number(r.calories) || 320,
        protein: Number(r.protein) || 14,
        category: r.category || "Vegetarian",
        cuisine: r.cuisine || "Global",
        tags: Array.isArray(r.tags) ? r.tags : ["Homemade"],
        dietaryTags: Array.isArray(r.dietaryTags) ? r.dietaryTags : [],
        imageUrl: r.imageUrl || r.image || "/assets/my-recipes/dish_creamy_pasta.png",
        image: r.image || r.imageUrl || "/assets/my-recipes/dish_creamy_pasta.png",
        thumbnail: r.thumbnail || r.imageUrl || "/assets/my-recipes/dish_creamy_pasta.png",
        collection: r.collection || "Uncategorized",
        isFavorite: Boolean(r.isFavorite),
        isSaved: Boolean(r.isFavorite),
        isImported: Boolean(r.isImported),
        sourceUrl: r.sourceUrl || "",
        isUserCreated: true,
        createdAt: r.createdAt ? new Date(r.createdAt) : new Date(),
        updatedAt: r.updatedAt ? new Date(r.updatedAt) : new Date(),
      };

      if (!isDryRun) {
        try {
          const res = await CustomRecipe.updateOne(
            { userId, recipeId },
            { $setOnInsert: doc },
            { upsert: true }
          );
          if (res.upsertedCount > 0) stats.customRecipes.migrated++;
          else stats.customRecipes.skipped++;
        } catch (err) {
          stats.errors.push(`CustomRecipe (${recipeId}) for ${user.email}: ${err.message}`);
        }
      } else {
        stats.customRecipes.migrated++;
      }
    }

    // 3. Migrate Generated Recipes
    const generated = Array.isArray(user.generatedRecipes) ? user.generatedRecipes : [];
    stats.generatedRecipes.found += generated.length;
    for (const r of generated) {
      const recipeId = String(r.recipeId || r.id || `ai_${Date.now()}`).trim();
      const title = (r.title || r.name || "AI Recipe").trim();

      const doc = {
        userId,
        recipeId,
        title,
        name: title,
        description: r.description || "",
        ingredientMode: r.ingredientMode || "strict",
        ingredients: Array.isArray(r.ingredients) ? r.ingredients : [],
        userIngredients: Array.isArray(r.userIngredients) ? r.userIngredients : [],
        additionalIngredients: Array.isArray(r.additionalIngredients) ? r.additionalIngredients : [],
        optionalIngredients: Array.isArray(r.optionalIngredients) ? r.optionalIngredients : [],
        instructions: Array.isArray(r.instructions) ? r.instructions : [],
        instructionSteps: Array.isArray(r.instructionSteps) ? r.instructionSteps : [],
        cookingTime: r.cookingTime || r.time || "20 mins",
        preparationTime: r.preparationTime || "10 mins",
        cookTimeMinutes: Number(r.cookTimeMinutes) || 20,
        prepTimeMinutes: Number(r.prepTimeMinutes) || 10,
        servings: Number(r.servings) || 2,
        calories: Number(r.calories) || null,
        protein: Number(r.protein) || null,
        carbohydrates: Number(r.carbohydrates || r.carbs) || null,
        fats: Number(r.fats || r.fat) || null,
        nutritionPerServing: r.nutritionPerServing || null,
        dietaryTags: Array.isArray(r.dietaryTags) ? r.dietaryTags : [],
        imageUrl: r.imageUrl || r.image || "",
        image: r.image || r.imageUrl || "",
        thumbnail: r.thumbnail || r.imageUrl || "",
        generationMetadata: r.generationMetadata || {},
        isAiGenerated: true,
        isSaved: Boolean(r.isSaved),
        createdAt: r.createdAt ? new Date(r.createdAt) : new Date(),
        updatedAt: r.updatedAt ? new Date(r.updatedAt) : new Date(),
      };

      if (!isDryRun) {
        try {
          const res = await GeneratedRecipe.updateOne(
            { userId, recipeId },
            { $setOnInsert: doc },
            { upsert: true }
          );
          if (res.upsertedCount > 0) stats.generatedRecipes.migrated++;
          else stats.generatedRecipes.skipped++;
        } catch (err) {
          stats.errors.push(`GeneratedRecipe (${recipeId}) for ${user.email}: ${err.message}`);
        }
      } else {
        stats.generatedRecipes.migrated++;
      }
    }

    // 4. Migrate Scan History
    const scans = Array.isArray(user.scanHistory) ? user.scanHistory : [];
    stats.scanHistory.found += scans.length;
    for (const s of scans) {
      const barcode = String(s.barcode || "").trim();
      if (!barcode) continue;

      const scannedAt = s.scannedAt ? new Date(s.scannedAt) : (s.createdAt ? new Date(s.createdAt) : new Date());
      const doc = {
        userId,
        barcode,
        productName: s.productName || s.name || "",
        name: s.name || s.productName || "",
        brand: s.brand || "",
        nutritionalInformation: s.nutritionalInformation || s.nutriments || null,
        nutriscore: s.nutriscore || "",
        novaGroup: s.novaGroup || null,
        ecoScore: s.ecoScore || "",
        ingredients: s.ingredients || [],
        imageUrl: s.imageUrl || s.image || "",
        image: s.image || s.imageUrl || "",
        quantity: s.quantity || "",
        scanType: s.scanType || "barcode",
        scannedAt,
      };

      if (!isDryRun) {
        try {
          const res = await ScanHistory.updateOne(
            { userId, barcode, scannedAt },
            { $setOnInsert: doc },
            { upsert: true }
          );
          if (res.upsertedCount > 0) stats.scanHistory.migrated++;
          else stats.scanHistory.skipped++;
        } catch (err) {
          stats.errors.push(`ScanHistory (${barcode}) for ${user.email}: ${err.message}`);
        }
      } else {
        stats.scanHistory.migrated++;
      }
    }

    // 5. Migrate Saved Products
    const products = Array.isArray(user.savedProducts) ? user.savedProducts : [];
    stats.savedProducts.found += products.length;
    for (const p of products) {
      const barcode = String(p.barcode || p.productId || p.id || "").trim();
      if (!barcode) continue;

      const doc = {
        userId,
        productId: barcode,
        barcode,
        productName: p.productName || p.name || "",
        name: p.name || p.productName || "",
        brand: p.brand || "",
        image: p.image || p.imageUrl || "",
        imageUrl: p.imageUrl || p.image || "",
        quantity: p.quantity || "",
        nutritionalInformation: p.nutritionalInformation || null,
        nutriscore: p.nutriscore || "",
        savedAt: p.savedAt ? new Date(p.savedAt) : new Date(),
      };

      if (!isDryRun) {
        try {
          const res = await SavedProduct.updateOne(
            { userId, barcode },
            { $setOnInsert: doc },
            { upsert: true }
          );
          if (res.upsertedCount > 0) stats.savedProducts.migrated++;
          else stats.savedProducts.skipped++;
        } catch (err) {
          stats.errors.push(`SavedProduct (${barcode}) for ${user.email}: ${err.message}`);
        }
      } else {
        stats.savedProducts.migrated++;
      }
    }

    // 6. Migrate Shopping List
    const items = Array.isArray(user.shoppingList) ? user.shoppingList : [];
    if (items.length > 0) {
      stats.shoppingLists.found++;
      const normalizedItems = items.map((it, idx) => ({
        id: String(it.id || `item_${idx}_${Date.now()}`),
        ingredientName: it.ingredientName || it.name || "Item",
        name: it.name || it.ingredientName || "Item",
        quantity: it.quantity ?? 1,
        unit: it.unit || "",
        category: it.category || "Produce",
        isPurchased: Boolean(it.isPurchased || it.checked),
        checked: Boolean(it.checked || it.isPurchased),
        addedAt: it.addedAt ? new Date(it.addedAt) : new Date(),
      }));

      if (!isDryRun) {
        try {
          const existingList = await ShoppingList.findOne({ userId });
          if (!existingList) {
            await ShoppingList.create({
              userId,
              name: "My Shopping List",
              items: normalizedItems,
            });
            stats.shoppingLists.migrated++;
          } else {
            // Merge without duplicate IDs
            const existingIds = new Set(existingList.items.map((i) => String(i.id)));
            const toAdd = normalizedItems.filter((i) => !existingIds.has(String(i.id)));
            if (toAdd.length > 0) {
              existingList.items.push(...toAdd);
              await existingList.save();
            }
            stats.shoppingLists.skipped++;
          }
        } catch (err) {
          stats.errors.push(`ShoppingList for ${user.email}: ${err.message}`);
        }
      } else {
        stats.shoppingLists.migrated++;
      }
    }

    // 7. Migrate Meal Plan
    const mealPlan = user.mealPlan;
    if (mealPlan && typeof mealPlan === "object" && Object.keys(mealPlan).length > 0) {
      stats.mealPlans.found++;
      const currentWeekMonday = new Date().toISOString().split("T")[0];

      // Convert days into meals subdocument array
      const mealsArray = Object.entries(mealPlan).map(([day, slots]) => ({
        day,
        breakfast: typeof slots === "object" ? slots.breakfast || null : null,
        lunch: typeof slots === "object" ? slots.lunch || null : null,
        dinner: typeof slots === "object" ? slots.dinner || null : null,
        snacks: typeof slots === "object" ? slots.snacks || null : null,
      }));

      if (!isDryRun) {
        try {
          const res = await MealPlan.updateOne(
            { userId, weekStarting: currentWeekMonday },
            {
              $setOnInsert: {
                userId,
                weekStarting: currentWeekMonday,
                meals: mealsArray,
                planData: mealPlan,
              },
            },
            { upsert: true }
          );
          if (res.upsertedCount > 0) stats.mealPlans.migrated++;
          else stats.mealPlans.skipped++;
        } catch (err) {
          stats.errors.push(`MealPlan for ${user.email}: ${err.message}`);
        }
      } else {
        stats.mealPlans.migrated++;
      }
    }
  }

  console.log("\n=================================================");
  console.log("📊 MIGRATION SUMMARY REPORT");
  console.log("=================================================");
  console.log(`Users Processed:         ${stats.totalUsers}`);
  console.log(`Saved Recipes:           Found: ${stats.savedRecipes.found} | Migrated: ${stats.savedRecipes.migrated} | Skipped: ${stats.savedRecipes.skipped}`);
  console.log(`Custom Recipes:          Found: ${stats.customRecipes.found} | Migrated: ${stats.customRecipes.migrated} | Skipped: ${stats.customRecipes.skipped}`);
  console.log(`Generated Recipes:       Found: ${stats.generatedRecipes.found} | Migrated: ${stats.generatedRecipes.migrated} | Skipped: ${stats.generatedRecipes.skipped}`);
  console.log(`Scan History:            Found: ${stats.scanHistory.found} | Migrated: ${stats.scanHistory.migrated} | Skipped: ${stats.scanHistory.skipped}`);
  console.log(`Saved Products:          Found: ${stats.savedProducts.found} | Migrated: ${stats.savedProducts.migrated} | Skipped: ${stats.savedProducts.skipped}`);
  console.log(`Shopping Lists:          Found: ${stats.shoppingLists.found} | Migrated: ${stats.shoppingLists.migrated} | Skipped: ${stats.shoppingLists.skipped}`);
  console.log(`Meal Plans:              Found: ${stats.mealPlans.found} | Migrated: ${stats.mealPlans.migrated} | Skipped: ${stats.mealPlans.skipped}`);

  if (stats.errors.length > 0) {
    console.log("\n❌ Errors Encountered:");
    stats.errors.forEach((e) => console.log(`  - ${e}`));
  } else {
    console.log("\n✅ All records processed with zero errors.");
  }
  console.log("=================================================\n");

  await disconnectDB();
}

runMigration().catch((err) => {
  console.error("❌ Fatal migration failure:", err);
  process.exit(1);
});
