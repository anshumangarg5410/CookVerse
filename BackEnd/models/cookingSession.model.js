import mongoose from "mongoose";

const cookingSessionSchema = new mongoose.Schema(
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
    },
    recipeTitle: { type: String, default: "Pesto Gnocchi" },
    startedAt: { type: Date, default: Date.now },
    endedAt: { type: Date },
    duration: { type: Number, default: 0 }, // in minutes
    completedStep: { type: Number, default: 1 },
    totalSteps: { type: Number, default: 12 },
    completed: { type: Boolean, default: false },
    rating: { type: Number, min: 1, max: 5 },
    mistakes: [{ type: String }],
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

const CookingSession = mongoose.model("CookingSession", cookingSessionSchema);
export { CookingSession };
export default CookingSession;
