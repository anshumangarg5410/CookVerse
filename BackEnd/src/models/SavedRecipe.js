import mongoose from "mongoose";

const savedRecipeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    recipeId: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    name: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    imageUrl: {
      type: String,
      default: "",
    },
    image: {
      type: String,
      default: "",
    },
    thumbnail: {
      type: String,
      default: "",
    },
    category: {
      type: String,
      default: "General",
    },
    cuisine: {
      type: String,
      default: "Global",
    },
    cookingTime: {
      type: String,
      default: "20 mins",
    },
    cookTimeMinutes: {
      type: Number,
      default: 20,
    },
    preparationTime: {
      type: String,
      default: "15 mins",
    },
    prepTimeMinutes: {
      type: Number,
      default: 15,
    },
    time: {
      type: String,
      default: "20 mins",
    },
    servings: {
      type: Number,
      default: 2,
    },
    calories: {
      type: Number,
      default: null,
    },
    protein: {
      type: Number,
      default: null,
    },
    carbohydrates: {
      type: Number,
      default: null,
    },
    fat: {
      type: Number,
      default: null,
    },
    dietaryTags: {
      type: [String],
      default: [],
    },
    tags: {
      type: [String],
      default: [],
    },
    ingredients: {
      type: Array,
      default: [],
    },
    instructions: {
      type: Array,
      default: [],
    },
    collectionName: {
      type: String,
      default: "Uncategorized",
    },
    collection: {
      type: String,
      default: "Uncategorized",
    },
    isFavorite: {
      type: Boolean,
      default: true,
    },
    isSaved: {
      type: Boolean,
      default: true,
    },
    isCustom: {
      type: Boolean,
      default: false,
    },
    isAiGenerated: {
      type: Boolean,
      default: false,
    },
    rawRecipe: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    savedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
    suppressReservedKeysWarning: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret.recipeId || (ret._id ? ret._id.toString() : undefined);
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Compound unique index ensuring a user cannot bookmark the exact same recipe twice
savedRecipeSchema.index({ userId: 1, recipeId: 1 }, { unique: true });
savedRecipeSchema.index({ userId: 1, savedAt: -1 });

export const SavedRecipe = mongoose.model("SavedRecipe", savedRecipeSchema);
export default SavedRecipe;
