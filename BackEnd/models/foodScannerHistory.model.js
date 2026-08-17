import mongoose from "mongoose";

const foodScannerHistorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    uploadedImage: { type: String, default: "" },
    detectedIngredients: [{ type: String }],
    nutrition: {
      calories: { type: Number, default: 0 },
      protein: { type: Number, default: 0 },
      carbs: { type: Number, default: 0 },
      fats: { type: Number, default: 0 },
      fiber: { type: Number, default: 0 },
    },
    harmfulIngredients: [{ type: String }],
    purity: { type: String, default: "99.9%" },
    confidence: { type: Number, default: 0.98 },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const FoodScannerHistory = mongoose.model(
  "FoodScannerHistory",
  foodScannerHistorySchema
);
export { FoodScannerHistory };
export default FoodScannerHistory;
