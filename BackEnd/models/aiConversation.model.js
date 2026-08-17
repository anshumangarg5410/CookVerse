import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  sender: { type: String, enum: ["user", "ai"], required: true },
  text: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
});

const aiConversationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    messages: [messageSchema],
    memoryContext: {
      favoriteIngredients: [{ type: String }],
      dislikedIngredients: [{ type: String }],
      recentCravings: [{ type: String }],
    },
  },
  { timestamps: true }
);

const AIConversation = mongoose.model("AIConversation", aiConversationSchema);
export { AIConversation };
export default AIConversation;
