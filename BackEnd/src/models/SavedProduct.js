import mongoose from "mongoose";

const savedProductSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    productId: {
      type: String,
      trim: true,
    },
    barcode: {
      type: String,
      required: true,
      trim: true,
    },
    productName: {
      type: String,
      trim: true,
      default: "",
    },
    name: {
      type: String,
      trim: true,
      default: "",
    },
    brand: {
      type: String,
      default: "",
    },
    image: {
      type: String,
      default: "",
    },
    imageUrl: {
      type: String,
      default: "",
    },
    quantity: {
      type: String,
      default: "",
    },
    nutritionalInformation: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    nutriscore: {
      type: String,
      default: "",
    },
    savedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret.barcode || (ret._id ? ret._id.toString() : undefined);
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Compound unique index ensuring no duplicate saved products per user
savedProductSchema.index({ userId: 1, barcode: 1 }, { unique: true });
savedProductSchema.index({ userId: 1, savedAt: -1 });

export const SavedProduct = mongoose.model("SavedProduct", savedProductSchema);
export default SavedProduct;
