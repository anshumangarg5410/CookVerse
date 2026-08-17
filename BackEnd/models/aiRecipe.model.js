import mongoose from "mongoose";

const aiRecipeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    prompt: { type: String, required: true },
    generatedRecipe: {
      title: { type: String, required: true },
      ingredients: [{ type: String }],
      steps: [{ type: String }],
      nutrition: {
        calories: { type: Number, default: 0 },
        protein: { type: Number, default: 0 },
        carbs: { type: Number, default: 0 },
        fats: { type: Number, default: 0 },
      },
      prepTime: { type: String, default: "20 MIN" },
      purity: { type: String, default: "99.8%" },
    },
    image: { type: String, default: "" },
    savedToVault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const AIRecipe = mongoose.model("AIRecipe", aiRecipeSchema);
export { AIRecipe };
export default AIRecipe;
