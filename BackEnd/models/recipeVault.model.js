import mongoose from "mongoose";

const recipeVaultSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    recipeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Recipe",
      required: true,
    },
    favorite: { type: Boolean, default: false },
    folder: {
      type: String,
      enum: ["Favorites", "High Protein", "Dessentials", "Indian", "Quick Meals"],
      default: "Favorites",
      index: true,
    },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

recipeVaultSchema.index({ userId: 1, recipeId: 1 }, { unique: true });

const RecipeVault = mongoose.model("RecipeVault", recipeVaultSchema);
export { RecipeVault };
export default RecipeVault;
