import mongoose from "mongoose";

const customRecipeSchema = new mongoose.Schema(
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
      required: [true, "Recipe title is required"],
      trim: true,
    },
    name: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    ingredients: {
      type: Array,
      default: [],
      required: true,
    },
    instructions: {
      type: Array,
      default: [],
      required: true,
    },
    preparationTime: {
      type: String,
      default: "15 mins",
    },
    cookingTime: {
      type: String,
      default: "20 mins",
    },
    prepTimeMinutes: {
      type: Number,
      default: 15,
    },
    cookTimeMinutes: {
      type: Number,
      default: 20,
    },
    time: {
      type: String,
      default: "20 mins",
    },
    servings: {
      type: Number,
      default: 2,
    },
    nutritionalInformation: {
      calories: { type: Number, default: 320 },
      protein: { type: Number, default: 14 },
      carbohydrates: { type: Number, default: 0 },
      fat: { type: Number, default: 0 },
    },
    calories: {
      type: Number,
      default: 320,
    },
    protein: {
      type: Number,
      default: 14,
    },
    category: {
      type: String,
      default: "Vegetarian",
    },
    cuisine: {
      type: String,
      default: "Global",
    },
    tags: {
      type: [String],
      default: ["Homemade"],
    },
    dietaryTags: {
      type: [String],
      default: [],
    },
    imageUrl: {
      type: String,
      default: "/assets/my-recipes/dish_creamy_pasta.png",
    },
    image: {
      type: String,
      default: "/assets/my-recipes/dish_creamy_pasta.png",
    },
    thumbnail: {
      type: String,
      default: "/assets/my-recipes/dish_creamy_pasta.png",
    },
    collection: {
      type: String,
      default: "Uncategorized",
    },
    isFavorite: {
      type: Boolean,
      default: false,
    },
    isSaved: {
      type: Boolean,
      default: false,
    },
    isImported: {
      type: Boolean,
      default: false,
    },
    sourceUrl: {
      type: String,
      default: "",
    },
    isUserCreated: {
      type: Boolean,
      default: true,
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

customRecipeSchema.index({ userId: 1, createdAt: -1 });
customRecipeSchema.index({ userId: 1, recipeId: 1 }, { unique: true });

export const CustomRecipe = mongoose.model("CustomRecipe", customRecipeSchema);
export default CustomRecipe;
