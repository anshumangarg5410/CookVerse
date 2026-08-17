import mongoose from "mongoose";

const nutritionLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    date: {
      type: String, // YYYY-MM-DD
      required: true,
      index: true,
    },
    breakfast: [{ type: String }],
    lunch: [{ type: String }],
    dinner: [{ type: String }],
    snacks: [{ type: String }],
    calories: { type: Number, default: 0 },
    protein: { type: Number, default: 0 },
    carbs: { type: Number, default: 0 },
    fats: { type: Number, default: 0 },
    fiber: { type: Number, default: 0 },
    water: { type: Number, default: 0 }, // Liters
  },
  { timestamps: true }
);

nutritionLogSchema.index({ userId: 1, date: 1 }, { unique: true });

const NutritionLog = mongoose.model("NutritionLog", nutritionLogSchema);
export { NutritionLog };
export default NutritionLog;
