import mongoose from "mongoose";

const mealSlotSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ["Breakfast", "Lunch", "Snack", "Dinner"],
    required: true,
  },
  title: { type: String, required: true },
  time: { type: String, default: "08:30 AM" },
  kcal: { type: Number, default: 350 },
  recipeId: { type: mongoose.Schema.Types.ObjectId, ref: "Recipe" },
});

const mealPlanSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    weekStartDate: { type: Date, required: true, index: true },
    Monday: [mealSlotSchema],
    Tuesday: [mealSlotSchema],
    Wednesday: [mealSlotSchema],
    Thursday: [mealSlotSchema],
    Friday: [mealSlotSchema],
    Saturday: [mealSlotSchema],
    Sunday: [mealSlotSchema],
  },
  { timestamps: true }
);

const MealPlan = mongoose.model("MealPlan", mealPlanSchema);
export { MealPlan };
export default MealPlan;
