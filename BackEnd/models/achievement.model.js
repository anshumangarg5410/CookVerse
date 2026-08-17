import mongoose from "mongoose";

const achievementSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    streakDays: { type: Number, default: 0 },
    xp: { type: Number, default: 0 },
    level: { type: Number, default: 1 },
    badges: [
      {
        name: { type: String, required: true },
        icon: { type: String, default: "fa-trophy" },
        unlockedAt: { type: Date, default: Date.now },
      },
    ],
    recipesCooked: { type: Number, default: 0 },
    cookingHours: { type: Number, default: 0 },
    favoriteCuisine: { type: String, default: "" },
  },
  { timestamps: true }
);

const Achievement = mongoose.model("Achievement", achievementSchema);
export { Achievement };
export default Achievement;
