import mongoose from "mongoose";

const mealSlotSchema = new mongoose.Schema(
  {
    day: {
      type: String,
      required: true,
      trim: true,
    },
    breakfast: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    lunch: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    dinner: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    snacks: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
  },
  { _id: false }
);

const mealPlanSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    weekStarting: {
      type: String,
      default: () => new Date().toISOString().split("T")[0],
    },
    meals: {
      type: [mealSlotSchema],
      default: [],
    },
    // Raw dictionary map preserving existing { Mon: { breakfast, lunch, dinner }, ... } format
    planData: {
      type: mongoose.Schema.Types.Mixed,
      default: () => ({}),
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

// Compound index on userId and weekStarting
mealPlanSchema.index({ userId: 1, weekStarting: 1 });
mealPlanSchema.index({ userId: 1, updatedAt: -1 });

export const MealPlan = mongoose.model("MealPlan", mealPlanSchema);
export default MealPlan;
