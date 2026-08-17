import { CookingSession } from "../models/cookingSession.model.js";

export const startCookingSession = async (userId, recipeId, recipeTitle) => {
  return await CookingSession.create({
    userId,
    recipeId,
    recipeTitle: recipeTitle || "Gnocchi Sauté",
    startedAt: new Date(),
    completedStep: 1,
    totalSteps: 7,
  });
};

export const updateCookingStep = async (userId, sessionId, stepNumber) => {
  return await CookingSession.findOneAndUpdate(
    { _id: sessionId, userId },
    { completedStep: stepNumber },
    { new: true }
  );
};

export const completeCookingSession = async (userId, sessionId, rating = 5) => {
  return await CookingSession.findOneAndUpdate(
    { _id: sessionId, userId },
    { completed: true, endedAt: new Date(), rating },
    { new: true }
  );
};
