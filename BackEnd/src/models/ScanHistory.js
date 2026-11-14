import mongoose from "mongoose";

const scanHistorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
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
    nutritionalInformation: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    nutriscore: {
      type: String,
      default: "",
    },
    novaGroup: {
      type: Number,
      default: null,
    },
    ecoScore: {
      type: String,
      default: "",
    },
    ingredients: {
      type: mongoose.Schema.Types.Mixed,
      default: [],
    },
    imageUrl: {
      type: String,
      default: "",
    },
    image: {
      type: String,
      default: "",
    },
    quantity: {
      type: String,
      default: "",
    },
    scanType: {
      type: String,
      enum: ["barcode", "ocr", "manual"],
      default: "barcode",
    },
    scannedAt: {
      type: Date,
      default: Date.now,
      index: true,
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

// Compound index on userId and scannedAt
scanHistorySchema.index({ userId: 1, scannedAt: -1 });
scanHistorySchema.index({ userId: 1, barcode: 1 });

export const ScanHistory = mongoose.model("ScanHistory", scanHistorySchema);
export default ScanHistory;
