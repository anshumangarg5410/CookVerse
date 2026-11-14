import mongoose from "mongoose";

const generatedRecipeSchema = new mongoose.Schema(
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
    ingredientMode: {
      type: String,
      enum: ["strict", "flexible", "custom"],
      default: "strict",
    },
    ingredients: {
      type: Array,
      default: [],
    },
    userIngredients: {
      type: Array,
      default: [],
    },
    additionalIngredients: {
      type: Array,
      default: [],
    },
    optionalIngredients: {
      type: Array,
      default: [],
    },
    instructions: {
      type: Array,
      default: [],
    },
    instructionSteps: {
      type: Array,
      default: [],
    },
    cookingTime: {
      type: String,
      default: "20 mins",
    },
    preparationTime: {
      type: String,
      default: "10 mins",
    },
    cookTimeMinutes: {
      type: Number,
      default: 20,
    },
    prepTimeMinutes: {
      type: Number,
      default: 10,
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
    fats: {
      type: Number,
      default: null,
    },
    nutritionPerServing: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    dietaryTags: {
      type: [String],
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
    thumbnail: {
      type: String,
      default: "",
    },
    generationMetadata: {
      type: mongoose.Schema.Types.Mixed,
      default: () => ({}),
    },
    isAiGenerated: {
      type: Boolean,
      default: true,
    },
    isSaved: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret.recipeId || (ret._id ? ret._id.toString() : undefined);
        delete ret.__v;
        return ret;
      },
    },
  }
);

generatedRecipeSchema.index({ userId: 1, createdAt: -1 });
generatedRecipeSchema.index({ userId: 1, recipeId: 1 }, { unique: true });

export const GeneratedRecipe = mongoose.model("GeneratedRecipe", generatedRecipeSchema);
export default GeneratedRecipe;
