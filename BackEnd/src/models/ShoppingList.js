import mongoose from "mongoose";

const shoppingItemSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      default: () => `item_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    },
    ingredientName: {
      type: String,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    quantity: {
      type: mongoose.Schema.Types.Mixed,
      default: 1,
    },
    unit: {
      type: String,
      default: "",
    },
    category: {
      type: String,
      default: "Produce",
    },
    isPurchased: {
      type: Boolean,
      default: false,
    },
    checked: {
      type: Boolean,
      default: false,
    },
    addedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const shoppingListSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    name: {
      type: String,
      default: "My Shopping List",
      trim: true,
    },
    items: {
      type: [shoppingItemSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id ? ret._id.toString() : undefined;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const ShoppingList = mongoose.model("ShoppingList", shoppingListSchema);
export default ShoppingList;
