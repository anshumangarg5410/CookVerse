import mongoose from "mongoose";

const recipeIngredientSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  quantity: { type: String, required: true, trim: true },
  unit: { type: String, default: "" },
});

const recipeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, index: true },
    description: { type: String, default: "" },
    ingredients: [recipeIngredientSchema],
    cookingSteps: [{ type: String, required: true }],
    nutrition: {
      calories: { type: Number, default: 0 },
      protein: { type: Number, default: 0 },
      carbs: { type: Number, default: 0 },
      fats: { type: Number, default: 0 },
      fiber: { type: Number, default: 0 },
    },
    cuisine: { type: String, default: "Global", index: true },
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "medium",
    },
    cookingTime: { type: Number, default: 20 }, // in minutes
    image: { type: String, default: "" },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    likes: { type: Number, default: 0 },
    saves: { type: Number, default: 0 },
    public: { type: Boolean, default: true },
    tags: [{ type: String, index: true }],
  },
  { timestamps: true }
);

// Performance text index for quick search
recipeSchema.index({ title: "text", description: "text", tags: "text", "ingredients.name": "text" });

const Recipe = mongoose.model("Recipe", recipeSchema);
export { Recipe };
export default Recipe;
