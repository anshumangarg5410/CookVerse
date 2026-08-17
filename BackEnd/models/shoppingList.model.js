import mongoose from "mongoose";

const shoppingListSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    ingredient: { type: String, required: true, trim: true },
    quantity: { type: String, required: true },
    unit: { type: String, default: "" },
    checked: { type: Boolean, default: false },
    generatedFromMealPlan: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const ShoppingList = mongoose.model("ShoppingList", shoppingListSchema);
export { ShoppingList };
export default ShoppingList;
