import mongoose from "mongoose";

const pantrySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    ingredient: { type: String, required: true, trim: true, index: true },
    quantity: { type: String, required: true },
    unit: { type: String, default: "" },
    expiryDate: { type: Date, index: true },
    purchasedOn: { type: Date, default: Date.now },
    category: {
      type: String,
      enum: ["Produce", "Dairy", "Oils & Condiments", "Spices", "Dry Goods", "Pantry"],
      default: "Pantry",
    },
    stockLevel: {
      type: Number, // Percentage 0 - 100
      default: 85,
    },
    lowStockAlert: { type: Boolean, default: false },
    expiryAlert: { type: Boolean, default: false },
  },
  { timestamps: true }
);

pantrySchema.index({ userId: 1, expiryDate: 1 });

const Pantry = mongoose.model("Pantry", pantrySchema);
export { Pantry };
export default Pantry;
