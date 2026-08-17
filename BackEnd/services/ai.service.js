import { AIRecipe } from "../models/aiRecipe.model.js";
import { AIConversation } from "../models/aiConversation.model.js";

export const generateAIRecipe = async (userId, prompt, dietary = []) => {
  const generatedRecipe = {
    title: "Quantum Garlic Spinach Paneer Sauté",
    ingredients: [
      "200g Fresh Paneer (cubed)",
      "150g Organic Baby Spinach",
      "4 cloves Garlic (thinly sliced)",
      "2 tbsp Extra Virgin Olive Oil",
      "15g Toasted Pine Nuts",
    ],
    steps: [
      "Heat olive oil in a skillet. Sauté garlic until golden brown.",
      "Add paneer cubes and sear until lightly crisp.",
      "Toss in fresh baby spinach and wilt for 2 minutes.",
      "Garnish with pine nuts and serve hot.",
    ],
    nutrition: { calories: 380, protein: 36, carbs: 12, fats: 22 },
    prepTime: "20 MIN",
    purity: "99.8%",
  };

  return await AIRecipe.create({
    userId,
    prompt,
    generatedRecipe,
  });
};

export const chatWithAIAssistant = async (userId, userMessage) => {
  let conv = await AIConversation.findOne({ userId });
  if (!conv) {
    conv = await AIConversation.create({ userId, messages: [] });
  }

  conv.messages.push({ sender: "user", text: userMessage });

  let aiReply = "I analyze your neural kitchen bio-data: ";
  if (userMessage.toLowerCase().includes("paneer")) {
    aiReply += "You can synthesize Butter Paneer or Kadai Paneer with your current spice cabinet in under 25 minutes!";
  } else if (userMessage.toLowerCase().includes("xanthan")) {
    aiReply += "Xanthan Gum acts as a molecular stabilizer. Use 0.5g per 250ml for velvet sauces.";
  } else {
    aiReply += `Great question! For "${userMessage}", I recommend pairing fresh herbs with a quick 5-minute blanching step to lock in vibrant color and nutrient bioavailability.`;
  }

  conv.messages.push({ sender: "ai", text: aiReply });
  await conv.save();

  return { reply: aiReply, conversation: conv };
};
