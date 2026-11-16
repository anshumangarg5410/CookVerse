import mongoose from "mongoose";

const foodLogItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Food item name is required"],
    trim: true,
  },
  brand: {
    type: String,
    default: "",
    trim: true,
  },
  mealType: {
    type: String,
    enum: ["breakfast", "lunch", "snacks", "dinner"],
    required: [true, "Meal category is required"],
  },
  servingSize: {
    type: String,
    default: "1 serving",
    trim: true,
  },
  quantity: {
    type: Number,
    default: 1,
    min: [0.1, "Quantity must be at least 0.1"],
  },
  calories: {
    type: Number,
    required: [true, "Calories amount is required"],
    min: [0, "Calories cannot be negative"],
  },
  protein: {
    type: Number,
    default: 0,
    min: 0,
  },
  carbs: {
    type: Number,
    default: 0,
    min: 0,
  },
  fat: {
    type: Number,
    default: 0,
    min: 0,
  },
  source: {
    type: String,
    enum: ["manual", "barcode", "custom_recipe", "ai_recipe", "saved_recipe"],
    default: "manual",
  },
  sourceId: {
    type: String,
    default: null,
  },
  imageUrl: {
    type: String,
    default: "",
  },
  healthVerdict: {
    type: String,
    enum: ["healthy", "caution", "alert", "neutral"],
    default: "neutral",
  },
  healthNotes: {
    type: [String],
    default: [],
  },
  loggedAt: {
    type: Date,
    default: Date.now,
  },
});

const foodLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    date: {
      type: String,
      required: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"],
      index: true,
    },
    entries: [foodLogItemSchema],
  },
  {
    timestamps: true,
  }
);

// Compound unique index ensuring one daily log document per user per calendar day
foodLogSchema.index({ userId: 1, date: 1 }, { unique: true });

// Virtual to calculate daily summary totals dynamically
foodLogSchema.virtual("summary").get(function () {
  const totals = {
    totalCalories: 0,
    totalProtein: 0,
    totalCarbs: 0,
    totalFat: 0,
    meals: {
      breakfast: { calories: 0, protein: 0, carbs: 0, fat: 0, itemsCount: 0 },
      lunch: { calories: 0, protein: 0, carbs: 0, fat: 0, itemsCount: 0 },
      snacks: { calories: 0, protein: 0, carbs: 0, fat: 0, itemsCount: 0 },
      dinner: { calories: 0, protein: 0, carbs: 0, fat: 0, itemsCount: 0 },
    },
  };

  if (!Array.isArray(this.entries)) return totals;

  for (const entry of this.entries) {
    const cal = Number(entry.calories) || 0;
    const pro = Number(entry.protein) || 0;
    const carb = Number(entry.carbs) || 0;
    const fat = Number(entry.fat) || 0;
    const mType = entry.mealType;

    totals.totalCalories += cal;
    totals.totalProtein += pro;
    totals.totalCarbs += carb;
    totals.totalFat += fat;

    if (totals.meals[mType]) {
      totals.meals[mType].calories += cal;
      totals.meals[mType].protein += pro;
      totals.meals[mType].carbs += carb;
      totals.meals[mType].fat += fat;
      totals.meals[mType].itemsCount += 1;
    }
  }

  totals.totalCalories = Math.round(totals.totalCalories);
  totals.totalProtein = Math.round(totals.totalProtein * 10) / 10;
  totals.totalCarbs = Math.round(totals.totalCarbs * 10) / 10;
  totals.totalFat = Math.round(totals.totalFat * 10) / 10;

  for (const key of Object.keys(totals.meals)) {
    totals.meals[key].calories = Math.round(totals.meals[key].calories);
    totals.meals[key].protein = Math.round(totals.meals[key].protein * 10) / 10;
    totals.meals[key].carbs = Math.round(totals.meals[key].carbs * 10) / 10;
    totals.meals[key].fat = Math.round(totals.meals[key].fat * 10) / 10;
  }

  return totals;
});

// Configure JSON serialization to include virtuals
foodLogSchema.set("toJSON", { virtuals: true });
foodLogSchema.set("toObject", { virtuals: true });

const FoodLog = mongoose.model("FoodLog", foodLogSchema);
export default FoodLog;
