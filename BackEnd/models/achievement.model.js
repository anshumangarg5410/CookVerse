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
    streakDays: { type: Number, default: 12 },
    xp: { type: Number, default: 4500 },
    level: { type: Number, default: 12 },
    badges: [
      {
        name: { type: String, required: true },
        icon: { type: String, default: "fa-trophy" },
        unlockedAt: { type: Date, default: Date.now },
      },
    ],
    recipesCooked: { type: Number, default: 28 },
    cookingHours: { type: Number, default: 14.5 },
    favoriteCuisine: { type: String, default: "Italian & Indian" },
  },
  { timestamps: true }
);

const Achievement = mongoose.model("Achievement", achievementSchema);
export { Achievement };
export default Achievement;
